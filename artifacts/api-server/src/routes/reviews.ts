// Weekly Review routes — AI-generated review from check-ins
import { Router, type IRouter } from "express";
import { eq, desc, gte } from "drizzle-orm";
import { db, reviewsTable, usersTable, checkinsTable } from "@workspace/db";
import { generateWeeklyReviewContent } from "../lib/ai";

const router: IRouter = Router();
const USER_ID = 1;

// GET /reviews — list all weekly reviews
router.get("/reviews", async (req, res): Promise<void> => {
  const reviews = await db.select().from(reviewsTable).orderBy(desc(reviewsTable.weekStartDate));
  res.json(reviews);
});

// POST /reviews — generate a weekly review from the past 7 days of check-ins
router.post("/reviews", async (req, res): Promise<void> => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, USER_ID));
  const checkins = await db
    .select()
    .from(checkinsTable)
    .where(gte(checkinsTable.date, sevenDaysAgo))
    .orderBy(desc(checkinsTable.date));

  const reviewContent = await generateWeeklyReviewContent({
    userName: user?.name ?? "there",
    goals90Days: user?.goals90Days ?? "",
    focusAreas: user?.focusAreas ?? [],
    checkins: checkins.map((c) => ({
      completed: c.completed,
      blocked: c.blocked,
      energyLevel: c.energyLevel,
      date: c.date,
    })),
  });

  const [review] = await db
    .insert(reviewsTable)
    .values({
      ...reviewContent,
      weekStartDate: sevenDaysAgo,
    })
    .returning();

  res.status(201).json(review);
});

// GET /reviews/latest — get most recent weekly review
router.get("/reviews/latest", async (req, res): Promise<void> => {
  const [review] = await db.select().from(reviewsTable).orderBy(desc(reviewsTable.weekStartDate)).limit(1);

  if (!review) {
    res.status(404).json({ error: "No reviews found" });
    return;
  }

  res.json(review);
});

export default router;
