"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Navegação por fase da Copa Intercontinental, no estilo da PhaseNav da Copa do Mundo:
// barra verde com a fase atual e setas ◄ ►; abaixo, só os jogos daquela fase.
// O conteúdo de cada fase vem pronto do servidor (cards renderizados lá); aqui só troca.
// Todas as fases saem no HTML (as ocultas com `hidden`), então o Google lê todos os jogos.
export function IcPhaseCarousel({
  phases,
  initial,
}: {
  phases: { key: string; title: string; content: ReactNode }[];
  initial: number;
}) {
  const [idx, setIdx] = useState(Math.min(Math.max(0, initial), phases.length - 1));
  if (!phases.length) return null;
  const prev = idx > 0 ? phases[idx - 1] : null;
  const next = idx < phases.length - 1 ? phases[idx + 1] : null;
  const arrow = "flex h-9 w-9 items-center justify-center rounded-full bg-white/20 transition-colors";

  return (
    <section aria-label="Jogos por fase da Copa Intercontinental" className="mb-8">
      <div className="mb-4 flex h-12 items-center justify-between gap-2 rounded-lg bg-green px-3 text-white">
        <button
          type="button"
          onClick={() => prev && setIdx(idx - 1)}
          disabled={!prev}
          aria-label={prev ? `Fase anterior: ${prev.title}` : "Sem fase anterior"}
          className={`${arrow} ${prev ? "hover:bg-white/30" : "cursor-default opacity-30"}`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="whitespace-nowrap text-base font-bold uppercase tracking-wide">{phases[idx].title}</h2>
        <button
          type="button"
          onClick={() => next && setIdx(idx + 1)}
          disabled={!next}
          aria-label={next ? `Próxima fase: ${next.title}` : "Sem próxima fase"}
          className={`${arrow} ${next ? "hover:bg-white/30" : "cursor-default opacity-30"}`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mb-3 flex justify-center gap-1.5" aria-hidden>
        {phases.map((p, i) => (
          <button
            key={p.key}
            type="button"
            tabIndex={-1}
            onClick={() => setIdx(i)}
            className={`h-2 rounded-full transition-all ${i === idx ? "w-6 bg-green" : "w-2 bg-border-custom hover:bg-text-muted"}`}
          />
        ))}
      </div>

      {phases.map((p, i) => (
        <div key={p.key} hidden={i !== idx} className="space-y-3">
          {p.content}
        </div>
      ))}
    </section>
  );
}
