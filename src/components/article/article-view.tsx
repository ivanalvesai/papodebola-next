import { Fragment, type ReactNode } from "react";
import { splitAtMatchInfoSlot } from "@/lib/watch-info";
import Image from "next/image";
import Link from "next/link";
import { Clock, Pen, BookOpen, Tag, Trophy, Radio, CalendarDays, Newspaper } from "lucide-react";
import type { Article } from "@/types/article";
import { slugifyCategory, WP_CATEGORY_BY_SLUG } from "@/lib/config";
import type { getBrasileiraoStandings } from "@/lib/data/standings";
import { ShareButtons } from "@/components/article/share-buttons";
import { InstagramEmbedLoader } from "@/components/article/instagram-embed";
import { TweetEmbedLoader } from "@/components/article/x-embed";
import { ProseStyles } from "@/components/article/prose-styles";
import { ArticleSchema } from "@/components/seo/article-schema";
import { PageBreadcrumb } from "@/components/seo/page-breadcrumb";
import { StandingsWidget } from "@/components/sidebar/standings-widget";
import { BettingDisclaimer } from "@/components/apostas/betting-disclaimer";
import { AffiliateDisclosure } from "@/components/cupons/affiliate-disclosure";
import { CouponCopyLoader } from "@/components/article/coupon-copy";
import { FaqSchema, RankingSchema } from "@/components/seo/faq-schema";
import { AdSlot } from "@/components/ads/ad-slot";
import { splitBodyForAds, NO_ADS_CATEGORIES } from "@/lib/ads";

type Standings = Awaited<ReturnType<typeof getBrasileiraoStandings>>;

// Sidebar de engajamento do artigo (desktop): empurra o leitor de SEO pra
// próxima sessão em vez de virar beco sem saída. Reusa a classificação real.
function ArticleSidebar({ standings, ads }: { standings: Standings; ads: boolean }) {
  const ctas = [
    { href: "/jogos-de-hoje", label: "Jogos de hoje", icon: CalendarDays },
    { href: "/futebol/copa-do-mundo", label: "Copa do Mundo 2026", icon: Trophy },
    { href: "/ao-vivo", label: "Placar ao vivo", icon: Radio },
    { href: "/noticias", label: "Últimas notícias", icon: Newspaper },
  ];
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border-custom bg-surface p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-text-muted">
          Continue no Papo de Bola
        </h3>
        <div className="space-y-1">
          {ctas.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="flex items-center gap-2 rounded-md px-2 py-2 text-sm font-semibold text-text-secondary transition-colors hover:bg-green-light hover:text-green"
            >
              <c.icon className="h-4 w-4 shrink-0 text-green" />
              {c.label}
            </Link>
          ))}
        </div>
      </div>
      {standings.length > 0 && <StandingsWidget standings={standings} />}
      {ads && <AdSlot slot="lateral" className="!my-0" />}
    </div>
  );
}

// Corpo do post com anúncios in-article entre parágrafos (regras em splitBodyForAds).
function BodyWithAds({ html, ads }: { html: string; ads: boolean }) {
  const parts = ads ? splitBodyForAds(html) : [html];
  return (
    <article>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <AdSlot slot="artigo" />}
          <div className="prose-article" dangerouslySetInnerHTML={{ __html: part }} />
        </Fragment>
      ))}
    </article>
  );
}

// Sanitizacao leve do HTML vindo do WordPress (CMS proprio, autores confiaveis):
// remove apenas vetores de XSS e mantem a estrutura editorial (h2/h3/listas/links,
// inclusive os estilos inline da caixa "Neste artigo").
function sanitizeHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1=$2#$2');
}

// SEO/performance das imagens DENTRO do corpo do post (vêm como HTML cru, sem
// next/image): injeta loading=lazy + decoding=async, dá dimensões às miniaturas do
// YouTube (hqdefault 480x360 → mata CLS) e preenche alt vazio com o título (palavra-
// chave natural). Mantém atributos que já existem.
function enhanceBodyImages(html: string, fallbackAlt: string): string {
  const alt = fallbackAlt.replace(/"/g, "&quot;");
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    let t = tag;
    if (!/\sloading=/i.test(t)) t = t.replace(/<img/i, '<img loading="lazy"');
    if (!/\sdecoding=/i.test(t)) t = t.replace(/<img/i, '<img decoding="async"');
    if (/img\.youtube\.com/i.test(t) && !/\swidth=/i.test(t)) {
      t = t.replace(/<img/i, '<img width="480" height="360"');
    }
    if (/\salt\s*=\s*""/i.test(t)) t = t.replace(/\salt\s*=\s*""/i, ` alt="${alt}"`);
    else if (!/\salt=/i.test(t)) t = t.replace(/<img/i, `<img alt="${alt}"`);
    return t;
  });
}

