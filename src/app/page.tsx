import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";

export const metadata: Metadata = { title: "Política de privacidade", robots: { index: false } };

// TODO(antes da Fase 2 ir para produção): substituir pelo texto final, revisto por um profissional.
export default function PrivacyPage() {
  return <LegalPlaceholder title="Política de privacidade" />;
}
