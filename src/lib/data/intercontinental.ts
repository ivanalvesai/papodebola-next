import { fetchAllSports } from "@/lib/api/allsports";
import { slugifyCategory } from "@/lib/config";
import { matchDateSlug } from "@/lib/world-cup-match-url";
import { readSnapshot, saveSnapshot } from "./snapshot-store";
import { getMatchDetail, injectByMinute, type MatchDetail } from "./match-detail";
import { getMatchComments } from "./match-comments";
import type { NormalizedMatch } from "@/types/match";

/* eslint-disable @typescript-eslint/no-explicit-any */

// COPA INTERCONTINENTAL DA FIFA 2026 (09/12/2026). Torneio 23674 / temporada 101512.
// Hub: /futebol/futebol-internacional/copa-intercontinental (/copa-intercontinental → 308).
// Lance a lance: {hub}/jogo/{DD-MM-AAAA}/{casa}-{fora}.
//
// A API não tem "rounds" nem tabela pra essa temporada: a lista sai dos feeds da temporada
// (matches/last e matches/next) + matches/live pro placar. Regra de ouro: o ÍNDICE fica em
// data/snapshots/intercontinental/{seasonId}.json e o lance a lance no snapshot padrão do
// getMatchDetail. Sem API, o hub e as páginas seguem servindo o que já foi salvo.
//
// Edição que vem: troque SEASON_ID (GET tournament/23674/seasons) e revise PHASES.
export const INTERCONTINENTAL_ID = 23674;
export const INTERCONTINENTAL_SEASON_ID = 101512;
export const INTERCONTINENTAL_PATH = "/futebol/futebol-internacional/copa-intercontinental";
export const INTERCONTINENTAL_LEAGUE = "Copa Intercontinental";

export interface IcPhase {
  key: string;
  /** Nome da fase (navegação). */
  name: string;
  /** Rótulo do confronto (o "chapéu" do card). */
  label: string;
  order: number;
}

// Fases da edição 2026, por id do jogo (a API chama tudo de "Round 1/2", "Playoff round").
const PHASES_BY_EVENT: Record<number, IcPhase> = {
  16892283: { key: "playoff-1", name: "Primeira fase", label: "Playoff África, Ásia e Pacífico", order: 1 },
  16931253: { key: "playoff-2", name: "Segunda fase", label: "Copa África, Ásia e Pacífico", order: 2 },
  17415984: { key: "derby", name: "Segunda fase", label: "Derby das Américas", order: 2 },
  17415986: { key: "challenger", name: "Semifinal", label: "Copa Challenger", order: 3 },
  17415987: { key: "final", name: "Final", label: "Final", order: 4 },
};

function phaseOf(e: any): IcPhase {
  const known = PHASES_BY_EVENT[e?.id];
  if (known) return known;
  const slug = e?.roundInfo?.slug || "";
  if (slug === "final") return { key: "final", name: "Final", label: "Final", order: 4 };
  if (slug === "playoff-round") return { key: "challenger", name: "Semifinal", label: "Copa Challenger", order: 3 };
  const r = Number(e?.roundInfo?.round) || 1;
  return { key: `round-${r}`, name: r === 1 ? "Primeira fase" : "Segunda fase", label: "Copa Intercontinental", order: r };
}

// Nomes em PT-BR e placeholders ("Winner Round 3") legíveis.
const TEAM_NAMES: Record<string, string> = {
  "CD Toluca": "Toluca",
  "Paris Saint-Germain": "PSG",
  "Auckland FC": "Auckland FC",
  "Al-Ahli": "Al-Ahli",
  "Mamelodi Sundowns": "Mamelodi Sundowns",
  "Winner Round 3": "Vencedor do Derby das Américas",
  "Winner Round 4": "Vencedor da Copa Challenger",
};
export function icTeamName(raw: string): string {
  return TEAM_NAMES[raw] || raw || "A definir";
}
/** Time ainda não definido (placeholder da API) — sem escudo e sem link. */
export function icIsPlaceholder(name: string): boolean {
  return /^Vencedor |^Winner /i.test(name);
}

