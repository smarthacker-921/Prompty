import { NextRequest, NextResponse } from "next/server";
import { analyzeWeakPrompt, detectDomain, generateLocalEnhancedPrompt } from "@/lib/promptEngine";
import type {
  DepthLevel,
  EngineMode,
  EnhancedPromptResult,
  PromptDomain,
  PromptPillars,
  ResolvedDomain,
} from "@/lib/types";

interface EnhanceBody {
  weakPrompt: string;
  domain?: PromptDomain;
  audienceOverride?: string;
  depth?: DepthLevel;
  tone?: string;
  languageNote?: string;
  engineMode?: EngineMode;
  apiKey?: string;
}

const SYSTEM_INSTRUCTION = `You are Prompty, an elite Principal Prompt Architect.
Your job is to transform ANY short, vague, or weak user prompt (even 2-5 words, or written in Hinglish/informal phrasing) across ANY domain (Video Generation like Sora/Runway/Kling/Veo, Website Development, Coding & Software Engineering, Image Generation like Midjourney/Flux, Content & Copywriting, Business Strategy, Education, or General tasks) into a super-detailed, production-grade Master Prompt.

You MUST return strictly valid JSON matching this exact schema:
{
  "detectedDomain": "website" | "coding" | "video" | "image" | "content" | "business" | "education" | "general",
  "domainLabel": "Human-readable domain name",
  "strongScore": number between 92 and 99,
  "pillars": {
    "role": "Expert persona, seniority, and specialized background assigned to the AI",
    "context": "Rich situational background, intent, environment/stack/aesthetic context, and implicit goals resolved cleanly",
    "task": "Detailed, step-by-step execution instructions, deliverables, technical/creative specifications, and edge cases",
    "audience": "Exact target audience, expertise level, expectations, and calibration",
    "format": "Exact output structure, sections, schema, aspect ratio/length, or code organization rules",
    "constraints": "Strict guardrails, negative constraints, quality bar, what to avoid, and accuracy/verification rules"
  },
  "proAddons": {
    "title": "Domain-specific pro checklist or parameter title (e.g., Cinematography & Model Parameters, Engineering Guardrails, UX & SEO Specs)",
    "items": ["3 concise, high-impact domain-specific specs or checks"]
  },
  "improvementsMade": ["4 to 6 short bullets summarizing how the weak prompt was upgraded"]
}

Rules:
- For Video Generation prompts: include camera movement, lens focal length, lighting, color grade, temporal pacing (beat by beat), aspect ratio/FPS, and negative artifact constraints (no morphing, no jitter).
- For Website Development prompts: include layout sections, design tokens/hierarchy, responsive breakpoints, accessibility, interactivity, SEO, and code quality rules.
- For Coding prompts: include architecture, language/stack conventions, input validation, error handling, edge cases, complexity, and test expectations.
- For Image Generation prompts: include subject detail, framing/angle, lighting, color harmony, medium/render style, and negative prompt exclusions.
- Make every field deeply tailored to the user's specific topic—never generic filler.`;

async function callGemini(apiKey: string, userPayload: string): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPayload }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || typeof text !== "string") {
    throw new Error("Gemini returned an empty response.");
  }
  return text;
}

async function callOpenAI(apiKey: string, userPayload: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_INSTRUCTION },
        { role: "user", content: userPayload },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text || typeof text !== "string") {
    throw new Error("OpenAI returned an empty response.");
  }
  return text;
}

