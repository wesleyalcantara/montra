import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { routes } from "@/config/site";
import { safeNextPath } from "@/lib/auth/safe-redirect";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_TYPES: readonly EmailOtpType[] = ["email", "recovery"];

const isAllowedType = (value: string | null): value is EmailOtpType =>
  value !== null && (ALLOWED_TYPES as readonly string[]).includes(value);

/**
 * Destino das ligações enviadas por email (confirmação de conta e recuperação de palavra-passe).
 * O modelo de email do Supabase tem de apontar para:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email   (confirmar conta)
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery (recuperar palavra-passe)
 * Funciona noutro dispositivo ou browser (não depende de cookies do pedido original).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const type = params.get("type");

  if (tokenHash && isAllowedType(type) && isSupabaseConfigured()) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      // Na recuperação o destino é sempre o formulário da nova palavra-passe.
      redirect(type === "recovery" ? routes.resetPassword : safeNextPath(params.get("next"), routes.panel));
    }
  }

  redirect(routes.authError);
}
