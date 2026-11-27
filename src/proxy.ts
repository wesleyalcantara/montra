import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/config/site";
import { getSupabaseEnv } from "@/lib/env";

const GUEST_ONLY_PATHS = new Set<string>([routes.signIn, routes.signUp]);

function isProtectedPath(pathname: string): boolean {
  return pathname === routes.panel || pathname.startsWith(`${routes.panel}/`);
}

/**
 * Renova a sessão (cookies) e faz redirecionamentos "otimistas":
 *  - sem sessão em rotas protegidas -> /entrar
 *  - com sessão em /entrar e /registar -> /painel
 * Isto NÃO substitui a verificação real em cada página (ver lib/auth/session.ts).
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const env = getSupabaseEnv();
  if (!env) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  let extraHeaders: Record<string, string> = {};

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        extraHeaders = headers;
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // IMPORTANTE: não pôr código entre createServerClient e getClaims().
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  const redirectTo = (target: string) => {
    const url = request.nextUrl.clone();
    url.pathname = target;
    url.search = "";
    const redirect = NextResponse.redirect(url);
    // Manter os cookies renovados e os cabeçalhos de cache também no redirecionamento.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    Object.entries(extraHeaders).forEach(([key, value]) => redirect.headers.set(key, value));
    return redirect;
  };

  if (!signedIn && isProtectedPath(pathname)) return redirectTo(routes.signIn);
  if (signedIn && GUEST_ONLY_PATHS.has(pathname)) return redirectTo(routes.panel);
  return response;
}
