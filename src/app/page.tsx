import { GraduationCap, BookOpen, Briefcase, Target, Wrench, Sparkles } from 'lucide-react';
import { getPerfil } from '@/lib/data';
import { BackgroundLayer } from '@/components/BackgroundLayer';
import { TopDock } from '@/components/TopDock';
import { InicioPanel } from '@/components/panels/InicioPanel';
import { RequirementPanel } from '@/components/panels/RequirementPanel';
import { PostulacionPanel } from '@/components/panels/PostulacionPanel';
import { AccessibilityPanel } from '@/components/a11y/AccessibilityPanel';

// Revalidate periodically so live sheet edits appear without a redeploy.
export const revalidate = 30;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ fila?: string }>;
}) {
  const params = await searchParams;
  const fila = Math.max(1, Number.parseInt(params.fila ?? '1', 10) || 1);
  const perfil = await getPerfil(fila);

  if (perfil.error) {
    return (
      <>
        <BackgroundLayer />
        <TopDock puesto={perfil.puesto} />
        <main className="grid min-h-[100dvh] place-items-center px-4">
          <div className="glass glass-edge max-w-lg rounded-3xl p-8 text-center">
            <p className="text-lg font-semibold">No se pudieron cargar los datos.</p>
            <p className="mt-2 text-ink-soft">{perfil.error}</p>
          </div>
        </main>
        <AccessibilityPanel />
      </>
    );
  }

  return (
    <>
      <BackgroundLayer />
      <TopDock puesto={perfil.puesto} />

      <main>
        <InicioPanel
          index={0}
          convocatoria={perfil.convocatoria}
          puesto={perfil.puesto}
          images={perfil.imagenes}
        />

        <RequirementPanel
          index={1}
          id="formacion"
          num="01"
          eyebrow="Formación académica mínima requerida"
          title="Formación"
          icon={<GraduationCap className="h-8 w-8" aria-hidden />}
          nextLabel="Ver experiencia requerida"
          groups={[
            {
              title: 'Formación Principal',
              icon: <GraduationCap className="h-4 w-4" aria-hidden />,
              value: perfil.formacion_principal,
              kind: 'list',
            },
            {
              title: 'Formación Complementaria',
              icon: <BookOpen className="h-4 w-4" aria-hidden />,
              value: perfil.formacion_complementaria,
              kind: 'list',
            },
          ]}
        />

        <RequirementPanel
          index={2}
          id="experiencia"
          num="02"
          eyebrow="Experiencia mínima requerida"
          title="Experiencia"
          icon={<Briefcase className="h-8 w-8" aria-hidden />}
          nextLabel="Ver conocimientos requeridos"
          groups={[
            {
              title: 'Experiencia General',
              icon: <Briefcase className="h-4 w-4" aria-hidden />,
              value: perfil.experiencia_general,
              kind: 'exp',
            },
            {
              title: 'Experiencia Específica',
              icon: <Target className="h-4 w-4" aria-hidden />,
              value: perfil.experiencia_especifica,
              kind: 'exp',
            },
          ]}
        />

        <RequirementPanel
          index={3}
          id="conocimientos"
          num="03"
          eyebrow="Conocimientos mínimos complementarios"
          title="Conocimientos"
          icon={<Wrench className="h-8 w-8" aria-hidden />}
          nextLabel="Postularme"
          groups={[
            {
              title: 'Técnicos',
              icon: <Wrench className="h-4 w-4" aria-hidden />,
              value: perfil.conocimientos_tecnicos,
              kind: 'list',
            },
            {
              title: 'Genéricos',
              icon: <Sparkles className="h-4 w-4" aria-hidden />,
              value: perfil.conocimientos_genericos,
              kind: 'list',
            },
          ]}
        />

        <PostulacionPanel index={4} link={perfil.link} />
      </main>

      <AccessibilityPanel />
    </>
  );
}
