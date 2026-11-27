import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeNextPath } from "./safe-redirect";

describe("safeNextPath", () => {
  it("aceita caminhos internos", () => {
    assert.equal(safeNextPath("/painel"), "/painel");
    assert.equal(safeNextPath("/painel/negocio?x=1#topo"), "/painel/negocio?x=1#topo");
  });

  it("usa o valor por defeito quando falta ou está vazio", () => {
    assert.equal(safeNextPath(null), "/painel");
    assert.equal(safeNextPath(undefined), "/painel");
    assert.equal(safeNextPath(""), "/painel");
    assert.equal(safeNextPath("", "/"), "/");
  });

  it("rejeita URLs absolutos e esquemas perigosos", () => {
    for (const value of [
      "https://evil.com",
      "http://evil.com/painel",
      "javascript:alert(1)",
      "data:text/html,<script>",
      "evil.com",
      "painel",
    ]) {
      assert.equal(safeNextPath(value), "/painel", value);
    }
  });

  it("rejeita redirecionamentos para outro anfitrião ('//', '/\\')", () => {
    for (const value of ["//evil.com", "///evil.com", "/\\evil.com", "/\\/evil.com", "/..//evil.com", "/./\\evil.com"]) {
      assert.equal(safeNextPath(value), "/painel", value);
    }
  });

  it("rejeita caracteres de controlo e valores demasiado longos", () => {
    assert.equal(safeNextPath("/painel\n"), "/painel");
    assert.equal(safeNextPath("/pai\tnel"), "/painel");
    assert.equal(safeNextPath(`/${"a".repeat(300)}`), "/painel");
  });

  it("mantém %2F codificado (continua a ser um caminho do próprio site)", () => {
    assert.equal(safeNextPath("/%2F%2Fevil.com"), "/%2F%2Fevil.com");
  });
});
