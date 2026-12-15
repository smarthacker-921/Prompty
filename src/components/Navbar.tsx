"use client";

import { History, Sparkles } from "lucide-react";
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
      ? "Local Engine"
      : engineMode === "gemini"
        ? hasApiKey
          ? "Gemini Live"
          : "Gemini (Add Key)"
        : hasApiKey
          ? "OpenAI Live"
          : "OpenAI (Add Key)";

  const engineHealthy = engineMode === "local" || hasApiKey;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#07090f]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/20">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">Prompty</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            title="Switch AI Engine"
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07]"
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
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-indigo-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
