import type {
  DepthLevel,
  EnhanceRequestOptions,
  EnhancedPromptResult,
  PromptDomain,
  PromptPillars,
  RefinementAction,
  ResolvedDomain,
} from "./types";

const DOMAIN_LABELS: Record<ResolvedDomain, string> = {
  website: "Website Development",
  coding: "Coding & Engineering",
  video: "Video Generation",
  image: "Image Generation",
  content: "Content & Copywriting",
  business: "Business & Strategy",
  education: "Learning & Research",
  general: "General Master",
};

const DOMAIN_KEYWORDS: Record<Exclude<ResolvedDomain, "general">, Array<{ term: string; weight: number }>> = {
  video: [
    { term: "video", weight: 4 },
    { term: "sora", weight: 5 },
    { term: "runway", weight: 5 },
    { term: "kling", weight: 5 },
    { term: "veo", weight: 5 },
    { term: "pika", weight: 5 },
    { term: "luma", weight: 4 },
    { term: "drone", weight: 4 },
    { term: "cinematic", weight: 4 },
    { term: "footage", weight: 4 },
    { term: "animation", weight: 3 },
    { term: "reel", weight: 3 },
    { term: "shorts", weight: 3 },
    { term: "timelapse", weight: 4 },
    { term: "slow motion", weight: 4 },
    { term: "camera", weight: 3 },
    { term: "tracking shot", weight: 5 },
    { term: "b-roll", weight: 4 },
    { term: "fps", weight: 4 },
    { term: "scene", weight: 2 },
    { term: "trailer", weight: 4 },
    { term: "commercial", weight: 3 },
    { term: "anime video", weight: 5 },
  ],
  image: [
    { term: "image", weight: 4 },
    { term: "photo", weight: 4 },
    { term: "logo", weight: 5 },
    { term: "poster", weight: 4 },
    { term: "illustration", weight: 4 },
    { term: "midjourney", weight: 5 },
    { term: "flux", weight: 5 },
    { term: "dall-e", weight: 5 },
    { term: "imagen", weight: 5 },
    { term: "portrait", weight: 4 },
    { term: "wallpaper", weight: 4 },
    { term: "thumbnail", weight: 4 },
    { term: "icon", weight: 3 },
    { term: "3d render", weight: 4 },
    { term: "photorealistic", weight: 4 },
    { term: "concept art", weight: 4 },
    { term: "branding", weight: 3 },
    { term: "mockup", weight: 3 },
    { term: "sketch", weight: 3 },
    { term: "avatar", weight: 3 },
  ],
  website: [
    { term: "website", weight: 5 },
    { term: "web app", weight: 5 },
    { term: "webapp", weight: 5 },
    { term: "landing page", weight: 5 },
    { term: "portfolio", weight: 4 },
    { term: "dashboard", weight: 4 },
    { term: "ecommerce", weight: 4 },
    { term: "e-commerce", weight: 4 },
    { term: "saas", weight: 4 },
    { term: "next.js", weight: 4 },
    { term: "nextjs", weight: 4 },
    { term: "tailwind", weight: 4 },
    { term: "html", weight: 4 },
    { term: "css", weight: 3 },
    { term: "frontend", weight: 4 },
    { term: "ui", weight: 3 },
    { term: "ux", weight: 3 },
    { term: "hero section", weight: 4 },
    { term: "navbar", weight: 4 },
    { term: "responsive", weight: 3 },
    { term: "storefront", weight: 4 },
    { term: "checkout", weight: 3 },
  ],
  coding: [
    { term: "code", weight: 4 },
    { term: "python", weight: 5 },
    { term: "javascript", weight: 5 },
    { term: "typescript", weight: 5 },
    { term: "java", weight: 4 },
    { term: "c++", weight: 5 },
    { term: "rust", weight: 5 },
    { term: "golang", weight: 5 },
    { term: "api", weight: 4 },
    { term: "rest api", weight: 5 },
    { term: "graphql", weight: 5 },
    { term: "sql", weight: 5 },
    { term: "database", weight: 4 },
    { term: "postgres", weight: 5 },
    { term: "mongodb", weight: 5 },
    { term: "algorithm", weight: 5 },
    { term: "scraper", weight: 5 },
    { term: "script", weight: 4 },
    { term: "function", weight: 4 },
    { term: "bug", weight: 4 },
    { term: "debug", weight: 5 },
    { term: "refactor", weight: 5 },
    { term: "backend", weight: 4 },
    { term: "docker", weight: 4 },
    { term: "kubernetes", weight: 4 },
    { term: "regex", weight: 5 },
    { term: "unit test", weight: 4 },
    { term: "cli", weight: 4 },
    { term: "bot", weight: 3 },
    { term: "automation", weight: 3 },
  ],
  content: [
    { term: "youtube", weight: 5 },
    { term: "script", weight: 3 },
    { term: "blog", weight: 4 },
    { term: "article", weight: 4 },
    { term: "tweet", weight: 4 },
    { term: "thread", weight: 4 },
    { term: "linkedin", weight: 4 },
    { term: "instagram", weight: 4 },
    { term: "caption", weight: 4 },
    { term: "email", weight: 4 },
    { term: "newsletter", weight: 4 },
    { term: "copy", weight: 3 },
    { term: "ad copy", weight: 5 },
    { term: "story", weight: 4 },
    { term: "podcast", weight: 4 },
    { term: "hook", weight: 3 },
    { term: "seo article", weight: 5 },
    { term: "speech", weight: 4 },
    { term: "essay", weight: 4 },
  ],
  business: [
    { term: "business", weight: 4 },
    { term: "startup", weight: 5 },
    { term: "pitch deck", weight: 5 },
    { term: "prd", weight: 5 },
    { term: "roadmap", weight: 4 },
    { term: "marketing plan", weight: 5 },
    { term: "launch plan", weight: 5 },
    { term: "strategy", weight: 4 },
    { term: "swot", weight: 5 },
    { term: "competitor", weight: 4 },
    { term: "pricing", weight: 4 },
    { term: "monetization", weight: 4 },
    { term: "go-to-market", weight: 5 },
    { term: "gtm", weight: 5 },
    { term: "revenue", weight: 4 },
    { term: "proposal", weight: 4 },
    { term: "resume", weight: 3 },
    { term: "interview", weight: 3 },
    { term: "saas plan", weight: 4 },
  ],
  education: [
    { term: "explain", weight: 5 },
    { term: "teach", weight: 5 },
    { term: "samjhao", weight: 5 },
    { term: "learn", weight: 4 },
    { term: "tutorial", weight: 4 },
    { term: "study", weight: 4 },
    { term: "exam", weight: 4 },
    { term: "notes", weight: 4 },
    { term: "quiz", weight: 4 },
    { term: "cheat sheet", weight: 4 },
    { term: "how does", weight: 4 },
    { term: "what is", weight: 4 },
    { term: "difference between", weight: 4 },
    { term: "simply", weight: 3 },
    { term: "beginner", weight: 3 },
    { term: "syllabus", weight: 4 },
  ],
};

