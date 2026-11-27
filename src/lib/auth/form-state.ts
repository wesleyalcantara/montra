export interface FormState {
  status: "idle" | "error" | "success";
  /** Mensagem geral (erro ou confirmação) mostrada por cima do botão. */
  message?: string;
  /** Erros por campo (nome do campo -> mensagens). */
  fieldErrors?: Record<string, string[] | undefined>;
  /** Email a repor no campo depois de um erro (nunca se devolve a palavra-passe). */
  email?: string;
}

export const initialFormState: FormState = { status: "idle" };
