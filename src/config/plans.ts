/**
 * Fonte única de verdade dos planos: preços, limites e funcionalidades.
 *
 * - `limits` é o que o sistema tem de IMPOR (no servidor, nunca só na interface).
 * - `features` e `limitations` são texto de apresentação para o site.
 * Para mudar um preço ou um limite, edita-se apenas este ficheiro.
 */
import { TEMPLATES } from "./templates";

export type PlanId = "free" | "essential" | "professional";
export type TemplateAccess = "free" | "basic" | "all";
export type AnalyticsLevel = "none" | "basic" | "advanced";

export interface PlanLimits {
  maxPages: number;
  maxPhotos: number;
  templateAccess: TemplateAccess;
  customDomain: boolean;
  removeBranding: boolean;
  colorCustomization: boolean;
  sectionCustomization: boolean;
  extraContactButtons: boolean;
  extraSections: boolean;
  analytics: AnalyticsLevel;
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  /** Preço mensal em cêntimos (0 = gratuito). */
  priceMonthlyCents: number;
  summary: string;
  limits: PlanLimits;
  /** Plano cujas funcionalidades este inclui ("Tudo do plano X"). */
  inherits?: PlanId;
  features: string[];
  limitations?: string[];
}

/**
 * Nota: o enunciado só define "1 página" no plano Gratuito; os planos pagos herdam esse valor
 * ("tudo do plano gratuito"). Confirmar antes da Fase 3.
 */
const LIMITS = {
  free: {
    maxPages: 1,
    maxPhotos: 5,
    templateAccess: "free",
    customDomain: false,
    removeBranding: false,
    colorCustomization: false,
    sectionCustomization: false,
    extraContactButtons: false,
    extraSections: false,
    analytics: "none",
  },
  essential: {
    maxPages: 1,
    maxPhotos: 15,
    templateAccess: "basic",
    customDomain: false,
    removeBranding: true,
    colorCustomization: true,
    sectionCustomization: true,
    extraContactButtons: true,
    extraSections: false,
    analytics: "basic",
  },
  professional: {
    maxPages: 1,
    maxPhotos: 40,
    templateAccess: "all",
    customDomain: true,
    removeBranding: true,
    colorCustomization: true,
    sectionCustomization: true,
    extraContactButtons: true,
    extraSections: true,
    analytics: "advanced",
  },
} satisfies Record<PlanId, PlanLimits>;

const freeTemplateCount = TEMPLATES.filter((template) => template.tier === "free").length;
const pageLabel = (count: number) => `${count} ${count === 1 ? "página" : "páginas"}`;

export const PLAN_ORDER: readonly PlanId[] = ["free", "essential", "professional"];

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Gratuito",
    priceMonthlyCents: 0,
    summary: "Para experimentar e ter o seu negócio online sem custos.",
    limits: LIMITS.free,
    features: [
      `${pageLabel(LIMITS.free.maxPages)} para o seu negócio`,
      `${freeTemplateCount} modelos gratuitos`,
      `Até ${LIMITS.free.maxPhotos} fotografias e galeria de imagens`,
      "Telefone, WhatsApp e redes sociais",
      "Botão de contacto",
      "Endereço público no domínio da plataforma",
      "Layout responsivo, pronto para telemóvel",
      "Edição da página sempre que quiser",
    ],
    limitations: ["Marca da plataforma visível no rodapé", "Sem domínio personalizado"],
  },
  essential: {
    id: "essential",
    name: "Essencial",
    priceMonthlyCents: 399,
    summary: "Para uma imagem mais cuidada e sem a marca da plataforma.",
    limits: LIMITS.essential,
    inherits: "free",
    features: [
      "Todos os modelos básicos",
      `Até ${LIMITS.essential.maxPhotos} fotografias`,
      "Sem a marca da plataforma",
      "Personalização de cores",
      "Personalização de informações e secções",
      "Estatísticas básicas de visitas",
      "Botões de contacto adicionais",
    ],
  },
  professional: {
    id: "professional",
    name: "Profissional",
    priceMonthlyCents: 699,
    summary: "Para ter o seu próprio domínio e mais liberdade.",
    limits: LIMITS.professional,
    inherits: "essential",
    features: [
      "Domínio próprio personalizado",
      `Até ${LIMITS.professional.maxPhotos} fotografias`,
      "Todos os modelos disponíveis",
      "Estatísticas avançadas",
      "Possibilidade de adicionar mais secções",
      "Mais opções de personalização",
      "Prioridade em funcionalidades futuras",
    ],
  },
};

/** "3,99 €" / "0 €" (formato pt-PT). */
export function formatMonthlyPrice(cents: number): string {
  const euros = cents / 100;
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(euros) ? 0 : 2,
  }).format(euros);
}
