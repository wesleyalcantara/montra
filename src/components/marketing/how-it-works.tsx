import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { BUSINESS_CATEGORIES } from "@/config/categories";

const steps = [
  {
    title: "Escolha o tipo de negócio e um modelo",
    text: "Selecione a sua área de atividade e um modelo profissional pronto a usar.",
  },
  {
    title: "Preencha as informações e adicione fotografias",
    text: "Nome, descrição, serviços, contactos e imagens. Só o nome do negócio é obrigatório.",
  },
  {
    title: "Veja o resultado no telemóvel e no computador",
    text: "Pré-visualize a página completa e corrija o que quiser antes de publicar.",
  },
  {
    title: "Publique e partilhe o endereço",
    text: "A página fica online num endereço só seu e pode editá-la sempre que precisar.",
  },
] as const;

const categoryList = new Intl.ListFormat("pt-PT", { style: "long", type: "conjunction" }).format(
  BUSINESS_CATEGORIES.map((category) => category.label.toLowerCase()),
);

export function HowItWorks() {
  return (
    <Section id="como-funciona" labelledBy="como-funciona-titulo" tone="mist">
      <SectionHeading
        id="como-funciona-titulo"
        title="Quatro passos, sem sentir que está a construir um site"
        description="Preencha algumas informações e a plataforma trata do design, das imagens e da publicação."
      />
      <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="border-t-2 border-ink pt-5">
            <span
              className="block text-5xl leading-none font-extrabold tracking-[-0.04em] text-brand-700"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <h3 className="mt-5 text-xl leading-snug font-bold tracking-[-0.015em]">{step.title}</h3>
            <p className="mt-2 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-16 max-w-3xl text-muted">
        <span className="font-semibold text-ink">Pensado para: </span>
        {categoryList}.
      </p>
    </Section>
  );
}
