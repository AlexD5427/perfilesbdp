/**
 * Shape of a job profile ("perfil de cargo") as consumed by the frontend.
 *
 * It mirrors the JSON returned by the Google Apps Script backend
 * (see `apps-script/Code.gs`). `area` and `gestion` are still received for
 * backward compatibility but are intentionally NOT displayed anymore.
 */
export interface PerfilData {
  /** Label shown above the position chip. Defaults to "Convocatoria". */
  convocatoria: string;
  /** The position being announced, e.g. "Oficial de Créditos". */
  puesto: string;
  /** @deprecated Received but not displayed. */
  area: string;
  /** @deprecated Received but not displayed. */
  gestion: string;
  formacion_principal: string;
  formacion_complementaria: string;
  experiencia_general: string;
  experiencia_especifica: string;
  conocimientos_tecnicos: string;
  conocimientos_genericos: string;
  /** URL for the "Postularme" call to action. */
  link: string;
  /** Non-empty image URLs read from link_img_1 … link_img_10. */
  imagenes: string[];
  /** 1-based data row that was read. */
  fila: number;
  /** Non-empty when the backend could not resolve the profile. */
  error: string;
}
