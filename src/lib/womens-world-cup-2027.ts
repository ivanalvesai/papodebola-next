// Copa do Mundo Feminina 2027 (Brasil, 24/06 a 25/07/2027) — DADOS FIXOS.
//
// Grupos do sorteio de 11/12/2026 (quadro oficial da Fifa) + calendário por posição da Fifa
// (datas/sedes dos 64 jogos). A API esportiva (torneio 290 / temporada 99468) ainda não tem
// os jogos de grupo; quando tiver, a camada de dados (src/lib/data/womens-world-cup.ts) passa
// a sobrepor placar/status/horário — estes dados continuam como base que nunca some (regra de
// ouro: nada depende só da API).
//
// Arquivo PURO (sem imports de servidor): pode ser usado em server e client components.
import type { KnockoutScheduleMatch } from "@/lib/world-cup-knockout-schedule";

export const WWC_PATH = "/futebol/copa-do-mundo-feminina";
export const WWC_NAME = "Copa do Mundo Feminina 2027";
/** Imagem de compartilhamento (WhatsApp/redes), 1200x630. Foto: FIFA. */
export const WWC_OG_IMAGE = "/og/copa-do-mundo-feminina-2027.jpg";

// id da seleção FEMININA na API esportiva → escudo/bandeira em /api/team-img/{id}
export const WWC_TEAM_ID: Record<string, number> = {
  Brasil: 7411, Espanha: 37371, Inglaterra: 7415, Alemanha: 23992, "Estados Unidos": 7424,
  "Japão": 7418, "França": 32485, "Canadá": 7412, Holanda: 32484, "Suécia": 7423,
  Dinamarca: 7414, "Coreia do Norte": 7421, Noruega: 7422, "Itália": 22025, "Austrália": 7410,
  "Islândia": 22024, Irlanda: 22028, China: 7413, "Coreia do Sul": 21922, "Colômbia": 46631,
  "México": 35317, Argentina: 7409, "Nova Zelândia": 7419, Jamaica: 178950, Filipinas: 195588,
  "Camarões": 69218, Marrocos: 261908, "Argélia": 180004, Malawi: 298498,
};

export const WWC_PLAYOFF = {
  A: "Áustria ou El Salvador",
  D: "Venezuela ou África do Sul",
  E: "Haiti ou Gana",
} as const;
const AE = WWC_PLAYOFF.A, VA = WWC_PLAYOFF.D, HG = WWC_PLAYOFF.E;

// Ordem = posições do quadro oficial (1–4)
export const WWC_GROUPS: { letter: string; teams: string[] }[] = [
  { letter: "A", teams: ["Brasil", "Nova Zelândia", "Coreia do Norte", AE] },
  { letter: "B", teams: ["Inglaterra", "Marrocos", "Colômbia", "Dinamarca"] },
  { letter: "C", teams: ["Espanha", "Austrália", "Malawi", "Argentina"] },
  { letter: "D", teams: ["Canadá", "China", "Itália", VA] },
  { letter: "E", teams: ["Alemanha", HG, "Coreia do Sul", "Noruega"] },
  { letter: "F", teams: ["França", "Islândia", "Camarões", "Jamaica"] },
  { letter: "G", teams: ["Japão", "México", "Holanda", "Argélia"] },
  { letter: "H", teams: ["Estados Unidos", "Filipinas", "Irlanda", "Suécia"] },
];

// Estádios
export const WWC_VENUE = {
  MAR: "Maracanã, Rio de Janeiro",
  MG: "Mané Garrincha, Brasília",
  NQA: "Neo Química Arena, São Paulo",
  MIN: "Mineirão, Belo Horizonte",
  BR: "Beira-Rio, Porto Alegre",
  CAS: "Castelão, Fortaleza",
  FN: "Fonte Nova, Salvador",
  PE: "Arena Pernambuco, Recife",
} as const;
const V = WWC_VENUE;

