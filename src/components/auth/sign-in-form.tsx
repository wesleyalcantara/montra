"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextLink } from "@/components/ui/text-link";
import { routes } from "@/config/site";
import { signInAction } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/auth/form-state";

export function SignInForm() {
  const [state, formAction] = useActionState(signInAction, initialFormState);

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
        autoComplete="current-password"
        error={state.fieldErrors?.password?.[0]}
        labelAside={
          <TextLink href={routes.forgotPassword} className="text-sm">
            Esqueceu-se?
          </TextLink>
        }
        required
      />
      {state.status === "error" ? <FormMessage status="error" message={state.message} /> : null}
      <SubmitButton size="lg" className="w-full" pendingLabel="A entrar…">
        Entrar
      </SubmitButton>
    </form>
  );
}
