"use client";

import { useState } from "react";
import { Cpu, Eye, EyeOff, KeyRound, ShieldCheck, Sparkles, X } from "lucide-react";
import type { EngineMode } from "@/lib/types";

interface SettingsModalProps {
  open: boolean;
  engineMode: EngineMode;
  geminiKey: string;
  openaiKey: string;
  onClose: () => void;
  onSave: (settings: { engineMode: EngineMode; geminiKey: string; openaiKey: string }) => void;
}

export function SettingsModal({
  open,
  engineMode,
  geminiKey,
  openaiKey,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [mode, setMode] = useState<EngineMode>(engineMode);
  const [gKey, setGKey] = useState(geminiKey);
  const [oKey, setOKey] = useState(openaiKey);
  const [showKey, setShowKey] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      engineMode: mode,
      geminiKey: gKey.trim(),
      openaiKey: oKey.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0f1420] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Prompt Engine Settings</h2>
              <p className="text-xs text-slate-400">
                Use the built-in Smart Engine or connect your own AI key
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Select Enhancement Engine
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                {
                  id: "local" as EngineMode,
                  title: "Smart Local",
                  desc: "Instant, free, offline",
                },
                {
                  id: "gemini" as EngineMode,
                  title: "Gemini Live",
                  desc: "gemini-2.5-flash",
                },
                {
                  id: "openai" as EngineMode,
                  title: "OpenAI Live",
                  desc: "gpt-4o-mini",
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    mode === item.id
                      ? "border-indigo-400/60 bg-indigo-500/15 text-white"
                      : "border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                    {item.title}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {mode === "gemini" && (
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <KeyRound className="h-3.5 w-3.5 text-cyan-400" />
                Google Gemini API Key
              </label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={gKey}
                  onChange={(e) => setGKey(e.target.value)}
                  placeholder="AIzaSy... (or leave blank if set in .env.local)"
                  className="w-full rounded-xl border border-white/10 bg-[#07090f] px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === "openai" && (
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                OpenAI API Key
              </label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={oKey}
                  onChange={(e) => setOKey(e.target.value)}
                  placeholder="sk-... (or leave blank if set in .env.local)"
                  className="w-full rounded-xl border border-white/10 bg-[#07090f] px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              API keys are stored only in your browser&apos;s local storage and are never persisted on any
              server. Smart Local Engine works offline anytime with zero keys.
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
