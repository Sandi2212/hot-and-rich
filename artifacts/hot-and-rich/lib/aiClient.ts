// Thin client for the Hot & Rich goal AI endpoints exposed by api-server.

const DOMAIN =
  (typeof process !== "undefined" &&
    (process.env.EXPO_PUBLIC_API_BASE || process.env.EXPO_PUBLIC_DOMAIN)) ||
  "";

function apiBase(): string {
  if (!DOMAIN) return "";
  if (DOMAIN.startsWith("http")) return DOMAIN.replace(/\/+$/, "");
  return `https://${DOMAIN.replace(/\/+$/, "")}`;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const url = `${apiBase()}/api${path}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.detail) detail = String(data.detail);
      else if (data?.title) detail = String(data.title);
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export type GoalDraftResponse = {
  title: string;
  tagline: string;
  category: "Wealth" | "Career" | "Property" | "Lifestyle";
  durationMonths: number;
  milestones: { title: string; weeks: number }[];
};

export function draftGoal(input: {
  prompt: string;
  area?: string;
  horizonMonths?: number;
}): Promise<GoalDraftResponse> {
  return postJson<GoalDraftResponse>("/goals/ai/draft", input);
}

export function suggestMilestones(input: {
  title: string;
  tagline?: string;
  category: string;
  durationMonths: number;
}): Promise<{ milestones: { title: string; weeks: number }[] }> {
  return postJson("/goals/ai/milestones", input);
}

export function tightenMilestone(input: {
  goalTitle: string;
  milestone: string;
  weeks?: number;
}): Promise<{ milestone: string }> {
  return postJson("/goals/ai/tighten", input);
}

export function draftGoalLoose(input: {
  prompt?: string;
  area?: string;
  horizonMonths?: number;
}): Promise<GoalDraftResponse> {
  return postJson<GoalDraftResponse>("/goals/ai/draft", input);
}

export function coachReply(input: {
  goalTitle: string;
  goalTagline?: string;
  durationMonths: number;
  totalMilestones: number;
  completedMilestones: number;
  weeksIn: number;
  note?: string;
}): Promise<{ reply: string; nextMove: string }> {
  return postJson("/goals/ai/coach", input);
}

export function transcribeAudio(input: {
  audioBase64: string;
}): Promise<{ text: string }> {
  return postJson("/goals/ai/transcribe", input);
}
