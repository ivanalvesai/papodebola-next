import type { Metadata } from "next";
import { jsonLd } from "@/lib/json-ld";
import { getArticles } from "@/lib/data/articles";
import { getPayloadPage } from "@/lib/data/payload-pages";
import { PageBlock } from "@/components/payload/page-blocks";
import { NewsFeed } from "@/components/news/news-feed";
import { PageBreadcrumb } from "@/components/seo/page-breadcrumb";
import { getWatchPosts } from "@/lib/data/watch";
import { WatchPostsStrip } from "@/components/onde-assistir/watch-post-card";
import { IcMatchCard, IcBracketMatch } from "@/components/intercontinental/ic-match-card";
import { LiveRefresh } from "@/components/intercontinental/live-refresh";
import {
  getIntercontinentalFixtures,
  icStatus,
  INTERCONTINENTAL_PATH,
  type IcFixture,
} from "@/lib/data/intercontinental";

// HUB da Copa Intercontinental da FIFA 2026 (09/12/2026), no padrão da Liga das Nações:
// - CONTEÚDO (H1, subtítulo, SEO e blocos de texto) editável no /cms → Páginas, slug
//   "copa-intercontinental" (DEDICATED_PAGE_ROUTES manda /paginas/copa-intercontinental pra cá);
// - DADOS (chaveamento, jogos e placar) vêm de src/lib/data/intercontinental.ts: índice
//   salvo no volume + API. Lance a lance em ./jogo/{DD-MM-AAAA}/{casa}-{fora}.
// ISR curto (jogo ao vivo) + LiveRefresh no cliente enquanto a bola rola.
export const revalidate = 30;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.papodebola.com.br";
const CMS_SLUG = "copa-intercontinental";
const PATH = INTERCONTINENTAL_PATH;

const DEFAULT_TITLE = "Copa Intercontinental 2026: tabela, chaveamento e jogos ao vivo | Papo de Bola";
const DEFAULT_DESC =
  "Copa Intercontinental da FIFA 2026: chaveamento, jogos, horários e placar ao vivo de Palmeiras, Toluca, Mamelodi Sundowns e PSG, com lance a lance.";
const DEFAULT_H1 = "Copa Intercontinental 2026";
const DEFAULT_SUBTITLE =
  "Chaveamento, jogos e placar ao vivo do torneio da FIFA que reúne os campeões dos seis continentes. Final em 16 de dezembro, no Catar.";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPayloadPage(CMS_SLUG).catch(() => null);
  const title = page?.seo?.metaTitle || DEFAULT_TITLE;
  const description = page?.seo?.metaDescription || DEFAULT_DESC;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: PATH },
    openGraph: { title, description, url: `${SITE_URL}${PATH}`, type: "website" },
  };
}

const PHASE_COLUMNS: { order: number; title: string }[] = [
  { order: 1, title: "Primeira fase" },
  { order: 2, title: "Segunda fase" },
  { order: 3, title: "Semifinal" },
  { order: 4, title: "Final" },
];

function FormatText() {
  return (
    <div className="space-y-3 text-base leading-relaxed text-text-secondary">
      <p>
        A <strong className="text-text-primary">Copa Intercontinental da FIFA</strong> é disputada todo ano desde 2024
        e reúne os campeões continentais de clubes. O campeão da Champions League europeia entra direto na final; os
        demais se enfrentam em jogos únicos, com prorrogação e pênaltis em caso de empate.
      </p>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong className="text-text-primary">Playoff e Copa África, Ásia e Pacífico:</strong> o campeão da Oceania
          enfrentou o da Ásia (Al-Ahli 1 x 0 Auckland FC, em Jidá) e o vencedor encarou o campeão africano (Mamelodi
          Sundowns 2 x 1 Al-Ahli, em Pretória).
        </li>
        <li>
          <strong className="text-text-primary">Derby das Américas:</strong> Palmeiras, campeão da Libertadores, contra
          o Toluca, campeão da Concacaf, em 9 de dezembro, no Estádio Jassim Bin Hamad, em Doha.
        </li>
        <li>
          <strong className="text-text-primary">Copa Challenger:</strong> o vencedor do Derby das Américas pega o
          Mamelodi Sundowns em 12 de dezembro, também em Doha.
        </li>
        <li>
          <strong className="text-text-primary">Final:</strong> o PSG, campeão da Champions League, espera o vencedor
          da Copa Challenger em 16 de dezembro, no Estádio Ahmad bin Ali, em Al Rayyan.
        </li>
      </ul>
    </div>
  );
}

