"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { resetPasswordAction } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/auth/form-state";

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPasswordAction, initialFormState);

  return (
    <form action={formAction} noValidate className="space-y-5">
      <Field
        label="Nova palavra-passe"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="Pelo menos 8 caracteres."
        error={state.fieldErrors?.password?.[0]}
        required
      />
      <Field
        label="Repita a palavra-passe"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={state.fieldErrors?.confirmPassword?.[0]}
        required
      />
      {state.status === "error" ? <FormMessage status="error" message={state.message} /> : null}
      <SubmitButton size="lg" className="w-full" pendingLabel="A guardar…">
        Guardar palavra-passe
      </SubmitButton>
    </form>
  );
}
