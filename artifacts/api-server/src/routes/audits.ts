// Life Audit routes — career, money, energy, identity ratings + AI analysis
import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, auditsTable } from "@workspace/db";
import { CreateAuditBody, GetAuditParams } from "@workspace/api-zod";
import { generateAuditAnalysis } from "../lib/ai";

const router: IRouter = Router();

// GET /audits — list all audits, most recent first
router.get("/audits", async (req, res): Promise<void> => {
  const audits = await db
    .select()
    .from(auditsTable)
    .orderBy(desc(auditsTable.createdAt));

  res.json(
    audits.map((a) => ({
      ...a,
      topBottlenecks: a.topBottlenecks ?? [],
      topStrengths: a.topStrengths ?? [],
    })),
  );
});

// POST /audits — submit a new life audit (AI analyzes and scores it)
router.post("/audits", async (req, res): Promise<void> => {
  const parsed = CreateAuditBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { careerScore, moneyScore, energyScore, identityScore, careerNotes, moneyNotes, energyNotes, identityNotes } =
    parsed.data;

  // Run AI analysis to determine bottlenecks, strengths, and season label
  const analysis = await generateAuditAnalysis({
    careerScore,
    moneyScore,
    energyScore,
    identityScore,
    careerNotes,
    moneyNotes,
    energyNotes,
    identityNotes,
  });

  const [audit] = await db
    .insert(auditsTable)
    .values({
      careerScore,
      moneyScore,
      energyScore,
      identityScore,
      careerNotes,
      moneyNotes,
      energyNotes,
      identityNotes,
      topBottlenecks: analysis.topBottlenecks,
      topStrengths: analysis.topStrengths,
      seasonLabel: analysis.seasonLabel,
      seasonDescription: analysis.seasonDescription,
    })
    .returning();

  res.status(201).json({
    ...audit,
    topBottlenecks: audit.topBottlenecks ?? [],
    topStrengths: audit.topStrengths ?? [],
  });
});

// GET /audits/latest — get the most recent audit
router.get("/audits/latest", async (req, res): Promise<void> => {
  const [audit] = await db
    .select()
    .from(auditsTable)
    .orderBy(desc(auditsTable.createdAt))
    .limit(1);

  if (!audit) {
    res.status(404).json({ error: "No audits found" });
    return;
  }

  res.json({
    ...audit,
    topBottlenecks: audit.topBottlenecks ?? [],
    topStrengths: audit.topStrengths ?? [],
  });
});

// GET /audits/:id — get a specific audit
router.get("/audits/:id", async (req, res): Promise<void> => {
  const params = GetAuditParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [audit] = await db
    .select()
    .from(auditsTable)
    .where(eq(auditsTable.id, params.data.id));

  if (!audit) {
    res.status(404).json({ error: "Audit not found" });
    return;
  }

  res.json({
    ...audit,
    topBottlenecks: audit.topBottlenecks ?? [],
    topStrengths: audit.topStrengths ?? [],
  });
});

export default router;
