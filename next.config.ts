import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Modelo de renderização recomendado pelo Next.js 16 (ligado pelo create-next-app):
  // páginas pré-renderizadas + partes dinâmicas em streaming.
  // Regra prática: não usar new Date(), Math.random() ou crypto.randomUUID()
  // em componentes de servidor pré-renderizados (o build falha).
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Tailwind CSS v4 através do loader do Turbopack (gerado pelo create-next-app).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
