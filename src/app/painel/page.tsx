import type { Metadata } from "next";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { signOutAction } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };

// Provisório: o painel completo (negócio, modelos, estado da página) chega na Fase 3.
async function PanelContent() {
  const user = await requireUser();
  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">O seu painel</h1>
      <p className="mt-3 text-lg text-muted">Sessão iniciada{user.email ? ` como ${user.email}` : ""}.</p>
      <p className="mt-6 text-muted">A criação e a gestão da página do seu negócio chegam na próxima fase.</p>
      <form action={signOutAction} className="mt-8">
        <Button type="submit" variant="secondary">
          Sair
        </Button>
      </form>
    </div>
  );
}

export default function PanelPage() {
  return (
    <Container className="py-14 sm:py-20">
      <Suspense fallback={<p className="text-muted">A carregar…</p>}>
        <PanelContent />
      </Suspense>
    </Container>
  );
}
