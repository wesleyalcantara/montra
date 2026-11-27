import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";

interface FieldProps extends Omit<ComponentProps<"input">, "name"> {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  /** Conteúdo à direita da etiqueta (ex.: "Esqueceu-se?"). */
  labelAside?: ReactNode;
}

/** Campo de formulário acessível: etiqueta, ajuda e erro ligados ao input. */
export function Field({ name, label, error, hint, labelAside, className, ...props }: FieldProps) {
  const id = props.id ?? name;
  // Com erro, o erro substitui a dica (evita repetir a mesma informação).
  const describedBy = error ? `${id}-erro` : hint ? `${id}-ajuda` : undefined;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      <Input
        {...props}
        id={id}
        name={name}
        className={cn("mt-2", error && "border-danger-700")}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {hint && !error ? (
        <p id={`${id}-ajuda`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-erro`} className="mt-2 text-sm font-medium text-danger-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