export interface IcFixture {
  id: number;
  homeId: number;
  awayId: number;
  home: string;
  away: string;
  timestamp: number;
  homeScore: number | null;
  awayScore: number | null;
  homePens: number | null;
  awayPens: number | null;
  status: string; // notstarted | inprogress | finished | ...
  statusDesc?: string;
  venue: string;
  city: string;
  phase: IcPhase;
  dateSlug: string;
  pairSlug: string;
}

const INDEX_CAT = "intercontinental";
const INDEX_KEY = String(INTERCONTINENTAL_SEASON_ID);

const VENUE_PT: Record<string, string> = {
  "Jassim Bin Hamad Stadium": "Estádio Jassim Bin Hamad",
  "Ahmed bin Ali Stadium": "Estádio Ahmad bin Ali",
  "Alinma Stadium": "Estádio Alinma",
  "Loftus Versfeld Stadium": "Estádio Loftus Versfeld",
};
const CITY_PT: Record<string, string> = {
  Doha: "Doha (Catar)",
  "Al Rayyan": "Al Rayyan (Catar)",
  Jeddah: "Jidá (Arábia Saudita)",
  "Tshwane/Pretoria": "Pretória (África do Sul)",
};

// Os feeds resumidos (last/next) às vezes vêm sem estádio; estes saem do match/{id}.
const VENUE_BY_EVENT: Record<number, [string, string]> = {
  16892283: ["Alinma Stadium", "Jeddah"],
  16931253: ["Loftus Versfeld Stadium", "Tshwane/Pretoria"],
  17415984: ["Jassim Bin Hamad Stadium", "Doha"],
  17415986: ["Jassim Bin Hamad Stadium", "Doha"],
  17415987: ["Ahmed bin Ali Stadium", "Al Rayyan"],
};

function eventToFixture(e: any): IcFixture | null {
  if (!e?.id || e?.tournament?.uniqueTournament?.id !== INTERCONTINENTAL_ID) return null;
  const hs = e?.homeScore || {};
  const as = e?.awayScore || {};
  const ts = e?.startTimestamp || 0;
  const home = icTeamName(e?.homeTeam?.name);
  const away = icTeamName(e?.awayTeam?.name);
  // display = placar sem a disputa de pênaltis (o current SOMA os pênaltis).
  const score = (s: any) => (s.display ?? (s.penalties != null ? null : s.current) ?? null) as number | null;
  const venueRaw = e?.venue?.name || e?.venue?.stadium?.name || VENUE_BY_EVENT[e.id]?.[0] || "";
  const cityRaw = e?.venue?.city?.name || VENUE_BY_EVENT[e.id]?.[1] || "";
  return {
    id: e.id,
    homeId: e?.homeTeam?.id || 0,
    awayId: e?.awayTeam?.id || 0,
    home,
    away,
    timestamp: ts,
    homeScore: score(hs),
    awayScore: score(as),
    homePens: hs.penalties ?? null,
    awayPens: as.penalties ?? null,
    status: e?.status?.type || "",
    statusDesc: e?.status?.description || "",
    venue: VENUE_PT[venueRaw] || venueRaw,
    city: CITY_PT[cityRaw] || cityRaw,
    phase: phaseOf(e),
    dateSlug: matchDateSlug(ts),
    pairSlug: `${slugifyCategory(home)}-${slugifyCategory(away)}`,
  };
}

export function icMatchHref(f: Pick<IcFixture, "dateSlug" | "pairSlug">): string {
  return `${INTERCONTINENTAL_PATH}/jogo/${f.dateSlug}/${f.pairSlug}`;
}

async function readIndex(): Promise<IcFixture[]> {
  return (await readSnapshot<IcFixture[]>(INDEX_CAT, INDEX_KEY)) || [];
}

function sortFixtures(list: IcFixture[]): IcFixture[] {
  return list.sort((a, b) => a.timestamp - b.timestamp || a.phase.order - b.phase.order);
}

async function mergeIndex(fresh: IcFixture[]): Promise<IcFixture[]> {
  const byId = new Map<number, IcFixture>();
  for (const f of await readIndex()) byId.set(f.id, f);
  let changed = false;
  for (const f of fresh) {
    const prev = byId.get(f.id);
    // Encerrado não volta a "ao vivo" (o feed ao vivo às vezes segura o jogo após o apito).
    if (prev?.status === "finished" && f.status !== "finished") continue;
    // Venue às vezes some do feed resumido: mantém o que já tinha.
    const merged = { ...f, venue: f.venue || prev?.venue || "", city: f.city || prev?.city || "" };
    if (!prev || JSON.stringify(prev) !== JSON.stringify(merged)) changed = true;
    byId.set(f.id, merged);
  }
  const all = sortFixtures([...byId.values()]);
  if (changed && all.length) await saveSnapshot(INDEX_CAT, INDEX_KEY, all);
  return all;
}

