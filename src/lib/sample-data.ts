import type { PerfilData } from './types';

/**
 * Sample profile used when no backend is configured (local dev / preview) or
 * when the backend request fails. Multi-item fields use the PIPE separator "|".
 *
 * The images point to locally bundled, brand-aligned assets under
 * `public/demo/` so the preview is deterministic and never depends on an
 * external image host being reachable (useful on Vercel before the sheet is
 * connected). Real deployments replace these with the `link_img_*` URLs.
 */
export const SAMPLE_PERFIL: PerfilData = {
  convocatoria: 'Convocatoria',
  puesto: 'Oficial de Créditos',
  area: '',
  gestion: '',
  formacion_principal:
    'Licenciatura en Economía, Administración de Empresas, Ingeniería Comercial o ramas afines | Título en provisión nacional',
  formacion_complementaria:
    'Diplomado en Microfinanzas o Banca de Desarrollo | Cursos de análisis y evaluación de riesgo crediticio | Manejo de herramientas ofimáticas',
  experiencia_general:
    '3 años de experiencia laboral general en el sector financiero | 2 años en instituciones de intermediación financiera',
  experiencia_especifica:
    '2 años en colocación y evaluación de créditos productivos | 1 año en atención directa a micro y pequeñas empresas',
  conocimientos_tecnicos:
    'Análisis y evaluación de riesgo crediticio | Normativa ASFI vigente | Metodologías de microfinanzas | Estructuración de propuestas de financiamiento',
  conocimientos_genericos:
    'Orientación al cliente y vocación de servicio | Trabajo en equipo | Comunicación efectiva | Ética e integridad profesional',
  link: 'https://www.bdp.com.bo/',
  imagenes: [
    '/demo/oficina-1.svg',
    '/demo/credito-2.svg',
    '/demo/equipo-3.svg',
    '/demo/crecimiento-4.svg',
  ],
  fila: 1,
  error: '',
};
