import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { CalendarDays, Clock, MapPin, Radio } from "lucide-react";
import { jsonLd } from "@/lib/json-ld";
import { PageBreadcrumb } from "@/components/seo/page-breadcrumb";
import { TeamLogo } from "@/components/ui/team-logo";
import { GroupRow } from "@/components/world-cup/group-row";
import { NewsFeed } from "@/components/news/news-feed";
import { getArticles } from "@/lib/data/articles";
import { getWomensWorldCupGroups } from "@/lib/data/womens-world-cup";
import {
  WWC_GROUP_MATCHES,
  WWC_NAME,
  WWC_OG_IMAGE,
  WWC_PATH,
  WWC_TEAM_ID,
  wwcDateLabel,
  wwcFindMatchByPair,
  wwcLongDate,
  wwcMatchDateSlug,
  wwcMatchHasPage,
  wwcMatchHref,
  wwcMatchPairSlug,
  wwcVenueLabel,
} from "@/lib/womens-world-cup-2027";

// Página do jogo da Copa do Mundo Feminina 2027. Hoje é a prévia (data, estádio, grupo,
// classificação); quando a API cadastrar o jogo (`apiId` no calendário), entra o lance a lance
// na mesma URL. Só existe para confrontos com as duas seleções já definidas.
const CATEGORY = "Copa do Mundo Feminina";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.papodebola.com.br";

export const revalidate = 1800;

export function generateStaticParams() {
  return WWC_GROUP_MATCHES.filter(wwcMatchHasPage).map((m) => ({
    data: wwcMatchDateSlug(m),
    slug: wwcMatchPairSlug(m),
  }));
}