const BASE = `tournament/${INTERCONTINENTAL_ID}/season/${INTERCONTINENTAL_SEASON_ID}`;

async function fetchFresh(): Promise<IcFixture[]> {
  const index = await readIndex();
  const nowSec = Date.now() / 1000;
  // Algum jogo na janela "hoje" (de 3h antes a 4h depois)? Então vale o feed ao vivo.
  const liveWindow = index.some((f) => f.status !== "finished" && f.timestamp - 3 * 3600 < nowSec && nowSec < f.timestamp + 4 * 3600);
  const feeds = await Promise.all([
    fetchAllSports<any>(`${BASE}/matches/last/0`, 600).catch(() => null),
    fetchAllSports<any>(`${BASE}/matches/next/0`, 600).catch(() => null),
    liveWindow || index.length === 0 ? fetchAllSports<any>("matches/live", 30).catch(() => null) : Promise.resolve(null),
  ]);
  const byId = new Map<number, IcFixture>();
  // last/next primeiro; o live (mais fresco) sobrescreve, exceto quando já está encerrado.
  for (const feed of feeds) {
    for (const e of (feed as any)?.events || []) {
      const f = eventToFixture(e);
      if (!f) continue;
      const prev = byId.get(f.id);
      if (prev?.status === "finished" && f.status !== "finished") continue;
      byId.set(f.id, { ...f, venue: f.venue || prev?.venue || "", city: f.city || prev?.city || "" });
    }
  }
  // O matches/next da temporada vem VAZIO na API (09/12): jogos futuros conhecidos (Copa
  // Challenger, final) saem do match/{id}, cache de 30 min — quando o time é definido o
  // nome troca sozinho. Jogo já encerrado no índice não é buscado de novo.
  const missing = Object.keys(PHASES_BY_EVENT)
    .map(Number)
    .filter((id) => !byId.has(id) && index.find((f) => f.id === id)?.status !== "finished");
  const singles = await Promise.all(
    missing.map((id) => fetchAllSports<any>(`match/${id}`, 1800).catch(() => null))
  );
  for (const r of singles) {
    const f = eventToFixture((r as any)?.event);
    if (f) byId.set(f.id, f);
  }
  return [...byId.values()];
}

// Placeholder → vencedor já conhecido (a API demora a trocar "Winner Round 3" pelo time).
// Derby das Américas alimenta o mandante da Copa Challenger; a Challenger, o visitante da final.
const FEEDS: { from: string; to: string; side: "home" | "away" }[] = [
  { from: "derby", to: "challenger", side: "home" },
  { from: "challenger", to: "final", side: "away" },
];

function winnerOf(f: IcFixture): { id: number; name: string } | null {
  if (f.status !== "finished" || f.homeScore == null || f.awayScore == null) return null;
  const h = f.homeScore + (f.homePens ?? 0) / 100;
  const a = f.awayScore + (f.awayPens ?? 0) / 100;
  if (h === a) return null;
  return h > a ? { id: f.homeId, name: f.home } : { id: f.awayId, name: f.away };
}

function fillWinners(list: IcFixture[]): IcFixture[] {
  for (const { from, to, side } of FEEDS) {
    const src = list.find((f) => f.phase.key === from);
    const dst = list.find((f) => f.phase.key === to);
    const w = src && winnerOf(src);
    if (!dst || !w) continue;
    if (side === "home" && icIsPlaceholder(dst.home)) Object.assign(dst, { home: w.name, homeId: w.id });
    if (side === "away" && icIsPlaceholder(dst.away)) Object.assign(dst, { away: w.name, awayId: w.id });
    dst.pairSlug = `${slugifyCategory(dst.home)}-${slugifyCategory(dst.away)}`;
  }
  return list;
}

