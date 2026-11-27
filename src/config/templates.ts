/**
 * Catálogo de modelos. Cada modelo será um componente reutilizável que recebe os dados do
 * utilizador (Fase 5). Aqui ficam só os metadados e o escalão de acesso.
 *
 * Escalões (assunção a confirmar): "free" = incluído no plano Gratuito; "basic" = a partir do
 * plano Essencial; "premium" = só no plano Profissional (ainda não há modelos premium).
 */
export type TemplateId = "minimalista" | "elegante" | "comercial" | "criativo" | "simples";
export type TemplateTier = "free" | "basic" | "premium";

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  description: string;
  tier: TemplateTier;
}

export const TEMPLATES: readonly TemplateDefinition[] = [
  {
    id: "minimalista",
    name: "Moderno e minimalista",
    description: "Muito espaço, tipografia limpa e foco no essencial.",
    tier: "free",
  },
  {
    id: "elegante",
    name: "Elegante e sofisticado",
    description: "Tons escuros e detalhes refinados para uma imagem cuidada.",
    tier: "basic",
  },
  {
    id: "comercial",
    name: "Comercial e empresarial",
    description: "Estrutura clara e profissional para serviços e empresas.",
    tier: "basic",
  },
  {
    id: "criativo",
    name: "Criativo e visual",
    description: "Imagens em destaque e cores com personalidade.",
    tier: "basic",
  },
  {
    id: "simples",
    name: "Simples e direto",
    description: "Informação essencial e contactos à vista, sem rodeios.",
    tier: "free",
  },
];
