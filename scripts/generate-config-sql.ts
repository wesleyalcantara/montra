/**
 * Gera supabase/seed/config.sql a partir de src/config (planos, modelos e endereços reservados).
 *
 *   npm run db:config            escreve o ficheiro
 *   npm run db:check             falha se o ficheiro commitado estiver desatualizado
 *
 * O SQL é idempotente: corre-se no SQL Editor do Supabase sempre que a configuração mudar.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { PLANS } from "../src/config/plans";
import { RESERVED_SLUGS } from "../src/config/reserved-slugs";
import { TEMPLATES } from "../src/config/templates";
import { buildConfigSql } from "./config-sql";

const OUTPUT = resolve(process.cwd(), "supabase/seed/config.sql");
const sql = buildConfigSql();

if (process.argv.includes("--check")) {
  const current = existsSync(OUTPUT) ? readFileSync(OUTPUT, "utf8") : "";
  if (current !== sql) {
    console.error("supabase/seed/config.sql está desatualizado. Corra: npm run db:config");
    process.exit(1);
  }
  console.log("supabase/seed/config.sql está atualizado.");
} else {
  mkdirSync(dirname(OUTPUT), { recursive: true });
  writeFileSync(OUTPUT, sql);
  console.log(
    `Escrito ${OUTPUT} (${Object.keys(PLANS).length} planos, ${TEMPLATES.length} modelos, ${RESERVED_SLUGS.length} endereços reservados).`,
  );
}
