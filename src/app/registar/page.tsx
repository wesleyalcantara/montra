import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { TextLink } from "@/components/ui/text-link";
import { routes } from "@/config/site";

export const metadata: Metadata = { title: "Criar conta", robots: { index: false, follow: false } };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Crie a sua conta"
      description="Comece grátis. Só precisa de um email e de uma palavra-passe."
      footer={
        <>
          Já tem conta? <TextLink href={routes.signIn}>Entrar</TextLink>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
