import type { PerfilData } from './types';
import { SAMPLE_PERFIL } from './sample-data';

/**
 * Data source for the profile.
 *
 * The Google Apps Script web app (see `apps-script/Code.gs`) exposes the sheet
 * as JSON. Point the app at that `/exec` URL and it fetches live data at request
 * time; otherwise it renders the bundled sample so the site is always
 * previewable (e.g. on Vercel before the backend is wired).
 *
 * We read a SERVER-ONLY env var first (`APPS_SCRIPT_URL`) because the fetch runs
 * on the server; `NEXT_PUBLIC_APPS_SCRIPT_URL` is kept as a fallback for
 * backward compatibility. Using the server var avoids the build-time inlining
 * quirk of `NEXT_PUBLIC_*` (which requires a rebuild to pick up changes).
 */
const APPS_SCRIPT_URL =
  process.env.APPS_SCRIPT_URL ?? process.env.NEXT_PUBLIC_APPS_SCRIPT_URL ?? '';

/** Coerce an unknown JSON payload into a safe PerfilData object. */
function normalize(raw: unknown): PerfilData {
  const data = (raw ?? {}) as Record<string, unknown>;
  const str = (key: string): string => {
    const value = data[key];
    return value === null || value === undefined ? '' : String(value).trim();
  };

  const imagenes = Array.isArray(data.imagenes)
    ? (data.imagenes as unknown[]).map((u) => String(u).trim()).filter(Boolean)
    : [];

  return {
    convocatoria: str('convocatoria') || 'Convocatoria',
    puesto: str('puesto'),
    area: str('area'),
    gestion: str('gestion'),
    formacion_principal: str('formacion_principal'),
    formacion_complementaria: str('formacion_complementaria'),
    experiencia_general: str('experiencia_general'),
    experiencia_especifica: str('experiencia_especifica'),
    conocimientos_tecnicos: str('conocimientos_tecnicos'),
    conocimientos_genericos: str('conocimientos_genericos'),
    link: str('link'),
    imagenes,
    fila: Number(data.fila) || 1,
    error: str('error'),
  };
}

/**
 * Parse the Apps Script response. Apps Script sometimes serves JSON with a
 * text/html content-type (and always via a redirect), so we read the body as
 * text and JSON.parse it ourselves. If the body is an HTML page (e.g. a Google
 * sign-in screen because access isn't "Anyone"), we surface a clear error.
 */
function parseBody(body: string): unknown {
  const trimmed = body.trim();
  if (trimmed.startsWith('<')) {
    throw new Error(
      'La respuesta del Apps Script es HTML, no JSON. Revisa que la implementación ' +
        'tenga acceso "Cualquier persona" y que sea la última versión implementada.',
    );
  }
  return JSON.parse(trimmed);
}

/**
 * Fetch the profile for a given data row (1-based). Falls back to the sample on
 * any failure so the page never breaks.
 */
export async function getPerfil(fila = 1): Promise<PerfilData> {
  if (!APPS_SCRIPT_URL) return SAMPLE_PERFIL;

  try {
    const url = new URL(APPS_SCRIPT_URL);
    url.searchParams.set('fila', String(fila));

    const res = await fetch(url.toString(), {
      redirect: 'follow',
      headers: { Accept: 'application/json' },
      // Revalidate periodically; the Apps Script layer also caches briefly.
      next: { revalidate: 30 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const perfil = normalize(parseBody(await res.text()));
    // If the backend returned nothing usable, prefer the sample.
    if (!perfil.puesto && !perfil.error) return SAMPLE_PERFIL;
    return perfil;
  } catch {
    // Silent fallback keeps the page alive; use ?debug=1 on the Apps Script URL
    // to diagnose the backend directly.
    return SAMPLE_PERFIL;
  }
}
