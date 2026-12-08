"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT, AD_SLOTS, adsAllowedHost, type AdSlotName } from "@/lib/ads";
import { useIsCmsPreview } from "@/lib/use-is-cms-preview";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let scriptRequested = false;
function loadAdSenseScript() {
  if (scriptRequested || typeof document === "undefined") return;
  scriptRequested = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
}

// Altura reservada por formato: evita que o texto "pule" quando o anúncio carrega (CLS).
const MIN_H: Record<AdSlotName, string> = {
  horizontal: "min-h-[280px] lg:min-h-[120px]",
  lateral: "min-h-[280px]",
  artigo: "min-h-[250px]",
};

function AdUnit({ slot, className }: { slot: AdSlotName; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    setAllowed(adsAllowedHost(window.location.hostname));
  }, []);

  useEffect(() => {
    if (!allowed || !ref.current) return;
    const el = ref.current;
    let pushed = false;
    // Só pede o anúncio quando o espaço chega perto da tela: o script do Google não
    // entra no carregamento inicial e anúncio que ninguém vê não é pedido.
    const io = new IntersectionObserver(
      (entries) => {
        if (pushed || !entries.some((e) => e.isIntersecting)) return;
        pushed = true;
        io.disconnect();
        loadAdSenseScript();
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
          /* bloqueador de anúncios ou slot já preenchido */
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [allowed]);

  const format =
    slot === "artigo"
      ? { "data-ad-layout": "in-article", "data-ad-format": "fluid" }
      : { "data-ad-format": "auto", "data-full-width-responsive": "true" };

  return (
    <div ref={ref} className={`pdb-ad not-prose my-8 ${className || ""}`} aria-label="Publicidade">
      <div className="mb-1 text-center text-xs uppercase tracking-wider text-text-muted">Publicidade</div>
      <div className={`flex items-center justify-center rounded bg-body ${MIN_H[slot]}`}>
        {allowed && (
          <ins
            className="adsbygoogle"
            style={{ display: "block", width: "100%", textAlign: slot === "artigo" ? "center" : undefined }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={AD_SLOTS[slot]}
            {...format}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Espaço de anúncio do AdSense com o rótulo "Publicidade" e altura reservada.
 * Remonta a cada troca de página (key = rota), porque o AdSense só preenche um <ins> novo.
 * Fora do domínio aprovado (dev, localhost) mostra só o espaço, sem chamar o Google.
 */
export function AdSlot({ slot, className }: { slot: AdSlotName; className?: string }) {
  const pathname = usePathname();
  const isCmsPreview = useIsCmsPreview();
  if (isCmsPreview) return null;
  return <AdUnit key={pathname} slot={slot} className={className} />;
}
