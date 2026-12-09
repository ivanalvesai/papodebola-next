"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Atualiza a página (ISR) enquanto há jogo ao vivo: router.refresh() pega o HTML novo do
// cache do servidor (revalidate curto), sem bater na API pelo cliente.
export function LiveRefresh({ active, everySec = 45 }: { active: boolean; everySec?: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everySec * 1000);
    return () => clearInterval(t);
  }, [active, everySec, router]);
  return null;
}
