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
