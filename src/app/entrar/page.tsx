import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { TextLink } from "@/components/ui/text-link";
import { routes } from "@/config/site";

export const metadata: Metadata = { title: "Entrar", robots: { index: false, follow: false } };

export default function SignInPage() {
  return (
    <AuthShell
      title="Entrar"
      description="Aceda ao painel do seu negócio."
      footer={
        <>
          Ainda não tem conta? <TextLink href={routes.signUp}>Criar conta</TextLink>
        </>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