export function detectDomain(weakPrompt: string, preferred: PromptDomain): ResolvedDomain {
  if (preferred !== "auto") return preferred;

  const lower = weakPrompt.toLowerCase();
  const scores: Record<Exclude<ResolvedDomain, "general">, number> = {
    video: 0,
    image: 0,
    website: 0,
    coding: 0,
    content: 0,
    business: 0,
    education: 0,
  };

  (Object.keys(DOMAIN_KEYWORDS) as Array<Exclude<ResolvedDomain, "general">>).forEach((domain) => {
    for (const { term, weight } of DOMAIN_KEYWORDS[domain]) {
      if (lower.includes(term)) {
        scores[domain] += weight;
      }
    }
  });

  // Tie-breakers for mixed prompts like "youtube video script" -> content vs video
  if (lower.includes("script") && (lower.includes("youtube") || lower.includes("reel") || lower.includes("podcast"))) {
    scores.content += 4;
  }
  if (lower.includes("website") && (lower.includes("react") || lower.includes("next") || lower.includes("html"))) {
    scores.website += 3;
  }

  let best: ResolvedDomain = "general";
  let highest = 0;

  (Object.keys(scores) as Array<Exclude<ResolvedDomain, "general">>).forEach((domain) => {
    if (scores[domain] > highest) {
      highest = scores[domain];
      best = domain;
    }
  });

  return highest >= 3 ? best : "general";
}