// Índice durável + API. Nunca lança.
export async function getIntercontinentalFixtures(): Promise<IcFixture[]> {
  try {
    return fillWinners(await mergeIndex(await fetchFresh()));
  } catch {
    return fillWinners(sortFixtures(await readIndex()));
  }
}

export async function resolveIcMatch(dateSlug: string, pairSlug: string): Promise<IcFixture | null> {
  if (!/^\d{2}-\d{2}-\d{4}$/.test(dateSlug)) return null;
  const find = (list: IcFixture[]) => {
    const exact = list.find((f) => f.dateSlug === dateSlug && f.pairSlug === pairSlug);
    if (exact) return exact;
    // URL antiga com placeholder ("vencedor-do-derby...") depois que o time foi definido:
    // único jogo da data → a página redireciona pro endereço novo.
    const sameDay = list.filter((f) => f.dateSlug === dateSlug);
    return sameDay.length === 1 ? sameDay[0] : null;
  };
  return find(fillWinners(await readIndex())) || find(await getIntercontinentalFixtures());
}

export async function updateIcFixtureScore(
  id: number,
  patch: Pick<IcFixture, "homeScore" | "awayScore" | "status">
): Promise<void> {
  const list = await readIndex();
  const f = list.find((x) => x.id === id);
  if (!f) return;
  if (f.status === "finished" && patch.status !== "finished") return;
  if (f.homeScore === patch.homeScore && f.awayScore === patch.awayScore && f.status === patch.status) return;
  Object.assign(f, patch);
  await saveSnapshot(INDEX_CAT, INDEX_KEY, list);
}

const FREEZE_AFTER_SECS = 6 * 3600;

export async function getIcMatchDetail(f: Pick<IcFixture, "id" | "timestamp">): Promise<MatchDetail | null> {
  const snap = await readSnapshot<MatchDetail>("matches", f.id);
  if (snap?.event?.statusType === "finished" && Date.now() / 1000 - f.timestamp > FREEZE_AFTER_SECS) {
    snap.commentary = injectByMinute(snap.commentary, await getMatchComments(f.id).catch(() => []));
    return snap;
  }
  return getMatchDetail(f.id, f.timestamp);
}

export function icStatus(f: Pick<IcFixture, "status" | "statusDesc">): NormalizedMatch["status"] {
  if (f.status === "finished") return "finished";
  if (f.status === "inprogress") return /half ?time|intervalo/i.test(f.statusDesc || "") ? "halftime" : "live";
  if (f.status === "postponed") return "postponed";
  if (f.status === "canceled" || f.status === "cancelled") return "cancelled";
  return "scheduled";
}

function hhmmBR(ts: number): string {
  return new Date(ts * 1000).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
}
function ddmmyyyyBR(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" });
}

// Cards da barra da home (Hoje/Próximos) em [fromSec, toSec). Jogo com time a definir
// também entra (ex.: final PSG x vencedor da Copa Challenger), sem escudo do placeholder.
export async function getIntercontinentalBarMatches(fromSec: number, toSec: number): Promise<NormalizedMatch[]> {
  const list = await getIntercontinentalFixtures();
  return list
    .filter((f) => f.timestamp >= fromSec && f.timestamp < toSec)
    .map((f) => {
      const status = icStatus(f);
      const date = ddmmyyyyBR(f.timestamp);
      const statusText =
        status === "finished" ? "Encerrado" : status === "halftime" ? "Intervalo" : status === "live" ? "Ao Vivo" : date;
      return {
        id: `ic_${f.id}`,
        apiId: f.id,
        league: INTERCONTINENTAL_LEAGUE,
        leagueId: INTERCONTINENTAL_ID,
        country: "",
        homeTeam: f.home,
        awayTeam: f.away,
        homeScore: status === "scheduled" ? null : f.homeScore,
        awayScore: status === "scheduled" ? null : f.awayScore,
        homeLogo: icIsPlaceholder(f.home) ? null : `/api/team-img/${f.homeId}`,
        awayLogo: icIsPlaceholder(f.away) ? null : `/api/team-img/${f.awayId}`,
        time: hhmmBR(f.timestamp),
        date,
        timestamp: f.timestamp,
        status,
        statusText,
        minute: "",
        category: "all",
        homeId: f.homeId,
        awayId: f.awayId,
        href: icMatchHref(f),
      };
    });
}
