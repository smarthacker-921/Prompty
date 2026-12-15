export type PromptDomain =
  | "auto"
  | "website"
  | "coding"
  | "video"
  | "image"
  | "content"
  | "business"
  | "education"
  | "general";

export type ResolvedDomain = Exclude<PromptDomain, "auto">;

export type OutputStyle = "markdown" | "xml" | "prose" | "json";

export type DepthLevel = "standard" | "advanced" | "master";

export type EngineMode = "local" | "gemini" | "openai";

export type RefinementAction =
  | "edge-cases"
  | "strict-constraints"
  | "cinematic-detail"
  | "step-by-step"
  | "simplify-jargon";

export interface PromptPillars {
  role: string;
  context: string;
  task: string;
  audience: string;
  format: string;
  constraints: string;
}

export interface EnhanceRequestOptions {
  weakPrompt: string;
  domain: PromptDomain;
  audienceOverride?: string;
  depth: DepthLevel;
  outputStyle: OutputStyle;
  tone?: string;
  languageNote?: string;
}

export interface EnhancedPromptResult {
  id: string;
  weakPrompt: string;
  detectedDomain: ResolvedDomain;
  domainLabel: string;
  engineUsed: string;
  weakScore: number;
  strongScore: number;
  missingInWeak: Array<keyof PromptPillars>;
  pillars: PromptPillars;
  proAddons: {
    title: string;
    items: string[];
  };
  improvementsMade: string[];
  createdAt: number;
  favorite?: boolean;
}

export interface DomainMeta {
  id: PromptDomain;
  label: string;
  shortLabel: string;
  description: string;
  accentColor: string;
}
