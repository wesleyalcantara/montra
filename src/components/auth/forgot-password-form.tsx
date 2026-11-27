"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { forgotPasswordAction } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/auth/form-state";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, initialFormState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <FormMessage status="success" message={state.message} />
        <p className="text-muted">Não chegou nada? Veja a pasta de spam e confirme que escreveu o email certo.</p>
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
      {state.status === "error" ? <FormMessage status="error" message={state.message} /> : null}
      <SubmitButton size="lg" className="w-full" pendingLabel="A enviar…">
        Enviar instruções
      </SubmitButton>
    </form>
  );
}
