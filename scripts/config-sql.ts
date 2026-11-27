/**
 * Constrói o conteúdo de supabase/seed/config.sql a partir de src/config
 * (planos, modelos e endereços reservados). Função pura: usada pelo gerador e pelos testes.
 */
import { PLAN_ORDER, PLANS } from "../src/config/plans";
import { RESERVED_SLUGS } from "../src/config/reserved-slugs";
import { TEMPLATES } from "../src/config/templates";

const quote = (value: string) => `'${value.replace(/'/g, "''")}'`;
const list = (values: readonly string[]) => values.map(quote).join(", ");

export function buildConfigSql(): string {
  const planRows = PLAN_ORDER.map((id, index) => {
    const plan = PLANS[id];
    const limits = quote(JSON.stringify(plan.limits));
    return `  (${quote(plan.id)}, ${quote(plan.name)}, ${plan.priceMonthlyCents}, ${limits}::jsonb, ${index}, true)`;
  });
  const templateRows = TEMPLATES.map(
    (template, index) =>
      `  (${quote(template.id)}, ${quote(template.name)}, ${quote(template.tier)}, ${index}, true)`,
  );
  const slugRows = RESERVED_SLUGS.map((slug) => `  (${quote(slug)})`);

  return `-- ============================================================================
-- GERADO por \`npm run db:config\` a partir de src/config. NÃO editar à mão.
-- Idempotente: corre-se de novo sempre que planos, modelos ou endereços reservados mudarem.
-- Deve ser executado depois das migrações (supabase/migrations) e antes do primeiro registo.
-- ============================================================================
begin;

-- Planos
insert into public.plans (id, name, price_monthly_cents, limits, sort_order, is_active) values
${planRows.join(",\n")}
on conflict (id) do update set
  name = excluded.name,
  price_monthly_cents = excluded.price_monthly_cents,
  limits = excluded.limits,
  sort_order = excluded.sort_order,
  is_active = true;
-- Planos que já não existem na configuração ficam inativos (as subscrições antigas mantêm-se válidas).
update public.plans set is_active = false where id not in (${list(PLAN_ORDER)});

-- Modelos
insert into public.templates (id, name, tier, sort_order, is_active) values
${templateRows.join(",\n")}
on conflict (id) do update set
  name = excluded.name,
  tier = excluded.tier,
  sort_order = excluded.sort_order,
  is_active = true;
update public.templates set is_active = false where id not in (${list(TEMPLATES.map((t) => t.id))});

-- Endereços reservados
insert into public.reserved_slugs (slug) values
${slugRows.join(",\n")}
on conflict (slug) do nothing;
delete from public.reserved_slugs where slug not in (${list(RESERVED_SLUGS)});

commit;
`;
}
