import { z } from "zod";

const MAX_PASSWORD_BYTES = 72; // limite do bcrypt usado pelo Supabase

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Indique o seu email.")
  .max(254, "O email é demasiado longo.")
  .pipe(z.email("Indique um email válido."));

export const newPasswordSchema = z
  .string()
  .min(8, "A palavra-passe deve ter pelo menos 8 caracteres.")
  .refine((value) => new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES, {
    message: "A palavra-passe é demasiado longa.",
  })
  .refine((value) => value.trim().length > 0, { message: "A palavra-passe não pode ser só espaços." });

export const signUpSchema = z.object({ email: emailSchema, password: newPasswordSchema });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Indique a sua palavra-passe.").max(200),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({ password: newPasswordSchema, confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As palavras-passe não coincidem.",
    path: ["confirmPassword"],
  });
