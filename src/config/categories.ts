/** Categorias de negócio (etapa 1 da criação de página). */
export const BUSINESS_CATEGORIES = [
  { id: "restaurantes-cafes", label: "Restaurantes e cafés" },
  { id: "barbearias", label: "Barbearias" },
  { id: "cabeleireiros-estetica", label: "Cabeleireiros e estética" },
  { id: "construcao-remodelacao", label: "Construção e remodelação" },
  { id: "eletricistas", label: "Eletricistas" },
  { id: "canalizadores", label: "Canalizadores" },
  { id: "limpeza", label: "Empresas de limpeza" },
  { id: "fotografos", label: "Fotógrafos" },
  { id: "personal-trainers", label: "Personal trainers" },
  { id: "consultores", label: "Consultores" },
  { id: "alojamentos", label: "Alojamentos" },
  { id: "outros", label: "Outros serviços" },
] as const;

export type BusinessCategoryId = (typeof BUSINESS_CATEGORIES)[number]["id"];
