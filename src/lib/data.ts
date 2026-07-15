import type { PerfilData } from './types';
import { SAMPLE_PERFIL } from './sample-data';

/**
 * Data source for the profile.
 *
 * The Google Apps Script web app (see `apps-script/Code.gs`) exposes the sheet
 * as JSON. Set NEXT_PUBLIC_APPS_SCRIPT_URL to that /exec URL and the app will
 * fetch live data at request time; otherwise it renders the bundled sample so
 * the site is always previewable (e.g. on Vercel before the backend is wired).
 */
const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL ?? '';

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
 * Fetch the profile for a given data row (1-based). Falls back to the sample on
 * any failure so the page never breaks.
 */
export async function getPerfil(fila = 1): Promise<PerfilData> {
  if (!APPS_SCRIPT_URL) return SAMPLE_PERFIL;

  try {
    const url = new URL(APPS_SCRIPT_URL);
    url.searchParams.set('fila', String(fila));
    url.searchParams.set('format', 'json');

    const res = await fetch(url.toString(), {
      // Revalidate periodically; the Apps Script layer also caches briefly.
      next: { revalidate: 30 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const perfil = normalize(json);
    // If the backend returned nothing usable, prefer the sample.
    if (!perfil.puesto && !perfil.error) return SAMPLE_PERFIL;
    return perfil;
  } catch {
    return SAMPLE_PERFIL;
  }
}
