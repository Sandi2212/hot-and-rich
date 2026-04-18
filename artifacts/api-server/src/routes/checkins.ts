// Daily check-in routes — completed tasks, blockers, energy level
import { Router, type IRouter } from "express";
import { eq, desc, gte, lt } from "drizzle-orm";
import { db, checkinsTable } from "@workspace/db";
import { CreateCheckinBody, GetCheckinParams } from "@workspace/api-zod";

const router: IRouter = Router();

// GET /checkins — list all check-ins, most recent first
router.get("/checkins", async (req, res): Promise<void> => {
  const checkins = await db
    .select()
    .from(checkinsTable)
    .orderBy(desc(checkinsTable.date))
    .limit(30);

  res.json(checkins);
});

// POST /checkins — submit a daily check-in
router.post("/checkins", async (req, res): Promise<void> => {
  const parsed = CreateCheckinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [checkin] = await db
    .insert(checkinsTable)
    .values({
      completed: parsed.data.completed,
      blocked: parsed.data.blocked,
      energyLevel: parsed.data.energyLevel,
    })
    .returning();

  res.status(201).json(checkin);
});

// GET /checkins/streak — compute streak and consistency stats
router.get("/checkins/streak", async (req, res): Promise<void> => {
  const checkins = await db
    .select()
    .from(checkinsTable)
    .orderBy(desc(checkinsTable.date));

  const totalCheckins = checkins.length;

  // Calculate average energy
  const averageEnergy =
    totalCheckins > 0
      ? checkins.reduce((sum, c) => sum + c.energyLevel, 0) / totalCheckins
      : 0;

  // Calculate current streak (consecutive days with check-ins)
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  if (totalCheckins > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dates = checkins.map((c) => {
      const d = new Date(c.date);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    });

    const uniqueDates = [...new Set(dates)].sort((a, b) => b - a);

    // Check if today or yesterday has a check-in to start counting
    const latestDate = uniqueDates[0];
    const yesterday = today.getTime() - 86400000;

    if (latestDate === today.getTime() || latestDate === yesterday) {
      currentStreak = 1;
      for (let i = 1; i < uniqueDates.length; i++) {
        const diff = uniqueDates[i - 1] - uniqueDates[i];
        if (diff === 86400000) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    tempStreak = 1;
    longestStreak = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const diff = uniqueDates[i - 1] - uniqueDates[i];
      if (diff === 86400000) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }
  }

  res.json({
    currentStreak,
    longestStreak,
    totalCheckins,
    averageEnergy: Math.round(averageEnergy * 10) / 10,
  });
});

// GET /checkins/:id — get a specific check-in
router.get("/checkins/:id", async (req, res): Promise<void> => {
  const params = GetCheckinParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [checkin] = await db
    .select()
    .from(checkinsTable)
    .where(eq(checkinsTable.id, params.data.id));

  if (!checkin) {
    res.status(404).json({ error: "Check-in not found" });
    return;
  }

  res.json(checkin);
});

export default router;
