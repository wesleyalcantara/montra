"use server";

import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { z } from "zod";
import { routes } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "./form-state";
import { SERVICE_UNAVAILABLE_MESSAGE, authErrorMessage } from "./messages";
import { forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema } from "./schemas";

const field = (formData: FormData, name: string): string => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

const invalid = (error: ZodError, email?: string): FormState => ({
  status: "error",
  message: "Verifique os campos assinalados.",
  fieldErrors: z.flattenError(error).fieldErrors,
  email,
});

const unavailable = (email?: string): FormState => ({
  status: "error",
  message: SERVICE_UNAVAILABLE_MESSAGE,
  email,
});

const failed = (error: { code?: string; status?: number }, email?: string): FormState => {
  // Regista só o código (sem dados pessoais) para diagnóstico.
  console.error("[auth] pedido recusado:", error.code ?? error.status ?? "desconhecido");
  return { status: "error", message: authErrorMessage(error), email };
};

export async function signUpAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const rawEmail = field(formData, "email");
  const parsed = signUpSchema.safeParse({ email: rawEmail, password: field(formData, "password") });
  if (!parsed.success) return invalid(parsed.error, rawEmail);
  if (!isSupabaseConfigured()) return unavailable(parsed.data.email);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  // Se o email já existir, responde-se como se tivesse corrido bem (não revela quem tem conta).
  if (error && error.code !== "user_already_exists") return failed(error, parsed.data.email);

  if (data?.session) redirect(routes.panel); // confirmação de email desligada no Supabase

  return {
    status: "success",
    message: `Enviámos uma mensagem para ${parsed.data.email}. Abra-a e clique na ligação para confirmar a conta.`,
    email: parsed.data.email,
  };
}

export async function signInAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const rawEmail = field(formData, "email");
  const parsed = signInSchema.safeParse({ email: rawEmail, password: field(formData, "password") });
  if (!parsed.success) return invalid(parsed.error, rawEmail);
  if (!isSupabaseConfigured()) return unavailable(parsed.data.email);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return failed(error, parsed.data.email);

  redirect(routes.panel);
}

export async function forgotPasswordAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const rawEmail = field(formData, "email");
  const parsed = forgotPasswordSchema.safeParse({ email: rawEmail });
  if (!parsed.success) return invalid(parsed.error, rawEmail);
  if (!isSupabaseConfigured()) return unavailable(parsed.data.email);

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email);

  // Só o limite de pedidos é mostrado; o resto responde igual para não revelar quem tem conta.
  if (error && (error.status === 429 || error.code?.includes("rate_limit"))) return failed(error, parsed.data.email);
  if (error) console.error("[auth] recuperação de palavra-passe:", error.code ?? error.status ?? "desconhecido");

  return {
    status: "success",
    message: "Se existir uma conta com este email, enviámos instruções para definir uma nova palavra-passe.",
    email: parsed.data.email,
  };
}

export async function resetPasswordAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: field(formData, "password"),
    confirmPassword: field(formData, "confirmPassword"),
  });
  if (!parsed.success) return invalid(parsed.error);
  if (!isSupabaseConfigured()) return unavailable();

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) {
    return { status: "error", message: "A ligação expirou. Peça uma nova ligação de recuperação." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return failed(error);

  redirect(routes.panel);
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect(routes.home);
}
