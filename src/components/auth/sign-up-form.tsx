"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextLink } from "@/components/ui/text-link";
import { routes } from "@/config/site";
import { signUpAction } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/auth/form-state";

export function SignUpForm() {
  const [state, formAction] = useActionState(signUpAction, initialFormState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <FormMessage status="success" message={state.message} />
        <p className="text-muted">Não encontra a mensagem? Veja também a pasta de spam.</p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-5">
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        defaultValue={state.email}
        error={state.fieldErrors?.email?.[0]}
        required
      />
      <Field
        label="Palavra-passe"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="Pelo menos 8 caracteres."
        error={state.fieldErrors?.password?.[0]}
        required
      />
      {state.status === "error" ? <FormMessage status="error" message={state.message} /> : null}
      <SubmitButton size="lg" className="w-full" pendingLabel="A criar conta…">
        Criar conta
      </SubmitButton>
      <p className="text-sm text-muted">
        Ao criar conta, aceita os <TextLink href={routes.terms}>Termos e condições</TextLink> e a{" "}
        <TextLink href={routes.privacy}>Política de privacidade</TextLink>.
      </p>
    </form>
  );
}
