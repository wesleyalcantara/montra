/**
 * Configuração central da plataforma.
 * Alterar aqui muda o nome, o domínio de exemplo, os contactos e os dados legais em todo o site.
 */

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export const siteConfig = {
  /** Nome da marca. */
  name: "Montra",
  tagline: "Crie o site do seu negócio em poucos minutos.",
  description:
    "Crie e publique uma página profissional para o seu negócio em poucos minutos. Sem programação, sem complicações e sem precisar contratar um profissional.",
  /** URL do site (usado em metadados, robots e sitemap). */
  url: siteUrl,
  /** PROVISÓRIO: domínio usado nos exemplos de endereço público (ex.: montra.pt/nome-do-negocio). Substituir pelo domínio real. */
  publicHost: "montra.pt",
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  },
  /** Dados da entidade responsável. Só aparecem no rodapé se estiverem preenchidos. */
  legal: {
    entityName: process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || null,
    taxId: process.env.NEXT_PUBLIC_LEGAL_TAX_ID || null,
    address: process.env.NEXT_PUBLIC_LEGAL_ADDRESS || null,
  },
} as const;

export const routes = {
  home: "/",
  signIn: "/entrar",
  signUp: "/registar",
  forgotPassword: "/recuperar-palavra-passe",
  resetPassword: "/redefinir-palavra-passe",
  panel: "/painel",
  authError: "/auth/erro",
  terms: "/termos",
  privacy: "/privacidade",
} as const;

export const mainNav = [
  { label: "Como funciona", href: "/#como-funciona" },
  { label: "Modelos", href: "/#modelos" },
  { label: "Planos", href: "/#planos" },
  { label: "Perguntas frequentes", href: "/#perguntas" },
] as const;
