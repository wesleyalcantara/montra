import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { PLANS } from "@/config/plans";
import { TEMPLATES, type TemplateTier } from "@/config/templates";
import { TemplateThumbnail } from "./template-thumbnails";

function availability(tier: TemplateTier): string {
  if (tier === "free") return `Incluído no plano ${PLANS.free.name}`;
  if (tier === "basic") return `A partir do plano ${PLANS.essential.name}`;
  return `Só no plano ${PLANS.professional.name}`;
}

export function TemplatesGallery() {
  return (
    <Section id="modelos" labelledBy="modelos-titulo">
      <SectionHeading
        id="modelos-titulo"
        title="Modelos prontos a usar"
        description="Cada modelo tem uma identidade visual própria, funciona bem no telemóvel e usa as suas informações e fotografias. Não precisa de desenhar nada."
      />
      <ul
        aria-label="Modelos disponíveis"
        tabIndex={0}
        className="-mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {TEMPLATES.map((template) => (
          <li key={template.id} className="w-[68%] shrink-0 snap-start sm:w-[42%] lg:w-auto">
            <TemplateThumbnail id={template.id} />
            <h3 className="mt-4 leading-snug font-bold">{template.name}</h3>
            <p className="mt-1 text-sm text-muted">{template.description}</p>
            <p className="mt-2 text-sm font-semibold text-brand-700">{availability(template.tier)}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
