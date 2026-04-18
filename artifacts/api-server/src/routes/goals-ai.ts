// Hot & Rich goal AI endpoints — draft, milestones, tighten, coach, transcribe
import { Router, type IRouter, type Response } from "express";
import { Buffer } from "node:buffer";
import {
  generateGoalDraft,
  generateGoalMilestones,
  tightenMilestone,
  generateGoalCoach,
} from "../lib/ai";
import {
  ensureCompatibleFormat,
  speechToText,
} from "@workspace/integrations-openai-ai-server/audio";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function badRequest(res: Response, msg: string) {
  res.status(400).json({ title: "Bad request", detail: msg });
}

function asString(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}

// POST /goals/ai/draft — { prompt?, area?, horizonMonths? } → GoalDraft
// Free-text starting point is optional; area + horizon alone is enough.
router.post("/goals/ai/draft", async (req, res): Promise<void> => {
  const promptRaw = asString(req.body?.prompt)?.trim() ?? "";
  const area = asString(req.body?.area)?.trim() ?? "";
  const horizonMonths =
    typeof req.body?.horizonMonths === "number" ? req.body.horizonMonths : undefined;

  if (!promptRaw && !area && !horizonMonths) {
    return badRequest(res, "Provide a prompt, an area, or a horizon.");
  }

  const effectivePrompt =
    promptRaw ||
    `Suggest a strong ${area || "Wealth"} goal${horizonMonths ? ` for the next ${horizonMonths} months` : ""}.`;

  try {
    const draft = await generateGoalDraft({
      prompt: effectivePrompt.slice(0, 1000),
      area: area || undefined,
      horizonMonths,
    });
    res.json(draft);
  } catch (err) {
    logger.error({ err }, "goals/ai/draft failed");
    res.status(502).json({ title: "AI unavailable", detail: "Could not draft a goal right now." });
  }
});

// POST /goals/ai/milestones — { title, tagline?, category, durationMonths } → milestones[]
router.post("/goals/ai/milestones", async (req, res): Promise<void> => {
  const title = asString(req.body?.title)?.trim();
  if (!title) return badRequest(res, "title is required");

  try {
    const milestones = await generateGoalMilestones({
      title: title.slice(0, 200),
      tagline: asString(req.body?.tagline) ?? undefined,
      category: asString(req.body?.category) ?? "Wealth",
      durationMonths: Number(req.body?.durationMonths) || 12,
    });
    res.json({ milestones });
  } catch (err) {
    logger.error({ err }, "goals/ai/milestones failed");
    res
      .status(502)
      .json({ title: "AI unavailable", detail: "Could not suggest milestones right now." });
  }
});

// POST /goals/ai/tighten — { goalTitle, milestone } → { milestone }
router.post("/goals/ai/tighten", async (req, res): Promise<void> => {
  const goalTitle = asString(req.body?.goalTitle)?.trim();
  const milestone = asString(req.body?.milestone)?.trim();
  if (!goalTitle || !milestone) return badRequest(res, "goalTitle and milestone are required");

  const weeksRaw = req.body?.weeks;
  const weeks =
    typeof weeksRaw === "number" && Number.isFinite(weeksRaw) && weeksRaw > 0
      ? Math.round(weeksRaw)
      : undefined;

  try {
    const next = await tightenMilestone({
      goalTitle: goalTitle.slice(0, 200),
      milestone: milestone.slice(0, 400),
      weeks,
    });
    res.json({ milestone: next });
  } catch (err) {
    logger.error({ err }, "goals/ai/tighten failed");
    res
      .status(502)
      .json({ title: "AI unavailable", detail: "Could not tighten that milestone right now." });
  }
});

// POST /goals/ai/coach — weekly check-in coach reply
router.post("/goals/ai/coach", async (req, res): Promise<void> => {
  const goalTitle = asString(req.body?.goalTitle)?.trim();
  if (!goalTitle) return badRequest(res, "goalTitle is required");

  try {
    const out = await generateGoalCoach({
      goalTitle: goalTitle.slice(0, 200),
      goalTagline: asString(req.body?.goalTagline) ?? undefined,
      durationMonths: Number(req.body?.durationMonths) || 12,
      totalMilestones: Number(req.body?.totalMilestones) || 0,
      completedMilestones: Number(req.body?.completedMilestones) || 0,
      weeksIn: Number(req.body?.weeksIn) || 0,
      note: asString(req.body?.note) ?? undefined,
    });
    res.json(out);
  } catch (err) {
    logger.error({ err }, "goals/ai/coach failed");
    res
      .status(502)
      .json({ title: "AI unavailable", detail: "Could not generate a coach reply right now." });
  }
});

// POST /goals/ai/transcribe — { audioBase64, format } → { text }
router.post("/goals/ai/transcribe", async (req, res): Promise<void> => {
  const audioBase64 = asString(req.body?.audioBase64);
  if (!audioBase64) return badRequest(res, "audioBase64 is required");

  try {
    const rawBuffer = Buffer.from(audioBase64, "base64");
    if (rawBuffer.length === 0) return badRequest(res, "audio is empty");
    if (rawBuffer.length > 8 * 1024 * 1024)
      return badRequest(res, "audio too large");

    // Detect actual format from magic bytes; convert exotic containers
    // (m4a/mp4/webm/ogg from iOS Safari/Expo) to wav via ffmpeg before sending
    // to OpenAI. Trust bytes over the client-supplied hint.
    const { buffer, format } = await ensureCompatibleFormat(rawBuffer);

    const text = await speechToText(buffer, format);
    res.json({ text });
  } catch (err) {
    logger.error({ err }, "goals/ai/transcribe failed");
    res
      .status(502)
      .json({ title: "Transcription failed", detail: "Could not transcribe that recording." });
  }
});

export default router;
