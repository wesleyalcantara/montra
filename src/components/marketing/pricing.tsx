import { Check, Minus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { PLAN_ORDER, PLANS, formatMonthlyPrice, type PlanDefinition } from "@/config/plans";
import { routes } from "@/config/site";

function PlanColumn({ plan }: { plan: PlanDefinition }) {
  const inherited = plan.inherits ? PLANS[plan.inherits] : null;
  const isFree = plan.priceMonthlyCents === 0;
  const headingId = `plano-${plan.id}`;

  return (
    <article aria-labelledby={headingId} className="flex flex-col py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0">
      <h3 id={headingId} className="text-xl font-bold">
        {plan.name}
      </h3>
      <p className="mt-1 text-muted">{plan.summary}</p>
      <p className="mt-6 flex items-baseline gap-2">
        <span className="text-5xl font-extrabold tracking-[-0.03em]">{formatMonthlyPrice(plan.priceMonthlyCents)}</span>
        <span className="text-muted">por mês</span>
      </p>
      <ButtonLink href={routes.signUp} variant={isFree ? "primary" : "secondary"} className="mt-6 w-full">
        {isFree ? "Começar grátis" : `Escolher ${plan.name}`}
      </ButtonLink>
      <ul className="mt-8 space-y-3 text-[0.9375rem]">
        {inherited ? <li className="font-semibold">Tudo do plano {inherited.name}, mais:</li> : null}
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3">
            <Check className="mt-0.5 size-5 shrink-0 text-brand-700" strokeWidth={2.5} aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
        {plan.limitations?.map((limitation) => (
          <li key={limitation} className="flex gap-3 text-muted">
            <Minus className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <span>{limitation}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function Pricing() {
  return (
    <Section id="planos" labelledBy="planos-titulo" tone="mist">
      <SectionHeading
        id="planos-titulo"
        title="Comece grátis. Passe para um plano superior quando precisar."
        description="Todos os planos incluem páginas responsivas e a possibilidade de editar a página sempre que quiser."
      />
      <div className="mt-12 grid divide-y divide-line border-y border-line lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {PLAN_ORDER.map((id) => (
          <PlanColumn key={id} plan={PLANS[id]} />
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        Os custos de registo e renovação de domínios personalizados são suportados pelo cliente.
      </p>
    </Section>
  );
}
