// User profile routes — onboarding and profile management
import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { UpsertMeBody } from "@workspace/api-zod";

const router: IRouter = Router();

// Hardcoded user ID for MVP (single-user app)
const USER_ID = 1;

// GET /users/me — get current user profile
router.get("/users/me", async (req, res): Promise<void> => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, USER_ID));

  if (!user) {
    res.status(404).json({ error: "User not found. Complete onboarding first." });
    return;
  }

  res.json({
    ...user,
    focusAreas: user.focusAreas ?? [],
  });
});

// PUT /users/me — create or update user profile (upsert)
router.put("/users/me", async (req, res): Promise<void> => {
  const parsed = UpsertMeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, USER_ID));

  let user;

  if (existing) {
    [user] = await db
      .update(usersTable)
      .set({
        name: parsed.data.name,
        goals90Days: parsed.data.goals90Days,
        frustrations: parsed.data.frustrations,
        focusAreas: parsed.data.focusAreas,
        lifeVision: parsed.data.lifeVision,
        onboardingComplete: parsed.data.onboardingComplete ?? existing.onboardingComplete,
      })
      .where(eq(usersTable.id, USER_ID))
      .returning();
  } else {
    [user] = await db
      .insert(usersTable)
      .values({
        id: USER_ID,
        name: parsed.data.name,
        goals90Days: parsed.data.goals90Days,
        frustrations: parsed.data.frustrations,
        focusAreas: parsed.data.focusAreas,
        lifeVision: parsed.data.lifeVision,
        onboardingComplete: parsed.data.onboardingComplete ?? false,
      })
      .returning();
  }

  res.json({ ...user, focusAreas: user.focusAreas ?? [] });
});

export default router;