export default async function CopaIntercontinentalPage() {
  const [page, fixtures, res, watch] = await Promise.all([
    getPayloadPage(CMS_SLUG).catch(() => null),
    getIntercontinentalFixtures().catch(() => [] as IcFixture[]),
    getArticles({ perPage: 30, search: "Intercontinental" }).catch(() => ({ articles: [] })),
    getWatchPosts({ tag: "Copa Intercontinental", upcoming: true, limit: 6 }).catch(() => []),
  ]);
  const h1 = page?.hero?.h1 || DEFAULT_H1;
  const subtitle = page?.hero?.subtitle || DEFAULT_SUBTITLE;
  const blocks = page?.layout || [];
  // A busca do CMS também casa o corpo do texto: só entra notícia com a copa no título.
  const articles = res.articles.filter((a) => /intercontinental/i.test(a.rewrittenTitle || a.originalTitle || ""));

  const live = fixtures.filter((f) => ["live", "halftime"].includes(icStatus(f)));
  const nowSec = Date.now() / 1000;
  const next = fixtures.find((f) => icStatus(f) === "scheduled" && f.timestamp > nowSec - 3 * 3600);
  // Destaque: jogo ao vivo; senão o próximo; senão o último disputado (a final, no fim).
  const featured = live[0] || next || fixtures[fixtures.length - 1];

  const byPhase = new Map<number, IcFixture[]>();
  for (const f of fixtures) {
    const list = byPhase.get(f.phase.order) || [];
    list.push(f);
    byPhase.set(f.phase.order, list);
  }
  // Lista por fase: a mais recente primeiro (o que está acontecendo fica no topo).
  const phaseSections = [...byPhase.entries()].sort((a, b) => b[0] - a[0]);
  const phaseTitle = (order: number, list: IcFixture[]) =>
    order === 2 ? "Segunda fase" : list[0]?.phase.name || PHASE_COLUMNS.find((c) => c.order === order)?.title || "";

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Futebol", item: `${SITE_URL}/futebol` },
      { "@type": "ListItem", position: 3, name: "Copa Intercontinental", item: `${SITE_URL}${PATH}` },
    ],
  };
  const eventLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: "Copa Intercontinental da FIFA 2026",
    sport: "Futebol",
    image: [`${SITE_URL}/og-image.jpg`],
    description: DEFAULT_DESC,
    startDate: "2026-08-26",
    endDate: "2026-12-16",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: "Catar", address: { "@type": "PostalAddress", addressCountry: "QA" } },
    organizer: { "@type": "Organization", name: "FIFA", url: "https://www.fifa.com" },
    url: `${SITE_URL}${PATH}`,
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6">
      <LiveRefresh active={live.length > 0} />
      <PageBreadcrumb
        className="mb-3"
        items={[
          { label: "Início", href: "/" },
          { label: "Futebol", href: "/futebol" },
          { label: "Copa Intercontinental" },
        ]}
      />
      <h1 className="text-2xl font-bold leading-tight text-text-primary sm:text-3xl">{h1}</h1>
      <p className="mb-6 mt-2 text-base text-text-secondary">{subtitle}</p>

      {featured && (
        <section className="mb-8">
          <h2 className="mb-3 border-b-2 border-green pb-2 text-lg font-bold text-text-primary">
            {live.length ? "Ao vivo agora" : next ? "Próximo jogo" : "Último jogo"}
          </h2>
          <div className="mx-auto max-w-3xl">
            <IcMatchCard f={featured} big />
          </div>
        </section>
      )}

      {fixtures.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 border-b-2 border-green pb-2 text-lg font-bold text-text-primary">Chaveamento</h2>
          <div className="grid gap-4 md:grid-cols-4">
            {PHASE_COLUMNS.map((col) => {
              const list = byPhase.get(col.order) || [];
              return (
                <div key={col.order} className="flex flex-col">
                  <h3 className="mb-2 text-center text-sm font-bold uppercase tracking-wide text-text-muted">{col.title}</h3>
                  <div className="flex flex-1 flex-col justify-around gap-3 rounded-xl bg-green-light/50 p-3">
                    {list.length ? (
                      list.map((f) => <IcBracketMatch key={f.id} f={f} />)
                    ) : (
                      <p className="text-center text-sm text-text-muted">A definir</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-text-muted">Horários de Brasília. Jogo único, com prorrogação e pênaltis em caso de empate.</p>
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-3 border-b-2 border-green pb-2 text-lg font-bold text-text-primary">Jogos por fase</h2>
        {fixtures.length === 0 ? (
          <p className="text-text-secondary">Os jogos aparecem aqui assim que a tabela for carregada.</p>
        ) : (
          <div className="space-y-6">
            {phaseSections.map(([order, list]) => (
              <div key={order}>
                <h3 className="mb-3 text-center text-base font-bold uppercase tracking-wide text-text-primary">{phaseTitle(order, list)}</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {list.map((f) => (
                    <IcMatchCard key={f.id} f={f} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <WatchPostsStrip posts={watch} title="Onde assistir os próximos jogos" />

      <section className="mb-8 mt-8">
        <h2 className="mb-3 border-b-2 border-green pb-2 text-lg font-bold text-text-primary">Como funciona a Copa Intercontinental</h2>
        {blocks.length > 0 ? (
          <div className="space-y-4 leading-relaxed text-text-secondary">
            {blocks.map((block: unknown, i: number) => (
              <PageBlock key={i} block={block} />
            ))}
          </div>
        ) : (
          <FormatText />
        )}
      </section>

      {articles.length > 0 && (
        <section>
          <h2 className="mb-3 border-b-2 border-green pb-2 text-lg font-bold text-text-primary">Notícias da Copa Intercontinental</h2>
          <NewsFeed initial={articles} infinite={false} seeAllHref="/noticias/futebol-internacional" />
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(eventLd) }} />
    </div>
  );
}
