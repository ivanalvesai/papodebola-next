import Link from "next/link";
import { icIsPlaceholder, icMatchHref, icStatus, type IcFixture } from "@/lib/data/intercontinental";

function dayLabel(ts: number): string {
  const d = new Date(ts * 1000);
  const fmt = (x: Date) => x.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const now = new Date();
  if (fmt(d) === fmt(now)) return "Hoje";
  if (fmt(d) === fmt(new Date(now.getTime() + 86400000))) return "Amanhã";
  if (fmt(d) === fmt(new Date(now.getTime() - 86400000))) return "Ontem";
  const wd = d.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "America/Sao_Paulo" });
  const dm = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
  return `${wd.charAt(0).toUpperCase()}${wd.slice(1).replace("-feira", "")}, ${dm}`;
}
function hhmm(ts: number): string {
  return new Date(ts * 1000).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
}

function Crest({ id, name, size = 32 }: { id: number; name: string; size?: number }) {
  if (!id || icIsPlaceholder(name)) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-border-custom bg-body text-xs font-bold text-text-muted"
        style={{ width: size, height: size }}
        aria-hidden
      >
        ?
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/api/team-img/${id}`} alt={`Escudo do ${name}`} width={size} height={size} loading="lazy" className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

function StatusPill({ f }: { f: IcFixture }) {
  const st = icStatus(f);
  if (st === "live" || st === "halftime") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red px-2.5 py-0.5 text-xs font-bold uppercase text-white">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
        {st === "halftime" ? "Intervalo" : "Ao vivo"}
      </span>
    );
  }
  if (st === "finished") return <span className="text-xs font-semibold uppercase text-text-muted">Encerrado</span>;
  return null;
}

/** Card de confronto (lista por fase e destaque). */
export function IcMatchCard({ f, big = false }: { f: IcFixture; big?: boolean }) {
  const st = icStatus(f);
  const showScore = st !== "scheduled" && f.homeScore != null && f.awayScore != null;
  const hasPens = f.homePens != null && f.awayPens != null;
  const cta = st === "live" || st === "halftime" ? "Acompanhe em tempo real" : st === "finished" ? "Veja como foi" : "Lance a lance e escalações";
  const crest = big ? 48 : 34;
  const homeWon = st === "finished" && showScore && (f.homeScore! > f.awayScore! || (hasPens && f.homePens! > f.awayPens!));
  const awayWon = st === "finished" && showScore && (f.awayScore! > f.homeScore! || (hasPens && f.awayPens! > f.homePens!));

  return (
    <Link
      href={icMatchHref(f)}
      className={`group block rounded-xl border bg-surface transition-shadow hover:shadow-md ${
        st === "live" || st === "halftime" ? "border-red/40 ring-1 ring-red/20" : "border-border-custom"
      } ${big ? "p-5 sm:p-6" : "p-4"}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        <span className="rounded-full border border-green/30 bg-green-light px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-green">
          {f.phase.label}
        </span>
        <StatusPill f={f} />
      </div>
      <p className="mb-3 text-center text-sm text-text-secondary">
        {f.venue ? <>{f.venue} · </> : null}
        <strong className="font-semibold text-text-primary">{dayLabel(f.timestamp)}</strong> · {hhmm(f.timestamp)}
      </p>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex min-w-0 items-center justify-end gap-2.5 text-right">
          <span className={`min-w-0 leading-tight ${big ? "text-lg sm:text-xl" : "text-base"} ${homeWon ? "font-bold" : "font-semibold"} text-text-primary`}>
            {f.home}
          </span>
          <Crest id={f.homeId} name={f.home} size={crest} />
        </div>
        <div className={`flex items-center gap-2 font-bold tabular-nums text-text-primary ${big ? "text-3xl" : "text-2xl"}`}>
          {showScore ? (
            <>
              <span>{f.homeScore}</span>
              {hasPens && <span className="text-sm font-semibold text-text-muted">({f.homePens})</span>}
              <span className="text-base font-normal text-text-muted">×</span>
              {hasPens && <span className="text-sm font-semibold text-text-muted">({f.awayPens})</span>}
              <span>{f.awayScore}</span>
            </>
          ) : (
            <span className="text-base font-normal text-text-muted">×</span>
          )}
        </div>
        <div className="flex min-w-0 items-center gap-2.5">
          <Crest id={f.awayId} name={f.away} size={crest} />
          <span className={`min-w-0 leading-tight ${big ? "text-lg sm:text-xl" : "text-base"} ${awayWon ? "font-bold" : "font-semibold"} text-text-primary`}>
            {f.away}
          </span>
        </div>
      </div>

      <p className="mt-4 text-center text-sm font-bold uppercase tracking-wide text-green group-hover:underline">{cta} →</p>
    </Link>
  );
}

/** Linha compacta do chaveamento. */
export function IcBracketMatch({ f }: { f: IcFixture }) {
  const st = icStatus(f);
  const showScore = st !== "scheduled" && f.homeScore != null && f.awayScore != null;
  const live = st === "live" || st === "halftime";
  const row = (id: number, name: string, score: number | null, pens: number | null, won: boolean) => (
    <div className="flex items-center gap-2 py-1">
      <Crest id={id} name={name} size={22} />
      <span className={`min-w-0 flex-1 truncate text-sm ${won ? "font-bold text-text-primary" : "text-text-secondary"}`}>{name}</span>
      {showScore && (
        <span className="text-sm font-bold tabular-nums text-text-primary">
          {score}
          {pens != null && <span className="ml-0.5 text-xs font-semibold text-text-muted">({pens})</span>}
        </span>
      )}
    </div>
  );
  const hw = st === "finished" && showScore && (f.homeScore! > f.awayScore! || (f.homePens ?? 0) > (f.awayPens ?? 0));
  const aw = st === "finished" && showScore && (f.awayScore! > f.homeScore! || (f.awayPens ?? 0) > (f.homePens ?? 0));
  return (
    <Link
      href={icMatchHref(f)}
      className={`block rounded-lg border bg-surface px-3 py-2 transition-shadow hover:shadow-md ${live ? "border-red/50" : "border-border-custom"}`}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="truncate text-xs font-bold uppercase tracking-wide text-green">{f.phase.label}</span>
        {live ? (
          <span className="text-xs font-bold uppercase text-red">Ao vivo</span>
        ) : (
          <span className="shrink-0 text-xs text-text-muted">
            {new Date(f.timestamp * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" })}
          </span>
        )}
      </div>
      {row(f.homeId, f.home, f.homeScore, f.homePens, hw)}
      {row(f.awayId, f.away, f.awayScore, f.awayPens, aw)}
    </Link>
  );
}
