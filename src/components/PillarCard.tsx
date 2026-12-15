"use client";

import { useState } from "react";
import { Check, Copy, Pencil, Save } from "lucide-react";
import type { PromptPillars } from "@/lib/types";

interface PillarMeta {
  key: keyof PromptPillars;
  title: string;
  subtitle: string;
  badgeColor: string;
  ringColor: string;
}

export const PILLAR_META: PillarMeta[] = [
  {
    key: "role",
    title: "1. Role Assigned",
    subtitle: "Expert persona & domain authority",
    badgeColor: "bg-indigo-500/15 text-indigo-300 border-indigo-400/25",
    ringColor: "focus:border-indigo-400/60",
  },
  {
    key: "context",
    title: "2. Context",
    subtitle: "Background, intent & environment",
    badgeColor: "bg-cyan-500/15 text-cyan-300 border-cyan-400/25",
    ringColor: "focus:border-cyan-400/60",
  },
  {
    key: "task",
    title: "3. Core Task",
    subtitle: "Specific deliverables & execution steps",
    badgeColor: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
    ringColor: "focus:border-emerald-400/60",
  },
  {
    key: "audience",
    title: "4. Target Audience",
    subtitle: "Who the output is crafted for",
    badgeColor: "bg-amber-500/15 text-amber-300 border-amber-400/25",
    ringColor: "focus:border-amber-400/60",
  },
  {
    key: "format",
    title: "5. Output Format",
    subtitle: "Structure, layout & presentation rules",
    badgeColor: "bg-purple-500/15 text-purple-300 border-purple-400/25",
    ringColor: "focus:border-purple-400/60",
  },
  {
    key: "constraints",
    title: "6. Constraints & Guardrails",
    subtitle: "Strict boundaries, do's & don'ts",
    badgeColor: "bg-rose-500/15 text-rose-300 border-rose-400/25",
    ringColor: "focus:border-rose-400/60",
  },
];

interface PillarCardProps {
  meta: PillarMeta;
  value: string;
  wasMissing: boolean;
  onChange: (key: keyof PromptPillars, nextValue: string) => void;
}

export function PillarCard({ meta, value, wasMissing, onChange }: PillarCardProps) {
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
    <div className="group flex flex-col rounded-2xl border border-white/[0.08] bg-[#121724]/90 p-4 transition hover:border-white/[0.15]">
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${meta.badgeColor}`}
            >
              {meta.title}
            </span>
            {wasMissing && (
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                + Added
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">{meta.subtitle}</p>
        </div>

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
              title="Edit this pillar"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-200"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy section"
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
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200/95">{value}</p>
      )}
    </div>
  );
}
