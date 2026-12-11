import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trophy, Newspaper } from "lucide-react";
import { jsonLd } from "@/lib/json-ld";
import { PageBreadcrumb } from "@/components/seo/page-breadcrumb";
import { PhaseNav } from "@/components/world-cup/phase-nav";
import { KnockoutMatches } from "@/components/world-cup/knockout-matches";
import { NewsFeed } from "@/components/news/news-feed";
import { getArticles } from "@/lib/data/articles";
import { getWomensWorldCupKnockout } from "@/lib/data/womens-world-cup";
import { knockoutVenueLabel } from "@/lib/world-cup-knockout-schedule";
import { WWC_KNOCKOUT_PHASES, WWC_NAME, WWC_OG_IMAGE, WWC_PATH, WWC_PHASES } from "@/lib/womens-world-cup-2027";

// Fases eliminatórias da Copa do Mundo Feminina 2027 — mesmo visual das fases da Copa
// masculina. Hoje mostram o calendário fixo da Fifa (data, estádio e slots "1º do Grupo A");
// os times entram quando a fase de grupos terminar.
const CATEGORY = "Copa do Mundo Feminina";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.papodebola.com.br";

export const revalidate = 1800;

export function generateStaticParams() {
  return WWC_KNOCKOUT_PHASES.map((p) => ({ fase: p.slug }));
}

const phaseOf = (slug: string) => WWC_KNOCKOUT_PHASES.find((p) => p.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ fase: string }> }): Promise<Metadata> {
  const { fase } = await params;
  const phase = phaseOf(fase);
  if (!phase) return {};
  const title = `${phase.longLabel} da Copa do Mundo Feminina 2027: jogos, datas e chaveamento`;
  const description = `Confrontos, datas e estádios das ${phase.longLabel} da Copa do Mundo Feminina 2027, no Brasil. Veja o chaveamento e quem pode cruzar com a seleção brasileira.`;
  return {
    title: { absolute: `${title} | Papo de Bola` },
    description,
    alternates: { canonical: phase.href },
    openGraph: { title, description, url: `${SITE_URL}${phase.href}`, type: "website", images: [{ url: `${SITE_URL}${WWC_OG_IMAGE}`, width: 1200, height: 630, alt: "Copa do Mundo Feminina 2027: tabela e grupos" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE_URL}${WWC_OG_IMAGE}`] },
  };
}

export default async function CopaFemininaFasePage({ params }: { params: Promise<{ fase: string }> }) {
  const { fase } = await params;
  const phase = phaseOf(fase);
  if (!phase) notFound();

  const items = getWomensWorldCupKnockout(phase.slug);
  const news = await getArticles({ category: CATEGORY, perPage: 20 }).catch(() => ({ articles: [] }));

  const scheds = items.flatMap((i) => (i.kind === "placeholder" ? [i.sched] : []));
  const eventSchema = scheds.length
    ? {
        "@context": "https://schema.org",
        "@graph": scheds.map((s) => ({
          "@type": "SportsEvent",
          name: `${s.thirdPlace ? "Disputa de 3º lugar" : phase.longLabel}: ${s.homeSlot} x ${s.awaySlot} — ${WWC_NAME}`,
          sport: "Soccer",
          image: [`${SITE_URL}${WWC_OG_IMAGE}`],
          description: `${phase.longLabel} da ${WWC_NAME}: ${s.homeSlot} x ${s.awaySlot} em ${knockoutVenueLabel(s)}.`,
          url: `${SITE_URL}${phase.href}`,
          startDate: s.date,
          eventStatus: "https://schema.org/EventScheduled",
          location: {
            "@type": "Place",
            name: s.city,
            address: { "@type": "PostalAddress", addressLocality: s.city.split(", ").pop(), addressCountry: "BR" },
          },
          organizer: { "@type": "Organization", name: "FIFA", url: "https://www.fifa.com" },
          // Seleções ainda indefinidas: o "performer" é o slot (ex.: 1º do Grupo A).
          performer: [
            { "@type": "SportsTeam", name: s.homeSlot },
            { "@type": "SportsTeam", name: s.awaySlot },
          ],
          offers: {
            "@type": "Offer",
            url: "https://www.fifa.com/tickets",
            availability: "https://schema.org/InStock",
            validFrom: "2026-12-11",
          },
        })),
      }
    : null;

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8">
      {eventSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(eventSchema) }} />
      )}
      <PageBreadcrumb
        className="mb-4"
        items={[
          { label: "Início", href: "/" },
          { label: WWC_NAME, href: WWC_PATH },
          { label: phase.longLabel },
        ]}
      />

      <h1 className="mb-1 flex items-center gap-2 text-xl font-bold text-text-primary">
        <Trophy className="h-5 w-5 text-green" />
        {phase.longLabel} da {WWC_NAME}
      </h1>
      <p className="mb-6 text-sm text-text-muted">
        Confrontos, datas e estádios das {phase.longLabel}. As seleções entram assim que a fase de
        grupos terminar; os horários ainda serão divulgados pela Fifa.
      </p>

      <section>
        <PhaseNav active={phase.slug} phases={WWC_PHASES} label="Fases da Copa do Mundo Feminina" />
        <KnockoutMatches items={items} />
      </section>

      <section className="mt-10 border-t border-border-custom pt-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-text-primary">
          <Newspaper className="h-5 w-5 text-green" />
          Notícias da Copa do Mundo Feminina
        </h2>
        <div className="mt-4 max-w-[760px]">
          <NewsFeed initial={news.articles} category={CATEGORY} seeAllHref={WWC_PATH} />
        </div>
      </section>
    </div>
  );
}
