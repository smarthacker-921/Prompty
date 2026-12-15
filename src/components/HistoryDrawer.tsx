"use client";

import { useState } from "react";
import { ArrowUpRight, Search, Star, Trash2, X } from "lucide-react";
import type { EnhancedPromptResult } from "@/lib/types";

interface HistoryDrawerProps {
  open: boolean;
  items: EnhancedPromptResult[];
  onClose: () => void;
  onSelect: (item: EnhancedPromptResult) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  open,
  items,
  onClose,
  onSelect,
  onToggleFavorite,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const [query, setQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  if (!open) return null;

  const filtered = items.filter((item) => {
    if (onlyFavorites && !item.favorite) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.weakPrompt.toLowerCase().includes(q) ||
      item.domainLabel.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0c101b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-white">Prompt History</h2>
            <p className="text-xs text-slate-400">{items.length} saved transformations</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 border-b border-white/[0.08] px-5 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search past prompts..."
              className="w-full rounded-xl border border-white/10 bg-[#07090f] py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setOnlyFavorites((f) => !f)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                onlyFavorites
                  ? "border-amber-400/40 bg-amber-500/15 text-amber-200"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200"
              }`}
            >
              <Star className="h-3 w-3" />
              Favorites Only
            </button>
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs text-rose-400/80 transition hover:text-rose-300"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center text-xs text-slate-500">
              <p>No saved prompts match your filter.</p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-white/[0.08] bg-[#121724] p-3.5 transition hover:border-indigo-400/40"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                    {item.domainLabel}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-medium text-emerald-400">
                      {item.weakScore} → {item.strongScore}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item.id)}
                      className="rounded p-1 text-slate-400 hover:text-amber-300"
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          item.favorite ? "fill-amber-400 text-amber-400" : ""
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="rounded p-1 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="line-clamp-2 text-xs text-slate-200">{item.weakPrompt}</p>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString()} · {item.engineUsed}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                  >
                    Load
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
