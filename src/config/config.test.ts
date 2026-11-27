import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { buildConfigSql } from "../../scripts/config-sql";
import { slugify } from "../lib/slug";
import { BUSINESS_CATEGORIES } from "./categories";
import { PLAN_ORDER, PLANS, formatMonthlyPrice } from "./plans";
import { RESERVED_SLUGS, isReservedSlug } from "./reserved-slugs";
import { siteConfig } from "./site";
import { TEMPLATES } from "./templates";

describe("planos", () => {
  it("têm os preços e limites do enunciado", () => {
    assert.deepEqual(PLAN_ORDER, ["free", "essential", "professional"]);
    assert.deepEqual(PLAN_ORDER.map((id) => PLANS[id].priceMonthlyCents), [0, 399, 699]);
    assert.deepEqual(PLAN_ORDER.map((id) => PLANS[id].limits.maxPhotos), [5, 15, 40]);
  });

  it("cada plano inclui o anterior (mais fotografias, nunca menos permissões)", () => {
    const [free, essential, professional] = PLAN_ORDER.map((id) => PLANS[id].limits);
    assert.ok(free.maxPhotos < essential.maxPhotos && essential.maxPhotos < professional.maxPhotos);
    for (const key of ["removeBranding", "colorCustomization", "sectionCustomization", "extraContactButtons"] as const) {
      assert.ok(!free[key] && essential[key] && professional[key], key);
    }
    assert.ok(!free.customDomain && !essential.customDomain && professional.customDomain);
    assert.ok(!free.extraSections && !essential.extraSections && professional.extraSections);
  });

  it("o texto mostrado no site usa os mesmos números dos limites", () => {
    for (const id of PLAN_ORDER) {
      const photos = PLANS[id].features.find((feature) => feature.includes("fotografias"));
      assert.ok(photos?.includes(String(PLANS[id].limits.maxPhotos)), `${id}: ${photos}`);
    }
  });

  it("formata preços em euros (pt-PT)", () => {
    assert.match(formatMonthlyPrice(399), /^3,99\s€$/);
    assert.match(formatMonthlyPrice(0), /^0\s€$/);
  });
});

describe("modelos e categorias", () => {
  it("há 5 modelos únicos, 2 deles gratuitos", () => {
    assert.equal(TEMPLATES.length, 5);
    assert.equal(new Set(TEMPLATES.map((t) => t.id)).size, 5);
    assert.equal(TEMPLATES.filter((t) => t.tier === "free").length, 2);
  });

  it("há 12 categorias com ids em formato de endereço", () => {
    assert.equal(BUSINESS_CATEGORIES.length, 12);
    for (const category of BUSINESS_CATEGORIES) assert.match(category.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});

describe("endereços reservados", () => {
  it("estão ordenados, sem repetidos e em formato válido", () => {
    assert.deepEqual([...RESERVED_SLUGS], [...new Set(RESERVED_SLUGS)].sort());
    for (const slug of RESERVED_SLUGS) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, slug);
  });

  it("incluem a marca e ignoram maiúsculas", () => {
    assert.ok(isReservedSlug(slugify(siteConfig.name)));
    assert.ok(isReservedSlug("Painel"));
    assert.ok(!isReservedSlug("barbearia-da-ana"));
  });

  it("cobrem todas as rotas de topo de src/app (evita colisões com páginas de negócios)", () => {
    const appDir = join(process.cwd(), "src/app");
    const segments = new Set<string>();
    const metadataFiles = new Set(["icon", "robots", "sitemap", "favicon", "manifest", "opengraph-image", "twitter-image"]);

    const walk = (dir: string, isRoot: boolean) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const name = entry.name;
        if (entry.isDirectory()) {
          if (name.startsWith("(")) walk(join(dir, name), isRoot); // grupos de rotas não contam como segmento
          else if (!name.startsWith("_") && !name.startsWith("@") && !name.startsWith("[") && isRoot) segments.add(name);
        } else if (isRoot) {
          const base = name.replace(/\.[^.]+$/, "");
          if (metadataFiles.has(base)) segments.add(base);
        }
      }
    };
    walk(appDir, true);

    assert.ok(segments.size >= 8, "a análise das pastas de src/app falhou");
    const missing = [...segments].filter((segment) => !isReservedSlug(segment));
    assert.deepEqual(missing, [], `Rotas por reservar em src/config/reserved-slugs.ts: ${missing.join(", ")}`);
  });
});

describe("SQL de configuração", () => {
  it("supabase/seed/config.sql está sincronizado com src/config (npm run db:config)", () => {
    const committed = readFileSync(join(process.cwd(), "supabase/seed/config.sql"), "utf8");
    assert.equal(committed, buildConfigSql());
  });
});
