import type { DomainMeta, OutputStyle, PromptDomain, PromptPillars } from "./types";

export const DOMAIN_LIST: DomainMeta[] = [
  {
    id: "auto",
    label: "Auto-Detect",
    shortLabel: "Auto",
    description: "Automatically identifies intent across any domain",
    accentColor: "#6366f1",
  },
  {
    id: "website",
    label: "Website Development",
    shortLabel: "Website",
    description: "UI/UX, Next.js, landing pages, SaaS, SEO & responsive builds",
    accentColor: "#06b6d4",
  },
  {
    id: "coding",
    label: "Coding & Engineering",
    shortLabel: "Coding",
    description: "APIs, scripts, debugging, SQL, architecture & tests",
    accentColor: "#10b981",
  },
  {
    id: "video",
    label: "Video Generation",
    shortLabel: "Video Gen",
    description: "Sora, Runway, Veo, Kling — camera, lighting, motion & pacing",
    accentColor: "#f43f5e",
  },
  {
    id: "image",
    label: "Image Generation",
    shortLabel: "Image Gen",
    description: "Midjourney, Flux, Imagen — framing, lens, mood & style",
    accentColor: "#a855f7",
  },
  {
    id: "content",
    label: "Content & Copywriting",
    shortLabel: "Content",
    description: "YouTube scripts, hooks, ads, emails, blogs & storytelling",
    accentColor: "#f59e0b",
  },
  {
    id: "business",
    label: "Business & Strategy",
    shortLabel: "Business",
    description: "PRDs, pitch decks, market research, growth & workflows",
    accentColor: "#3b82f6",
  },
  {
    id: "education",
    label: "Learning & Research",
    shortLabel: "Learning",
    description: "Deep explanations, roadmaps, analogies & study guides",
    accentColor: "#14b8a6",
  },
  {
    id: "general",
    label: "General Master",
    shortLabel: "General",
    description: "Universal structured framework for any task",
    accentColor: "#64748b",
  },
];

export interface ExamplePrompt {
  label: string;
  domain: PromptDomain;
  prompt: string;
}

export const WEAK_PROMPT_EXAMPLES: ExamplePrompt[] = [
  {
    label: "Website Dev",
    domain: "website",
    prompt: "make a modern gym and fitness website",
  },
  {
    label: "Video Gen",
    domain: "video",
    prompt: "cyberpunk mumbai street drone shot in heavy rain",
  },
  {
    label: "Coding",
    domain: "coding",
    prompt: "python script to scrape remote developer jobs and save to csv",
  },
  {
    label: "Image Gen",
    domain: "image",
    prompt: "minimalist luxury coffee brand logo with gold accent",
  },
  {
    label: "YouTube / Content",
    domain: "content",
    prompt: "youtube video script on how AI agents work",
  },
  {
    label: "Business / PRD",
    domain: "business",
    prompt: "launch plan for an AI resume builder SaaS for college students",
  },
  {
    label: "Learning",
    domain: "education",
    prompt: "explain kubernetes and docker simply",
  },
];

export function formatMasterPrompt(
  pillars: PromptPillars,
  style: OutputStyle,
  proAddons?: { title: string; items: string[] },
  includeAddons = true
): string {
  const addonsBlock =
    includeAddons && proAddons && proAddons.items.length > 0
      ? `\n\n### ${proAddons.title}\n${proAddons.items.map((item) => `- ${item}`).join("\n")}`
      : "";

  if (style === "xml") {
    const addonsXml =
      includeAddons && proAddons && proAddons.items.length > 0
        ? `\n  <domain_specifications title="${proAddons.title}">\n${proAddons.items
            .map((item) => `    <spec>${item}</spec>`)
            .join("\n")}\n  </domain_specifications>`
        : "";
    return `<prompt>
  <role>
    ${pillars.role}
  </role>
  <context>
    ${pillars.context}
  </context>
  <task>
    ${pillars.task}
  </task>
  <audience>
    ${pillars.audience}
  </audience>
  <format>
    ${pillars.format}
  </format>
  <constraints>
    ${pillars.constraints}
  </constraints>${addonsXml}
</prompt>`;
  }

  if (style === "prose") {
    const addonsProse =
      includeAddons && proAddons && proAddons.items.length > 0
        ? ` Additionally, incorporate these ${proAddons.title.toLowerCase()}: ${proAddons.items.join("; ")}.`
        : "";
    return `${pillars.role} ${pillars.context} Your task is as follows: ${pillars.task} Tailor the output specifically for ${pillars.audience}. Deliver the final response using this structure: ${pillars.format} Strictly adhere to these constraints: ${pillars.constraints}${addonsProse}`;
  }

  if (style === "json") {
    return JSON.stringify(
      {
        role: pillars.role,
        context: pillars.context,
        task: pillars.task,
        audience: pillars.audience,
        format: pillars.format,
        constraints: pillars.constraints,
        ...(includeAddons && proAddons
          ? { [proAddons.title]: proAddons.items }
          : {}),
      },
      null,
      2
    );
  }

  // Default: structured markdown
  return `### 1. Role
${pillars.role}

### 2. Context
${pillars.context}

### 3. Task
${pillars.task}

### 4. Target Audience
${pillars.audience}

### 5. Output Format
${pillars.format}

### 6. Constraints & Guardrails
${pillars.constraints}${addonsBlock}`;
}
