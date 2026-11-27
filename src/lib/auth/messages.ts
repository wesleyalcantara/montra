/** Traduz erros do Supabase Auth em mensagens claras, sem revelar se um email existe. */
export function authErrorMessage(error: { code?: string; status?: number }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Email ou palavra-passe incorretos.";
    case "email_not_confirmed":
      return "Ainda não confirmou o seu email. Abra a mensagem que lhe enviámos e clique na ligação.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
    case "over_sms_send_rate_limit":
      return "Demasiadas tentativas. Aguarde alguns minutos e tente novamente.";
    case "weak_password":
      return "Escolha uma palavra-passe mais forte.";
    case "same_password":
      return "A nova palavra-passe tem de ser diferente da anterior.";
    case "session_not_found":
    case "session_expired":
    case "bad_jwt":
      return "A sessão expirou. Peça uma nova ligação de recuperação.";
    default:
      return error.status === 429
        ? "Demasiadas tentativas. Aguarde alguns minutos e tente novamente."
        : "Não foi possível concluir o pedido. Tente novamente dentro de instantes.";
  }
}

export const SERVICE_UNAVAILABLE_MESSAGE =
  "O serviço de contas não está disponível neste momento. Tente novamente mais tarde.";