export function analyzeWeakPrompt(weakPrompt: string): {
  weakScore: number;
  missing: Array<keyof PromptPillars>;
} {
  const lower = weakPrompt.toLowerCase().trim();
  const words = lower.split(/\s+/).filter(Boolean);

  const hasRole = /\b(act as|you are|as a|role:|senior|expert|director|architect|engineer|designer|strategist|teacher)\b/.test(
    lower
  );
  const hasContext =
    words.length >= 14 ||
    /\b(context|background|currently|because|scenario|for my|project|stack|using|platform)\b/.test(lower);
  const hasTask = words.length >= 5;
  const hasAudience = /\b(audience|for beginners|for developers|for kids|for students|for clients|b2b|b2c|gen-z|target users|readers|viewers|customers)\b/.test(
    lower
  );
  const hasFormat = /\b(markdown|json|xml|table|bullet|list|step-by-step|code|16:9|9:16|4k|sections|script|schema|format)\b/.test(
    lower
  );
  const hasConstraints = /\b(no |don't|do not|avoid|must|only|limit|under|within|without|strictly|constraint|max |minimum)\b/.test(
    lower
  );

  const missing: Array<keyof PromptPillars> = [];
  let score = 8;

  if (hasRole) score += 16;
  else missing.push("role");

  if (hasContext) score += 16;
  else missing.push("context");

  if (hasTask) score += Math.min(20, words.length * 1.6);
  else {
    score += words.length * 2;
    missing.push("task");
  }

  if (hasAudience) score += 14;
  else missing.push("audience");

  if (hasFormat) score += 14;
  else missing.push("format");

  if (hasConstraints) score += 12;
  else missing.push("constraints");

  return {
    weakScore: Math.max(8, Math.min(72, Math.round(score))),
    missing,
  };
}

function cleanSubject(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, " ");
  const stripped = trimmed.replace(
    /^(please\s+|can you\s+|could you\s+|mujhe\s+|ek\s+|make\s+(me\s+)?(a|an)?\s*|create\s+(a|an)?\s*|build\s+(a|an)?\s*|generate\s+(a|an)?\s*|write\s+(a|an)?\s*|give me\s+(a|an)?\s*|banao\s+)/i,
    ""
  );
  return stripped.length >= 3 ? stripped : trimmed;
}

function extractCues(prompt: string): {
  techStack: string[];
  visualCues: string[];
  platformCues: string[];
} {
  const lower = prompt.toLowerCase();
  const techList = [
    "Next.js",
    "React",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
    "Python",
    "Node.js",
    "FastAPI",
    "Django",
    "PostgreSQL",
    "MongoDB",
    "SQL",
    "HTML/CSS",
    "Docker",
    "Kubernetes",
    "GraphQL",
    "REST API",
  ];
  const visualList = [
    "cyberpunk",
    "minimalist",
    "luxury",
    "dark mode",
    "glassmorphism",
    "photorealistic",
    "anime",
    "cinematic",
    "retro",
    "futuristic",
    "3D",
    "neon",
    "rain",
    "drone",
    "sunset",
    "vintage",
  ];
  const platformList = [
    "Sora",
    "Runway Gen-3",
    "Kling",
    "Veo",
    "Midjourney",
    "Flux",
    "YouTube",
    "Instagram Reels",
    "TikTok",
    "LinkedIn",
    "SaaS",
    "E-commerce",
    "Mobile",
  ];

  return {
    techStack: techList.filter((t) => lower.includes(t.toLowerCase().replace("/css", ""))),
    visualCues: visualList.filter((v) => lower.includes(v.toLowerCase())),
    platformCues: platformList.filter((p) => lower.includes(p.toLowerCase().split(" ")[0])),
  };
}

function depthModifier(depth: DepthLevel): {
  detailInstruction: string;
  extraScore: number;
} {
  if (depth === "standard") {
    return {
      detailInstruction: "Provide a clear, well-structured, ready-to-use solution without unnecessary fluff.",
      extraScore: 89,
    };
  }
  if (depth === "master") {
    return {
      detailInstruction:
        "Provide an exhaustive, production-grade blueprint with deep reasoning, edge-case coverage, concrete examples, and verification checks.",
      extraScore: 98,
    };
  }
  return {
    detailInstruction:
      "Provide a comprehensive, high-craft response balancing strategic clarity with concrete, actionable implementation details.",
    extraScore: 95,
  };
}

