"use client";

import { History, Settings2, Sparkles } from "lucide-react";
import type { EngineMode } from "@/lib/types";

interface NavbarProps {
  engineMode: EngineMode;
  hasApiKey: boolean;
  historyCount: number;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function Navbar({
  engineMode,
  hasApiKey,
  historyCount,
  onOpenHistory,
  onOpenSettings,
}: NavbarProps) {
  const engineLabel =
    engineMode === "local"
      ? "Smart Local Engine"
      : engineMode === "gemini"
        ? hasApiKey
          ? "Gemini AI (Live)"
          : "Gemini AI (No Key)"
        : hasApiKey
          ? "OpenAI (Live)"
          : "OpenAI (No Key)";

  const engineHealthy = engineMode === "local" || hasApiKey;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#07090f]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">Prompty</span>
              <span className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                6-Pillar Engine
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              Weak Prompt → Master Prompt (Role · Context · Task · Audience · Format · Constraints)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSettings}
            className="hidden items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] sm:flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                engineHealthy ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" : "bg-amber-400"
              }`}
            />
            <span>{engineLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07]"
          >
            <History className="h-3.5 w-3.5 text-slate-400" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-indigo-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Engine Settings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07]"
          >
            <Settings2 className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline">Engine</span>
          </button>
        </div>
      </div>
    </header>
  );
}