function formatParagraphs(text: string): string {
  return text
    .split(/\n\n|\n/)
    .filter((p) => p.trim())
    .map((p) => {
      let t = p.trim();
      // Bold subtitles: ALL CAPS followed by — or :
      t = t.replace(
        /^([A-ZÁÉÍÓÚÂÊÔÃÕÇÜ][A-ZÁÉÍÓÚÂÊÔÃÕÇÜ\s,]{4,})\s*[-–—:]\s*/,
        "<strong>$1</strong> — "
      );
      return `<p>${t}</p>`;
    })
    .join("");
}

// Posts que renderizam em largura cheia, sem sidebar (guias/rankings long-form).
const WIDE_ARTICLE_SLUGS = new Set(["casas-de-apostas"]);

// Chip de tag: se a tag é uma categoria, linka direto a URL limpa /noticias/{slug} — a
// mesma regra do 308 do ?cat= no middleware (slugifyCategory + WP_CATEGORY_BY_SLUG),
// sem passar pelo redirect. Tag que não é categoria segue em /noticias?cat= (sem redirect).
function tagHref(tag: string): string {
  const slug = slugifyCategory(tag);
  return WP_CATEGORY_BY_SLUG[slug] ? `/noticias/${slug}` : `/noticias?cat=${encodeURIComponent(tag)}`;
}

/**
 * Renderização completa de um artigo. Compartilhada entre /artigos/[slug] (fallback
 * de categorias reservadas) e /[categoria]/[slug] (URL canônica por categoria).
 */
