/**
 * Verifica se o projeto Supabase está bem configurado.
 * Só lê (nunca cria nem altera dados), usa apenas a chave publishable e nunca a imprime.
 *
 *   npm run check:supabase
 *
 * Lê NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY do ambiente ou de .env.local.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PLAN_ORDER, PLANS } from "../src/config/plans";
import { TEMPLATES } from "../src/config/templates";

function loadEnvFile(file: string) {
  const path = resolve(process.cwd(), file);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (line.trimStart().startsWith("#")) continue;
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (!match) continue;
    const [, name, raw] = match;
    if (process.env[name] === undefined) process.env[name] = raw.replace(/^(['"])(.*)\1$/, "$2");
  }
}
loadEnvFile(".env.local");
loadEnvFile(".env");

type Level = "ok" | "falha" | "aviso";
const ICON: Record<Level, string> = { ok: "✔", falha: "✖", aviso: "!" };
const counts: Record<Level, number> = { ok: 0, falha: 0, aviso: 0 };

function report(level: Level, title: string, detail?: string) {
  counts[level] += 1;
  console.log(`${ICON[level]} ${title}`);
  if (detail) console.log(`    ${detail}`);
}

interface ApiResult {
  status: number;
  body: unknown;
}

function looksLikeServiceRole(key: string): boolean {
  const parts = key.split(".");
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as { role?: string };
    return payload.role === "service_role";
  } catch {
    return false;
  }
}

const stable = (value: unknown): string =>
  JSON.stringify(value, (_key, v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)))
      : v,
  );

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    report(
      "falha",
      "Variáveis em falta",
      "Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY em .env.local (ver docs/supabase-setup.md).",
    );
    return;
  }
  if (key.startsWith("sb_secret_") || looksLikeServiceRole(key)) {
    report(
      "falha",
      "A chave configurada é SECRETA",
      "Use a chave publishable (sb_publishable_...). Revogue esta chave secreta no painel do Supabase: deve ser tratada como exposta.",
    );
    return;
  }
  if (!key.startsWith("sb_publishable_")) {
    report("aviso", "A chave não tem o formato sb_publishable_...", "Confirme que copiou a chave publishable (botão Connect).");
  }

  const api = async (path: string, init: RequestInit = {}): Promise<ApiResult> => {
    const response = await fetch(`${url}${path}`, {
      ...init,
      headers: { apikey: key, "content-type": "application/json", ...init.headers },
      signal: AbortSignal.timeout(15_000),
    });
    const text = await response.text();
    let body: unknown = text;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      /* resposta que não é JSON: mantém-se o texto */
    }
    return { status: response.status, body };
  };

  const code = (result: ApiResult): string =>
    result.body && typeof result.body === "object" ? String((result.body as { code?: unknown }).code ?? "") : "";
  const tableMissing = (result: ApiResult) => result.status === 404 || ["PGRST205", "42P01"].includes(code(result));
  const denied = (result: ApiResult) => result.status === 401 || result.status === 403;

  // 1) O projeto responde?
  try {
    const health = await api("/auth/v1/health");
    if (health.status === 200) report("ok", "Projeto acessível");
    else report("falha", `O projeto respondeu HTTP ${health.status}`, "Confirme o URL e se o projeto não está em pausa (plano gratuito).");
  } catch (error) {
    const reason = error instanceof Error ? ((error.cause as { code?: string } | undefined)?.code ?? error.message) : String(error);
    report("falha", "Não foi possível ligar ao projeto", `${reason}. Confirme o URL, a rede e se o projeto não está em pausa.`);
    return;
  }

  // 2) Definições de autenticação
  const settings = await api("/auth/v1/settings");
  if (settings.status === 200 && settings.body && typeof settings.body === "object") {
    const s = settings.body as { mailer_autoconfirm?: boolean; disable_signup?: boolean; external?: { email?: boolean } };
    if (s.external?.email === false) report("falha", "Entrada com email e palavra-passe está desligada", "Authentication → Sign In / Providers → Email.");
    else report("ok", "Entrada com email e palavra-passe ligada");
    if (s.disable_signup) report("falha", "Os novos registos estão desativados", "Authentication → Sign In / Providers: ative os registos.");
    if (s.mailer_autoconfirm === true) {
      report("aviso", "Confirmação de email DESLIGADA", "Qualquer pessoa pode registar-se com emails que não controla. Ligue 'Confirm email'.");
    } else if (s.mailer_autoconfirm === false) {
      report("ok", "Confirmação de email ligada");
    }
  } else {
    report("aviso", "Não foi possível ler as definições de autenticação", `HTTP ${settings.status}`);
  }

  // 3) Planos (leitura pública) em linha com src/config/plans.ts
  const plans = await api("/rest/v1/plans?select=id,price_monthly_cents,limits&is_active=eq.true&order=sort_order");
  if (tableMissing(plans)) {
    report("falha", "Tabela plans inexistente", "Corra as migrações de supabase/migrations por ordem (docs/supabase-setup.md, ponto 3).");
  } else if (plans.status !== 200 || !Array.isArray(plans.body)) {
    report("falha", `Não foi possível ler os planos (HTTP ${plans.status})`, `Código: ${code(plans) || "n/d"}`);
  } else if (plans.body.length === 0) {
    report("falha", "Tabela plans vazia", "Falta correr supabase/seed/config.sql.");
  } else {
    const rows = plans.body as { id: string; price_monthly_cents: number; limits: unknown }[];
    const problems = PLAN_ORDER.filter((id) => {
      const row = rows.find((r) => r.id === id);
      return !row || row.price_monthly_cents !== PLANS[id].priceMonthlyCents || stable(row.limits) !== stable(PLANS[id].limits);
    });
    if (problems.length === 0) report("ok", `Planos (${rows.length}) em linha com src/config/plans.ts`);
    else report("aviso", `Planos diferentes da configuração: ${problems.join(", ")}`, "Corra npm run db:config e execute o supabase/seed/config.sql gerado.");
  }

  // 4) Modelos
  const templates = await api("/rest/v1/templates?select=id&is_active=eq.true");
  if (tableMissing(templates)) report("falha", "Tabela templates inexistente", "Corra as migrações.");
  else if (templates.status === 200 && Array.isArray(templates.body)) {
    const ids = (templates.body as { id: string }[]).map((t) => t.id).sort();
    const expected = TEMPLATES.map((t) => t.id).sort();
    if (stable(ids) === stable(expected)) report("ok", `Modelos (${ids.length}) em linha com src/config/templates.ts`);
    else report("aviso", "Modelos diferentes da configuração", "Corra npm run db:config e execute o supabase/seed/config.sql gerado.");
  } else report("falha", `Não foi possível ler os modelos (HTTP ${templates.status})`);

  // 5) Tabelas privadas: nada legível sem sessão
  const privateTables = ["businesses", "business_pages", "business_services", "business_images", "profiles", "subscriptions", "page_analytics", "reserved_slugs"];
  for (const table of privateTables) {
    const result = await api(`/rest/v1/${table}?select=*&limit=1`);
    if (tableMissing(result)) report("falha", `Tabela ${table} inexistente`, "Corra as migrações.");
    else if (denied(result)) report("ok", `${table}: sem acesso anónimo`);
    else if (result.status === 200 && Array.isArray(result.body) && result.body.length === 0) {
      report("aviso", `${table}: responde vazio ao visitante`, "A RLS protege, mas a migração de permissões devia ter retirado o acesso. Reveja 20261118120200_rls_permissions.sql.");
    } else if (result.status === 200) {
      report("falha", `${table}: DADOS PRIVADOS LEGÍVEIS SEM SESSÃO`, "Corra de imediato a migração 20261118120200_rls_permissions.sql.");
    } else report("aviso", `${table}: resposta inesperada (HTTP ${result.status})`, `Código: ${code(result) || "n/d"}`);
  }

  // 6) Função pública das páginas
  const publicPage = await api("/rest/v1/rpc/get_public_page", { method: "POST", body: JSON.stringify({ p_slug: "verificacao-inexistente" }) });
  if (publicPage.status === 200 && publicPage.body === null) report("ok", "get_public_page(): disponível e devolve vazio para páginas inexistentes");
  else if (publicPage.status === 404) report("falha", "Função get_public_page() inexistente", "Corra a migração 20261118120100_functions_triggers.sql.");
  else report("aviso", `get_public_page(): resposta inesperada (HTTP ${publicPage.status})`, `Código: ${code(publicPage) || "n/d"}`);

  // 7) Funções internas não podem estar expostas
  const internal = await api("/rest/v1/rpc/owner_plan_limits", { method: "POST", body: JSON.stringify({ p_user_id: "00000000-0000-0000-0000-000000000000" }) });
  if (denied(internal) || internal.status === 404) report("ok", "owner_plan_limits(): função interna não exposta");
  else if (internal.status === 200) report("falha", "owner_plan_limits() está exposta à API", "Reveja as permissões em 20261118120200_rls_permissions.sql.");
  else report("aviso", `owner_plan_limits(): resposta inesperada (HTTP ${internal.status})`);

  // 8) Bucket de imagens (verificação indireta)
  const bucket = await api("/storage/v1/object/public/business-images/__verificacao__.webp");
  const bucketText = typeof bucket.body === "string" ? bucket.body : JSON.stringify(bucket.body ?? "");
  if (/bucket not found/i.test(bucketText)) report("falha", "Bucket business-images inexistente", "Corra a migração 20261118120300_storage.sql.");
  else if (bucket.status === 404 || bucket.status === 400) report("ok", "Bucket business-images encontrado");
  else report("aviso", `Bucket business-images: resposta inesperada (HTTP ${bucket.status})`);
}

main()
  .catch((error: unknown) => {
    report("falha", "Erro inesperado na verificação", error instanceof Error ? error.message : String(error));
  })
  .finally(() => {
    console.log(`\n${counts.ok} ok, ${counts.aviso} avisos, ${counts.falha} falhas`);
    if (counts.falha === 0) {
      console.log("Falta testar à mão: registo com email real, confirmação, entrada e recuperação (docs/supabase-setup.md, ponto 7).");
    }
    process.exitCode = counts.falha > 0 ? 1 : 0;
  });
