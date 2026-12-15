"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  FileText,
  Film,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Loader2,
  Megaphone,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { DOMAIN_LIST, WEAK_PROMPT_EXAMPLES, formatMasterPrompt } from "@/lib/domains";
import {
  analyzeWeakPrompt,
  applyRefinement,
  detectDomain,
  generateLocalEnhancedPrompt,
} from "@/lib/promptEngine";
import type {
  DepthLevel,
  EngineMode,
  EnhancedPromptResult,
  OutputStyle,
  PromptDomain,
  PromptPillars,
  RefinementAction,
} from "@/lib/types";
import { HistoryDrawer } from "./HistoryDrawer";
import { Navbar } from "./Navbar";
import { PILLAR_META, PillarCard } from "./PillarCard";
import { SettingsModal } from "./SettingsModal";

const STORAGE_HISTORY_KEY = "prompty_history_v1";
const STORAGE_SETTINGS_KEY = "prompty_settings_v1";

function getDomainIcon(id: PromptDomain) {
  switch (id) {
    case "website":
      return Globe;
    case "coding":
      return Code2;
    case "video":
      return Film;
    case "image":
      return ImageIcon;
    case "content":
      return Megaphone;
    case "business":
      return TrendingUp;
    case "education":
      return GraduationCap;
    case "general":
      return Layers;
    default:
      return Sparkles;
  }
}

