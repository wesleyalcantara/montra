import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { mainNav, routes, siteConfig } from "@/config/site";

interface FooterLink {
  readonly label: string;
  readonly href: string;
}

function FooterColumn({ title, links, children }: { title: string; links: readonly FooterLink[]; children?: ReactNode }) {
  return (
    <div>
      <p className="text-sm font-bold">{title}</p>
      <ul className="mt-4 space-y-2.5 text-[0.9375rem] text-muted">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="transition-colors hover:text-ink">
              {link.label}
            </Link>
          </li>
        ))}
        {children}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const { contact, legal } = siteConfig;
  // O ano não é calculado aqui: new Date() não é permitido em componentes pré-renderizados (Cache Components).
  const legalLines = [legal.taxId ? `NIF ${legal.taxId}` : null, legal.address].filter(
    (line): line is string => Boolean(line),
  );

  return (
    <footer className="border-t border-line bg-mist">
      <Container className="py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[34ch] text-sm text-muted">
              Páginas profissionais para pequenos negócios e profissionais independentes.
            </p>
          </div>
          <FooterColumn title="Plataforma" links={mainNav.slice(0, 3)} />
          <FooterColumn title="Ajuda" links={[mainNav[3]]}>
            {contact.email ? (
              <li>
                <a href={`mailto:${contact.email}`} className="transition-colors hover:text-ink">
                  {contact.email}
                </a>
              </li>
            ) : null}
          </FooterColumn>
          <FooterColumn
            title="Legal"
            links={[
              { label: "Termos e condições", href: routes.terms },
              { label: "Política de privacidade", href: routes.privacy },
            ]}
          />
        </div>
        <div className="mt-12 border-t border-line pt-6 text-sm text-muted">
          <p>© {legal.entityName ?? siteConfig.name}. Todos os direitos reservados.</p>
          {legalLines.map((line) => (
            <p key={line} className="mt-1">
              {line}
            </p>
          ))}
        </div>
      </Container>
    </footer>
  );
}
