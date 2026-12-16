"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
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
  const [showCustomize, setShowCustomize] = useState(false);

  const [engineMode, setEngineMode] = useState<EngineMode>("local");
  const [geminiKey, setGeminiKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");

  const [result, setResult] = useState<EnhancedPromptResult | null>(null);
  const [activeTab, setActiveTab] = useState<"pillars" | "master">("pillars");
  const [includeAddons, setIncludeAddons] = useState(true);
  const [appliedRefinements, setAppliedRefinements] = useState<RefinementAction[]>([]);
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
        // Hydrate persisted browser preferences after client-side mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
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
    if (!weakPrompt.trim()) return null;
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
      setErrorMsg("Enter a short prompt first.");
      return;
    }

    setErrorMsg(null);
    setAppliedRefinements([]);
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
      setErrorMsg("Network error — switched to Local Engine.");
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
    setResult({
      ...result,
      pillars: {
        ...result.pillars,
        [key]: nextValue,
      },
    });
  };

  const handleRefinement = (action: RefinementAction) => {
    if (!result || appliedRefinements.includes(action)) return;
    setResult(applyRefinement(result, action));
    setAppliedRefinements((prev) => [...prev, action]);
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
      {/* Smooth continuous animated background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-grid-breathe absolute inset-0" />
        <div className="animate-aurora-1 absolute -top-44 left-[12%] h-[460px] w-[460px] rounded-full bg-indigo-600/18 blur-[130px]" />
        <div className="animate-aurora-2 absolute top-[28%] right-[10%] h-[420px] w-[420px] rounded-full bg-cyan-500/14 blur-[130px]" />
        <div className="animate-aurora-3 absolute -bottom-32 left-[38%] h-[380px] w-[380px] rounded-full bg-violet-500/14 blur-[130px]" />
      </div>

      <Navbar
        engineMode={engineMode}
        hasApiKey={hasActiveKey}
        historyCount={history.length}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Compact Header */}
        <div className="mb-6 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Weak Prompt{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                → Master Prompt
              </span>
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Any topic or language — structured with Role, Context, Task, Audience, Format & Constraints.
            </p>
          </div>
        </div>

        {/* Main Workbench */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Input Panel */}
          <section className="lg:col-span-5">
            <div className="sticky top-18 rounded-2xl border border-white/[0.08] bg-[#0d111a]/95 p-5 shadow-2xl">
              {/* Category Pills */}
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">Category</span>
                  {domain === "auto" && liveDiagnostic && (
                    <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
                      {DOMAIN_LIST.find((d) => d.id === liveDiagnostic.predictedDomain)?.shortLabel}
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
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-indigo-400/60 bg-indigo-500/20 text-white"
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

              {/* Prompt Input */}
              <div className="mb-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="weak-prompt-input" className="text-xs font-medium text-slate-300">
                    Your Prompt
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
                  placeholder="e.g. make a gym website, drone shot of cyberpunk mumbai, python job scraper..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#07090f] p-3.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none"
                />

                {/* Compact Live Diagnostic — only visible when typing */}
                {liveDiagnostic && (
                  <div className="mt-2 flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#090d16] px-3 py-1.5 text-[11px]">
                    <span className="text-slate-400">
                      Input strength:{" "}
                      <strong
                        className={
                          liveDiagnostic.weakScore < 40 ? "text-rose-400" : "text-amber-300"
                        }
                      >
                        {liveDiagnostic.weakScore}/100
                      </strong>
                    </span>
                    <span className="text-slate-500">
                      {liveDiagnostic.missing.length} pillars missing
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Examples */}
              <div className="mb-4">
                <span className="mb-1.5 block text-[11px] text-slate-400">Examples:</span>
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

              {/* Optional Customization */}
              <div className="mb-4 rounded-xl border border-white/[0.07] bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => setShowCustomize((s) => !s)}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
                    Customize (Optional)
                  </span>
                  {showCustomize ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>

                {showCustomize && (
                  <div className="space-y-3 border-t border-white/[0.07] px-3.5 py-3">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">Detail Level</label>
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

                    <input
                      type="text"
                      value={audienceOverride}
                      onChange={(e) => setAudienceOverride(e.target.value)}
                      placeholder="Target Audience (e.g. Developers, Students, Clients)"
                      className="w-full rounded-lg border border-white/10 bg-[#07090f] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        placeholder="Tone (e.g. Bold)"
                        className="w-full rounded-lg border border-white/10 bg-[#07090f] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={languageNote}
                        onChange={(e) => setLanguageNote(e.target.value)}
                        placeholder="Language (e.g. Hinglish)"
                        className="w-full rounded-lg border border-white/10 bg-[#07090f] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none"
                      />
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition duration-200 hover:brightness-110 hover:shadow-indigo-500/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Strong Prompt
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </section>

          {/* RIGHT: Output Panel */}
          <section className="lg:col-span-7">
            {!result ? (
              <div className="flex min-h-[460px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0d111a]/50 p-8 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  Ready when you are
                </h2>
                <p className="mt-1.5 max-w-sm text-xs text-slate-400">
                  Enter a short prompt on the left or click an example to generate all 6 pillars.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                  {PILLAR_META.map((p) => (
                    <span
                      key={p.key}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${p.badgeColor}`}
                    >
                      {p.title}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div key={result.id} className="animate-fade-up space-y-4">
                {/* Compact Header & Copy Bar */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#0d111a]/95 p-4 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-200">
                        {result.domainLabel}
                      </span>
                      <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                        Strength: {result.weakScore} → {result.strongScore}/100
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadPrompt}
                        title="Export file"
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
                            Copy Full Prompt
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Sleek single progress bar */}
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${result.strongScore}%` }}
                    />
                  </div>

                  {/* Quick Refinement Chips */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] text-slate-400">Refine:</span>
                    {[
                      { id: "edge-cases" as RefinementAction, label: "+ Edge Cases" },
                      { id: "strict-constraints" as RefinementAction, label: "+ Strict Rules" },
                      { id: "cinematic-detail" as RefinementAction, label: "+ Visual Detail" },
                      { id: "step-by-step" as RefinementAction, label: "+ Step-by-Step" },
                      { id: "simplify-jargon" as RefinementAction, label: "Simplify" },
                    ].map((chip) => {
                      const done = appliedRefinements.includes(chip.id);
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          disabled={done}
                          onClick={() => handleRefinement(chip.id)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                            done
                              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                              : "border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white"
                          }`}
                        >
                          {done && <Check className="h-3 w-3" />}
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* View Mode Tabs & Format Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0d111a] p-2">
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
                      6 Pillars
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
                      Full Prompt
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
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

                {/* Output Body */}
                {activeTab === "pillars" ? (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {PILLAR_META.map((meta, idx) => (
                        <PillarCard
                          key={`${result.id}-${meta.key}`}
                          meta={meta}
                          index={idx}
                          value={result.pillars[meta.key]}
                          onChange={handlePillarUpdate}
                        />
                      ))}
                    </div>

                    {/* Domain Pro Specs */}
                    {result.proAddons.items.length > 0 && (
                      <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.04] p-4">
                        <h3 className="mb-2 text-xs font-semibold text-cyan-300">
                          {result.proAddons.title}
                        </h3>
                        <ul className="space-y-1 text-xs leading-relaxed text-slate-300">
                          {result.proAddons.items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="animate-fade-up rounded-2xl border border-white/[0.08] bg-[#0d111a]/95 p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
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
                        {masterPromptText.split(/\s+/).length} words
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
          setAppliedRefinements([]);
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
