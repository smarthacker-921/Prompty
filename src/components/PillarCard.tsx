"use client";

import { useState } from "react";
import { Check, Copy, Pencil, Save } from "lucide-react";
import type { PromptPillars } from "@/lib/types";

interface PillarMeta {
  key: keyof PromptPillars;
  title: string;
  badgeColor: string;
  ringColor: string;
}

export const PILLAR_META: PillarMeta[] = [
  {
    key: "role",
    title: "Role",
    badgeColor: "bg-indigo-500/15 text-indigo-300 border-indigo-400/25",
    ringColor: "focus:border-indigo-400/60",
  },
  {
    key: "context",
    title: "Context",
    badgeColor: "bg-cyan-500/15 text-cyan-300 border-cyan-400/25",
    ringColor: "focus:border-cyan-400/60",
  },
  {
    key: "task",
    title: "Task",
    badgeColor: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
    ringColor: "focus:border-emerald-400/60",
  },
  {
    key: "audience",
    title: "Audience",
    badgeColor: "bg-amber-500/15 text-amber-300 border-amber-400/25",
    ringColor: "focus:border-amber-400/60",
  },
  {
    key: "format",
    title: "Format",
    badgeColor: "bg-purple-500/15 text-purple-300 border-purple-400/25",
    ringColor: "focus:border-purple-400/60",
  },
  {
    key: "constraints",
    title: "Constraints",
    badgeColor: "bg-rose-500/15 text-rose-300 border-rose-400/25",
    ringColor: "focus:border-rose-400/60",
  },
];

interface PillarCardProps {
  meta: PillarMeta;
  value: string;
  index?: number;
  onChange: (key: keyof PromptPillars, nextValue: string) => void;
}

export function PillarCard({ meta, value, index = 0, onChange }: PillarCardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleStartEdit = () => {
    setDraft(value);
    setEditing(true);
  };

  const handleSave = () => {
    if (draft.trim()) {
      onChange(meta.key, draft.trim());
    }
    setEditing(false);
  };

  return (
    <div
      style={{ animationDelay: `${index * 55}ms` }}
      className="animate-fade-up flex flex-col rounded-2xl border border-white/[0.08] bg-[#111622]/90 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.16] hover:shadow-lg hover:shadow-black/30"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeColor}`}
        >
          {meta.title}
        </span>

        <div className="flex items-center gap-1">
          {editing ? (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/30"
            >
              <Save className="h-3 w-3" />
              Save
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              title={`Edit ${meta.title}`}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-200"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title={`Copy ${meta.title}`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-200"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {editing ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          className={`w-full rounded-xl border border-white/15 bg-[#090d16] p-3 text-sm leading-relaxed text-slate-100 outline-none ${meta.ringColor}`}
        />
      ) : (
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">{value}</p>
      )}
    </div>
  );
}
