import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";

export const metadata: Metadata = { title: "Termos e condições", robots: { index: false } };

// TODO(antes do lançamento): substituir pelo texto final, revisto por um profissional.
export default function TermsPage() {
  return <LegalPlaceholder title="Termos e condições" />;
}
