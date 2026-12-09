import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PageBreadcrumb } from "@/components/seo/page-breadcrumb";
import { LiveMatch } from "@/components/world-cup/live-match";
import { SportsEventSchema } from "@/components/seo/sports-event-schema";
import type { MatchDetail } from "@/lib/data/match-detail";
import {
  resolveIcMatch,
  getIcMatchDetail,
  updateIcFixtureScore,
  icMatchHref,
  INTERCONTINENTAL_PATH,
  INTERCONTINENTAL_LEAGUE,
  type IcFixture,
} from "@/lib/data/intercontinental";
import { buildMetadata } from "@/lib/seo/build-metadata";

// Lance a lance da Copa Intercontinental 2026:
// /futebol/futebol-internacional/copa-intercontinental/jogo/{DD-MM-AAAA}/{casa}-{fora}.
// ISR + polling do LiveMatch no cliente (nunca force-dynamic); o getMatchDetail arquiva o
// jogo no volume a cada render com dado real.
export const revalidate = 30;

// ISR sob demanda (sem isto a rota vira ƒ e remonta a cada acesso).
export async function generateStaticParams() {
  return [];
}

type Params = { data: string; confronto: string };

async function metadataDefaults({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { data, confronto } = await params;
  const f = await resolveIcMatch(data, confronto);
  if (!f) notFound();
  const url = icMatchHref(f);
  const comp = `${f.phase.label === "Final" ? "Final da" : `${f.phase.label} ·`} ${INTERCONTINENTAL_LEAGUE}`;
  const hasScore = f.homeScore != null && f.awayScore != null;

  let title: string;
  let description: string;
  if (f.status === "finished") {
    const placar = hasScore ? `${f.home} ${f.homeScore} x ${f.awayScore} ${f.away}` : `${f.home} x ${f.away}`;
    title = `${placar}: resultado e lance a lance | ${comp}`;
    description = `Resultado de ${f.home} x ${f.away} (${comp}). Veja o lance a lance, os gols, as escalações e as estatísticas do jogo.`;
  } else if (f.status === "notstarted") {
    title = `${f.home} x ${f.away}: horário, onde assistir e escalações | ${comp}`;
    description = `${f.home} x ${f.away} (${comp})${f.venue ? `, no ${f.venue}` : ""}: horário de Brasília, escalações e lance a lance ao vivo.`;
  } else {
    title = `${f.home} x ${f.away} AO VIVO: lance a lance | ${comp}`;
    description = `${f.home} x ${f.away} ao vivo (${comp}): placar em tempo real, lance a lance, escalações e estatísticas.`;
  }
  return { title: { absolute: title }, description, alternates: { canonical: url } };
}

export async function generateMetadata(props: Parameters<typeof metadataDefaults>[0]): Promise<Metadata> {
  return buildMetadata(`${INTERCONTINENTAL_PATH}/jogo/:data/:confronto`, await metadataDefaults(props));
}

function seedDetail(f: IcFixture): MatchDetail {
  const now = Date.now() / 1000;
  return {
    event: {
      id: f.id,
      homeId: f.homeId,
      awayId: f.awayId,
      home: f.home,
      away: f.away,
      homeScore: f.homeScore,
      awayScore: f.awayScore,
      homePens: f.homePens,
      awayPens: f.awayPens,
      winnerCode: null,
      statusType: f.status || (f.timestamp > now ? "notstarted" : "inprogress"),
      statusDesc: "",
      startTimestamp: f.timestamp,
      periodStart: 0,
      live: f.status === "inprogress",
      venue: null,
    },
    incidents: [],
    commentary: [],
    home: null,
    away: null,
    lineupsConfirmed: false,
    stats: [],
    shootout: [],
  };
}

export default async function IntercontinentalJogoPage({ params }: { params: Promise<Params> }) {
  const { data, confronto } = await params;
  const fixture = await resolveIcMatch(data, confronto);
  if (!fixture) notFound();
  const url = `${INTERCONTINENTAL_PATH}/jogo/${data}/${confronto}`;
  const canonical = icMatchHref(fixture);
  if (canonical !== url) permanentRedirect(canonical); // time definido depois (placeholder → nome)

  const detail = await getIcMatchDetail(fixture).catch(() => null);
  if (detail?.event) {
    await updateIcFixtureScore(fixture.id, {
      homeScore: detail.event.homeScore,
      awayScore: detail.event.awayScore,
      status: detail.event.statusType,
    }).catch(() => {});
  }
  const competition = `${INTERCONTINENTAL_LEAGUE} · ${fixture.phase.label}`;

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6">
      <SportsEventSchema
        home={fixture.home}
        away={fixture.away}
        homeId={fixture.homeId}
        awayId={fixture.awayId}
        startTimestamp={fixture.timestamp}
        statusType={detail?.event.statusType}
        venue={detail?.event.venue}
        url={url}
        competition={INTERCONTINENTAL_LEAGUE}
      />
      <PageBreadcrumb
        className="mb-3"
        items={[
          { label: "Início", href: "/" },
          { label: "Futebol", href: "/futebol" },
          { label: "Copa Intercontinental", href: INTERCONTINENTAL_PATH },
          { label: `${fixture.home} x ${fixture.away}` },
        ]}
      />

      <h1 className="mb-4 text-lg font-bold text-text-primary">
        {fixture.home} x {fixture.away}
        <span className="ml-2 text-sm font-normal text-text-muted">· {competition}</span>
      </h1>

      <LiveMatch matchId={fixture.id} initial={detail ?? seedDetail(fixture)} group={null} competition={competition} />
    </div>
  );
}
