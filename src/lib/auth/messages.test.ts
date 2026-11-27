import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { authErrorMessage } from "./messages";

describe("authErrorMessage", () => {
  it("não distingue 'email inexistente' de 'palavra-passe errada'", () => {
    assert.equal(authErrorMessage({ code: "invalid_credentials" }), "Email ou palavra-passe incorretos.");
  });

  it("explica o limite de pedidos", () => {
    assert.match(authErrorMessage({ code: "over_email_send_rate_limit" }), /Demasiadas tentativas/);
    assert.match(authErrorMessage({ status: 429 }), /Demasiadas tentativas/);
  });

  it("usa uma mensagem genérica para erros desconhecidos (sem expor detalhes internos)", () => {
    const message = authErrorMessage({ code: "algo_inesperado", status: 500 });
    assert.match(message, /Não foi possível concluir o pedido/);
  });
});
