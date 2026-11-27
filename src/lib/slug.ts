/**
 * Converte um nome de negócio num segmento de endereço.
 * Ex.: "Café da Maria" -> "cafe-da-maria".
 * A unicidade do endereço é verificada mais tarde, no servidor (Fase 5).
 */
export function slugify(input: string, maxLength = 40): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}