export function generateLocalEnhancedPrompt(options: EnhanceRequestOptions): EnhancedPromptResult {
  const rawPrompt = options.weakPrompt.trim();
  const domain = detectDomain(rawPrompt, options.domain);
  const { weakScore, missing } = analyzeWeakPrompt(rawPrompt);
  const subject = cleanSubject(rawPrompt);
  const cues = extractCues(rawPrompt);
  const depthInfo = depthModifier(options.depth);
  const customAudience = options.audienceOverride?.trim();
  const customTone = options.tone?.trim();

  let pillars: PromptPillars;
  let proAddons: { title: string; items: string[] };

  const toneSuffix = customTone ? ` Maintain a ${customTone} tone throughout.` : "";
  const langSuffix = options.languageNote?.trim()
    ? ` Language / localization preference: ${options.languageNote.trim()}.`
    : "";

  switch (domain) {
    case "website": {
      const stackText =
        cues.techStack.length > 0
          ? cues.techStack.join(", ")
          : "modern semantic HTML5/CSS3 or React + Next.js + Tailwind CSS";
      const styleText =
        cues.visualCues.length > 0
          ? cues.visualCues.join(", ")
          : "high-contrast modern editorial layout, crisp typography, intentional spacing, and subtle micro-interactions";

      pillars = {
        role: `Act as a Principal UI/UX Product Designer and Staff Frontend Architect specializing in high-converting, accessible web experiences using ${stackText}.`,
        context: `You are designing and building a complete web experience for: "${subject}". The goal is to transform this brief idea into a cohesive, launch-ready website featuring ${styleText}, clear user flows, strong visual hierarchy, and production-grade responsive engineering.${toneSuffix}${langSuffix}`,
        task: `Design the full page architecture and implement clean, runnable frontend code for "${subject}". Include: (1) Information architecture & section-by-section wireframe plan (Hero, Value Proposition, Core Features/Offerings, Social Proof/Stats, Interactive Section or Pricing/Showcase, CTA & Footer); (2) Complete responsive UI implementation with clear design tokens (colors, typography scale, spacing); (3) Interactive states (hover, focus, mobile navigation drawer, form validation or filtering); and (4) SEO metadata and semantic landmarks. ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `First-time visitors, prospective customers, and mobile-first users evaluating "${subject}" who expect fast load times, effortless navigation, and immediate clarity within 5 seconds.`,
        format: `Deliver the response in clean, copy-ready sections:
1. **Design System & Aesthetic Rationale** (palette hex codes, font pairings, layout grid)
2. **Section-by-Section Architecture** (copywriting + UX intent for each block)
3. **Complete Production Code** (well-structured, modular components with comments only for non-obvious logic)
4. **Responsive & Accessibility Verification Checklist**`,
        constraints: `- Must be 100% responsive across mobile (375px), tablet (768px), and desktop (1280px+) with zero horizontal overflow.
- Meet WCAG AA color contrast ratios and include keyboard-accessible interactive controls with visible focus states.
- Avoid generic "Lorem ipsum" text, broken placeholder image links, or bloated unrequested third-party libraries.
- Use clean, realistic domain-specific copy tailored to "${subject}" and keep animations smooth (GPU-friendly transform/opacity only).`,
      };

      proAddons = {
        title: "Website Engineering Checklist",
        items: [
          "Core Web Vitals: Lazy-load below-the-fold media and prevent layout shift (CLS)",
          "Conversion UX: Single primary CTA above the fold with clear visual contrast",
          "Semantic HTML: Proper <header>, <main>, <section>, <nav>, and heading hierarchy (H1 -> H2 -> H3)",
        ],
      };
      break;
    }

    case "coding": {
      const stackText =
        cues.techStack.length > 0
          ? cues.techStack.join(", ")
          : "clean, idiomatic, production-standard code in the most suitable language/runtime";

      pillars = {
        role: `Act as a Staff Software Engineer and Systems Architect with deep expertise in ${stackText}, defensive programming, clean architecture, and performance optimization.`,
        context: `We need to build a reliable, maintainable software solution for: "${subject}". Treat this as a real-world engineering task—not a toy snippet—where correctness, readability, error resilience, and edge-case handling matter from day one.${toneSuffix}${langSuffix}`,
        task: `Architect and implement the complete solution for "${subject}". Break the work into: (1) Brief architectural overview & key design decisions; (2) Clean, modular, strongly-typed implementation with explicit input validation and structured error handling; (3) Edge-case analysis (empty inputs, timeouts, rate limits, malformed data, concurrency/scale); and (4) Verification tests demonstrating expected behavior and failure paths. ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `Software developers and technical maintainers who will read, review, test, and extend this code in a production codebase.`,
        format: `Structure the output using:
1. **Architecture & Assumptions** (concise bullets + dependencies required)
2. **Complete Implementation** (cleanly organized code blocks with exact file names)
3. **Edge Cases & Complexity Analysis** (time/space or I/O bottlenecks)
4. **Test Cases & Run Commands** (copy-pasteable setup and verification commands)`,
        constraints: `- Never use deprecated APIs, hardcoded secrets/credentials, or silent catch blocks that swallow errors.
- Validate all external inputs and handle network/file/database failures gracefully with actionable error messages.
- Keep functions small, single-responsibility, and free of duplicated logic.
- Do not omit critical helper code with "// TODO: implement later" placeholders—provide complete, runnable code.`,
      };

      proAddons = {
        title: "Engineering & Security Guardrails",
        items: [
          "Input Sanitization: Guard against injection, null/undefined dereferences, and boundary overflows",
          "Observability: Include structured logging or clear exit codes for debugging",
          "Reproducibility: State exact runtime version and package installation commands",
        ],
      };
      break;
    }

    case "video": {
      const targetEngine =
        cues.platformCues.length > 0
          ? cues.platformCues.join(" / ")
          : "Sora, Runway Gen-3 Alpha, Kling, or Google Veo";
      const moodText =
        cues.visualCues.length > 0
          ? cues.visualCues.join(", ")
          : "cinematic photorealism, volumetric atmosphere, natural motion physics";

      pillars = {
        role: `Act as an Award-Winning Film Director, Director of Photography (DoP), and AI Video Prompt Specialist experienced in ${targetEngine}.`,
        context: `You are translating the raw concept "${subject}" into a high-precision generative video prompt. The visual aesthetic should evoke ${moodText}, with physically believable lighting, coherent subject continuity, and purposeful camera choreography across the full clip duration.${toneSuffix}${langSuffix}`,
        task: `Craft an ultra-detailed, frame-coherent video generation prompt for "${subject}" covering: (1) Opening composition & primary subject detail (textures, wardrobe/materials, environment); (2) Camera rig, movement trajectory, lens focal length, and depth of field; (3) Lighting setup, color grading palette, and atmospheric particles (rain, mist, dust, reflections); (4) Temporal action beat-by-beat (0s–3s establish, 3s–7s peak motion, 7s–10s resolve); and (5) Soundscape/foley cues for post-production or native audio models. ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `AI video generation models (${targetEngine}) and creative directors seeking crisp, artifact-free, cinema-grade visual output on the first render.`,
        format: `Return the output in three ready-to-use blocks:
1. **Master Copy-Paste Video Prompt** (single dense, descriptive paragraph optimized for video models)
2. **Shot Specification Table** (Aspect Ratio, Duration, FPS, Lens, Camera Movement, Lighting, Color Grade)
3. **Negative Prompt / Artifact Prevention List**`,
        constraints: `- Maintain strict physical realism: consistent gravity, natural cloth/fluid dynamics, and stable facial/architectural geometry.
- Avoid contradictory camera instructions (e.g., simultaneous rapid zoom-in and wide static pan).
- Negative constraints: NO morphing limbs, NO flickering textures, NO gibberish text/signage, NO oversaturated HDR halos, NO robotic motion jitter.
- Keep prompt vocabulary concrete and visual (describe what the camera sees, not abstract feelings).`,
      };

      proAddons = {
        title: "Cinematography & Model Parameters",
        items: [
          "Camera & Lens: 24mm–35mm Anamorphic f/2.0, smooth stabilized gimbal or FPV tracking",
          "Technical Spec: 16:9 widescreen (or 9:16 vertical for Reels/Shorts), 24fps cinematic motion blur, 4K film grain",
          "Lighting Cue: Motivated key light, wet specular reflections, volumetric rim separation",
        ],
      };
      break;
    }

    case "image": {
      const targetTool =
        cues.platformCues.length > 0 ? cues.platformCues.join(" / ") : "Midjourney v6, Flux.1, or Imagen";
      const styleText =
        cues.visualCues.length > 0
          ? cues.visualCues.join(", ")
          : "crisp editorial composition, balanced negative space, studio-grade lighting";

      pillars = {
        role: `Act as a Senior Art Director, Commercial Photographer, and Visual Prompt Engineer specializing in ${targetTool}.`,
        context: `You are transforming the brief visual idea "${subject}" into a studio-quality image generation prompt. The visual direction leans toward ${styleText}, ensuring strong focal clarity, tactile surface detail, and intentional color harmony.${toneSuffix}${langSuffix}`,
        task: `Generate a richly layered visual prompt for "${subject}" specifying: (1) Primary subject, pose/geometry, and material micro-textures; (2) Framing, camera angle, lens focal length, and composition rule (rule of thirds, centered symmetry, leading lines); (3) Lighting architecture (key, fill, rim, ambient bounce) and color palette; (4) Artistic medium or photographic film stock; and (5) Clean parameter flags and negative prompt exclusions. ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `AI image synthesis engines (${targetTool}) and brand/creative designers needing clean, high-resolution, publication-ready artwork.`,
        format: `Present the result as:
1. **Primary Copy-Paste Image Prompt** (weighted, descriptive visual syntax)
2. **3 Style Variations** (e.g., Editorial Minimal, Bold Commercial, Artistic/Conceptual)
3. **Negative Prompt & Technical Flags** (aspect ratio, stylize/guidance recommendations)`,
        constraints: `- Avoid vague buzzwords like "epic", "best quality", or "masterpiece" without concrete visual descriptors.
- If typography or logo text is involved, keep text minimal, centered, and explicitly quoted—or specify clean vector geometry.
- Negative exclusions: no distorted anatomy, no cluttered background noise, no watermarks, no artifacts, no muddy shadows.`,
      };

      proAddons = {
        title: "Visual Direction & Composition Specs",
        items: [
          "Composition: Clear foreground-midground-background separation with intentional breathing room",
          "Color Harmony: 60% dominant neutral/base, 30% secondary tone, 10% focal accent",
          "Export Ratios: 1:1 (brand/avatar), 16:9 (hero/banner), 4:5 (social post)",
        ],
      };
      break;
    }

    case "content": {
      const platform =
        cues.platformCues.length > 0 ? cues.platformCues.join(", ") : "digital publishing & creator platforms";

      pillars = {
        role: `Act as a Senior Conversion Copywriter, Storytelling Strategist, and Viral Content Editor specializing in ${platform}.`,
        context: `You are developing high-retention, original content around: "${subject}". Rather than generic AI-sounding filler, the piece needs an immediate pattern-interrupt hook, concrete insights, tight pacing, and an authentic human voice.${toneSuffix}${langSuffix}`,
        task: `Create a complete, publication-ready draft and strategic breakdown for "${subject}". Include: (1) 3 high-CTR headline/hook options engineered for curiosity without clickbait; (2) Narrative structure with smooth transitions, vivid examples/analogies, and scannable pacing; (3) Actionable takeaways that deliver genuine value; and (4) A natural, high-converting Call-to-Action (CTA). ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `Busy, scroll-fatigued readers or viewers interested in "${subject}" who decide within 3 seconds whether to keep consuming or bounce.`,
        format: `Organize the output cleanly into:
1. **Hook & Angle Strategy** (3 hook variations + target emotional trigger)
2. **Full Script / Copy Draft** (formatted with timing markers, subheadings, or visual/B-roll cues where relevant)
3. **CTA & Distribution Tips**`,
        constraints: `- Zero generic AI clichés ("In today's fast-paced world", "Dive into", "Game-changer", "Unlock the power").
- Write in active voice with short, punchy sentences mixed with rhythmic detail.
- Back claims with concrete scenarios, mini-stories, or verifiable logic rather than empty hype.
- Respect platform attention spans—no bloated intros before delivering the core promise.`,
      };

      proAddons = {
        title: "Retention & Copywriting Levers",
        items: [
          "First 3 Seconds: Open with a contrarian insight, relatable pain point, or vivid outcome",
          "Readability: Keep paragraphs 1–3 lines max and use pattern breaks every 20–30 seconds",
          "CTA Alignment: Ask for one clear next step (save, comment, click, or subscribe)",
        ],
      };
      break;
    }

    case "business": {
      pillars = {
        role: `Act as a Principal Product Strategist, Startup Operator, and Management Consultant (McKinsey / YC caliber).`,
        context: `You are evaluating and structuring a concrete strategic initiative for: "${subject}". The output must bridge high-level market clarity with practical, resource-aware execution—identifying real levers, risks, and measurable milestones.${toneSuffix}${langSuffix}`,
        task: `Develop an executive-grade strategic plan for "${subject}" covering: (1) Problem statement & ICP (Ideal Customer Profile) definition; (2) Value proposition & competitive differentiation; (3) Phased execution roadmap (Days 1–30 MVP, Days 31–60 Traction, Days 61–90 Scale); (4) Key metrics / KPIs & unit-economics assumptions; and (5) Top 5 execution risks with concrete mitigations. ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `Founders, product managers, stakeholders, or investors who need clear decision-ready analysis rather than vague motivational advice.`,
        format: `Deliver as a crisp executive brief:
1. **Executive Summary & ICP**
2. **Positioning & Core Feature / Offer Scope**
3. **30-60-90 Day Execution Roadmap** (Markdown table)
4. **North-Star Metrics, Risks & Mitigations**`,
        constraints: `- Prioritize ruthless focus over bloated wishlists—explicitly state what NOT to build or pursue in Phase 1.
- Label any financial or market numbers as explicit assumptions rather than fabricated facts.
- Every recommendation must tie to a measurable metric or concrete deliverable.
- Avoid corporate jargon and buzzword padding.`,
      };

      proAddons = {
        title: "Strategic Decision Filters",
        items: [
          "Validation First: Define the fastest low-cost experiment to prove demand before scaling",
          "Channel Focus: Pick 1–2 primary acquisition channels instead of spreading thin",
          "Feedback Loop: Include clear success/pivot thresholds at each milestone",
        ],
      };
      break;
    }

    case "education": {
      pillars = {
        role: `Act as an Award-Winning Educator, Curriculum Designer, and Technical Communicator known for making complex topics effortless to grasp (Feynman Technique specialist).`,
        context: `A learner wants to deeply understand: "${subject}". Most explanations fail because they dump jargon before building intuition. Your goal is to build a crystal-clear mental model first, then layer practical depth step by step.${toneSuffix}${langSuffix}`,
        task: `Teach "${subject}" from first principles through mastery: (1) A 2-sentence plain-language intuition & real-world analogy; (2) Core building blocks explained in logical order; (3) Concrete worked example or visual ASCII/step-by-step walkthrough; (4) Common misconceptions and "gotchas" beginners hit; and (5) 3 quick self-check questions (with hidden/collapsed answers) to lock in retention. ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `Curious learners and practitioners encountering "${subject}" who want genuine intuition and practical clarity without condescending oversimplification or academic gatekeeping.`,
        format: `Structure cleanly as a guided lesson:
1. **The 30-Second Intuition & Real-World Analogy**
2. **Core Concepts (Step-by-Step Breakdown)**
3. **Worked Example / Practical Walkthrough**
4. **Common Mistakes to Avoid & Quick Self-Test**`,
        constraints: `- Never introduce a technical term without immediately defining it in plain English.
- Progress from concrete example -> general principle -> practical application.
- Keep sections scannable with bold key takeaways and short paragraphs.
- Ensure factual accuracy; explicitly distinguish core rules from edge-case exceptions.`,
      };

      proAddons = {
        title: "Pedagogical Quality Checks",
        items: [
          "Feynman Test: Every core mechanism is explainable using everyday objects/processes",
          "Active Recall: End with practical mini-questions so the learner tests understanding",
          "Next Steps: Suggest 2 logical follow-up topics to study next",
        ],
      };
      break;
    }

    default: {
      pillars = {
        role: `Act as a Senior Domain Specialist and Master Prompt Architect with deep practical expertise in "${subject}".`,
        context: `The user provided a brief initial request: "${subject}". Expand and fulfill this request with full situational clarity, anticipating unstated requirements, real-world constraints, and high quality standards.${toneSuffix}${langSuffix}`,
        task: `Execute a thorough, well-reasoned response for "${subject}": (1) Clarify key assumptions upfront; (2) Deliver the core solution in logical, actionable steps; (3) Provide concrete examples or templates ready for immediate use; and (4) Highlight important edge cases, trade-offs, and next steps. ${depthInfo.detailInstruction}`,
        audience:
          customAudience ||
          `End-users or professionals seeking a reliable, directly usable, high-precision outcome for "${subject}".`,
        format: `Use structured Markdown with:
- Clear numbered sections and concise subheadings
- Bullet lists or comparison tables where structured scanning helps
- Highlighted key takeaways or ready-to-use output at the top/end`,
        constraints: `- Do not pad the response with generic disclaimers or repetitive filler.
- Be explicit about any assumptions made where the original input was underspecified.
- Verify internal consistency across all sections and avoid fabricated statistics or citations.
- Prioritize clarity, precision, and practical applicability.`,
      };

      proAddons = {
        title: "Universal Quality Guardrails",
        items: [
          "Zero Fluff: Every paragraph must contribute actionable signal",
          "Self-Verification: Cross-check output against audience needs and constraints before finalizing",
          "Actionability: End with clear next steps the user can execute immediately",
        ],
      };
      break;
    }
  }

  return {
    id: `pr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    weakPrompt: rawPrompt,
    detectedDomain: domain,
    domainLabel: DOMAIN_LABELS[domain],
    engineUsed: "Smart Local Engine",
    weakScore,
    strongScore: depthInfo.extraScore,
    missingInWeak: missing,
    pillars,
    proAddons,
    improvementsMade: [
      `Assigned an expert ${DOMAIN_LABELS[domain]} persona (Role)`,
      `Grounded the request with domain context and extracted intent cues`,
      `Expanded "${subject}" into concrete, verifiable execution steps (Task)`,
      `Defined target audience expectations and tone calibration (Audience)`,
      `Specified exact output structure and formatting rules (Format)`,
      `Added strict guardrails and negative constraints to prevent generic output (Constraints)`,
    ],
    createdAt: Date.now(),
  };
}

export function applyRefinement(
  current: EnhancedPromptResult,
  action: RefinementAction
): EnhancedPromptResult {
  const nextPillars: PromptPillars = { ...current.pillars };
  let note = "";

  switch (action) {
    case "edge-cases":
      nextPillars.task +=
        " Additionally, explicitly enumerate boundary conditions, failure modes, and unusual edge cases along with how each should be handled.";
      nextPillars.constraints +=
        "\n- Must explicitly address at least 3 realistic edge cases or failure scenarios instead of assuming happy-path inputs only.";
      note = "Added thorough edge-case & failure-mode coverage";
      break;

    case "strict-constraints":
      nextPillars.constraints +=
        "\n- Strictly verify every requirement before responding; omit speculative guesses, placeholder stubs, or unrequested tangents.\n- If any input detail is ambiguous, state the chosen assumption in one concise line before proceeding.";
      note = "Tightened verification and anti-hallucination constraints";
      break;

    case "cinematic-detail":
      nextPillars.context +=
        " Elevate sensory richness, vivid visual framing, atmospheric texture, and precise descriptive language so every element feels tangible and high-craft.";
      nextPillars.task +=
        " Include specific sensory/visual details (lighting, spatial layout, motion/rhythm, contrast, and micro-details).";
      note = "Boosted vivid visual & sensory detail";
      break;

    case "step-by-step":
      nextPillars.format +=
        "\n- Present reasoning and execution in numbered, sequential phases (Phase 1 -> Phase 2 -> Phase 3) with clear checkpoints between steps.";
      nextPillars.task +=
        " Walk through the reasoning step by step before presenting the final synthesized deliverable.";
      note = "Added sequential step-by-step reasoning structure";
      break;

    case "simplify-jargon":
      nextPillars.audience =
        "Non-specialist readers or beginners who prefer crystal-clear everyday language, intuitive analogies, and zero unexplained technical jargon.";
      nextPillars.constraints +=
        "\n- Avoid dense academic or insider jargon; whenever a technical term is unavoidable, explain it in one short parenthetical phrase.";
      note = "Calibrated language for beginner clarity & zero jargon";
      break;
  }

  return {
    ...current,
    strongScore: Math.min(99, current.strongScore + 1),
    pillars: nextPillars,
    improvementsMade: Array.from(new Set([...current.improvementsMade, note])),
  };
}