export function ArticleView({
  article,
  related,
  standings,
  matchCard,
  hub,
  extraSchema,
}: {
  article: Article;
  related: Article[];
  standings: Standings;
  /** Ficha do jogo (onde assistir): entra no lugar do bloco matchInfo do corpo (ou no topo). */
  matchCard?: ReactNode;
  /** Hub da categoria no breadcrumb (ex.: Onde Assistir → /onde-assistir) em vez de /noticias. */
  hub?: { label: string; href: string };
  extraSchema?: ReactNode;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://papodebola.com.br";
  const articleUrl = `${siteUrl}${article.url}`;

  const dateFormatted = new Date(article.pubDate).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });

  const wordCount = article.rewrittenText.split(/\s+/).filter((w) => w.length > 0).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const bodyHtml = enhanceBodyImages(
    article.contentHtml?.trim()
      ? sanitizeHtml(article.contentHtml)
      : formatParagraphs(article.rewrittenText),
    article.rewrittenTitle
  );
  const author = article.author || "Redacao Papo de Bola";

  const catSlug = slugifyCategory(article.category);
  const catHref = hub?.href || (WP_CATEGORY_BY_SLUG[catSlug] ? `/noticias/${catSlug}` : "/noticias");
  // Ficha do jogo: o corpo é dividido no marcador do bloco (sem marcador → ficha no topo).
  const [bodyBefore, bodyAfter] = matchCard ? splitAtMatchInfoSlot(bodyHtml) : ["", bodyHtml];

  // Guias long-form (money pages): coluna larga e SEM a sidebar "Continue no Papo de
  // Bola" — a tabela comparativa e os cards precisam da largura, e o texto respira mais.
  // Notícia comum mantém a sidebar. Lista explícita: é decisão editorial, não automática.
  const wide = WIDE_ARTICLE_SLUGS.has(article.slug);
  const colWidth = wide ? "max-w-[940px]" : "max-w-[680px]";
  // Anúncios (AdSense) no estilo do ge: no meio do texto longo, no fim e na lateral.
  // Fora de Casas de Apostas (política de jogos do AdSense) e dos guias long-form.
  const ads = !wide && !NO_ADS_CATEGORIES.has(article.category);

  return (
    <>
      <ArticleSchema article={article} />
      {extraSchema}
      {/* Blocos do editor viram dados estruturados: FAQ (accordion) → FAQPage;
          tabela/cards de casas de apostas → ItemList do ranking. */}
      {article.faq?.length ? <FaqSchema items={article.faq} /> : null}
      {article.ranking?.length ? (
        <RankingSchema items={article.ranking} name={article.rewrittenTitle} />
      ) : null}

      {/* Hero */}
      <section className="bg-surface border-b border-border-custom">
        <div className={`mx-auto ${wide ? "max-w-[940px]" : "max-w-[800px]"} px-4 pt-6 pb-8`}>
          <PageBreadcrumb
            className="mb-4"
            items={[
              { label: "Início", href: "/" },
              ...(hub
                ? [{ label: hub.label, href: hub.href }]
                : [
                    { label: "Notícias", href: "/noticias" },
                    { label: article.category, href: catHref },
                  ]),
              { label: article.rewrittenTitle },
            ]}
          />

          {/* Imagem destacada NAO e exibida no topo do artigo de proposito:
              ela ja aparece nos cards da home, entao aqui fica so o titulo.
              Continua sendo usada no OG/SEO (generateMetadata) e nos cards
              da home (article.image). */}

          <Link
            href={catHref}
            className="text-xs font-bold uppercase tracking-wider text-green hover:underline"
          >
            {article.category}
          </Link>

          <h1 className="text-2xl sm:text-[34px] font-bold leading-tight text-text-primary mt-4 mb-5">
            {article.rewrittenTitle}
          </h1>

          <div className="flex items-center gap-5 flex-wrap text-sm text-text-muted pt-4 border-t border-border-light">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {dateFormatted}
            </span>
            <span className="flex items-center gap-1.5">
              <Pen className="h-3.5 w-3.5" />
              {article.authorSlug ? (
                <Link
                  href={`/autor/${article.authorSlug}`}
                  className="font-semibold text-text-secondary hover:text-green hover:underline"
                >
                  {author}
                </Link>
              ) : (
                author
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              {readingTime} min de leitura
            </span>
          </div>
        </div>
      </section>

      {/* Content + sidebar de engajamento (sidebar só no desktop) */}
      <div
        className={
          wide
            ? "mx-auto max-w-[940px] px-4 py-12"
            : "mx-auto max-w-[1040px] px-4 py-12 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10 lg:items-start"
        }
      >
        <div
          className={
            wide
              ? "w-full min-w-0"
              : "mx-auto w-full max-w-[680px] min-w-0 lg:mx-0 lg:max-w-none"
          }
        >
          {article.category === "Casas de Apostas" && <BettingDisclaimer className="mb-6" />}
          {matchCard ? (
            <>
              {bodyBefore && <div className="prose-article" dangerouslySetInnerHTML={{ __html: bodyBefore }} />}
              {matchCard}
              <BodyWithAds html={bodyAfter} ads={ads} />
            </>
          ) : (
            <BodyWithAds html={bodyHtml} ads={ads} />
          )}
          {article.category === "Cupons" && <AffiliateDisclosure className="mt-8" html={bodyHtml} />}
          {bodyHtml.includes("instagram-media") && <InstagramEmbedLoader />}
          {bodyHtml.includes("twitter-tweet") && <TweetEmbedLoader />}
          {bodyHtml.includes("pdb-coupon-copy") && <CouponCopyLoader />}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap pt-8">
              {article.tags.map((tag) => (
                <Link
                  key={tag}
                  href={tagHref(tag)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-body border border-border-custom rounded-full text-xs font-semibold text-text-secondary hover:bg-green hover:text-white hover:border-green transition-colors"
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </Link>
              ))}
              <Link
                href={catHref}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-body border border-border-custom rounded-full text-xs font-semibold text-text-secondary hover:bg-green hover:text-white hover:border-green transition-colors"
              >
                <Trophy className="h-3 w-3" />
                {article.category}
              </Link>
            </div>
          )}

          {/* Share */}
          <div className="mt-8 border-t-2 border-border-custom pt-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4">
              Compartilhar
            </p>
            <ShareButtons url={articleUrl} title={article.rewrittenTitle} />
          </div>

          {ads && <AdSlot slot="horizontal" className="mb-0" />}
        </div>

        {!wide && (
          <aside className="mt-10 hidden lg:mt-0 lg:block lg:sticky lg:top-4">
            <ArticleSidebar standings={standings} ads={ads} />
          </aside>
        )}
      </div>

      {/* CTAs de engajamento no mobile (a sidebar é só desktop) */}
      <div className={`mx-auto ${colWidth} px-4 pb-2 lg:hidden`}>
        <div className="flex flex-wrap gap-2">
          {[
            { href: "/jogos-de-hoje", label: "Jogos de hoje" },
            { href: "/futebol/copa-do-mundo", label: "Copa do Mundo" },
            { href: "/ao-vivo", label: "Placar ao vivo" },
          ].map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="inline-flex items-center gap-1 rounded-full bg-green px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className={`mx-auto ${colWidth} px-4 py-8 border-t-2 border-border-custom`}>
          <h2 className="text-base font-bold uppercase text-text-primary mb-5">
            Leia Também
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={r.url}
                className="group block bg-surface border border-border-custom rounded-lg overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                {r.image && (
                  <Image
                    src={r.image}
                    alt={r.rewrittenTitle}
                    width={340}
                    height={120}
                    className="w-full h-[120px] object-cover"
                    unoptimized
                  />
                )}
                <div className="p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-green mb-1">
                    {r.category}
                  </div>
                  <div className="text-sm font-semibold text-text-primary leading-snug line-clamp-2 group-hover:text-green transition-colors">
                    {r.rewrittenTitle}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Estilos do conteudo (compartilhado com as paginas do CMS) */}
      <ProseStyles />
    </>
  );
}
