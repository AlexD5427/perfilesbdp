import type { ReactElement, SVGProps } from 'react';
import type { SectionId } from '@/lib/sections';

/**
 * Bespoke line icons for the navigation rail, one per section. They share a
 * 24×24 grid, a 1.7 stroke and `currentColor`, so they inherit the rail's theme
 * color and glow. The hexagon motif nods to the BDP brand mark.
 */
type IconProps = SVGProps<SVGSVGElement>;

const base: IconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

/** INICIO — the brand hexagon with a bright core node. */
function InicioIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 2.6 20.1 7v10L12 21.4 3.9 17V7L12 2.6Z" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** FORMACIÓN — a graduation cap. */
function FormacionIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.5 8.5 12 4l9.5 4.5L12 13 2.5 8.5Z" />
      <path d="M6.5 10.6V15c0 1.4 2.5 2.6 5.5 2.6s5.5-1.2 5.5-2.6v-4.4" />
      <path d="M21.5 8.5v4.2" />
    </svg>
  );
}

/** EXPERIENCIA — a briefcase. */
function ExperienciaIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="7.5" width="18" height="12" rx="2.2" />
      <path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5" />
      <path d="M3 12.5h18" />
      <path d="M12 11.5v2" />
    </svg>
  );
}

/** CONOCIMIENTOS — an idea lamp fed by circuit nodes. */
function ConocimientosIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 16.5a5 5 0 1 1 6 0c-.5.4-.8 1-.8 1.7v.3h-4.4v-.3c0-.7-.3-1.3-.8-1.7Z" />
      <path d="M9.8 20.5h4.4" />
      <path d="M12 3.2V1.8M4.6 6 3.6 5M19.4 6l1-1" />
    </svg>
  );
}

/** POSTULACIÓN — a paper plane (send / apply). */
function PostulacionIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M21 3 10.5 13.5" />
      <path d="M21 3l-6.8 18-3.7-8.5L2 8.8 21 3Z" />
    </svg>
  );
}

const MAP: Record<SectionId, (props: IconProps) => ReactElement> = {
  inicio: InicioIcon,
  formacion: FormacionIcon,
  experiencia: ExperienciaIcon,
  conocimientos: ConocimientosIcon,
  postulacion: PostulacionIcon,
};

export function SectionIcon({ id, ...props }: { id: SectionId } & IconProps) {
  const Cmp = MAP[id];
  return <Cmp {...props} />;
}
