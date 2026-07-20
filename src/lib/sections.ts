/**
 * The page is organised as a fixed sequence of full-screen panels. Each panel
 * maps to a data section of the job profile. This single source of truth is
 * shared by the scroller, the navigation rail and the reactive background so
 * they always stay in lockstep.
 */
export type SectionId =
  | 'inicio'
  | 'formacion'
  | 'experiencia'
  | 'conocimientos'
  | 'postulacion';

export interface SectionDef {
  id: SectionId;
  /** Short label shown in the navigation rail. */
  label: string;
}

export const SECTIONS: SectionDef[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'formacion', label: 'Formación' },
  { id: 'experiencia', label: 'Experiencia' },
  { id: 'conocimientos', label: 'Conocimientos' },
  { id: 'postulacion', label: 'Postulación' },
];

export const SECTION_COUNT = SECTIONS.length;
