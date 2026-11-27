import { PLANS, formatMonthlyPrice } from "@/config/plans";
import { TEMPLATES } from "@/config/templates";

export interface FaqItem {
  question: string;
  answer: string;
}

const freeTemplates = TEMPLATES.filter((template) => template.tier === "free").length;

/** Os números vêm da configuração central, para o texto nunca contradizer os limites reais. */
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Preciso de saber programar ou de ter conhecimentos de design?",
    answer:
      "Não. Escolha o tipo de negócio e um modelo, preencha algumas informações e adicione fotografias. A plataforma trata do layout, da otimização das imagens e da publicação.",
  },
  {
    question: "Quanto tempo demora a criar a página?",
    answer:
      "A ideia é que consiga criar e publicar uma página profissional em menos de 5 minutos, mesmo sem experiência com tecnologia.",
  },
  {
    question: "O plano gratuito é mesmo gratuito?",
    answer: `Sim. Custa ${formatMonthlyPrice(PLANS.free.priceMonthlyCents)} por mês e inclui uma página, ${freeTemplates} modelos, até ${PLANS.free.limits.maxPhotos} fotografias e um endereço público no domínio da plataforma. A marca da plataforma aparece no rodapé da página.`,
  },
  {
    question: "Que informações posso mostrar na página?",
    answer:
      "Nome, apresentação, história, serviços, morada, mapa, horário, telefone, WhatsApp, redes sociais e galeria de fotografias. Se quiser, pode ativar um formulário de contacto. Só o nome do negócio é obrigatório, pode escolher o que mostrar publicamente e as secções vazias não aparecem.",
  },
  {
    question: "Posso usar o meu próprio domínio?",
    answer: `Sim, no plano ${PLANS.professional.name}. Os custos de registo e renovação do domínio são suportados pelo cliente.`,
  },
  {
    question: "Posso alterar a página depois de publicada?",
    answer:
      "Sim. Pode editar a informação, as fotografias e as cores (conforme o plano), despublicar a página e voltar a publicá-la, sem criar uma página nova.",
  },
  {
    question: "A página funciona bem no telemóvel?",
    answer:
      "Sim. Todos os modelos são responsivos e, antes de publicar, pode ver a pré-visualização em formato de computador e de telemóvel.",
  },
  {
    question: "Que formatos de imagem posso usar?",
    answer:
      "JPG, JPEG, PNG e WebP. As imagens são redimensionadas e otimizadas automaticamente para a página carregar depressa.",
  },
];
