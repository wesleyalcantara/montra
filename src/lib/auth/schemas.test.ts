import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema } from "./schemas";

const messages = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message) ?? [];

describe("signUpSchema", () => {
  it("normaliza o email (espaços e maiúsculas)", () => {
    const result = signUpSchema.safeParse({ email: "  Ana@Example.COM ", password: "12345678" });
    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.email, "ana@example.com");
  });

  it("rejeita emails inválidos", () => {
    for (const email of ["", "ana", "ana@", "@example.com", "ana@example", "a b@example.com"]) {
      assert.equal(signUpSchema.safeParse({ email, password: "12345678" }).success, false, email);
    }
  });

  it("exige pelo menos 8 caracteres", () => {
    const result = signUpSchema.safeParse({ email: "ana@example.com", password: "1234567" });
    assert.equal(result.success, false);
    assert.ok(messages(result).some((m) => m.includes("8 caracteres")));
  });

  it("limita a palavra-passe a 72 bytes (limite do bcrypt)", () => {
    assert.equal(signUpSchema.safeParse({ email: "ana@example.com", password: "a".repeat(72) }).success, true);
    assert.equal(signUpSchema.safeParse({ email: "ana@example.com", password: "a".repeat(73) }).success, false);
    // 20 emojis = 20 caracteres mas 80 bytes
    assert.equal(signUpSchema.safeParse({ email: "ana@example.com", password: "😀".repeat(20) }).success, false);
  });

  it("rejeita palavras-passe só com espaços", () => {
    assert.equal(signUpSchema.safeParse({ email: "ana@example.com", password: "        " }).success, false);
  });
});

describe("signInSchema", () => {
  it("aceita palavras-passe curtas (contas antigas) mas não vazias", () => {
    assert.equal(signInSchema.safeParse({ email: "ana@example.com", password: "x" }).success, true);
    assert.equal(signInSchema.safeParse({ email: "ana@example.com", password: "" }).success, false);
  });
});

describe("forgotPasswordSchema", () => {
  it("só pede o email", () => {
    assert.equal(forgotPasswordSchema.safeParse({ email: "ana@example.com" }).success, true);
    assert.equal(forgotPasswordSchema.safeParse({ email: "nope" }).success, false);
  });
});

describe("resetPasswordSchema", () => {
  it("exige que as duas palavras-passe coincidam", () => {
    const result = resetPasswordSchema.safeParse({ password: "12345678", confirmPassword: "12345679" });
    assert.equal(result.success, false);
    if (!result.success) assert.deepEqual(result.error.issues[0]?.path, ["confirmPassword"]);
    assert.equal(resetPasswordSchema.safeParse({ password: "12345678", confirmPassword: "12345678" }).success, true);
  });
});
