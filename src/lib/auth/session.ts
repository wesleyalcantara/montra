import "server-only";
import { redirect } from "next/navigation";
import { routes } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
}

/**
 * Lê a sessão no servidor. Usa getClaims(), que valida a assinatura do token:
 * nunca confiar em getSession() ou nos cookies sem validação.
 * Lê cookies, por isso tem de ser chamada dentro de <Suspense> (Cache Components).
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}

/** Garante sessão iniciada; caso contrário, redireciona para a página de entrada. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(routes.signIn);
  return user;
}
