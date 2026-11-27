"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

interface MobileMenuProps {
  items: ReadonlyArray<{ readonly label: string; readonly href: string }>;
  signInHref: string;
  ctaHref: string;
  ctaLabel: string;
}

export function MobileMenu({ items, signInHref, ctaHref, ctaLabel }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        onClick={() => setOpen((value) => !value)}
        className="grid size-11 place-items-center rounded-control text-ink transition-colors hover:bg-mist"
      >
        {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-white px-5 pt-2 pb-6 shadow-float"
      >
        <nav aria-label="Menu principal">
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-control px-3 py-3.5 text-lg font-semibold hover:bg-mist"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={signInHref}
                onClick={() => setOpen(false)}
                className="block rounded-control px-3 py-3.5 text-lg font-semibold hover:bg-mist"
              >
                Entrar
              </Link>
            </li>
          </ul>
        </nav>
        <ButtonLink href={ctaHref} size="lg" className="mt-4 w-full" onClick={() => setOpen(false)}>
          {ctaLabel}
        </ButtonLink>
      </div>
    </div>
  );
}
