/**
 * Text parsing helpers.
 *
 * Multi-item fields in the sheet are separated by a PIPE character "|"
 * (previously a comma). The pipe is far safer because job descriptions
 * frequently contain commas inside a single item (e.g. "Economía, Administración
 * o afines"), which the old comma-splitting broke apart incorrectly.
 */

export const SEPARATOR = '|';

/** Split a raw field into trimmed, non-empty items using the pipe separator. */
export function partes(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return String(raw)
    .split(SEPARATOR)
    .map((part) => part.trim())
    .filter(Boolean);
}

export interface ExperienciaParsed {
  num: string | null;
  unidad: string;
  texto: string;
}

/**
 * Extract the leading duration (big number) from an experience item, e.g.
 * "3 años en banca" -> { num: "3", unidad: "años", texto: "en banca" }.
 */
export function parseExperiencia(segment: string): ExperienciaParsed {
  const match = segment.match(/(\d+[\d.,]*)\s*(años|año|anios|anos|meses|mes)?/i);
  if (!match) return { num: null, unidad: '', texto: segment };
  const num = match[1].replace(/[.,]$/, '');
  const unidad = match[2] ?? 'años';
  const texto = segment
    .replace(match[0], '')
    .replace(/^[\s,:;–—-]+/, '')
    .trim();
  return { num, unidad, texto };
}

/** True when a string looks like a usable http(s) URL. */
export function esLinkValido(url: string | null | undefined): boolean {
  return /^https?:\/\//i.test(String(url ?? '').trim());
}
