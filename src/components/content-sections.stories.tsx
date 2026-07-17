import type { Meta, StoryObj } from '@storybook/react';
import { InfoCard, ItemList, ExperienceList, SectionHead } from '@/components/content-sections';

const meta: Meta = {
  title: 'Secciones/Contenido',
};
export default meta;

type Story = StoryObj;

export const TarjetaFormacion: Story = {
  render: () => (
    <div className="w-[min(90vw,420px)]">
      <InfoCard title="Formación Principal">
        <ItemList value="Licenciatura en Economía, Administración o afines | Título en provisión nacional" />
      </InfoCard>
    </div>
  ),
};

export const TarjetaExperiencia: Story = {
  render: () => (
    <div className="w-[min(90vw,420px)]">
      <InfoCard title="Experiencia General">
        <ExperienceList value="3 años en el sector financiero | 2 años en intermediación financiera" />
      </InfoCard>
    </div>
  ),
};

export const Encabezado: Story = {
  render: () => (
    <div className="w-[min(90vw,640px)]">
      <SectionHead num="01" title="Formación Académica Mínima Requerida" />
    </div>
  ),
};