type Params = { params: Promise<{ data: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const m = wwcFindMatchByPair(slug);
  if (!m) return {};
  const title = `${m.home} x ${m.away}: data, horário e onde assistir | Copa do Mundo Feminina 2027`;
  const description = `${m.home} x ${m.away} pelo Grupo ${m.group} da Copa do Mundo Feminina 2027: ${wwcLongDate(m.date)}${m.altDate ? " (ou no dia seguinte)" : ""}, ${wwcVenueLabel(m)}. Classificação, prévia e lance a lance.`;
  const href = wwcMatchHref(m);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: href },
    openGraph: { title, description, url: `${SITE_URL}${href}`, type: "article", images: [{ url: `${SITE_URL}${WWC_OG_IMAGE}`, width: 1200, height: 630, alt: "Copa do Mundo Feminina 2027: tabela e grupos" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE_URL}${WWC_OG_IMAGE}`] },
  };
}

export default async function CopaFemininaJogoPage({ params }: Params) {
  const { data, slug } = await params;
  const m = wwcFindMatchByPair(slug);
  if (!m) notFound();
  // Se a Fifa mudar o dia, a URL antiga redireciona para a nova.
  if (data !== wwcMatchDateSlug(m)) permanentRedirect(wwcMatchHref(m));

  const group = getWomensWorldCupGroups().find((g) => g.name === `Grupo ${m.group}`);
  const news = await getArticles({ category: CATEGORY, perPage: 10 }).catch(() => ({ articles: [] }));
  const homeId = WWC_TEAM_ID[m.home];
  const awayId = WWC_TEAM_ID[m.away];
  const href = wwcMatchHref(m);

  // Outros jogos das duas seleções no grupo
  const others = WWC_GROUP_MATCHES.filter(
    (x) => x !== m && x.group === m.group && [x.home, x.away].some((t) => t === m.home || t === m.away)
  );

  const eventLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${m.home} x ${m.away} — ${WWC_NAME}`,
    sport: "Soccer",
    image: [`${SITE_URL}${WWC_OG_IMAGE}`],
    description: `${m.round}ª rodada do Grupo ${m.group} da ${WWC_NAME}.`,
    startDate: m.date,
    eventStatus: "https://schema.org/EventScheduled",
    url: `${SITE_URL}${href}`,
    location: {
      "@type": "Place",
      name: m.venues[0],
      address: { "@type": "PostalAddress", addressLocality: m.venues[0].split(", ").pop(), addressCountry: "BR" },
    },
    homeTeam: { "@type": "SportsTeam", name: m.home },
    awayTeam: { "@type": "SportsTeam", name: m.away },
    performer: [
      { "@type": "SportsTeam", name: m.home },
      { "@type": "SportsTeam", name: m.away },
    ],
    offers: {
      "@type": "Offer",
      url: "https://www.fifa.com/tickets",
      availability: "https://schema.org/InStock",
      validFrom: "2026-12-11",
    },
    competitor: [
      { "@type": "SportsTeam", name: m.home },
      { "@type": "SportsTeam", name: m.away },
    ],
    organizer: { "@type": "Organization", name: "FIFA", url: "https://www.fifa.com" },
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(eventLd) }} />
      <PageBreadcrumb
        className="mb-4"
        items={[
          { label: "Início", href: "/" },
          { label: WWC_NAME, href: WWC_PATH },
          { label: `${m.home} x ${m.away}` },
        ]}
      />

      <h1 className="mb-1 text-xl font-bold text-text-primary sm:text-2xl">
        {m.home} x {m.away}: Copa do Mundo Feminina 2027
      </h1>
      <p className="mb-6 text-sm text-text-muted">
        {m.round}ª rodada do Grupo {m.group} · {wwcLongDate(m.date)}
        {m.altDate ? ` ou ${wwcLongDate(m.altDate)}` : ""}
      </p>

      {/* Placar / confronto */}
      <section className="overflow-hidden rounded-lg border border-border-custom bg-card-bg">
        <div className="bg-green px-4 py-2 text-center text-sm font-bold text-white">
          Grupo {m.group} · {m.round}ª rodada
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <TeamLogo teamId={homeId} size={72} alt={m.home} priority />
            <span className="text-base font-bold text-text-primary sm:text-lg">{m.home}</span>
          </div>
          <span className="text-3xl font-bold text-text-muted">X</span>
          <div className="flex flex-col items-center gap-2 text-center">
            <TeamLogo teamId={awayId} size={72} alt={m.away} priority />
            <span className="text-base font-bold text-text-primary sm:text-lg">{m.away}</span>
          </div>
        </div>
        <div className="grid gap-2 border-t border-border-light px-4 py-4 text-sm text-text-secondary sm:grid-cols-3">
          <div className="flex items-center justify-center gap-2">
            <CalendarDays className="h-4 w-4 text-green" />
            {wwcDateLabel(m)}/2027
          </div>
          <div className="flex items-center justify-center gap-2">
            <Clock className="h-4 w-4 text-green" />
            Horário a definir pela Fifa
          </div>
          <div className="flex items-center justify-center gap-2 text-center">
            <MapPin className="h-4 w-4 shrink-0 text-green" />
            {wwcVenueLabel(m)}
          </div>
        </div>
      </section>

      {/* Lance a lance — entra quando a API cadastrar o jogo */}
      <section className="mt-6 rounded-lg border border-dashed border-border-custom bg-card-bg px-4 py-5 text-center">
        <h2 className="flex items-center justify-center gap-2 text-base font-bold text-text-primary">
          <Radio className="h-4 w-4 text-red" />
          Lance a lance
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          O lance a lance de {m.home} x {m.away}, com escalações e estatísticas, aparece aqui no dia do
          jogo. {m.venues.length > 1 && "A Fifa ainda vai confirmar em qual dos dois estádios será a partida."}
        </p>
      </section>

      {/* Classificação do grupo, no visual da Copa */}
      {group && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold text-text-primary">Classificação do Grupo {m.group}</h2>
          <GroupRow group={{ ...group, defaultRound: m.round }} />
        </section>
      )}

      {others.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold text-text-primary">Próximos jogos de {m.home} e {m.away}</h2>
          <ul className="divide-y divide-border-light rounded-lg border border-border-custom bg-card-bg">
            {others.map((x) => {
              const inner = (
                <>
                  <span className="text-xs text-text-muted">{wwcDateLabel(x)} · {wwcVenueLabel(x)}</span>
                  <span className="font-semibold text-text-primary">
                    {x.home} x {x.away}
                  </span>
                </>
              );
              return (
                <li key={`${x.home}-${x.away}`}>
                  {wwcMatchHasPage(x) ? (
                    <Link href={wwcMatchHref(x)} className="flex flex-col gap-0.5 px-4 py-3 hover:bg-body/60">
                      {inner}
                    </Link>
                  ) : (
                    <div className="flex flex-col gap-0.5 px-4 py-3">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="mt-6 text-sm">
        <Link href={WWC_PATH} className="font-semibold text-green hover:underline">
          Ver todos os grupos e a tabela da Copa do Mundo Feminina 2027 &rarr;
        </Link>
      </p>

      <section className="mt-10 border-t border-border-custom pt-6">
        <h2 className="mb-4 text-lg font-bold text-text-primary">Notícias da Copa do Mundo Feminina</h2>
        <div className="max-w-[760px]">
          <NewsFeed initial={news.articles} category={CATEGORY} seeAllHref={WWC_PATH} />
        </div>
      </section>
    </div>
  );
}
