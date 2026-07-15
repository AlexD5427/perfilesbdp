import { getPerfil } from '@/lib/data';
import { BackgroundLayer } from '@/components/BackgroundLayer';
import { TopDock } from '@/components/TopDock';
import { Hero } from '@/components/Hero';
import { PremiumCarousel } from '@/components/PremiumCarousel';
import { SectionHead, InfoCard, ItemList, ExperienceList } from '@/components/content-sections';
import { FinalCta } from '@/components/FinalCta';
import { AccessibilityPanel } from '@/components/a11y/AccessibilityPanel';
import { CursorGlow } from '@/components/CursorGlow';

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
        <TopDock />
        <main className="grid min-h-[100svh] place-items-center px-4">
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
      <CursorGlow />
      <TopDock />

      <main>
        <Hero convocatoria={perfil.convocatoria} puesto={perfil.puesto} />

        {/* Anchor for the hero's "Conoce el Perfil" button (always present). */}
        <div id="perfil" className="scroll-mt-24" />

        <PremiumCarousel images={perfil.imagenes} />

        <div id="requisitos" className="container-wide flex flex-col gap-20 pb-8 sm:gap-28">
          {/* FORMACIÓN */}
          <section>
            <SectionHead num="01" title="Formación Académica Mínima Requerida" />
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard title="Formación Principal">
                <ItemList value={perfil.formacion_principal} />
              </InfoCard>
              <InfoCard title="Formación Complementaria" delay={0.1}>
                <ItemList value={perfil.formacion_complementaria} />
              </InfoCard>
            </div>
          </section>

          {/* EXPERIENCIA */}
          <section>
            <SectionHead num="02" title="Experiencia Mínima Requerida" />
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard title="Experiencia General">
                <ExperienceList value={perfil.experiencia_general} />
              </InfoCard>
              <InfoCard title="Experiencia Específica" delay={0.1}>
                <ExperienceList value={perfil.experiencia_especifica} />
              </InfoCard>
            </div>
          </section>

          {/* CONOCIMIENTOS */}
          <section>
            <SectionHead num="03" title="Conocimientos Mínimos Complementarios" />
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard title="Técnicos">
                <ItemList value={perfil.conocimientos_tecnicos} />
              </InfoCard>
              <InfoCard title="Genéricos" delay={0.1}>
                <ItemList value={perfil.conocimientos_genericos} />
              </InfoCard>
            </div>
          </section>
        </div>

        <FinalCta link={perfil.link} />
      </main>

      <AccessibilityPanel />
    </>
  );
}
