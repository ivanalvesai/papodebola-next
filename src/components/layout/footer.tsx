import Link from "next/link";
import { TOURNAMENTS, SPORTS } from "@/lib/config";
import { getEditableText } from "@/components/editable";

const T = TOURNAMENTS;

// Campeonatos em destaque no rodapé (links internos pros silos).
const FOOTER_CHAMPS = [
  { label: "Copa do Mundo 2026", href: "/futebol/copa-do-mundo" },
  { label: "Copa do Mundo Feminina 2027", href: "/futebol/copa-do-mundo-feminina" },
  { label: T.BRASILEIRAO_A.name, href: `/futebol/${T.BRASILEIRAO_A.slug}` },
  { label: T.BRASILEIRAO_B.name, href: `/futebol/${T.BRASILEIRAO_B.slug}` },
  { label: T.COPA_DO_BRASIL.name, href: `/futebol/${T.COPA_DO_BRASIL.slug}` },
  { label: T.LIBERTADORES.name, href: `/futebol/${T.LIBERTADORES.slug}` },
  { label: T.CHAMPIONS.name, href: `/futebol/${T.CHAMPIONS.slug}` },
];

const FOOTER_LINKS = [
  { label: "Notícias", href: "/noticias" },
  { label: "Jogos de Hoje", href: "/jogos-de-hoje" },
  { label: "Ao Vivo", href: "/ao-vivo" },
  { label: "Seleção Brasileira", href: "/futebol/selecao-brasileira" },
];

const FOOTER_INSTITUTIONAL = [
  { label: "Sobre", href: "/sobre" },
  { label: "Contato", href: "/contato" },
  { label: "Política de Privacidade", href: "/politica-de-privacidade" },
  { label: "Termos de Uso", href: "/termos-de-uso" },
];

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="text-sm font-semibold mb-3 uppercase tracking-wide">{title}</p>
      <ul className="space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-text-muted hover:text-white transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function Footer() {
  const sportLinks = SPORTS.map((s) => ({ label: s.name, href: s.href }));
  // Redes sociais: URLs editáveis no /cms (Configurações do site > Redes sociais).
  const [instagram, x, youtube] = await Promise.all([
    getEditableText("site.social.instagram").catch(() => ""),
    getEditableText("site.social.x").catch(() => ""),
    getEditableText("site.social.youtube").catch(() => ""),
  ]);
  const social = [
    { label: "Instagram", href: instagram },
    { label: "X (Twitter)", href: x },
    { label: "YouTube", href: youtube },
  ].filter((l) => l.href);

  return (
    <footer className="bg-footer-bg text-text-inverse mt-auto">
      <div className="mx-auto max-w-[1240px] px-4 py-10">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <p className="text-lg font-bold mb-2">Papo de Bola</p>
            <p className="text-sm text-text-muted leading-relaxed">
              Portal de futebol brasileiro e mundial com notícias, placares,
              classificações e muito mais.
            </p>
            {social.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold">Siga o Papo de Bola</p>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {social.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer me"
                        className="text-text-muted transition-colors hover:text-white hover:underline"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <FooterColumn title="Campeonatos" links={FOOTER_CHAMPS} />
          <FooterColumn title="Esportes" links={sportLinks} />
          <FooterColumn title="Links" links={FOOTER_LINKS} />
          <FooterColumn title="Institucional" links={FOOTER_INSTITUTIONAL} />
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 text-center text-sm text-text-muted">
          &copy; 2004&ndash;{new Date().getFullYear()} Papo de Bola. Todos os direitos
          reservados.
        </div>
      </div>
    </footer>
  );
}
