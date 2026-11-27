import { slugify } from "../lib/slug";
import { siteConfig } from "./site";

/**
 * Endereços que nenhum negócio pode usar. Os endereços públicos vivem na raiz do site
 * (<domínio>/<endereço>), por isso qualquer rota de topo nova tem de ser acrescentada aqui:
 * um teste (npm test) verifica as pastas de src/app.
 *
 * Fonte única: o SQL é gerado a partir deste ficheiro (npm run db:config).
 */

/** Rotas da aplicação (pastas de topo em src/app e ficheiros especiais). */
const APP_ROUTES = [
  "entrar",
  "registar",
  "recuperar-palavra-passe",
  "redefinir-palavra-passe",
  "painel",
  "auth",
  "termos",
  "privacidade",
  "robots",
  "sitemap",
  "icon",
  "favicon",
];

/** Palavras que enganariam visitantes ou colidiriam com serviços e rotas futuras. */
const SENSITIVE_WORDS = [
  "admin",
  "administrador",
  "api",
  "app",
  "ajuda",
  "suporte",
  "conta",
  "contas",
  "contacto",
  "contactos",
  "perfil",
  "definicoes",
  "planos",
  "precos",
  "modelos",
  "blog",
  "sobre",
  "faq",
  "perguntas",
  "legal",
  "cookies",
  "pagamentos",
  "checkout",
  "billing",
  "stripe",
  "supabase",
  "vercel",
  "status",
  "health",
  "static",
  "assets",
  "public",
  "www",
  "mail",
  "email",
  "login",
  "logout",
  "signin",
  "signup",
  "register",
  "dashboard",
  "settings",
  "demo",
  "exemplo",
  "teste",
  "test",
  "root",
  "null",
  "undefined",
];

export const RESERVED_SLUGS: readonly string[] = [
  ...new Set([...APP_ROUTES, ...SENSITIVE_WORDS, slugify(siteConfig.name)].filter(Boolean)),
].sort();

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.includes(slug.toLowerCase());
}
