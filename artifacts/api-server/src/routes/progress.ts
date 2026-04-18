// Progress routes — alignment score, execution score, audit trends
import { Router, type IRouter } from "express";
import { desc, gte } from "drizzle-orm";
import { db, auditsTable, checkinsTable } from "@workspace/db";

const router: IRouter = Router();

// GET /progress — get progress overview with computed scores and trend data
router.get("/progress", async (req, res): Promise<void> => {
  // Get all audits for trend
  const audits = await db.select().from(auditsTable).orderBy(desc(auditsTable.createdAt));

  // Get check-in data for execution score
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const checkins = await db
    .select()
    .from(checkinsTable)
    .where(gte(checkinsTable.date, thirtyDaysAgo));

  const consistencyCount = checkins.length;

  // Alignment score: average of latest audit scores (how balanced across all areas)
  let alignmentScore = 0;
  if (audits.length > 0) {
    const latest = audits[0];
    const avg = (latest.careerScore + latest.moneyScore + latest.energyScore + latest.identityScore) / 4;
    // Normalize to 0-100, penalize imbalance (variance from mean)
    const scores = [latest.careerScore, latest.moneyScore, latest.energyScore, latest.identityScore];
    const variance = scores.reduce((sum, s) => sum + Math.pow(s - avg, 2), 0) / 4;
    const balancePenalty = Math.min(variance * 2, 30);
    alignmentScore = Math.round(Math.max(0, (avg / 10) * 100 - balancePenalty));
  }

  // Execution score: based on check-in consistency and energy over past 30 days
  let executionScore = 0;
  if (consistencyCount > 0) {
    const avgEnergy = checkins.reduce((sum, c) => sum + c.energyLevel, 0) / consistencyCount;
    const consistencyRatio = Math.min(consistencyCount / 30, 1);
    executionScore = Math.round(consistencyRatio * 60 + (avgEnergy / 10) * 40);
  }

  // Build audit history data points
  const auditHistory = audits.map((a) => {
    const overall = (a.careerScore + a.moneyScore + a.energyScore + a.identityScore) / 4;
    return {
      date: a.createdAt,
      careerScore: a.careerScore,
      moneyScore: a.moneyScore,
      energyScore: a.energyScore,
      identityScore: a.identityScore,
      overallScore: Math.round(overall * 10) / 10,
    };
  });

  res.json({
    alignmentScore,
    executionScore,
    consistencyCount,
    auditHistory,
  });
});

export default router;