function validatePillars(raw: unknown): PromptPillars | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const keys: Array<keyof PromptPillars> = [
    "role",
    "context",
    "task",
    "audience",
    "format",
    "constraints",
  ];
  for (const key of keys) {
    if (typeof obj[key] !== "string" || !obj[key].trim()) {
      return null;
    }
  }
  return {
    role: String(obj.role).trim(),
    context: String(obj.context).trim(),
    task: String(obj.task).trim(),
    audience: String(obj.audience).trim(),
    format: String(obj.format).trim(),
    constraints: String(obj.constraints).trim(),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as EnhanceBody;
    const weakPrompt = (body.weakPrompt || "").trim();

    if (!weakPrompt) {
      return NextResponse.json({ error: "Please enter a weak prompt to enhance." }, { status: 400 });
    }
    if (weakPrompt.length > 4000) {
      return NextResponse.json(
        { error: "Weak prompt is too long (max 4000 characters)." },
        { status: 400 }
      );
    }

    const domain: PromptDomain = body.domain || "auto";
    const depth: DepthLevel = body.depth || "advanced";
    const engineMode: EngineMode = body.engineMode || "local";

    const localBaseline = generateLocalEnhancedPrompt({
      weakPrompt,
      domain,
      audienceOverride: body.audienceOverride,
      depth,
      outputStyle: "markdown",
      tone: body.tone,
      languageNote: body.languageNote,
    });

    if (engineMode === "local") {
      return NextResponse.json({ result: localBaseline });
    }

    const effectiveKey =
      body.apiKey?.trim() ||
      (engineMode === "gemini" ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY) ||
      "";

    if (!effectiveKey) {
      return NextResponse.json(
        {
          error: `No ${engineMode === "gemini" ? "Gemini" : "OpenAI"} API key found. Add your key in Settings or switch to Smart Local Engine.`,
          fallbackResult: localBaseline,
        },
        { status: 400 }
      );
    }

    const userPayload = JSON.stringify({
      weakPrompt,
      preferredDomain: domain === "auto" ? `auto-detect (hint: ${detectDomain(weakPrompt, "auto")})` : domain,
      depthLevel: depth,
      audienceOverride: body.audienceOverride?.trim() || "infer optimal target audience",
      tonePreference: body.tone?.trim() || "authoritative, clear, practical",
      languageNote: body.languageNote?.trim() || "English (understand Hinglish/mixed input if present)",
    });

    const rawJsonText =
      engineMode === "gemini"
        ? await callGemini(effectiveKey, userPayload)
        : await callOpenAI(effectiveKey, userPayload);

    const parsed = JSON.parse(rawJsonText) as Record<string, unknown>;
    const validPillars = validatePillars(parsed.pillars);

    if (!validPillars) {
      return NextResponse.json({
        result: localBaseline,
        warning: "AI response missed required fields; used Smart Local Engine output.",
      });
    }

    const { weakScore, missing } = analyzeWeakPrompt(weakPrompt);
    const validDomains: ResolvedDomain[] = [
      "website",
      "coding",
      "video",
      "image",
      "content",
      "business",
      "education",
      "general",
    ];
    const resolvedDomain = validDomains.includes(parsed.detectedDomain as ResolvedDomain)
      ? (parsed.detectedDomain as ResolvedDomain)
      : localBaseline.detectedDomain;

    const proAddonsObj =
      parsed.proAddons && typeof parsed.proAddons === "object"
        ? (parsed.proAddons as { title?: unknown; items?: unknown })
        : null;

    const result: EnhancedPromptResult = {
      id: `pr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      weakPrompt,
      detectedDomain: resolvedDomain,
      domainLabel:
        typeof parsed.domainLabel === "string" && parsed.domainLabel.trim()
          ? parsed.domainLabel.trim()
          : localBaseline.domainLabel,
      engineUsed: engineMode === "gemini" ? "Gemini AI (Live)" : "OpenAI (Live)",
      weakScore,
      strongScore:
        typeof parsed.strongScore === "number"
          ? Math.max(88, Math.min(99, Math.round(parsed.strongScore)))
          : 96,
      missingInWeak: missing,
      pillars: validPillars,
      proAddons:
        proAddonsObj &&
        typeof proAddonsObj.title === "string" &&
        Array.isArray(proAddonsObj.items)
          ? {
              title: proAddonsObj.title,
              items: proAddonsObj.items.map(String).slice(0, 5),
            }
          : localBaseline.proAddons,
      improvementsMade: Array.isArray(parsed.improvementsMade)
        ? parsed.improvementsMade.map(String).slice(0, 6)
        : localBaseline.improvementsMade,
      createdAt: Date.now(),
    };

    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to enhance prompt.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