export function PromptyWorkspace() {
  const [weakPrompt, setWeakPrompt] = useState("");
  const [domain, setDomain] = useState<PromptDomain>("auto");
  const [depth, setDepth] = useState<DepthLevel>("advanced");
  const [outputStyle, setOutputStyle] = useState<OutputStyle>("markdown");
  const [audienceOverride, setAudienceOverride] = useState("");
  const [tone, setTone] = useState("");
  const [languageNote, setLanguageNote] = useState("");
  const [showAdvancedControls, setShowAdvancedControls] = useState(false);

  const [engineMode, setEngineMode] = useState<EngineMode>("local");
  const [geminiKey, setGeminiKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");

  const [result, setResult] = useState<EnhancedPromptResult | null>(null);
  const [activeTab, setActiveTab] = useState<"pillars" | "master">("pillars");
  const [includeAddons, setIncludeAddons] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedMaster, setCopiedMaster] = useState(false);

  const [history, setHistory] = useState<EnhancedPromptResult[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings) as {
          engineMode?: EngineMode;
          geminiKey?: string;
          openaiKey?: string;
        };
        if (parsed.engineMode) setEngineMode(parsed.engineMode);
        if (parsed.geminiKey) setGeminiKey(parsed.geminiKey);
        if (parsed.openaiKey) setOpenaiKey(parsed.openaiKey);
      }

      const savedHistory = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (savedHistory) {
        const parsedHist = JSON.parse(savedHistory) as EnhancedPromptResult[];
        if (Array.isArray(parsedHist)) {
          setHistory(parsedHist);
        }
      }
    } catch {
      // Ignore corrupted localStorage
    }
  }, []);

  const persistHistory = (next: EnhancedPromptResult[]) => {
    setHistory(next);
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next.slice(0, 40)));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSaveSettings = (next: {
    engineMode: EngineMode;
    geminiKey: string;
    openaiKey: string;
  }) => {
    setEngineMode(next.engineMode);
    setGeminiKey(next.geminiKey);
    setOpenaiKey(next.openaiKey);
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const liveDiagnostic = useMemo(() => {
    if (!weakPrompt.trim()) {
      return {
        weakScore: 0,
        missing: ["role", "context", "task", "audience", "format", "constraints"] as Array<
          keyof PromptPillars
        >,
        predictedDomain: "auto" as PromptDomain,
      };
    }
    const analysis = analyzeWeakPrompt(weakPrompt);
    const predictedDomain = detectDomain(weakPrompt, domain);
    return {
      weakScore: analysis.weakScore,
      missing: analysis.missing,
      predictedDomain,
    };
  }, [weakPrompt, domain]);

  const masterPromptText = useMemo(() => {
    if (!result) return "";
    return formatMasterPrompt(result.pillars, outputStyle, result.proAddons, includeAddons);
  }, [result, outputStyle, includeAddons]);

  const runEnhancement = async (overridePrompt?: string, overrideDomain?: PromptDomain) => {
    const promptToUse = (overridePrompt ?? weakPrompt).trim();
    const domainToUse = overrideDomain ?? domain;

    if (!promptToUse) {
      setErrorMsg("Enter a short or weak prompt first (even 3–4 words works!).");
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    try {
      if (engineMode === "local") {
        const localResult = generateLocalEnhancedPrompt({
          weakPrompt: promptToUse,
          domain: domainToUse,
          audienceOverride,
          depth,
          outputStyle,
          tone,
          languageNote,
        });
        setResult(localResult);
        persistHistory([localResult, ...history]);
        setLoading(false);
        return;
      }

      const apiKey = engineMode === "gemini" ? geminiKey : openaiKey;
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weakPrompt: promptToUse,
          domain: domainToUse,
          audienceOverride,
          depth,
          tone,
          languageNote,
          engineMode,
          apiKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.fallbackResult) {
          setResult(data.fallbackResult as EnhancedPromptResult);
          persistHistory([data.fallbackResult as EnhancedPromptResult, ...history]);
        }
        setErrorMsg(data.error || "Live AI request failed.");
        setLoading(false);
        return;
      }

      const enhanced = data.result as EnhancedPromptResult;
      setResult(enhanced);
      persistHistory([enhanced, ...history]);
      if (data.warning) {
        setErrorMsg(data.warning);
      }
    } catch {
      // Fallback to local engine seamlessly if network fails
      const fallback = generateLocalEnhancedPrompt({
        weakPrompt: promptToUse,
        domain: domainToUse,
        audienceOverride,
        depth,
        outputStyle,
        tone,
        languageNote,
      });
      setResult(fallback);
      persistHistory([fallback, ...history]);
      setErrorMsg("Network error reaching Live AI; generated using Smart Local Engine instead.");
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (examplePrompt: string, exampleDomain: PromptDomain) => {
    setWeakPrompt(examplePrompt);
    setDomain(exampleDomain);
    void runEnhancement(examplePrompt, exampleDomain);
  };

  const handlePillarUpdate = (key: keyof PromptPillars, nextValue: string) => {
    if (!result) return;
    const updated: EnhancedPromptResult = {
      ...result,
      pillars: {
        ...result.pillars,
        [key]: nextValue,
      },
    };
    setResult(updated);
  };

  const handleRefinement = (action: RefinementAction) => {
    if (!result) return;
    const refined = applyRefinement(result, action);
    setResult(refined);
  };

  const handleCopyMaster = async () => {
    if (!masterPromptText) return;
    await navigator.clipboard.writeText(masterPromptText);
    setCopiedMaster(true);
    setTimeout(() => setCopiedMaster(false), 1800);
  };

  const handleDownloadPrompt = () => {
    if (!masterPromptText || !result) return;
    const ext = outputStyle === "json" ? "json" : outputStyle === "xml" ? "xml" : "md";
    const blob = new Blob([masterPromptText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prompty-${result.detectedDomain}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasActiveKey =
    engineMode === "local" ||
    (engineMode === "gemini" && Boolean(geminiKey.trim())) ||
    (engineMode === "openai" && Boolean(openaiKey.trim()));

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#07090f]">
      {/* Subtle ambient backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-[130px]" />
        <div className="absolute top-1/3 right-1/5 h-80 w-80 rounded-full bg-cyan-500/8 blur-[130px]" />
      </div>

      <Navbar
        engineMode={engineMode}
        hasApiKey={hasActiveKey}
        historyCount={history.length}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <section className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-200">
            <Wand2 className="h-3.5 w-3.5 text-indigo-400" />
            Any Domain · Video Gen · Website Dev · Coding · Image Gen · Copywriting
          </div>
          <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Turn any weak idea into an{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              engineered master prompt
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Give Prompty a short, rough prompt in English or Hinglish. It automatically structures
            <span className="text-slate-200"> Role</span>,
            <span className="text-slate-200"> Context</span>,
            <span className="text-slate-200"> Task</span>,
            <span className="text-slate-200"> Target Audience</span>,
            <span className="text-slate-200"> Format</span>, and
            <span className="text-slate-200"> Constraints</span>.
          </p>
        </section>

        {/* Main Workbench Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Weak Prompt Input Workbench */}
          <section className="lg:col-span-5">
            <div className="sticky top-20 rounded-2xl border border-white/[0.08] bg-[#0d111a]/95 p-5 shadow-2xl">
              {/* Domain Pills */}
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    1. Prompt Category
                  </label>
                  {domain === "auto" && weakPrompt.trim() && (
                    <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
                      Detected: {DOMAIN_LIST.find((d) => d.id === liveDiagnostic.predictedDomain)?.label}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DOMAIN_LIST.map((item) => {
                    const Icon = getDomainIcon(item.id);
                    const active = domain === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDomain(item.id)}
                        title={item.description}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-indigo-400/60 bg-indigo-500/20 text-white shadow-sm shadow-indigo-500/10"
                            : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weak Prompt Input */}
              <div className="mb-3">
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="weak-prompt-input"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    2. Your Weak / Short Prompt
                  </label>
                  {weakPrompt && (
                    <button
                      type="button"
                      onClick={() => {
                        setWeakPrompt("");
                        setErrorMsg(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>

                <textarea
                  id="weak-prompt-input"
                  value={weakPrompt}
                  onChange={(e) => setWeakPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                      e.preventDefault();
                      void runEnhancement();
                    }
                  }}
                  rows={5}
                  placeholder="Example: make a fitness website&#10;or: drone shot of neon tokyo in rain&#10;or: python script to clean csv data"
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#07090f] p-3.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none"
                />

                {/* Live Weak Prompt Diagnostic */}
                <div className="mt-2.5 rounded-xl border border-white/[0.06] bg-[#090d16] p-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Live Input Strength</span>
                    <span
                      className={`font-semibold ${
                        !weakPrompt.trim()
                          ? "text-slate-500"
                          : liveDiagnostic.weakScore < 40
                            ? "text-rose-400"
                            : "text-amber-300"
                      }`}
                    >
                      {weakPrompt.trim() ? `${liveDiagnostic.weakScore}/100 (Needs Upgrade)` : "Waiting for input"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(["role", "context", "task", "audience", "format", "constraints"] as const).map(
                      (pillar) => {
                        const isMissing = !weakPrompt.trim() || liveDiagnostic.missing.includes(pillar);
                        return (
                          <span
                            key={pillar}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium capitalize ${
                              isMissing
                                ? "bg-rose-500/10 text-rose-300/80"
                                : "bg-emerald-500/15 text-emerald-300"
                            }`}
                          >
                            {isMissing ? `× ${pillar}` : `✓ ${pillar}`}
                          </span>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Examples */}
              <div className="mb-4">
                <p className="mb-1.5 text-[11px] font-medium text-slate-400">
                  Try a 1-click weak prompt example:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {WEAK_PROMPT_EXAMPLES.map((ex) => (
                    <button
                      key={ex.label}
                      type="button"
                      onClick={() => handleExampleClick(ex.prompt, ex.domain)}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-indigo-400/40 hover:bg-indigo-500/10 hover:text-white"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Calibration Accordion */}
              <div className="mb-4 rounded-xl border border-white/[0.07] bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => setShowAdvancedControls((s) => !s)}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
                    Calibration Controls (Audience, Depth, Tone)
                  </span>
                  {showAdvancedControls ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>

                {showAdvancedControls && (
                  <div className="space-y-3 border-t border-white/[0.07] px-3.5 py-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-400">
                        Complexity & Depth
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(["standard", "advanced", "master"] as DepthLevel[]).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setDepth(lvl)}
                            className={`rounded-lg border py-1.5 text-xs font-medium capitalize transition ${
                              depth === lvl
                                ? "border-indigo-400/60 bg-indigo-500/20 text-white"
                                : "border-white/10 bg-[#07090f] text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-400">
                        Custom Target Audience (Optional)
                      </label>
                      <input
                        type="text"
                        value={audienceOverride}
                        onChange={(e) => setAudienceOverride(e.target.value)}
                        placeholder="e.g., Indian college students, SaaS founders, kids"
                        className="w-full rounded-lg border border-white/10 bg-[#07090f] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-400">
                          Tone (Optional)
                        </label>
                        <input
                          type="text"
                          value={tone}
                          onChange={(e) => setTone(e.target.value)}
                          placeholder="e.g., Bold, Technical"
                          className="w-full rounded-lg border border-white/10 bg-[#07090f] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-400">
                          Language Note
                        </label>
                        <input
                          type="text"
                          value={languageNote}
                          onChange={(e) => setLanguageNote(e.target.value)}
                          placeholder="e.g., Hinglish, English"
                          className="w-full rounded-lg border border-white/10 bg-[#07090f] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={() => void runEnhancement()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Architecting Strong Prompt...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Transform to Strong Prompt
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <p className="mt-2 text-center text-[11px] text-slate-500">
                Shortcut: <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-slate-300">Ctrl</kbd> +{" "}
                <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-slate-300">Enter</kbd>
              </p>
            </div>
          </section>

          {/* RIGHT: Strong Prompt Output Studio */}
          <section className="lg:col-span-7">
            {!result ? (
              <div className="flex min-h-[540px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0d111a]/50 p-8 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h2 className="text-lg font-semibold text-white">
                  Your Engineered Master Prompt Appears Here
                </h2>
                <p className="mt-2 max-w-md text-sm text-slate-400">
                  Type a weak prompt on the left or click any example chip (like{" "}
                  <span className="text-slate-200">&ldquo;Video Gen&rdquo;</span> or{" "}
                  <span className="text-slate-200">&ldquo;Website Dev&rdquo;</span>) to see all 6
                  pillars generated instantly.
                </p>

                <div className="mt-8 grid w-full max-w-xl grid-cols-2 gap-2.5 text-left sm:grid-cols-3">
                  {PILLAR_META.map((p) => (
                    <div
                      key={p.key}
                      className="rounded-xl border border-white/[0.06] bg-[#121724]/70 p-3"
                    >
                      <span className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${p.badgeColor}`}>
                        {p.title}
                      </span>
                      <p className="mt-1.5 text-[11px] text-slate-400">{p.subtitle}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Score & Action Banner */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#0d111a]/95 p-5 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-200">
                          {result.domainLabel}
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300">
                          {result.engineUsed}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        Input: <span className="italic text-slate-300">&ldquo;{result.weakPrompt}&rdquo;</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadPrompt}
                        title="Download Master Prompt"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Export</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyMaster}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                      >
                        {copiedMaster ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Master Prompt
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Strength Progress Bar */}
                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-white/[0.06] bg-[#07090f] p-3.5 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-400">Before (Weak Prompt)</span>
                        <span className="font-semibold text-rose-400">{result.weakScore}/100</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-rose-500/80 transition-all duration-500"
                          style={{ width: `${result.weakScore}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-300">After (6-Pillar Master)</span>
                        <span className="font-semibold text-emerald-400">{result.strongScore}/100</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                          style={{ width: `${result.strongScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Iterative Refinement Chips */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-medium text-slate-400">Refine further:</span>
                    {[
                      { id: "edge-cases" as RefinementAction, label: "+ Edge Cases" },
                      { id: "strict-constraints" as RefinementAction, label: "+ Stricter Constraints" },
                      { id: "cinematic-detail" as RefinementAction, label: "+ Vivid Visual Detail" },
                      { id: "step-by-step" as RefinementAction, label: "+ Step-by-Step" },
                      { id: "simplify-jargon" as RefinementAction, label: "Simplify Jargon" },
                    ].map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => handleRefinement(chip.id)}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* View Mode Tabs & Format Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0d111a] p-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab("pillars")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        activeTab === "pillars"
                          ? "bg-indigo-500 text-white"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      6-Pillar Breakdown
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("master")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        activeTab === "master"
                          ? "bg-indigo-500 text-white"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Unified Master Prompt
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="mr-1 hidden text-[11px] text-slate-500 sm:inline">Format:</span>
                    {(
                      [
                        { id: "markdown", label: "Markdown" },
                        { id: "xml", label: "XML" },
                        { id: "prose", label: "Prose" },
                        { id: "json", label: "JSON" },
                      ] as Array<{ id: OutputStyle; label: string }>
                    ).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => {
                          setOutputStyle(fmt.id);
                          setActiveTab("master");
                        }}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                          outputStyle === fmt.id
                            ? "bg-white/15 text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab Body */}
                {activeTab === "pillars" ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                      {PILLAR_META.map((meta) => (
                        <PillarCard
                          key={meta.key}
                          meta={meta}
                          value={result.pillars[meta.key]}
                          wasMissing={result.missingInWeak.includes(meta.key)}
                          onChange={handlePillarUpdate}
                        />
                      ))}
                    </div>

                    {/* Domain Pro Add-ons + Improvements */}
                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                      <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.04] p-4">
                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                          {result.proAddons.title}
                        </h3>
                        <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                          {result.proAddons.items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                          Why This Prompt Is Stronger
                        </h3>
                        <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                          {result.improvementsMade.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/[0.08] bg-[#0d111a] p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={includeAddons}
                          onChange={(e) => setIncludeAddons(e.target.checked)}
                          className="h-3.5 w-3.5 rounded border-white/20 bg-[#07090f] text-indigo-500"
                        />
                        Include {result.proAddons.title}
                      </label>

                      <span className="text-[11px] text-slate-400">
                        {masterPromptText.length} chars · {masterPromptText.split(/\s+/).length} words
                      </span>
                    </div>

                    <pre className="max-h-[560px] overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.08] bg-[#07090f] p-4 font-mono text-xs leading-relaxed text-slate-200">
                      {masterPromptText}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <HistoryDrawer
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={(item) => {
          setWeakPrompt(item.weakPrompt);
          setDomain(item.detectedDomain);
          setResult(item);
        }}
        onToggleFavorite={(id) =>
          persistHistory(
            history.map((item) =>
              item.id === id ? { ...item, favorite: !item.favorite } : item
            )
          )
        }
        onDelete={(id) => persistHistory(history.filter((item) => item.id !== id))}
        onClearAll={() => persistHistory([])}
      />

      <SettingsModal
        open={settingsOpen}
        engineMode={engineMode}
        geminiKey={geminiKey}
        openaiKey={openaiKey}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
}