export interface WwcGroupMatch {
  group: string;
  round: 1 | 2 | 3;
  /** Data (YYYY-MM-DD). Quando a Fifa ainda escolhe entre duas datas, é a 1ª opção. */
  date: string;
  /** 2ª data possível (a Fifa ainda define entre as duas). */
  altDate?: string;
  home: string;
  away: string;
  /** Sede(s): 1 = definida; 2 = a Fifa ainda escolhe entre as duas. */
  venues: string[];
  /** id do jogo na API esportiva, quando ela cadastrar (placar/lance a lance). */
  apiId?: number;
}

const M = (
  group: string, round: 1 | 2 | 3, date: string, home: string, away: string,
  venues: string[], altDate?: string,
): WwcGroupMatch => ({ group, round, date, home, away, venues, ...(altDate ? { altDate } : {}) });

export const WWC_GROUP_MATCHES: WwcGroupMatch[] = [
  // Grupo A (sedes já definidas)
  M("A", 1, "2027-06-24", "Brasil", "Nova Zelândia", [V.MAR]),
  M("A", 1, "2027-06-25", "Coreia do Norte", AE, [V.FN]),
  M("A", 2, "2027-06-29", "Brasil", "Coreia do Norte", [V.NQA]),
  M("A", 2, "2027-06-29", AE, "Nova Zelândia", [V.PE]),
  M("A", 3, "2027-07-04", AE, "Brasil", [V.MG]),
  M("A", 3, "2027-07-04", "Nova Zelândia", "Coreia do Norte", [V.FN]),
  // Grupo B
  M("B", 1, "2027-06-25", "Inglaterra", "Marrocos", [V.MG, V.NQA]),
  M("B", 1, "2027-06-25", "Colômbia", "Dinamarca", [V.MG, V.NQA]),
  M("B", 2, "2027-06-30", "Inglaterra", "Colômbia", [V.MIN, V.BR]),
  M("B", 2, "2027-06-30", "Dinamarca", "Marrocos", [V.MIN, V.BR]),
  M("B", 3, "2027-07-05", "Dinamarca", "Inglaterra", [V.PE, V.MAR]),
  M("B", 3, "2027-07-05", "Marrocos", "Colômbia", [V.PE, V.MAR]),
  // Grupo C
  M("C", 1, "2027-06-26", "Espanha", "Austrália", [V.MIN, V.BR]),
  M("C", 1, "2027-06-26", "Malawi", "Argentina", [V.MIN, V.BR]),
  M("C", 2, "2027-06-30", "Espanha", "Malawi", [V.MAR, V.MG], "2027-07-01"),
  M("C", 2, "2027-06-30", "Argentina", "Austrália", [V.MAR, V.MG], "2027-07-01"),
  M("C", 3, "2027-07-05", "Argentina", "Espanha", [V.MIN, V.BR]),
  M("C", 3, "2027-07-05", "Austrália", "Malawi", [V.MIN, V.BR]),
  // Grupo D
  M("D", 1, "2027-06-26", "Canadá", "China", [V.CAS, V.MAR]),
  M("D", 1, "2027-06-26", "Itália", VA, [V.CAS, V.MAR]),
  M("D", 2, "2027-07-01", "Canadá", "Itália", [V.PE, V.NQA]),
  M("D", 2, "2027-07-01", VA, "China", [V.PE, V.NQA]),
  M("D", 3, "2027-07-06", VA, "Canadá", [V.CAS, V.MG]),
  M("D", 3, "2027-07-06", "China", "Itália", [V.CAS, V.MG]),
  // Grupo E
  M("E", 1, "2027-06-27", "Alemanha", HG, [V.PE, V.MG]),
  M("E", 1, "2027-06-27", "Coreia do Sul", "Noruega", [V.PE, V.MG]),
  M("E", 2, "2027-07-02", "Alemanha", "Coreia do Sul", [V.CAS, V.FN]),
  M("E", 2, "2027-07-02", "Noruega", HG, [V.CAS, V.FN]),
  M("E", 3, "2027-07-07", "Noruega", "Alemanha", [V.PE, V.MIN]),
  M("E", 3, "2027-07-07", HG, "Coreia do Sul", [V.PE, V.MIN]),
  // Grupo F
  M("F", 1, "2027-06-27", "França", "Islândia", [V.FN, V.NQA]),
  M("F", 1, "2027-06-27", "Camarões", "Jamaica", [V.FN, V.NQA]),
  M("F", 2, "2027-07-02", "França", "Camarões", [V.MIN, V.BR], "2027-07-03"),
  M("F", 2, "2027-07-02", "Jamaica", "Islândia", [V.MIN, V.BR], "2027-07-03"),
  M("F", 3, "2027-07-07", "Jamaica", "França", [V.FN, V.MAR]),
  M("F", 3, "2027-07-07", "Islândia", "Camarões", [V.FN, V.MAR]),
  // Grupo G
  M("G", 1, "2027-06-28", "Japão", "México", [V.CAS, V.MIN]),
  M("G", 1, "2027-06-28", "Holanda", "Argélia", [V.CAS, V.MIN]),
  M("G", 2, "2027-07-03", "Japão", "Holanda", [V.PE, V.MAR]),
  M("G", 2, "2027-07-03", "Argélia", "México", [V.PE, V.MAR]),
  M("G", 3, "2027-07-08", "Argélia", "Japão", [V.CAS, V.NQA]),
  M("G", 3, "2027-07-08", "México", "Holanda", [V.CAS, V.NQA]),
  // Grupo H
  M("H", 1, "2027-06-28", "Estados Unidos", "Filipinas", [V.BR, V.FN], "2027-06-29"),
  M("H", 1, "2027-06-28", "Irlanda", "Suécia", [V.BR, V.FN], "2027-06-29"),
  M("H", 2, "2027-07-04", "Estados Unidos", "Irlanda", [V.CAS, V.NQA]),
  M("H", 2, "2027-07-04", "Suécia", "Filipinas", [V.CAS, V.NQA]),
  M("H", 3, "2027-07-08", "Suécia", "Estados Unidos", [V.MG, V.BR]),
  M("H", 3, "2027-07-08", "Filipinas", "Irlanda", [V.MG, V.BR]),
];

