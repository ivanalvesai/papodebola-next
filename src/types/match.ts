export interface NormalizedMatch {
  id: string;
  apiId: number;
  league: string;
  leagueId: number | undefined;
  country: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  homeLogo: string | null;
  awayLogo: string | null;
  time: string;
  date: string;
  timestamp: number; // startTimestamp do evento (segundos) — usado pra ordenar cronologicamente
  status: "live" | "scheduled" | "finished" | "halftime" | "postponed" | "cancelled";
  statusText: string;
  minute: string;
  category: string;
  homeId?: number;
  awayId?: number;
  href?: string; // link pra página do jogo (só jogos da Copa, por ora)
}

export interface ChampionshipMatch {
  id: number;
  home: string;
  away: string;
  homeId: number;
  awayId: number;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  statusDesc: string;
  timestamp: number;
  round: number;
  // Disputa de pênaltis (mata-mata) — opcional. Quando presente, o card mostra "1 (3) X (4) 1".
  homePens?: number | null;
  awayPens?: number | null;
  // Opcionais usados por torneios com calendário fixo (ex.: Copa Feminina 2027) antes da
  // API ter os jogos: link próprio da página do jogo ("" = sem página), rótulos prontos de
  // data/horário e sede.
  href?: string;
  dateLabel?: string;
  timeLabel?: string;
  venue?: string;
}

export interface CBFMatch {
  id: number;
  round: number;
  home: string;
  away: string;
  homeId: number | null;
  awayId: number | null;
  homeShield: string | null;
  awayShield: string | null;
  date: string;
  time: string;
  timestamp: number;
  venue: string;
  isPast: boolean;
  championship?: string;
  // Link pro lance-a-lance (resolvido via Sofascore por id do time). Ausente = sem link.
  href?: string;
}

export interface TopMatch {
  id: number;
  home: string;
  away: string;
  homeId: number;
  awayId: number;
  homeScore: number | null;
  awayScore: number | null;
  league: string;
  status: string;
  time: string;
}
