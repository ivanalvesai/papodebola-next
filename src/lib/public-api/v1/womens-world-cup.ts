// Copa do Mundo Feminina 2027 na API pública /v1, no mesmo formato dos outros campeonatos.
// Não está em TOURNAMENTS (a API esportiva ainda não tem os jogos): os dados saem do calendário
// fixo do site (grupos do sorteio, datas e sedes da Fifa), via src/lib/data/womens-world-cup.ts.
// Quando o fornecedor cadastrar os jogos, o `apiId` de cada jogo passa a ser o id real e o
// placar/status chega por lá, sem mudar o contrato.
import type { ChampionshipData, RoundRef } from "@/types/tournament";
import type { ChampionshipMatch } from "@/types/match";
import { getWomensWorldCupGroups, WWC_API } from "@/lib/data/womens-world-cup";
import { WWC_KNOCKOUT, WWC_NAME, WWC_PHASES } from "@/lib/womens-world-cup-2027";

export const WWC_V1 = { slug: "copa-do-mundo-feminina", name: WWC_NAME, id: WWC_API.id, seasonId: WWC_API.seasonId };
// Última mudança do calendário (sorteio dos grupos, 11/12/2026).
const UPDATED_AT = "2026-12-11T20:00:00Z";

const tsOf = (date: string) => Math.floor(Date.parse(`${date}T15:00:00Z`) / 1000); // meio-dia em Brasília

export function wwcChampionshipData(): ChampionshipData {
  const groups = getWomensWorldCupGroups();
  const matchesByRound: Record<string, ChampionshipMatch[]> = {};
  const roundList: RoundRef[] = [];
  for (const round of [1, 2, 3]) {
    const key = String(round);
    roundList.push({ key, round, label: `${round}ª rodada`, knockout: false });
    matchesByRound[key] = groups.flatMap((g) => g.rounds.find((r) => r.round === round)?.matches || []);
  }
  for (const p of WWC_PHASES) {
    if (p.round == null) continue;
    roundList.push({ key: p.slug, round: p.round, slug: p.slug, label: p.longLabel, knockout: true });
    matchesByRound[p.slug] = WWC_KNOCKOUT.filter((k) => k.phase === p.slug).map((k) => ({
      id: -(1000 + k.game), // sem id no fornecedor ainda (negativo, como nos jogos de grupo)
      home: k.homeSlot, away: k.awaySlot, homeId: 0, awayId: 0,
      homeScore: null, awayScore: null, status: "notstarted", statusDesc: "",
      timestamp: tsOf(k.date), round: p.round!,
      timeLabel: "horário a definir", venue: k.city,
    }));
  }
  const current = groups.map((g) => g.defaultRound).sort((a, b) => a - b)[0] ?? 1;
  return {
    tournament: { id: WWC_V1.id, seasonId: WWC_V1.seasonId, name: WWC_V1.name },
    rounds: [1, 2, 3],
    roundList,
    currentRound: current,
    currentRoundKey: String(current),
    standings: groups.map((g) => ({ name: g.name, rows: g.rows })),
    matchesByRound,
    updatedAt: UPDATED_AT,
  };
}
