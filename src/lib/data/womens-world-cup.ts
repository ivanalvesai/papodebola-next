// Camada de dados da Copa do Mundo Feminina 2027 no MESMO formato da Copa masculina
// (WorldCupGroup → GroupRow), para reaproveitar o visual (classificação + rodada com setas).
//
// Hoje a base é 100% o calendário fixo (src/lib/womens-world-cup-2027.ts): grupos do sorteio,
// datas e sedes da Fifa, classificação zerada. A API esportiva (torneio 290 / temporada 99468)
// ainda não tem os jogos de grupo; quando tiver, preencher `apiId` nos jogos e sobrepor
// placar/status/horário aqui (com withSnapshot, regra de ouro), sem mexer nas páginas.
import type { WorldCupGroup, WorldCupGroupRound } from "./world-cup";
import type { ChampionshipMatch } from "@/types/match";
import type { StandingRow } from "@/types/standings";
import type { KnockoutItem } from "@/lib/world-cup-knockout-schedule";
import {
  WWC_GROUPS,
  WWC_GROUP_MATCHES,
  WWC_KNOCKOUT,
  WWC_TEAM_ID,
  wwcDateLabel,
  wwcLocalId,
  wwcMatchHasPage,
  wwcMatchHref,
  wwcVenueLabel,
  type WwcGroupMatch,
} from "@/lib/womens-world-cup-2027";

export const WWC_API = { id: 290, seasonId: 99468 } as const;

// meio-dia em Brasília (UTC-3) do dia do jogo — só para ordenar/escolher a rodada
function tsOf(date: string): number {
  return Math.floor(Date.parse(`${date}T15:00:00Z`) / 1000);
}

export function wwcToChampionshipMatch(m: WwcGroupMatch): ChampionshipMatch {
  return {
    id: m.apiId ?? wwcLocalId(m),
    home: m.home,
    away: m.away,
    homeId: WWC_TEAM_ID[m.home] ?? 0,
    awayId: WWC_TEAM_ID[m.away] ?? 0,
    homeScore: null,
    awayScore: null,
    status: "notstarted",
    statusDesc: "",
    timestamp: tsOf(m.date),
    round: m.round,
    href: wwcMatchHasPage(m) ? wwcMatchHref(m) : "",
    dateLabel: wwcDateLabel(m),
    timeLabel: "horário a definir",
    venue: wwcVenueLabel(m),
  };
}

function zeroRow(team: string, pos: number): StandingRow {
  return {
    pos,
    team,
    teamId: WWC_TEAM_ID[team] ?? 0,
    pts: 0, matches: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, gd: 0,
    promo: "", posChange: 0, recentForm: [],
  };
}

// Classificação a partir dos placares dos jogos (todos zerados até a Copa começar).
function standingsOf(teams: string[], matches: ChampionshipMatch[]): StandingRow[] {
  const rows = new Map(teams.map((t, i) => [t, zeroRow(t, i + 1)]));
  for (const m of matches) {
    if (m.status !== "finished" || m.homeScore == null || m.awayScore == null) continue;
    const h = rows.get(m.home), a = rows.get(m.away);
    if (!h || !a) continue;
    h.matches++; a.matches++;
    h.gf += m.homeScore; h.ga += m.awayScore; a.gf += m.awayScore; a.ga += m.homeScore;
    if (m.homeScore > m.awayScore) { h.wins++; a.losses++; h.pts += 3; h.recentForm.unshift("W"); a.recentForm.unshift("L"); }
    else if (m.homeScore < m.awayScore) { a.wins++; h.losses++; a.pts += 3; a.recentForm.unshift("W"); h.recentForm.unshift("L"); }
    else { h.draws++; a.draws++; h.pts++; a.pts++; h.recentForm.unshift("D"); a.recentForm.unshift("D"); }
  }
  const list = [...rows.values()];
  for (const r of list) r.gd = r.gf - r.ga;
  const started = list.some((r) => r.matches > 0);
  if (started) list.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf);
  list.forEach((r, i) => (r.pos = i + 1));
  return list;
}

export function getWomensWorldCupGroups(nowSec = Math.floor(Date.now() / 1000)): WorldCupGroup[] {
  return WWC_GROUPS.map(({ letter, teams }) => {
    const matches = WWC_GROUP_MATCHES.filter((m) => m.group === letter).map(wwcToChampionshipMatch);
    const rounds: WorldCupGroupRound[] = [1, 2, 3].map((round) => ({
      round,
      matches: matches.filter((m) => m.round === round),
    }));
    // rodada "atual": a do próximo jogo; antes da Copa, a 1ª
    const next = matches.filter((m) => m.timestamp + 86400 >= nowSec).sort((a, b) => a.timestamp - b.timestamp)[0];
    return {
      name: `Grupo ${letter}`,
      rows: standingsOf(teams, matches),
      rounds,
      defaultRound: next?.round ?? 3,
    };
  });
}

export function getWomensWorldCupKnockout(phase: string): KnockoutItem[] {
  return WWC_KNOCKOUT.filter((k) => k.phase === phase).map((sched) => ({ kind: "placeholder", sched }));
}
