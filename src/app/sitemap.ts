import type { MetadataRoute } from "next";
import { WATCH_CATEGORY, TEAMS, SPORTS, WP_CATEGORY_BY_SLUG } from "@/lib/config";
import { TOURNAMENTS, champPath } from "@/lib/config";
import { SELECOES, BRAZIL_ID } from "@/lib/selecoes";
import { KNOCKOUT_PHASES } from "@/lib/world-cup-phases";
import { getArticles } from "@/lib/data/articles";
import { getCraques } from "@/lib/data/craques";
import { getWorldCupFixtures } from "@/lib/data/match-detail";
import { matchDateSlug, matchPairSlug } from "@/lib/world-cup-match-url";
import { getPayloadTeamSlugs } from "@/lib/data/payload-teams";
import { getPayloadPagePaths, getPayloadPageSlugs } from "@/lib/data/payload-pages";
import { dedicatedPageRoute } from "@/lib/dedicated-pages";
import { getAuthorSlugs } from "@/lib/data/authors";
import { getMunicipalMatchKeys } from "@/lib/data/municipal";
import { getMunicipalGameKeys } from "@/lib/data/municipal-game";
import { getChampionshipData } from "@/lib/data/championship";
import { readSnapshot } from "@/lib/data/snapshot-store";
import { selecaoMatchHref, type SelecaoFixture } from "@/lib/data/selecao-jogos";
import { icMatchHref, icIsPlaceholder, INTERCONTINENTAL_SEASON_ID, type IcFixture } from "@/lib/data/intercontinental";
import { isWorldCupFixture } from "@/lib/world-cup-fixture";
import { getTennisDraw, TENNIS_TOURNAMENTS, tennisMatchHref, type TennisTournamentSlug } from "@/lib/data/tennis";

// Ligas cujas páginas de jogo (lance a lance) entram no sitemap. A Copa tem bloco
// próprio (copaMatchPages). Inclui as ligas BR + continentais ativas. Adicionar mais
// slugs aqui inclui os jogos da liga na descoberta (cada slug = 1 fetch do championship).
const MATCH_CHAMPIONSHIPS = [
  "brasileirao-serie-a",
  "brasileirao-serie-b",
  "copa-do-brasil",
  "libertadores",
  "sudamericana",
  "liga-das-nacoes",
];

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.papodebola.com.br";

