// Daily Brief routes — AI-generated daily strategic guidance
import { Router, type IRouter } from "express";
import { eq, desc, gte, and } from "drizzle-orm";
import { db, briefsTable, usersTable, auditsTable, checkinsTable } from "@workspace/db";
import { generateDailyBriefContent } from "../lib/ai";

const router: IRouter = Router();
const USER_ID = 1;

// Helper to get today's date range
function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

// GET /briefs/today — get or generate today's brief
router.get("/briefs/today", async (req, res): Promise<void> => {
  const { start } = getTodayRange();

  // Check if we already have a brief for today
  const [existing] = await db
    .select()
    .from(briefsTable)
    .where(gte(briefsTable.date, start))
    .orderBy(desc(briefsTable.date))
    .limit(1);

  if (existing) {
    res.json(existing);
    return;
  }

  // Generate a new brief using AI
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, USER_ID));
  const [latestAudit] = await db.select().from(auditsTable).orderBy(desc(auditsTable.createdAt)).limit(1);
  const [latestCheckin] = await db.select().from(checkinsTable).orderBy(desc(checkinsTable.date)).limit(1);

  const auditSummary = latestAudit
    ? `Career: ${latestAudit.careerScore}/10, Money: ${latestAudit.moneyScore}/10, Energy: ${latestAudit.energyScore}/10, Identity: ${latestAudit.identityScore}/10. Season: ${latestAudit.seasonLabel}.`
    : null;

  const briefContent = await generateDailyBriefContent({
    userName: user?.name ?? "there",
    goals90Days: user?.goals90Days ?? "",
    focusAreas: user?.focusAreas ?? [],
    recentEnergy: latestCheckin?.energyLevel ?? null,
    recentBlocked: latestCheckin?.blocked ?? null,
    auditSummary,
  });

  const [brief] = await db
    .insert(briefsTable)
    .values(briefContent)
    .returning();

  res.json(brief);
});

// POST /briefs — force-generate a new brief
router.post("/briefs", async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, USER_ID));
  const [latestAudit] = await db.select().from(auditsTable).orderBy(desc(auditsTable.createdAt)).limit(1);
  const [latestCheckin] = await db.select().from(checkinsTable).orderBy(desc(checkinsTable.date)).limit(1);

  const auditSummary = latestAudit
    ? `Career: ${latestAudit.careerScore}/10, Money: ${latestAudit.moneyScore}/10, Energy: ${latestAudit.energyScore}/10, Identity: ${latestAudit.identityScore}/10. Season: ${latestAudit.seasonLabel}.`
    : null;

  const briefContent = await generateDailyBriefContent({
    userName: user?.name ?? "there",
    goals90Days: user?.goals90Days ?? "",
    focusAreas: user?.focusAreas ?? [],
    recentEnergy: latestCheckin?.energyLevel ?? null,
    recentBlocked: latestCheckin?.blocked ?? null,
    auditSummary,
  });

  const [brief] = await db
    .insert(briefsTable)
    .values(briefContent)
    .returning();

  res.status(201).json(brief);
});

export default router;
