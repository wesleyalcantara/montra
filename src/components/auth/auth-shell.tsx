import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

interface AuthShellProps {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{title}</h1>
        {description ? <p className="mt-3 text-lg text-muted">{description}</p> : null}
        <div className="mt-8">{children}</div>
        {footer ? <p className="mt-8 text-[0.9375rem] text-muted">{footer}</p> : null}
      </div>
    </Container>
  );
}
