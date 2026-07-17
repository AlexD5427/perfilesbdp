import { GraduationCap, BookOpen, Briefcase, Target, Wrench, Sparkles } from 'lucide-react';
import { getPerfil } from '@/lib/data';
import { partes } from '@/lib/parse';
import { BackgroundLayer } from '@/components/BackgroundLayer';
import { TopDock } from '@/components/TopDock';
import { Hero } from '@/components/Hero';
import { ProfileGallery } from '@/components/ProfileGallery';
import { SectionHead, InfoCard, ItemList, ExperienceList } from '@/components/content-sections';
import { FinalCta } from '@/components/FinalCta';
import { Footer } from '@/components/Footer';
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

  const count = (v: string) => partes(v).length;

  return (
    <>
      <BackgroundLayer />
      <CursorGlow />
      <TopDock />

      <main>
        <Hero convocatoria={perfil.convocatoria} puesto={perfil.puesto} link={perfil.link} />

        <ProfileGallery images={perfil.imagenes} />

        <div id="requisitos" className="container-wide flex scroll-mt-28 flex-col gap-24 pb-8 sm:gap-32">
          {/* FORMACIÓN */}
          <section id="formacion" className="scroll-mt-28">
            <SectionHead
              num="01"
              title="Formación Académica Mínima Requerida"
              icon={<GraduationCap className="h-7 w-7" aria-hidden />}
            />
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard
                title="Formación Principal"
                icon={<GraduationCap className="h-4 w-4" aria-hidden />}
                count={count(perfil.formacion_principal)}
              >
                <ItemList value={perfil.formacion_principal} />
              </InfoCard>
              <InfoCard
                title="Formación Complementaria"
                delay={0.1}
                icon={<BookOpen className="h-4 w-4" aria-hidden />}
                count={count(perfil.formacion_complementaria)}
              >
                <ItemList value={perfil.formacion_complementaria} />
              </InfoCard>
            </div>
          </section>

          {/* EXPERIENCIA */}
          <section id="experiencia" className="scroll-mt-28">
            <SectionHead
              num="02"
              title="Experiencia Mínima Requerida"
              icon={<Briefcase className="h-7 w-7" aria-hidden />}
            />
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard
                title="Experiencia General"
                icon={<Briefcase className="h-4 w-4" aria-hidden />}
                count={count(perfil.experiencia_general)}
              >
                <ExperienceList value={perfil.experiencia_general} />
              </InfoCard>
              <InfoCard
                title="Experiencia Específica"
                delay={0.1}
                icon={<Target className="h-4 w-4" aria-hidden />}
                count={count(perfil.experiencia_especifica)}
              >
                <ExperienceList value={perfil.experiencia_especifica} />
              </InfoCard>
            </div>
          </section>

          {/* CONOCIMIENTOS */}
          <section id="conocimientos" className="scroll-mt-28">
            <SectionHead
              num="03"
              title="Conocimientos Mínimos Complementarios"
              icon={<Wrench className="h-7 w-7" aria-hidden />}
            />
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard
                title="Técnicos"
                icon={<Wrench className="h-4 w-4" aria-hidden />}
                count={count(perfil.conocimientos_tecnicos)}
              >
                <ItemList value={perfil.conocimientos_tecnicos} />
              </InfoCard>
              <InfoCard
                title="Genéricos"
                delay={0.1}
                icon={<Sparkles className="h-4 w-4" aria-hidden />}
                count={count(perfil.conocimientos_genericos)}
              >
                <ItemList value={perfil.conocimientos_genericos} />
              </InfoCard>
            </div>
          </section>
        </div>

        <FinalCta link={perfil.link} />
        <Footer link={perfil.link} />
      </main>

      <AccessibilityPanel />
    </>
  );
}
