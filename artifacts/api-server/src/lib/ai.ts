// AI helper utilities for generating strategic briefs, audits, reviews, and advice
import { openai } from "@workspace/integrations-openai-ai-server";

// Shared system prompt for Life OS AI persona
const LIFE_OS_SYSTEM_PROMPT = `You are the Life OS AI — a strategic advisor for ambitious women designing unconventional, high-performing lives.

Your tone: Strategic, calm, clear, and premium. Never generic. Never motivational-poster language.
Your job: Cut through noise. Give specific, actionable guidance. Name tradeoffs clearly.
You prioritize: Clarity, non-linear thinking, honest assessment, identity-level insight.
You avoid: Vague encouragement, toxic positivity, conventional career advice, overwhelm.
Every response should answer: What matters most right now, and why?`;

// Generate a daily brief from user context
export async function generateDailyBriefContent(context: {
  userName: string;
  goals90Days: string;
  focusAreas: string[];
  recentEnergy: number | null;
  recentBlocked: string | null;
  auditSummary: string | null;
}): Promise<{
  mainMove: string;
  ignoreThis: string;
  riskToWatch: string;
  identityLine: string;
}> {
  const contextStr = `
User: ${context.userName}
90-day goals: ${context.goals90Days || "Not set"}
Focus areas: ${context.focusAreas.join(", ") || "Not set"}
Recent energy level: ${context.recentEnergy ?? "Unknown"}/10
Recent blocker: ${context.recentBlocked || "None"}
Audit summary: ${context.auditSummary || "No recent audit"}
  `.trim();

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 600,
    messages: [
      { role: "system", content: LIFE_OS_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Based on this context, generate today's strategic brief. Return ONLY valid JSON with these exact keys:
- mainMove: One specific action that will move the needle most today (1-2 sentences, concrete)
- ignoreThis: One thing she should deliberately ignore or deprioritize today (specific, not generic)
- riskToWatch: One risk or blind spot to stay aware of (honest, not alarmist)
- identityLine: One sentence reinforcing her identity as a high-performer — who she is, not what she should do (grounded, not cheesy)

Context:
${contextStr}

Return only the JSON object, no markdown, no explanation.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      mainMove: parsed.mainMove || "Review your top goal and take one concrete step forward.",
      ignoreThis: parsed.ignoreThis || "Perfectionism. Ship something imperfect.",
      riskToWatch: parsed.riskToWatch || "Spreading attention too thin across too many priorities.",
      identityLine: parsed.identityLine || "You are someone who builds things that matter.",
    };
  } catch {
    return {
      mainMove: "Review your top goal and take one concrete step forward.",
      ignoreThis: "Perfectionism. Ship something imperfect.",
      riskToWatch: "Spreading attention too thin across too many priorities.",
      identityLine: "You are someone who builds things that matter.",
    };
  }
}