// Regenera em runtime (30min): o sitemap precisa dos jogos da Copa, que vêm da API
// e NÃO são alcançáveis no build. Assim o Google descobre os jogos antes do apito.
export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${BASE}/noticias`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE}/futebol`, lastModified: now, changeFrequency: "hourly", priority: 0.85 },
    { url: `${BASE}/jogos-de-hoje`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/jogos-de-hoje/futebol`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/ao-vivo`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${BASE}/apostas`, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/futebol/onde-assistir`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${BASE}/futebol/selecao-brasileira`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/futebol/copa-do-mundo-feminina`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/futebol/futebol-internacional/copa-intercontinental`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${BASE}/sp`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE}/sp/santana-de-parnaiba`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE}/sp/santana-de-parnaiba/municipal`, changeFrequency: "daily", priority: 0.5 },
    { url: `${BASE}/sobre`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE}/contato`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE}/politica-de-privacidade`, changeFrequency: "monthly", priority: 0.2 },
    { url: `${BASE}/termos-de-uso`, changeFrequency: "monthly", priority: 0.2 },
  ];

  // Team cluster pages: config (Série A/Europa) + Payload (Série B). Sem o segundo,
  // os 20 times da Série B ficam fora do sitemap e o Google não os descobre.
  const payloadTeamSlugs = await getPayloadTeamSlugs().catch(() => []);
  const teamSlugs = Array.from(new Set([...TEAMS.map((t) => t.slug), ...payloadTeamSlugs]));
  const teamPages: MetadataRoute.Sitemap = teamSlugs.flatMap((slug) => [
    { url: `${BASE}/futebol/times/${slug}`, changeFrequency: "daily" as const, priority: 0.8 },
    { url: `${BASE}/futebol/times/${slug}/jogo-hoje`, changeFrequency: "daily" as const, priority: 0.7 },
    { url: `${BASE}/futebol/times/${slug}/onde-assistir`, changeFrequency: "daily" as const, priority: 0.6 },
    { url: `${BASE}/futebol/times/${slug}/escalacao`, changeFrequency: "daily" as const, priority: 0.6 },
    { url: `${BASE}/futebol/times/${slug}/proximos-jogos`, changeFrequency: "daily" as const, priority: 0.7 },
    { url: `${BASE}/futebol/times/${slug}/estatisticas`, changeFrequency: "weekly" as const, priority: 0.6 },
  ]);

  // Championship pages
  const champPages: MetadataRoute.Sitemap = Object.values(TOURNAMENTS)
    .filter((t) => t.seasonId)
    .map((t) => ({
      url: `${BASE}${champPath(t.slug)}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

  // Sport pages (top-level, sem prefixo /esporte/). /basquete e /basquete/nba viraram
  // 301 -> /nba (next.config), então NÃO entram no sitemap (redirect); entra /nba real.
  const sportPages: MetadataRoute.Sitemap = SPORTS.filter((s) => s.slug !== "basquete").map(
    (s) => ({
      url: `${BASE}${s.href}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })
  );
  sportPages.push({
    url: `${BASE}/nba`,
    changeFrequency: "daily" as const,
    priority: 0.6,
  });

  // /tenis/halle-2026 saiu do sitemap (25/10): torneio de junho, a API não serve mais o
  // chaveamento (página vazia fica noindex). A URL continua no ar pros links antigos.

  // Parceiros (institucional)
  const parceirosPage: MetadataRoute.Sitemap = [
    { url: `${BASE}/parceiros`, changeFrequency: "monthly" as const, priority: 0.3 },
  ];

  // Categorias de notícias (URLs limpas /noticias/{slug})
  const newsCategoryPages: MetadataRoute.Sitemap = Object.keys(WP_CATEGORY_BY_SLUG).map(
    (slug) => ({
      url: `${BASE}/noticias/${slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })
  );

  // Copa do Mundo: hub (fase de grupos) + páginas das fases eliminatórias
  const copaPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/futebol/copa-do-mundo`,
      changeFrequency: "hourly" as const,
      priority: 0.9,
    },
    ...KNOCKOUT_PHASES.map((p) => ({
      url: `${BASE}${p.href}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];

  // Páginas de cada jogo da Copa (descoberta/indexação ANTES do apito). Vem da API
  // (vazio no build; o revalidate em runtime popula). Jogo de hoje/futuro = freq alta.
  const nowSec = Date.now() / 1000;
  const copaFixtures = await getWorldCupFixtures().catch(() => []);
  const copaMatchPages: MetadataRoute.Sitemap = copaFixtures.map((f) => {
    const aindaNaoAcabou = f.timestamp >= nowSec - 4 * 3600;
    return {
      url: `${BASE}/futebol/copa-do-mundo/jogo/${matchDateSlug(f.timestamp)}/${matchPairSlug(
        f.homeId,
        f.awayId,
        f.home,
        f.away
      )}`,
      // Jogo encerrado não muda mais: lastmod = fim do jogo (não "agora", que o Google
      // trata como data falsa). Jogo futuro fica sem lastmod.
      ...(aindaNaoAcabou ? {} : { lastModified: new Date((f.timestamp + 3 * 3600) * 1000) }),
      changeFrequency: aindaNaoAcabou ? ("hourly" as const) : ("weekly" as const),
      priority: aindaNaoAcabou ? 0.8 : 0.5,
    };
  });

  // Páginas de jogo (lance a lance) das ligas brasileiras (Série A e B). Mesma rota
  // /futebol/{liga}/jogo/{data}/{confronto}; usa os MESMOS slugs que a tabela linka.
  // Antes, só os jogos da Copa entravam no sitemap → os da liga ficavam órfãos.
  const champMatchPages: MetadataRoute.Sitemap = (
    await Promise.all(
      MATCH_CHAMPIONSHIPS.map(async (cslug) => {
        const cdata = await getChampionshipData(cslug).catch(() => null);
        if (!cdata) return [] as MetadataRoute.Sitemap;
        const seen = new Set<string>();
        const out: MetadataRoute.Sitemap = [];
        for (const m of Object.values(cdata.matchesByRound).flat()) {
          if (!m.timestamp || !m.homeId || !m.awayId) continue;
          const url = `${BASE}${champPath(cslug)}/jogo/${matchDateSlug(m.timestamp)}/${matchPairSlug(
            m.homeId,
            m.awayId,
            m.home,
            m.away
          )}`;
          if (seen.has(url)) continue;
          seen.add(url);
          const naoAcabou = m.timestamp >= nowSec - 4 * 3600;
          out.push({
            url,
            ...(naoAcabou ? {} : { lastModified: new Date((m.timestamp + 3 * 3600) * 1000) }),
            changeFrequency: naoAcabou ? ("hourly" as const) : ("weekly" as const),
            priority: naoAcabou ? 0.7 : 0.5,
          });
        }
        return out;
      })
    )
  ).flat();

  // Páginas por seleção (Copa do Mundo) — Brasil já está em staticPages
  const selecaoPages: MetadataRoute.Sitemap = SELECOES.filter(
    (s) => s.id !== BRAZIL_ID
  ).map((s) => ({
    url: `${BASE}/futebol/selecoes/${s.slug}`,
    changeFrequency: "daily" as const,
    priority: 0.6,
  }));

  // Jogos da Seleção Brasileira (amistosos/Eliminatórias) — só o índice arquivado no
  // volume, sem chamar a API (a página do hub é quem alimenta o índice). Jogos da Copa
  // do Mundo ficam de fora: já entram em copaMatchPages, e a URL aqui seria a mesma
  // (selecaoMatchHref redireciona pra lá) — listar os dois seria duplicar a entrada.
  const selecaoGames = (
    (await readSnapshot<SelecaoFixture[]>("selecao", "jogos").catch(() => null)) || []
  ).filter((f) => !isWorldCupFixture(f));
  const selecaoMatchPages: MetadataRoute.Sitemap = selecaoGames.map((f) => ({
    url: `${BASE}${selecaoMatchHref(f)}`,
    lastModified: new Date(f.timestamp * 1000),
    changeFrequency: (f.status === "finished" ? "monthly" : "hourly") as "monthly" | "hourly",
    priority: 0.6,
  }));

  // Jogos da Copa Intercontinental — só o índice do volume (sem API). Jogo com time a
  // definir fica de fora (a URL muda quando o time sai).
  const icMatchPages: MetadataRoute.Sitemap = (
    (await readSnapshot<IcFixture[]>("intercontinental", INTERCONTINENTAL_SEASON_ID).catch(() => null)) || []
  )
    .filter((f) => !icIsPlaceholder(f.home) && !icIsPlaceholder(f.away))
    .map((f) => ({
      url: `${BASE}${icMatchHref(f)}`,
      lastModified: new Date(f.timestamp * 1000),
      changeFrequency: (f.status === "finished" ? "monthly" : "hourly") as "monthly" | "hourly",
      priority: 0.6,
    }));

  // Artigos (cauda longa): pagina de 100 em 100 até acabar (eram só os 100 mais recentes
  // de 430+). Teto de 20 páginas. Falha de rede não derruba o sitemap (catch → []).
  const articles: Awaited<ReturnType<typeof getArticles>>["articles"] = [];
  for (let page = 1; page <= 20; page++) {
    const { articles: batch, total } = await getArticles({ page, perPage: 100 }).catch(() => ({
      articles: [],
      total: 0,
    }));
    articles.push(...batch);
    if (batch.length < 100 || articles.length >= total) break;
  }
  const articlePages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${BASE}${a.url}`,
    lastModified: a.updatedAt || a.pubDate ? new Date(a.updatedAt || a.pubDate) : now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
    // Capa no sitemap (image extension) → ajuda o Google a descobrir/indexar a
    // imagem da notícia no Google Imagens. URL absoluta.
    ...(a.image
      ? { images: [a.image.startsWith("http") ? a.image : `${BASE}${a.image}`] }
      : {}),
  }));

  // Casas de Apostas — categoria SILADA (fora do feed geral acima), então os posts
  // publicados entram no sitemap por um bloco próprio pra não perder indexação.
  const { articles: betArticles } = await getArticles({
    perPage: 100,
    category: "Casas de Apostas",
  }).catch(() => ({ articles: [] }));
  const betPages: MetadataRoute.Sitemap = betArticles.map((a) => ({
    url: `${BASE}${a.url}`,
    lastModified: a.updatedAt || a.pubDate ? new Date(a.updatedAt || a.pubDate) : now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
    ...(a.image ? { images: [a.image.startsWith("http") ? a.image : `${BASE}${a.image}`] } : {}),
  }));

  // Cupons — também SILADA: posts datados (/cupons/{slug}) entram por bloco próprio.
  const { articles: couponArticles } = await getArticles({
    perPage: 100,
    category: "Cupons",
  }).catch(() => ({ articles: [] }));
  const couponPages: MetadataRoute.Sitemap = couponArticles.map((a) => ({
    url: `${BASE}${a.url}`,
    lastModified: a.updatedAt || a.pubDate ? new Date(a.updatedAt || a.pubDate) : now,
    changeFrequency: "daily" as const,
    priority: 0.5,
    ...(a.image ? { images: [a.image.startsWith("http") ? a.image : `${BASE}${a.image}`] } : {}),
  }));

  // Onde assistir: hub + posts /onde-assistir/{slug}. Os posts já entram em articlePages
  // (a categoria saiu do silo em 13/11); aqui só os que faltarem, sem duplicar.
  const generalUrls = new Set(articles.map((a) => a.url));
  const { articles: watchArticles } = await getArticles({
    perPage: 200,
    category: WATCH_CATEGORY,
  }).catch(() => ({ articles: [] }));
  const watchPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/onde-assistir`, lastModified: now, changeFrequency: "hourly" as const, priority: 0.8 },
    ...watchArticles.filter((a) => !generalUrls.has(a.url)).map((a) => ({
      url: `${BASE}${a.url}`,
      lastModified: a.updatedAt || a.pubDate ? new Date(a.updatedAt || a.pubDate) : now,
      changeFrequency: "hourly" as const,
      priority: 0.7,
      ...(a.image ? { images: [a.image.startsWith("http") ? a.image : `${BASE}${a.image}`] } : {}),
    })),
  ];

  // Craques (cluster /futebol/craque/[slug]) — só os publicados. getArticles acima
  // já exclui a categoria, então não há entrada /artigos duplicada pro mesmo conteúdo.
  const craques = await getCraques().catch(() => []);
  const craquePages: MetadataRoute.Sitemap = craques.map((c) => ({
    url: `${BASE}/futebol/craque/${c.slug}`,
    lastModified: c.updatedAt || c.pubDate ? new Date(c.updatedAt || c.pubDate) : now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // Tênis: páginas de jogo (lance a lance) do chaveamento. Vêm do draw (API); só
  // confrontos reais (sem placeholder) são clicáveis/indexáveis. Antes ficavam fora.
  const tennisMatchPages: MetadataRoute.Sitemap = (
    await Promise.all(
      (Object.keys(TENNIS_TOURNAMENTS) as TennisTournamentSlug[]).map(async (tslug) => {
        const draw = await getTennisDraw(tslug).catch(() => null);
        if (!draw) return [] as MetadataRoute.Sitemap;
        const out: MetadataRoute.Sitemap = [];
        for (const round of draw.rounds) {
          for (const m of round.matches) {
            // eventId null = slot ainda indefinido (placeholder). Só confronto real indexa.
            if (!m.eventId || !m.home?.name || !m.away?.name) continue;
            out.push({
              url: `${BASE}${tennisMatchHref(draw.slug, m.home.name, m.away.name)}`,
              changeFrequency: "daily" as const,
              priority: 0.6,
            });
          }
        }
        return out;
      })
    )
  ).flat();

  // Páginas autorais do CMS (Payload) em /paginas/{slug} — só as publicadas. As que têm
  // rota dedicada (/sobre, /apostas...) ficam de fora: lá /paginas/{slug} é 308.
  const payloadPageSlugs = await getPayloadPageSlugs().catch(() => []);
  const payloadPages: MetadataRoute.Sitemap = payloadPageSlugs
    .filter((slug) => !dedicatedPageRoute(slug))
    .map((slug) => ({
      url: `${BASE}/paginas/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    }));

  // Páginas do CMS em URL livre (campo `path`) — só as publicadas.
  const cmsPaths = await getPayloadPagePaths().catch(() => []);
  const cmsPathPages: MetadataRoute.Sitemap = cmsPaths.map((p) => ({
    url: `${BASE}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // Páginas de autor (/autor/{slug}) — só autores publicados (E-E-A-T).
  const authorSlugs = await getAuthorSlugs().catch(() => []);
  const authorPages: MetadataRoute.Sitemap = authorSlugs.map((slug) => ({
    url: `${BASE}/autor/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.4,
  }));

  // Páginas de jogo do municipal (SisGel) — chave "DD-MM-YYYY/home-away" → /jogo/{data}/{par}.
  // Inclui as fichas raspadas (jogos encerrados) + os jogos com vídeo/comentários do CMS.
  const municipalKeys = new Set<string>([
    ...(await getMunicipalMatchKeys().catch(() => [])),
    ...(await getMunicipalGameKeys().catch(() => [])),
  ]);
  const municipalMatchPages: MetadataRoute.Sitemap = [...municipalKeys].map((key) => ({
    url: `${BASE}/sp/santana-de-parnaiba/municipal/jogo/${key}`,
    changeFrequency: "monthly",
    priority: 0.4,
  }));

  return [
    ...staticPages,
    ...municipalMatchPages,
    ...teamPages,
    ...champPages,
    ...sportPages,
    ...tennisMatchPages,
    ...payloadPages,
    ...cmsPathPages,
    ...authorPages,
    ...parceirosPage,
    ...newsCategoryPages,
    ...copaPages,
    ...copaMatchPages,
    ...champMatchPages,
    ...selecaoPages,
    ...selecaoMatchPages,
    ...icMatchPages,
    ...articlePages,
    ...betPages,
    ...couponPages,
    ...watchPages,
    ...craquePages,
  ];
}
