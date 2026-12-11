import type { Metadata } from "next";
import { MatchBar } from "@/components/match-bar/match-bar";
import { LiveScoreProvider } from "@/components/world-cup/copa-live-provider";
// Destaques e Melhores Momentos desativado temporariamente (reativar depois).
// import { HighlightsSection } from "@/components/home/highlights-section";
import { NewsSection, FeaturedNews, NewsFeedSection } from "@/components/home/news-section";
import { CasasApostasSection } from "@/components/home/casas-apostas-section";
import { TransfersSection } from "@/components/home/transfers-section";
import { StandingsWidget } from "@/components/sidebar/standings-widget";
import { ScorersWidget } from "@/components/sidebar/scorers-widget";
import { NextMatchWidget } from "@/components/sidebar/next-match-widget";
import { RecentResultsWidget } from "@/components/sidebar/recent-results-widget";
import { MyTeamWidget } from "@/components/sidebar/my-team-widget";

import { getTodayMatches, getBrazilianBarMatches, freshMatches, relevantBarMatches, mergeBarMatches, BAR_EXTRA_LIVE_SLUG } from "@/lib/data/matches";
import { getTransfers } from "@/lib/data/home"; // getHighlights desativado (ver Destaques)
import { getLatestArticles, getArticles } from "@/lib/data/articles";
import { getBrasileiraoStandings } from "@/lib/data/standings";
import { getTopScorers } from "@/lib/data/scorers";
import { getChampionshipData } from "@/lib/data/championship";
import { enrichStandingsWithForm } from "@/lib/standings-utils";
import { Editable, getEditableText } from "@/components/editable";
import { buildMetadata } from "@/lib/seo/build-metadata";
import { AdSlot } from "@/components/ads/ad-slot";
import type { ChampionshipMatch } from "@/types/match";
import type { ChampionshipData } from "@/types/tournament";

export const revalidate = 1800;

// Title/description editáveis no /cms (Textos e SEO da página "/"): o grupo SEO da entrada
// (metaTitle/metaDescription/noindex) sobrescreve via buildMetadata; sem ele valem os
// textos "home.meta.*" (com fallback no default do registro).
export async function generateMetadata(): Promise<Metadata> {
  const [title, description, siteName] = await Promise.all([
    getEditableText("home.meta.title"),
    getEditableText("home.meta.description"),
    getEditableText("site.name"),
  ]);
  return buildMetadata("/", {
    // `absolute` evita o template "%s | Papo de Bola" do layout (senao duplicaria a marca).
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    // images explícito: o openGraph aqui SUBSTITUI o do layout, então sem isto a
    // home ficava sem og:image (preview vazio ao compartilhar). Reusa o og-image.jpg.
    // siteName/url/type pelo mesmo motivo: o Google lê o og:site_name da home pra
    // escolher o nome do site na busca (sem ele, mostrava "papodebola.com.br").
    openGraph: {
      siteName,
      url: "/",
      type: "website",
      locale: "pt_BR",
      title,
      description,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    },
  });
}

