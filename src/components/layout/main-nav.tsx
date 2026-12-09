"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useSidePanel } from "./side-panel-context";
import { TeamLogo } from "@/components/ui/team-logo";
import { PANEL_TEAMS_BR, SPORTS } from "@/lib/config";

export function MainNav() {
  const pathname = usePathname();
  const { toggle } = useSidePanel();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function toggleDropdown(label: string) {
    setOpenDropdown(openDropdown === label ? null : label);
  }

  return (
    <nav
      ref={navRef}
      className="bg-nav-bg border-b border-border-custom shadow-sm sticky top-14 z-40"
    >
      {/* overflow dinâmico: com dropdown aberto -> visible (submenu aparece inteiro);
          fechado -> rola na horizontal no mobile (botão Copa travado na tela, sem vazar). */}
      <div
        className={`mx-auto max-w-[1240px] px-4 ${
          openDropdown
            ? "overflow-visible"
            : "overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        }`}
      >
        <ul className="flex items-center gap-0 text-sm whitespace-nowrap">
          {/* Menu lateral */}
          <li>
            <button
              onClick={toggle}
              className="flex items-center gap-1.5 px-3 py-3 text-text-secondary hover:text-green font-semibold transition-colors whitespace-nowrap"
            >
              <Menu className="h-4 w-4" />
              Menu
            </button>
          </li>


          {/* ========== TIMES ========== */}
          <li className="relative">
            <button
              onClick={() => toggleDropdown("times")}
              className={`flex items-center gap-1 px-3 py-3 font-semibold whitespace-nowrap transition-colors ${
                pathname.startsWith("/times")
                  ? "text-green border-b-2 border-green"
                  : "text-text-secondary hover:text-green"
              }`}
            >
              Times
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openDropdown === "times" ? "rotate-180" : ""}`} />
            </button>

            {openDropdown === "times" && (
              <div className="absolute top-full left-0 bg-surface border border-border-custom rounded-lg shadow-lg p-4 z-50 w-[460px] max-h-[70vh] overflow-y-auto">
                <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
                  Brasileirão Série A
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {PANEL_TEAMS_BR.map((team) => (
                    <Link
                      key={team.slug}
                      href={`/futebol/times/${team.slug}`}
                      prefetch={false}
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-center gap-2.5 py-2 px-2.5 rounded-md text-sm text-text-secondary hover:text-green hover:bg-green-light transition-colors"
                    >
                      <TeamLogo teamId={team.id} size={22} />
                      <span className="font-medium">{team.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>

          {/* ========== FUTEBOL (atalhos rapidos) ========== */}
          <li className="relative">
            <button
              onClick={() => toggleDropdown("futebol")}
              className={`flex items-center gap-1 px-3 py-3 font-semibold whitespace-nowrap transition-colors ${
                pathname.startsWith("/futebol")
                  ? "text-green border-b-2 border-green"
                  : "text-text-secondary hover:text-green"
              }`}
            >
              Futebol
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openDropdown === "futebol" ? "rotate-180" : ""}`} />
            </button>

            {openDropdown === "futebol" && (
              <div className="absolute top-full left-0 bg-surface border border-border-custom rounded-lg shadow-lg p-2 z-50 min-w-[220px]">
                <ul className="space-y-0.5">
                  {[
                    { label: "Agenda do Futebol", href: "/jogos-de-hoje/futebol" },
                    { label: "Onde Assistir", href: "/onde-assistir" },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} prefetch={false} onClick={() => setOpenDropdown(null)} className="block py-1.5 px-2 text-sm text-text-secondary hover:text-green hover:bg-green-light rounded transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  <li><div className="my-1 border-t border-border-custom" /></li>
                  {[
                    { label: "Brasileirão", href: "/futebol/brasileirao-serie-a" },
                    { label: "Champions League", href: "/futebol/champions-league" },
                    { label: "Libertadores", href: "/futebol/libertadores" },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} prefetch={false} onClick={() => setOpenDropdown(null)} className="block py-1.5 px-2 text-sm text-text-secondary hover:text-green hover:bg-green-light rounded transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  <li><div className="my-1 border-t border-border-custom" /></li>
                  {[
                    { label: "Seleção Brasileira", href: "/futebol/selecao-brasileira" },
                    { label: "Copa do Mundo 2026", href: "/futebol/copa-do-mundo" },
                    { label: "Copa do Mundo Feminina 2027", href: "/futebol/copa-do-mundo-feminina" },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} prefetch={false} onClick={() => setOpenDropdown(null)} className="block py-1.5 px-2 text-sm text-text-secondary hover:text-green hover:bg-green-light rounded transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  <li><div className="my-1 border-t border-border-custom" /></li>
                  <li className="px-2 pb-0.5 pt-1 text-xs font-bold uppercase tracking-wide text-text-muted">Futebol internacional</li>
                  {[
                    { label: "Copa Intercontinental", href: "/futebol/futebol-internacional/copa-intercontinental" },
                    { label: "Liga das Nações", href: "/futebol/futebol-internacional/liga-das-nacoes" },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} prefetch={false} onClick={() => setOpenDropdown(null)} className="block py-1.5 px-2 text-sm text-text-secondary hover:text-green hover:bg-green-light rounded transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>

          {/* ========== ESPORTES ========== */}
          <li className="relative">
            <button
              onClick={() => toggleDropdown("esportes")}
              className={`flex items-center gap-1 px-3 py-3 font-semibold whitespace-nowrap transition-colors ${
                SPORTS.some((s) => pathname.startsWith(s.href))
                  ? "text-green border-b-2 border-green"
                  : "text-text-secondary hover:text-green"
              }`}
            >
              Esportes
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openDropdown === "esportes" ? "rotate-180" : ""}`} />
            </button>

            {openDropdown === "esportes" && (
              <div className="absolute top-full left-0 bg-surface border border-border-custom rounded-lg shadow-lg p-4 z-50 min-w-[200px]">
                <ul className="space-y-1">
                  {SPORTS.map((sport) => (
                    <li key={sport.slug}>
                      <Link
                        href={sport.href}
                        prefetch={false}
                        onClick={() => setOpenDropdown(null)}
                        className="block py-1.5 px-2 text-sm text-text-secondary hover:text-green hover:bg-green-light rounded transition-colors"
                      >
                        {sport.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>

          {/* Jogos de Hoje — agenda geral multiesporte (/jogos-de-hoje) */}
          <li className="hidden sm:block">
            <Link
              href="/jogos-de-hoje"
              className={`block px-3 py-3 font-semibold whitespace-nowrap transition-colors ${
                pathname === "/jogos-de-hoje" || pathname.startsWith("/jogos-de-hoje/")
                  ? "text-green border-b-2 border-green"
                  : "text-text-secondary hover:text-green"
              }`}
            >
              Jogos de Hoje
            </Link>
          </li>

          {/* Onde Assistir */}
          <li className="hidden sm:block">
            <Link
              href="/onde-assistir"
              className={`block px-3 py-3 font-semibold whitespace-nowrap transition-colors ${
                pathname.startsWith("/onde-assistir")
                  ? "text-green border-b-2 border-green"
                  : "text-text-secondary hover:text-green"
              }`}
            >
              Onde Assistir
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
