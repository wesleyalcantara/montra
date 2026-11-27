"use client";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-24">
      <div className="max-w-md">
        <h1 className="text-4xl font-extrabold tracking-[-0.03em]">Algo correu mal</h1>
        <p className="mt-3 text-lg text-muted">
          Não foi possível mostrar esta página. Tente novamente; se o problema continuar, volte mais tarde.
        </p>
        <Button className="mt-8" onClick={() => reset()}>
          Tentar novamente
        </Button>
      </div>
    </Container>
  );
}