// ── helpers ──────────────────────────────────────────────────────────────────
const WD = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const p2 = (n: number) => String(n).padStart(2, "0");

export function wwcSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Seleção já definida (não é vaga da repescagem). */
export const wwcKnownTeam = (name: string) => name in WWC_TEAM_ID;

export function wwcDateLabel(m: Pick<WwcGroupMatch, "date" | "altDate">): string {
  const [y, mo, d] = m.date.split("-").map(Number);
  const wd = WD[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()];
  if (!m.altDate) return `${wd}, ${p2(d)}/${p2(mo)}`;
  const [, mo2, d2] = m.altDate.split("-").map(Number);
  return mo2 === mo ? `${p2(d)} ou ${p2(d2)}/${p2(mo)}` : `${p2(d)}/${p2(mo)} ou ${p2(d2)}/${p2(mo2)}`;
}

export function wwcLongDate(date: string): string {
  const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const WDL = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const [y, mo, d] = date.split("-").map(Number);
  return `${WDL[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]}, ${d} de ${MES[mo - 1]} de ${y}`;
}

export const wwcVenueLabel = (m: Pick<WwcGroupMatch, "venues">) => m.venues.join(" ou ");

/** Página do jogo: só existe quando as duas seleções já estão definidas. */
export function wwcMatchHasPage(m: WwcGroupMatch): boolean {
  return wwcKnownTeam(m.home) && wwcKnownTeam(m.away);
}

export function wwcMatchDateSlug(m: Pick<WwcGroupMatch, "date">): string {
  const [y, mo, d] = m.date.split("-");
  return `${d}-${mo}-${y}`;
}
export const wwcMatchPairSlug = (m: Pick<WwcGroupMatch, "home" | "away">) => `${wwcSlug(m.home)}-${wwcSlug(m.away)}`;

export function wwcMatchHref(m: WwcGroupMatch): string {
  return `${WWC_PATH}/jogo/${wwcMatchDateSlug(m)}/${wwcMatchPairSlug(m)}`;
}