export default async function HomePage() {
  const [
    todayMatches,
    brazilBar,
    // highlights,  // Destaques desativado temporariamente
    transfers,
    articles,
    casasArticles,
    rawStandings,
    scorers,
    champData,
  ] = await Promise.all([
    getTodayMatches().catch(() => []),
    getBrazilianBarMatches().catch(() => ({ today: [], upcoming: [] })),
    // getHighlights().catch(() => []),  // Destaques desativado temporariamente
    getTransfers().catch(() => []),
    getLatestArticles(20).catch(() => []),
    getArticles({ perPage: 12, category: "Casas de Apostas" })
      .then((r) => r.articles)
      .catch(() => []),
    getBrasileiraoStandings().catch(() => []),
    getTopScorers().catch(() => []),
    getChampionshipData("brasileirao-serie-a").catch(() => null as ChampionshipData | null),
  ]);

  // Enrich standings with form dots from matches already loaded — zero extra API requests
  const standings = champData
    ? enrichStandingsWithForm(rawStandings, champData.matchesByRound, champData.currentRound)
    : rawStandings;

  // Find next scheduled match from championship data already loaded
  let nextMatch: ChampionshipMatch | null = null;
  if (champData?.matchesByRound) {
    const now = Date.now() / 1000;
    for (const round of Object.keys(champData.matchesByRound).map(Number).sort((a, b) => a - b)) {
      for (const m of champData.matchesByRound[round]) {
        if (m.status === "notstarted" && m.timestamp > now) {
          if (!nextMatch || m.timestamp < nextMatch.timestamp) {
            nextMatch = m;
          }
        }
      }
      if (nextMatch) break;
    }
  }

  // Aba "Hoje": jogos de HOJE das ligas BR (Série A/B/C + Copa do Brasil, via CBF confiável
  // + ao vivo) MESCLADOS com as demais ligas relevantes de hoje que porventura estejam ao
  // vivo (Libertadores, Champions, etc.). O feed por data da API anda quebrado (devolve 0),
  // então os agendados de hoje vêm do calendário CBF — por isso a aba "Hoje" mostra os jogos
  // do dia mesmo antes de começarem. Aba "Próximos": só os próximos dias (brazilBar.upcoming).
  const barMatches = mergeBarMatches(
    relevantBarMatches(freshMatches(todayMatches)),
    brazilBar.today
  );

  // Placar ao vivo do bar SEM bater na API: faz polling dos endpoints de ao vivo que JÁ
  // existem (cacheados+gateados, compartilhados com as páginas das ligas). Só liga o
  // polling quando há jogo ao vivo ou prestes a começar (≤90min) — senão o bar fica estático.
  const nowSec = Date.now() / 1000;
  // Os jogos da agenda (ligas europeias, id `agd_*`, desde 11/12) não ligam o polling do
  // Brasileirão: o placar ao vivo deles vem do matches/live do próprio render.
  const leagueLiveSoon = brazilBar.today.some(
    (m) =>
      !m.id.startsWith("agd_") &&
      !(m.leagueId != null && m.leagueId in BAR_EXTRA_LIVE_SLUG) &&
      (m.status === "live" ||
      m.status === "halftime" ||
      (m.status === "scheduled" && m.timestamp - nowSec < 90 * 60))
  );
  // Extras da barra (Liga das Nações, Champions, Europa League): mesmo critério, cada
  // campeonato só liga o polling quando tem jogo dele na janela.
  const extraLiveSlugs = [
    ...new Set(
      brazilBar.today
        .filter(
          (m) =>
            m.leagueId != null && m.leagueId in BAR_EXTRA_LIVE_SLUG &&
            (m.status === "live" || m.status === "halftime" || (m.status === "scheduled" && m.timestamp - nowSec < 90 * 60))
        )
        .map((m) => BAR_EXTRA_LIVE_SLUG[m.leagueId as number]),
    ),
  ];
  const liveEndpoints = [
    ...(leagueLiveSoon
      ? ["/api/championship/brasileirao-serie-a/ao-vivo", "/api/championship/brasileirao-serie-b/ao-vivo"]
      : []),
    ...extraLiveSlugs.map((slug) => `/api/championship/${slug}/ao-vivo`),
  ];

  return (
    <>
      {/* H1 da home (acessível, sem alterar o layout) — sinal de tópico principal. */}
      <Editable id="home.h1" as="h1" className="sr-only" />
      {/* Provider de placar ao vivo pra barra: só faz polling quando há jogo BR ao vivo
          ou prestes a começar (endpoint cacheado: N clientes = 1 chamada à API). */}
      <LiveScoreProvider endpoints={liveEndpoints}>
        <MatchBar todayMatches={barMatches} upcomingMatches={brazilBar.upcoming} />
      </LiveScoreProvider>

      <div className="mx-auto max-w-[1240px] px-4 py-6 space-y-6">
        {/* Os 3 destaques ocupam a largura toda (acima da tabela), senão o card grande
            fica estreito/vertical e a foto é cortada. O feed segue na coluna principal. */}
        {articles.length > 0 && <FeaturedNews articles={articles} />}
        {/* AdSense: faixa entre os destaques e o feed (como o ge) */}
        <AdSlot slot="horizontal" className="!my-0" />
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* Main content */}
          <div className="space-y-6">
            {/* Destaques e Melhores Momentos — desativado temporariamente, reativar depois:
            <HighlightsSection highlights={highlights} /> */}
            {articles.length > 0 ? (
              <NewsFeedSection articles={articles} />
            ) : (
              <NewsSection articles={articles} />
            )}
            {/* Card "Casas de Apostas" entre as Ultimas Noticias e o Mercado da Bola.
                So aparece quando ha post publicado na categoria (senao nao renderiza). */}
            <CasasApostasSection articles={casasArticles} />
            {/* Tabelas no celular: logo apos as noticias, antes do Mercado da Bola.
                So aparece no mobile (no desktop ficam no sidebar). */}
            <div className="space-y-6 lg:hidden">
              <StandingsWidget standings={standings} />
              <AdSlot slot="lateral" className="!my-0" />
            </div>
            <TransfersSection transfers={transfers} />
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Tabela do Brasileirão no topo do sidebar (desktop), alinhada com as Ultimas
                Noticias. So no desktop; no mobile sobe pra logo apos as noticias. */}
            <div className="hidden lg:block space-y-6">
              <StandingsWidget standings={standings} />
              <AdSlot slot="lateral" className="!my-0" />
            </div>
            <MyTeamWidget />
            <NextMatchWidget match={nextMatch} />
            <ScorersWidget scorers={scorers} />
            <RecentResultsWidget matches={todayMatches} />
          </aside>
        </div>
      </div>
    </>
  );
}
