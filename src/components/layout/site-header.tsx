import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { mainNav, routes, siteConfig } from "@/config/site";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href={routes.home} aria-label={`${siteConfig.name}: página inicial`} className="rounded-control">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-control px-3.5 py-2 text-[0.9375rem] font-semibold text-muted transition-colors hover:bg-mist hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href={routes.signIn}
            className="hidden rounded-control px-3.5 py-2 text-[0.9375rem] font-semibold text-ink transition-colors hover:bg-mist lg:block"
          >
            Entrar
          </Link>
          <div className="hidden lg:block">
            <ButtonLink href={routes.signUp} size="sm">
              Criar o meu site
            </ButtonLink>
          </div>
          <MobileMenu
            items={mainNav}
            signInHref={routes.signIn}
            ctaHref={routes.signUp}
            ctaLabel="Criar o meu site gratuitamente"
          />
        </div>
      </Container>
    </header>
  );
}