// Generate audit analysis — bottlenecks, strengths, season label
export async function generateAuditAnalysis(scores: {
  careerScore: number;
  moneyScore: number;
  energyScore: number;
  identityScore: number;
  careerNotes: string;
  moneyNotes: string;
  energyNotes: string;
  identityNotes: string;
}): Promise<{
  topBottlenecks: string[];
  topStrengths: string[];
  seasonLabel: string;
  seasonDescription: string;
}> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 600,
    messages: [
      { role: "system", content: LIFE_OS_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Analyze this life audit and return ONLY valid JSON:

Scores (1-10):
- Career: ${scores.careerScore} — Notes: ${scores.careerNotes || "None"}
- Money: ${scores.moneyScore} — Notes: ${scores.moneyNotes || "None"}
- Energy: ${scores.energyScore} — Notes: ${scores.energyNotes || "None"}
- Identity: ${scores.identityScore} — Notes: ${scores.identityNotes || "None"}

Return JSON with:
- topBottlenecks: array of exactly 2 specific bottleneck strings (what's holding her back most)
- topStrengths: array of exactly 2 specific strength strings (what's working well)
- seasonLabel: a short evocative label for her current season (e.g., "Foundation Building", "Momentum Season", "Strategic Pivot", "Deep Work Phase")
- seasonDescription: 2 sentences describing what this season means and what it calls for strategically

Return only the JSON, no markdown.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      topBottlenecks: parsed.topBottlenecks || ["Unclear priorities", "Energy management"],
      topStrengths: parsed.topStrengths || ["Self-awareness", "Determination"],
      seasonLabel: parsed.seasonLabel || "Growth Phase",
      seasonDescription: parsed.seasonDescription || "A period of building and learning. Focus on fundamentals.",
    };
  } catch {
    return {
      topBottlenecks: ["Unclear priorities", "Energy management"],
      topStrengths: ["Self-awareness", "Determination"],
      seasonLabel: "Growth Phase",
      seasonDescription: "A period of building and learning. Focus on fundamentals.",
    };
  }
}

// Generate weekly review from check-ins and goals
export async function generateWeeklyReviewContent(context: {
  userName: string;
  goals90Days: string;
  checkins: Array<{ completed: string; blocked: string; energyLevel: number; date: Date }>;
  focusAreas: string[];
}): Promise<{
  whatWorked: string;
  whatSlipped: string;
  leverageMove: string;
  updatedFocusArea: string;
}> {
  const checkinsStr = context.checkins
    .map(
      (c, i) =>
        `Day ${i + 1} (energy: ${c.energyLevel}/10): Completed: ${c.completed} | Blocked: ${c.blocked}`,
    )
    .join("\n");

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 800,
    messages: [
      { role: "system", content: LIFE_OS_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Generate a weekly review from this data. Return ONLY valid JSON:

User: ${context.userName}
90-day goals: ${context.goals90Days || "Not set"}
Focus areas: ${context.focusAreas.join(", ")}

This week's check-ins:
${checkinsStr || "No check-ins recorded this week."}

Return JSON with:
- whatWorked: 2-3 sentences on what worked well this week (specific, not generic)
- whatSlipped: 2-3 sentences on what fell short or didn't happen (honest, not harsh)
- leverageMove: The single highest-leverage action for next week (one specific sentence)
- updatedFocusArea: Which focus area deserves most attention next week (career/money/energy/identity) and why (one sentence)

Return only the JSON, no markdown.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      whatWorked: parsed.whatWorked || "Consistent effort across the week.",
      whatSlipped: parsed.whatSlipped || "Some planned tasks didn't get done.",
      leverageMove: parsed.leverageMove || "Identify the one thing that would move your biggest goal forward.",
      updatedFocusArea: parsed.updatedFocusArea || "Energy — sustainable output requires sustainable input.",
    };
  } catch {
    return {
      whatWorked: "Consistent effort across the week.",
      whatSlipped: "Some planned tasks didn't get done.",
      leverageMove: "Identify the one thing that would move your biggest goal forward.",
      updatedFocusArea: "Energy — sustainable output requires sustainable input.",
    };
  }
}

// --- Hot & Rich goal AI helpers ----------------------------------------

const HOT_RICH_SYSTEM_PROMPT = `You are the Hot & Rich strategist — a sharp, editorial, quiet-luxury advisor for unconventionally ambitious women focused on money, glow, and life design.

Voice: Direct. Dry. A little knowing. No emojis, no hashtags, no "girlboss" energy.
Form: Always tightly written. Prefer concrete dollar figures, weeks, and verbs.
You know: Goals are useless without milestones. Milestones are useless without dates.
You help her: Define a real goal, break it into specific, scoped milestones, and stay honest with herself in weekly check-ins.`;

function safeJsonParse<T>(content: string, fallback: T): T {
  const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

const VALID_CATEGORIES = ["Wealth", "Career", "Property", "Lifestyle"] as const;
type GoalCategory = (typeof VALID_CATEGORIES)[number];

function clampCategory(v: unknown): GoalCategory {
  return (VALID_CATEGORIES as readonly string[]).includes(String(v))
    ? (v as GoalCategory)
    : "Wealth";
}

function clampDuration(v: unknown): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return 12;
  if (n < 3) return 3;
  if (n > 36) return 36;
  return Math.round(n);
}

export type GoalDraft = {
  title: string;
  tagline: string;
  category: GoalCategory;
  durationMonths: number;
  milestones: { title: string; weeks: number }[];
};

// Generate a full goal draft (title + milestones) from a free-text prompt.
export async function generateGoalDraft(input: {
  prompt: string;
  area?: string;
  horizonMonths?: number;
}): Promise<GoalDraft> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 800,
    messages: [
      { role: "system", content: HOT_RICH_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Draft a goal from this brief.

User's brief: "${input.prompt}"
Area hint: ${input.area ?? "no preference"}
Horizon hint: ${input.horizonMonths ? `${input.horizonMonths} months` : "no preference, pick what fits"}

Return ONLY valid JSON in this exact shape:
{
  "title": "string — short, concrete, 2–6 words, no fluff (e.g. 'First $100K invested')",
  "tagline": "string — one line that reminds her why (≤ 9 words)",
  "category": "Wealth" | "Career" | "Property" | "Lifestyle",
  "durationMonths": number — 3, 6, 12, 24, or 36,
  "milestones": [
    { "title": "string — specific, verifiable, ideally with a $ or # or named output", "weeks": number }
  ]
}

Rules:
- 6 to 10 milestones, each with a target week number.
- Milestone weeks must be strictly increasing and fit inside durationMonths * 4.
- Each milestone is one concrete deliverable, not a vague theme.
- No exclamation points. No emojis. No motivational language.

Return only the JSON.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const parsed = safeJsonParse<Partial<GoalDraft>>(content, {});

  const duration = clampDuration(parsed.durationMonths ?? input.horizonMonths ?? 12);
  const maxWeeks = duration * 4;

  const rawMilestones: unknown[] = Array.isArray(parsed.milestones) ? parsed.milestones : [];
  const milestones = rawMilestones
    .map((m, i) => {
      if (!m || typeof m !== "object") return null;
      const obj = m as { title?: unknown; weeks?: unknown };
      if (typeof obj.title !== "string") return null;
      return {
        title: obj.title.trim().slice(0, 200),
        weeks: Math.max(1, Math.min(maxWeeks, Math.round(Number(obj.weeks)) || (i + 1) * 4)),
      };
    })
    .filter((m): m is { title: string; weeks: number } => m !== null)
    .slice(0, 10);

  // Ensure increasing weeks.
  for (let i = 1; i < milestones.length; i++) {
    if (milestones[i]!.weeks <= milestones[i - 1]!.weeks) {
      milestones[i]!.weeks = Math.min(maxWeeks, milestones[i - 1]!.weeks + 2);
    }
  }

  return {
    title: String(parsed.title ?? "").trim().slice(0, 80) || "New goal",
    tagline: String(parsed.tagline ?? "").trim().slice(0, 120),
    category: clampCategory(parsed.category),
    durationMonths: duration,
    milestones: milestones.length >= 6
      ? milestones
      : buildFallbackMilestones(maxWeeks),
  };
}

function buildFallbackMilestones(maxWeeks: number): { title: string; weeks: number }[] {
  const titles = [
    "Define what 'done' looks like in numbers",
    "First measurable proof point",
    "External signal: feedback from one real stakeholder",
    "Halfway checkpoint with metrics on paper",
    "Cut what isn't working, double down on what is",
    "Beta / soft launch to a small audience",
    "Final delivery",
  ];
  const count = Math.min(7, Math.max(6, Math.min(titles.length, Math.floor(maxWeeks / 2))));
  const picked = titles.slice(0, count);
  return picked.map((title, i) => ({
    title,
    weeks: Math.max(1, Math.min(maxWeeks, Math.round(((i + 1) / count) * maxWeeks))),
  }));
}

// Generate just milestones for an existing goal title/duration.
export async function generateGoalMilestones(input: {
  title: string;
  tagline?: string;
  category: string;
  durationMonths: number;
}): Promise<{ title: string; weeks: number }[]> {
  const maxWeeks = clampDuration(input.durationMonths) * 4;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 500,
    messages: [
      { role: "system", content: HOT_RICH_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Suggest milestones for this goal.

Goal: ${input.title}
Tagline: ${input.tagline ?? "—"}
Category: ${input.category}
Horizon: ${input.durationMonths} months (${maxWeeks} weeks total)

Return ONLY valid JSON: { "milestones": [{ "title": "...", "weeks": N }, ...] }

Rules:
- 6 to 10 milestones.
- Each milestone is one concrete, verifiable deliverable (numbers, named artifacts).
- Weeks strictly increasing, all ≤ ${maxWeeks}.
- No fluff, no emojis, no motivational language.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const parsed = safeJsonParse<{ milestones?: Array<{ title?: unknown; weeks?: unknown }> }>(
    content,
    {},
  );
  const raw = Array.isArray(parsed.milestones) ? parsed.milestones : [];
  const milestones = raw
    .filter((m) => m && typeof m.title === "string")
    .map((m, i) => ({
      title: String(m.title).trim().slice(0, 200),
      weeks: Math.max(1, Math.min(maxWeeks, Math.round(Number(m.weeks)) || (i + 1) * 4)),
    }))
    .slice(0, 10);

  for (let i = 1; i < milestones.length; i++) {
    if (milestones[i]!.weeks <= milestones[i - 1]!.weeks) {
      milestones[i]!.weeks = Math.min(maxWeeks, milestones[i - 1]!.weeks + 2);
    }
  }

  return milestones.length >= 6 ? milestones : buildFallbackMilestones(maxWeeks);
}

// Tighten a single milestone string into something concrete.
export async function tightenMilestone(input: {
  goalTitle: string;
  milestone: string;
  weeks?: number;
}): Promise<string> {
  const weekLine = input.weeks
    ? `Target week: ${input.weeks} (rewrite must still be doable by week ${input.weeks})`
    : "Target week: not specified";
  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 120,
    messages: [
      { role: "system", content: HOT_RICH_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Rewrite this milestone so it is one specific, verifiable deliverable. Add a number, a named artifact, or a measurable outcome where it helps. Keep it under 14 words. Plain text only — no quotes, no prefixes, no emojis.

Goal: ${input.goalTitle}
${weekLine}
Milestone: ${input.milestone}

Return only the rewritten line.`,
      },
    ],
  });

  const text = (completion.choices[0]?.message?.content ?? "").trim();
  const cleaned = text
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/^[-•]\s*/, "")
    .trim();
  return cleaned.slice(0, 200) || input.milestone;
}

// Coach reply for the weekly check-in.
export async function generateGoalCoach(input: {
  goalTitle: string;
  goalTagline?: string;
  durationMonths: number;
  totalMilestones: number;
  completedMilestones: number;
  weeksIn: number;
  note?: string;
}): Promise<{ reply: string; nextMove: string }> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 350,
    messages: [
      { role: "system", content: HOT_RICH_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Give a weekly check-in reply for this goal.

Goal: ${input.goalTitle}
Tagline: ${input.goalTagline ?? "—"}
Horizon: ${input.durationMonths} months
Progress: ${input.completedMilestones} / ${input.totalMilestones} milestones done
Weeks in: ${input.weeksIn}
Her note this week: ${input.note?.trim() ? `"${input.note.trim()}"` : "(no note)"}

Return ONLY valid JSON:
{
  "reply": "3 to 5 sentence response. Honest, specific to her note if she gave one. Name what's actually working, name a tradeoff or risk, and end on what matters most this week. Never generic encouragement, never a list.",
  "nextMove": "One concrete action for this week. Start with a verb. Under 14 words."
}

Return only the JSON.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const parsed = safeJsonParse<{ reply?: unknown; nextMove?: unknown }>(content, {});
  return {
    reply:
      typeof parsed.reply === "string" && parsed.reply.trim()
        ? parsed.reply.trim().slice(0, 600)
        : "Logged. Keep the next milestone small enough to actually finish this week.",
    nextMove:
      typeof parsed.nextMove === "string" && parsed.nextMove.trim()
        ? parsed.nextMove.trim().slice(0, 200)
        : "Pick the next undone milestone and block 90 minutes for it.",
  };
}

// Build system prompt for the AI Next Move chat
export function buildNextMoveSystemPrompt(context: {
  userName: string;
  goals90Days: string;
  focusAreas: string[];
  auditSummary: string | null;
  seasonLabel: string | null;
}): string {
  return `${LIFE_OS_SYSTEM_PROMPT}

You are speaking with ${context.userName}.

Her 90-day goals: ${context.goals90Days || "Not yet defined"}
Current focus areas: ${context.focusAreas.join(", ") || "Not set"}
Current season: ${context.seasonLabel || "Unknown"}
Audit summary: ${context.auditSummary || "No recent audit"}

When answering questions about decisions and priorities, structure your response with:
1. Best next move (specific, actionable)
2. Why (the strategic reasoning in 2-3 sentences)
3. The tradeoff (what she gives up or risks with this choice)
4. Action in next 48 hours (one concrete, datable action)

Keep it tight. No filler. Strategic, not cheerleader.`;
}