/** Busca pelo par de seleções (a data na URL pode mudar se a Fifa trocar o dia). */
export function wwcFindMatchByPair(pair: string): WwcGroupMatch | undefined {
  return WWC_GROUP_MATCHES.find((m) => wwcMatchHasPage(m) && wwcMatchPairSlug(m) === pair);
}

/** id estável e negativo (não colide com ids da API) para os cards. */
export function wwcLocalId(m: WwcGroupMatch): number {
  const i = WWC_GROUP_MATCHES.indexOf(m);
  return -(270000 + i + 1);
}

// ── fases ────────────────────────────────────────────────────────────────────
const FASE = `${WWC_PATH}/fase`;
export const WWC_PHASES = [
  { slug: "grupos", label: "Fase de Grupos", longLabel: "Fase de Grupos", href: WWC_PATH, round: null },
  { slug: "oitavas", label: "Oitavas", longLabel: "Oitavas de Final", href: `${FASE}/oitavas`, round: 5 },
  { slug: "quartas", label: "Quartas", longLabel: "Quartas de Final", href: `${FASE}/quartas`, round: 27 },
  { slug: "semifinais", label: "Semifinais", longLabel: "Semifinais", href: `${FASE}/semifinais`, round: 28 },
  { slug: "final", label: "Final", longLabel: "Final e 3º Lugar", href: `${FASE}/final`, round: 29 },
];
export const WWC_KNOCKOUT_PHASES = WWC_PHASES.filter((p) => p.slug !== "grupos");

type KO = Omit<KnockoutScheduleMatch, "country"> & { country?: string };
const K = (game: number, phase: KnockoutScheduleMatch["phase"], date: string, city: string, homeSlot: string, awaySlot: string, thirdPlace = false): KO =>
  ({ game, phase, date, city, homeSlot, awaySlot, ...(thirdPlace ? { thirdPlace } : {}) });

export const WWC_KNOCKOUT: KnockoutScheduleMatch[] = ([
  K(49, "oitavas", "2027-07-10", V.CAS, "1º do Grupo A", "2º do Grupo B"),
  K(50, "oitavas", "2027-07-10", V.PE, "1º do Grupo C", "2º do Grupo D"),
  K(51, "oitavas", "2027-07-11", V.MIN, "1º do Grupo B", "2º do Grupo A"),
  K(52, "oitavas", "2027-07-11", V.NQA, "1º do Grupo D", "2º do Grupo C"),
  K(53, "oitavas", "2027-07-12", V.BR, "1º do Grupo E", "2º do Grupo F"),
  K(54, "oitavas", "2027-07-12", V.FN, "1º do Grupo G", "2º do Grupo H"),
  K(55, "oitavas", "2027-07-13", V.CAS, "1º do Grupo F", "2º do Grupo E"),
  K(56, "oitavas", "2027-07-13", V.MG, "1º do Grupo H", "2º do Grupo G"),
  K(57, "quartas", "2027-07-16", V.MIN, "Vencedor do Jogo 49", "Vencedor do Jogo 50"),
  K(58, "quartas", "2027-07-16", V.MAR, "Vencedor do Jogo 53", "Vencedor do Jogo 54"),
  K(59, "quartas", "2027-07-17", V.CAS, "Vencedor do Jogo 51", "Vencedor do Jogo 52"),
  K(60, "quartas", "2027-07-17", V.NQA, "Vencedor do Jogo 55", "Vencedor do Jogo 56"),
  K(61, "semifinais", "2027-07-20", V.NQA, "Vencedor do Jogo 57", "Vencedor do Jogo 58"),
  K(62, "semifinais", "2027-07-21", V.MAR, "Vencedor do Jogo 59", "Vencedor do Jogo 60"),
  K(63, "final", "2027-07-24", V.NQA, "Perdedor do Jogo 61", "Perdedor do Jogo 62", true),
  K(64, "final", "2027-07-25", V.MAR, "Vencedor do Jogo 61", "Vencedor do Jogo 62"),
] as KO[]).map((k) => ({ ...k, country: "Brasil" }));
