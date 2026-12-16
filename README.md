# Prompty — Weak-to-Strong AI Prompt Architect

Prompty transforms short, vague, or weak prompts (in English or Hinglish) into structured, production-grade prompts containing all **6 core pillars**:

1. **Role** — Expert persona & domain authority
2. **Context** — Background, intent, and extracted technical/visual cues
3. **Task** — Step-by-step deliverables & execution details
4. **Target Audience** — Who the output is crafted for
5. **Output Format** — Structure, layout, or schema rules
6. **Constraints** — Strict guardrails, negative constraints, and quality checks

Supports **all domains**: Website Development, Coding & Software Engineering, Video Generation (Sora, Runway, Veo, Kling), Image Generation (Midjourney, Flux, Imagen), Content & Copywriting, Business Strategy, Learning & Research, and General tasks.

## Quick Start

```bash
cd Prompty
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Engine Modes

- **Smart Local Engine (Default):** Works immediately offline with zero API keys required.
- **Live AI Mode (Optional):** Click **Engine** in the top navigation bar to select **Gemini Live** or **OpenAI Live** and enter your API key. It is saved locally in your browser and sent only with your requests. Server-side provider keys are not supported, preventing unauthenticated requests from using your provider account.
