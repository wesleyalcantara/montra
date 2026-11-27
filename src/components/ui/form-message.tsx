import { cn } from "@/lib/cn";

interface FormMessageProps {
  status: "error" | "success";
  message?: string;
}

export function FormMessage({ status, message }: FormMessageProps) {
  if (!message) return null;
  const isError = status === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={cn(
        "rounded-control border px-4 py-3 text-[0.9375rem]",
        isError ? "border-danger-200 bg-danger-50 text-danger-700" : "border-brand-200 bg-brand-50 text-brand-800",
      )}
    >
      {message}
    </p>
  );
}
