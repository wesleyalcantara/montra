import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slugify } from "./slug";

describe("slugify", () => {
  it("remove acentos e passa para minúsculas", () => {
    assert.equal(slugify("Café da Maria"), "cafe-da-maria");
    assert.equal(slugify("Ação & Coração"), "acao-coracao");
  });

  it("troca símbolos por hífens e apara as pontas", () => {
    assert.equal(slugify("  Barbearia & Cia!! "), "barbearia-cia");
  });

  it("limita o tamanho sem deixar hífen no fim", () => {
    const slug = slugify(`${"a".repeat(39)} bcdef`);
    assert.ok(slug.length <= 40);
    assert.ok(!slug.endsWith("-"));
  });

  it("devolve vazio quando não há letras nem números", () => {
    assert.equal(slugify("!!! ???"), "");
  });
});
