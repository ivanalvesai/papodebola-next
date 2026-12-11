import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WC_PHASES } from "@/lib/world-cup-phases";

type PhaseLink = { slug: string; longLabel: string; href: string };

// Paginador de fases da Copa, estilo o das rodadas: mostra só a fase atual e
// as setas ◄ ► levam pra fase anterior/seguinte (cada uma tem URL própria). As
// demais fases não aparecem de cara — vão sendo reveladas conforme se avança.
export function PhaseNav({
  active,
  phases = WC_PHASES,
  label = "Fases da Copa do Mundo",
}: {
  active: string;
  phases?: PhaseLink[];
  label?: string;
}) {
  const idx = Math.max(0, phases.findIndex((p) => p.slug === active));
  const current = phases[idx];
  const prev = phases[idx - 1];
  const next = phases[idx + 1];

  const arrowBase =
    "flex h-7 w-7 items-center justify-center rounded-full bg-white/20 transition-colors";

  return (
    <nav aria-label={label} className="mb-4">
      <div className="flex h-12 items-center justify-between gap-1 rounded-lg bg-green px-3 text-white">
        {prev ? (
          <Link href={prev.href} aria-label={`Fase anterior: ${prev.longLabel}`} className={`${arrowBase} hover:bg-white/30`}>
            <ChevronLeft className="h-4 w-4" />
          </Link>
        ) : (
          <span aria-hidden className={`${arrowBase} cursor-default opacity-30`}>
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}

        <h2 className="whitespace-nowrap text-sm font-bold uppercase tracking-wide">
          {current.longLabel}
        </h2>

        {next ? (
          <Link href={next.href} aria-label={`Próxima fase: ${next.longLabel}`} className={`${arrowBase} hover:bg-white/30`}>
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span aria-hidden className={`${arrowBase} cursor-default opacity-30`}>
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
