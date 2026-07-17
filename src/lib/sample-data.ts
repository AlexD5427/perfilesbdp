import type { PerfilData } from './types';

/**
 * Sample profile used when no backend is configured (local dev / preview) or
 * when the backend request fails. Multi-item fields use the PIPE separator "|".
 * Images point to public, widely-supported formats.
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
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1554469384-e58fac16e23a?q=80&w=1600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1600&auto=format&fit=crop',
  ],
  fila: 1,
  error: '',
};
