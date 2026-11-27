/**
 * Aceita apenas caminhos internos do site ("/painel", "/painel?x=1").
 * Rejeita URLs absolutos, "//host", "/\host", caracteres de controlo e tentativas
 * que, depois de normalizadas ("/..//host"), apontariam para fora do site.
 */
export function safeNextPath(value: string | null | undefined, fallback = "/painel"): string {
  if (!value || value.length > 200) return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;

  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    const normalized = url.pathname + url.search + url.hash;
    return normalized.startsWith("//") ? fallback : normalized;
  } catch {
    return fallback;
  }
}
