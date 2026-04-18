import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  BUDGET_CATEGORIES,
  BudgetCategoryId,
  GOAL_TEMPLATES,
  GoalDefinition,
  GoalTemplate,
  HOT_TAKES,
  MOVES,
  Move,
  SPLIT_BY_GOAL,
} from "@/data/seed";
import { coachReply } from "@/lib/aiClient";
import {
  ACHIEVEMENTS,
  Achievement,
  evaluateAchievements,
  Level,
  levelFromXp,
  XP_RULES,
  XpEvent,
} from "@/lib/gamification";

export type Persona = {
  name: string;
  ageRange: string;
  incomeRange: string;
  jobStatus: string;
  topGoal: "wealth" | "glow" | "freedom";
  vibes: string[];
  monthlyTakeHome: number;
  onboardedAt: string;
};

export type Expense = {
  id: string;
  name: string;
  amount: number;
  category: BudgetCategoryId;
  date: string;
};

export type ActiveGoal = {
  templateId?: string;
  definition: GoalDefinition;
  startedAt: string;
  completedMilestones: string[];
  lastCheckinAt?: string;
  // The coach paragraph from the most recent weekly check-in, kept here so
  // she can re-read it on the goals screen between check-ins.
  lastCheckinNote?: string;
  lastCoachNextMove?: string;
  // Her own typed/spoken note for context (optional).
  lastCheckinUserNote?: string;
};

function cloneDefinition(d: GoalDefinition): GoalDefinition {
  return {
    title: d.title,
    tagline: d.tagline,
    category: d.category,
    durationMonths: d.durationMonths,
    milestones: d.milestones.map((m) => ({ ...m })),
  };
}

function definitionFromTemplate(t: GoalTemplate): GoalDefinition {
  return cloneDefinition({
    title: t.title,
    tagline: t.tagline,
    category: t.category,
    durationMonths: t.durationMonths,
    milestones: t.milestones,
  });
}

export type DailyMove = {
  id: string;
  moveId: string;
  tag: "Money" | "Glow" | "Life Design";
  title: string;
  meta: string;
  done: boolean;
};

export type LifetimeStats = {
  dailyMoneyDone: number;
  dailyGlowDone: number;
  dailyLifeDone: number;
  dailyMovesDone: number;
};

type AppState = {
  ready: boolean;
  persona: Persona | null;
  completedMoves: string[];
  savedMoves: string[];
  expenses: Expense[];
  activeGoal: ActiveGoal | null;
  todayMoves: DailyMove[];
  todayHotTake: { quote: string; vol: string };
  streak: number;
  lastActiveDay: string | null;
  activeDays: string[];
  totalXp: number;
  unlockedAchievements: string[];
  lifetime: LifetimeStats;
  levelUp: { from: Level; to: Level } | null;
  newAchievements: Achievement[];
  seenMoveIds: string[];
  totalMoveCount: number;
};

type AppActions = {
  saveOnboarding: (p: Omit<Persona, "onboardedAt">) => Promise<void>;
  resetAll: () => Promise<void>;
  toggleMoveComplete: (moveId: string) => Promise<void>;
  toggleSavedMove: (moveId: string) => Promise<void>;
  addExpense: (e: Omit<Expense, "id" | "date"> & { date?: string }) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  startGoal: (templateId: string) => Promise<void>;
  startCustomGoal: (definition: GoalDefinition, templateId?: string) => Promise<void>;
  updateActiveGoal: (definition: GoalDefinition) => Promise<void>;
  clearGoal: () => Promise<void>;
  toggleMilestone: (milestoneId: string) => Promise<void>;
  weeklyCheckin: (
    note?: string,
  ) => Promise<{ reply: string; nextMove: string } | null>;
  toggleDailyMove: (id: string) => Promise<void>;
  updatePersona: (patch: Partial<Persona>) => Promise<void>;
  dismissLevelUp: () => void;
  dismissNewAchievements: () => void;
};

const Ctx = createContext<(AppState & AppActions) | null>(null);

const KEYS = {
  persona: "@hr/persona",
  completedMoves: "@hr/completedMoves",
  savedMoves: "@hr/savedMoves",
  expenses: "@hr/expenses",
  activeGoal: "@hr/activeGoal",
  streak: "@hr/streak",
  lastActiveDay: "@hr/lastActiveDay",
  todayMoves: "@hr/todayMoves",
  todayMovesDate: "@hr/todayMovesDate",
  totalXp: "@hr/totalXp",
  unlockedAchievements: "@hr/unlockedAchievements",
  lifetime: "@hr/lifetime",
  activeDays: "@hr/activeDays",
  seenMoveIds: "@hr/seenMoveIds",
};

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function pickHotTake(): { quote: string; vol: string } {
  const d = new Date();
  const idx =
    (d.getFullYear() * 366 + d.getMonth() * 31 + d.getDate()) % HOT_TAKES.length;
  return HOT_TAKES[idx]!;
}

function moveToDaily(
  m: Move,
  id: "money" | "glow" | "life",
  tag: DailyMove["tag"],
): DailyMove {
  return {
    id,
    moveId: m.id,
    tag,
    title: m.title,
    meta: `${m.minutes} min · ${m.hook}`,
    done: false,
  };
}

function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function buildTodayMoves(persona: Persona | null): DailyMove[] {
  const seedDate = new Date();
  const doy = dayOfYear(seedDate);

  const moneyPool = MOVES.filter(
    (m) => m.category === "Income" || m.category === "Tax" || m.category === "Investing",
  );
  const lifestylePool = MOVES.filter(
    (m) => m.category === "Unconventional" || m.category === "Networking",
  );

  const idxOffset =
    persona?.topGoal === "wealth" ? 0 : persona?.topGoal === "glow" ? 1 : 2;

  const money = moneyPool[(doy + idxOffset) % moneyPool.length]!;
  const halfPool = Math.floor(lifestylePool.length / 2);
  const glowIdx = (doy * 7 + idxOffset) % lifestylePool.length;
  const lifeIdx = (doy * 7 + idxOffset + halfPool) % lifestylePool.length;
  const glow = lifestylePool[glowIdx]!;
  const life = lifestylePool[lifeIdx]!;

  return [
    moveToDaily(money, "money", "Money"),
    moveToDaily(glow, "glow", "Glow"),
    moveToDaily(life, "life", "Life Design"),
  ];
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [completedMoves, setCompletedMoves] = useState<string[]>([]);
  const [savedMoves, setSavedMoves] = useState<string[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [activeGoal, setActiveGoal] = useState<ActiveGoal | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [lastActiveDay, setLastActiveDay] = useState<string | null>(null);
  const [todayMoves, setTodayMoves] = useState<DailyMove[]>([]);
  const [todayHotTake, setTodayHotTake] = useState<{ quote: string; vol: string }>(
    pickHotTake(),
  );
  const [totalXp, setTotalXp] = useState<number>(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [lifetime, setLifetime] = useState<LifetimeStats>({
    dailyMoneyDone: 0,
    dailyGlowDone: 0,
    dailyLifeDone: 0,
    dailyMovesDone: 0,
  });
  const [levelUp, setLevelUp] = useState<{ from: Level; to: Level } | null>(null);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  const [activeDays, setActiveDays] = useState<string[]>([]);
  const [seenMoveIds, setSeenMoveIds] = useState<string[]>([]);

  // Refs mirror gamification state so chained awaited handlers see the latest
  // value within the same tick (React state is captured in closures otherwise).
  const xpRef = useRef<number>(0);
  const unlockedRef = useRef<string[]>([]);
  const lifetimeRef = useRef<LifetimeStats>({
    dailyMoneyDone: 0,
    dailyGlowDone: 0,
    dailyLifeDone: 0,
    dailyMovesDone: 0,
  });
  const activeDaysRef = useRef<string[]>([]);
  const seenMoveIdsRef = useRef<string[]>([]);

  const applyXp = useCallback((n: number) => {
    xpRef.current = n;
    setTotalXp(n);
  }, []);
  const applyUnlocked = useCallback((n: string[]) => {
    unlockedRef.current = n;
    setUnlockedAchievements(n);
  }, []);
  const applyLifetime = useCallback((n: LifetimeStats) => {
    lifetimeRef.current = n;
    setLifetime(n);
  }, []);
  const applyActiveDays = useCallback((n: string[]) => {
    activeDaysRef.current = n;
    setActiveDays(n);
  }, []);
  const applySeenMoveIds = useCallback((n: string[]) => {
    seenMoveIdsRef.current = n;
    setSeenMoveIds(n);
  }, []);

  const recordSeenMoves = useCallback(
    async (moves: DailyMove[]) => {
      const cur = seenMoveIdsRef.current;
      const set = new Set(cur);
      let changed = false;
      for (const m of moves) {
        if (m.moveId && !set.has(m.moveId)) {
          set.add(m.moveId);
          changed = true;
        }
      }
      if (!changed) return;
      const next = Array.from(set);
      applySeenMoveIds(next);
      await AsyncStorage.setItem(KEYS.seenMoveIds, JSON.stringify(next));
    },
    [applySeenMoveIds],
  );

  const markActiveToday = useCallback(async () => {
    const tk = todayKey();
    if (activeDaysRef.current.includes(tk)) return;
    const next = [...activeDaysRef.current, tk];
    applyActiveDays(next);
    await AsyncStorage.setItem(KEYS.activeDays, JSON.stringify(next));
  }, [applyActiveDays]);

  useEffect(() => {
    (async () => {
      try {
        const [p, cm, sm, ex, ag, st, lad, tm, tmd, xp, ua, lt, ad, smi] = await Promise.all([
          AsyncStorage.getItem(KEYS.persona),
          AsyncStorage.getItem(KEYS.completedMoves),
          AsyncStorage.getItem(KEYS.savedMoves),
          AsyncStorage.getItem(KEYS.expenses),
          AsyncStorage.getItem(KEYS.activeGoal),
          AsyncStorage.getItem(KEYS.streak),
          AsyncStorage.getItem(KEYS.lastActiveDay),
          AsyncStorage.getItem(KEYS.todayMoves),
          AsyncStorage.getItem(KEYS.todayMovesDate),
          AsyncStorage.getItem(KEYS.totalXp),
          AsyncStorage.getItem(KEYS.unlockedAchievements),
          AsyncStorage.getItem(KEYS.lifetime),
          AsyncStorage.getItem(KEYS.activeDays),
          AsyncStorage.getItem(KEYS.seenMoveIds),
        ]);

        const personaParsed: Persona | null = p ? JSON.parse(p) : null;
        setPersona(personaParsed);
        setCompletedMoves(cm ? JSON.parse(cm) : []);
        setSavedMoves(sm ? JSON.parse(sm) : []);
        setExpenses(ex ? JSON.parse(ex) : []);

        // Migrate legacy active goal (templateId only) → inline definition.
        const agParsed = ag ? JSON.parse(ag) : null;
        let migratedAg: ActiveGoal | null = null;
        if (agParsed) {
          if (agParsed.definition) {
            migratedAg = agParsed as ActiveGoal;
          } else if (agParsed.templateId) {
            const t = GOAL_TEMPLATES.find((g) => g.id === agParsed.templateId);
            if (t) {
              migratedAg = {
                templateId: t.id,
                definition: definitionFromTemplate(t),
                startedAt: agParsed.startedAt ?? new Date().toISOString(),
                completedMilestones: Array.isArray(agParsed.completedMilestones)
                  ? agParsed.completedMilestones
                  : [],
                lastCheckinAt: agParsed.lastCheckinAt,
              };
            }
          }
        }
        setActiveGoal(migratedAg);
        if (migratedAg && agParsed && !agParsed.definition) {
          await AsyncStorage.setItem(
            KEYS.activeGoal,
            JSON.stringify(migratedAg),
          );
        }
        setStreak(st ? Number(st) : 0);
        setLastActiveDay(lad);
        applyXp(xp ? Number(xp) : 0);
        applyUnlocked(ua ? JSON.parse(ua) : []);
        if (lt) applyLifetime(JSON.parse(lt));
        applyActiveDays(ad ? JSON.parse(ad) : []);
        applySeenMoveIds(smi ? JSON.parse(smi) : []);

        const tk = todayKey();
        let activeMoves: DailyMove[];
        if (tmd === tk && tm) {
          const cached = JSON.parse(tm) as DailyMove[];
          // Legacy cache (pre-moveId) won't count toward variety; regenerate.
          const missingMoveId = cached.some((m) => !m.moveId);
          if (missingMoveId) {
            activeMoves = buildTodayMoves(personaParsed);
            // Preserve done state by slot id where possible.
            activeMoves = activeMoves.map((m) => {
              const prior = cached.find((x) => x.id === m.id);
              return prior ? { ...m, done: prior.done } : m;
            });
            await AsyncStorage.setItem(KEYS.todayMoves, JSON.stringify(activeMoves));
            await AsyncStorage.setItem(KEYS.todayMovesDate, tk);
          } else {
            activeMoves = cached;
          }
          setTodayMoves(activeMoves);
        } else {
          activeMoves = buildTodayMoves(personaParsed);
          setTodayMoves(activeMoves);
          await AsyncStorage.setItem(KEYS.todayMoves, JSON.stringify(activeMoves));
          await AsyncStorage.setItem(KEYS.todayMovesDate, tk);
        }
        await recordSeenMoves(activeMoves);
        setTodayHotTake(pickHotTake());
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persistMoves = useCallback(async (next: DailyMove[]) => {
    setTodayMoves(next);
    await AsyncStorage.setItem(KEYS.todayMoves, JSON.stringify(next));
    await AsyncStorage.setItem(KEYS.todayMovesDate, todayKey());
  }, []);

  const awardXp = useCallback(
    async (event: XpEvent, multiplier = 1) => {
      const delta = XP_RULES[event] * multiplier;
      const prev = xpRef.current;
      const next = prev + delta;
      const before = levelFromXp(prev).level;
      const after = levelFromXp(next).level;
      applyXp(next);
      await AsyncStorage.setItem(KEYS.totalXp, String(next));
      if (after.index > before.index) {
        setLevelUp({ from: before, to: after });
      }
    },
    [applyXp],
  );

  const recomputeAchievements = useCallback(
    async (override?: Partial<{
      completedMovesCount: number;
      savedMovesCount: number;
      expensesCount: number;
      milestonesCount: number;
      streak: number;
      hasGoal: boolean;
      moneyMovesDone: number;
      glowMovesDone: number;
      dailyMovesEverDone: number;
    }>) => {
      const lt = lifetimeRef.current;
      const c = {
        completedMovesCount: override?.completedMovesCount ?? completedMoves.length,
        savedMovesCount: override?.savedMovesCount ?? savedMoves.length,
        expensesCount: override?.expensesCount ?? expenses.length,
        milestonesCount:
          override?.milestonesCount ?? (activeGoal?.completedMilestones.length ?? 0),
        streak: override?.streak ?? streak,
        hasGoal: override?.hasGoal ?? !!activeGoal,
        moneyMovesDone: override?.moneyMovesDone ?? lt.dailyMoneyDone,
        glowMovesDone: override?.glowMovesDone ?? lt.dailyGlowDone,
        dailyMovesEverDone: override?.dailyMovesEverDone ?? lt.dailyMovesDone,
      };
      const earned = evaluateAchievements(c);
      const prevUnlocked = unlockedRef.current;
      const fresh = earned.filter((id) => !prevUnlocked.includes(id));
      if (fresh.length > 0) {
        const next = Array.from(new Set([...prevUnlocked, ...fresh]));
        applyUnlocked(next);
        await AsyncStorage.setItem(
          KEYS.unlockedAchievements,
          JSON.stringify(next),
        );
        const objs = fresh
          .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
          .filter((a): a is Achievement => !!a);
        if (objs.length > 0) {
          setNewAchievements((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            const dedup = objs.filter((o) => !seen.has(o.id));
            return [...prev, ...dedup];
          });
        }
      }
    },
    [
      completedMoves,
      savedMoves,
      expenses,
      activeGoal,
      streak,
      applyUnlocked,
    ],
  );

  const persistLifetime = useCallback(
    async (next: LifetimeStats) => {
      applyLifetime(next);
      await AsyncStorage.setItem(KEYS.lifetime, JSON.stringify(next));
    },
    [applyLifetime],
  );

  const bumpStreak = useCallback(async () => {
    const tk = todayKey();
    if (lastActiveDay === tk) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;
    const next = lastActiveDay === yKey ? streak + 1 : 1;
    setStreak(next);
    setLastActiveDay(tk);
    await AsyncStorage.setItem(KEYS.streak, String(next));
    await AsyncStorage.setItem(KEYS.lastActiveDay, tk);
    await markActiveToday();
    await awardXp("streak_day");
    await recomputeAchievements({ streak: next });
  }, [lastActiveDay, streak, awardXp, recomputeAchievements, markActiveToday]);

  const saveOnboarding: AppActions["saveOnboarding"] = useCallback(async (p) => {
    const full: Persona = { ...p, onboardedAt: new Date().toISOString() };
    setPersona(full);
    await AsyncStorage.setItem(KEYS.persona, JSON.stringify(full));
    const fresh = buildTodayMoves(full);
    await persistMoves(fresh);
    await recordSeenMoves(fresh);
    if (totalXp === 0) await awardXp("onboarding");
  }, [persistMoves, recordSeenMoves, awardXp, totalXp]);

  const updatePersona: AppActions["updatePersona"] = useCallback(async (patch) => {
    if (!persona) return;
    const next = { ...persona, ...patch };
    setPersona(next);
    await AsyncStorage.setItem(KEYS.persona, JSON.stringify(next));
  }, [persona]);

  const resetAll: AppActions["resetAll"] = useCallback(async () => {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    setPersona(null);
    setCompletedMoves([]);
    setSavedMoves([]);
    setExpenses([]);
    setActiveGoal(null);
    setStreak(0);
    setLastActiveDay(null);
    setTodayMoves(buildTodayMoves(null));
    applySeenMoveIds([]);
    applyXp(0);
    applyUnlocked([]);
    applyLifetime({
      dailyMoneyDone: 0,
      dailyGlowDone: 0,
      dailyLifeDone: 0,
      dailyMovesDone: 0,
    });
    applyActiveDays([]);
    setLevelUp(null);
    setNewAchievements([]);
  }, [applyXp, applyUnlocked, applyLifetime, applyActiveDays, applySeenMoveIds]);

  const toggleMoveComplete: AppActions["toggleMoveComplete"] = useCallback(
    async (moveId) => {
      const exists = completedMoves.includes(moveId);
      const next = exists
        ? completedMoves.filter((id) => id !== moveId)
        : [...completedMoves, moveId];
      setCompletedMoves(next);
      await AsyncStorage.setItem(KEYS.completedMoves, JSON.stringify(next));
      if (!exists) {
        await bumpStreak();
        await awardXp("library_move");
        await recomputeAchievements({ completedMovesCount: next.length });
      }
    },
    [completedMoves, bumpStreak, awardXp, recomputeAchievements],
  );

  const toggleSavedMove: AppActions["toggleSavedMove"] = useCallback(
    async (moveId) => {
      const exists = savedMoves.includes(moveId);
      const next = exists
        ? savedMoves.filter((id) => id !== moveId)
        : [...savedMoves, moveId];
      setSavedMoves(next);
      await AsyncStorage.setItem(KEYS.savedMoves, JSON.stringify(next));
      if (!exists) {
        await awardXp("saved_play");
        await recomputeAchievements({ savedMovesCount: next.length });
      }
    },
    [savedMoves, awardXp, recomputeAchievements],
  );

  const addExpense: AppActions["addExpense"] = useCallback(async (e) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const item: Expense = {
      id,
      name: e.name,
      amount: e.amount,
      category: e.category,
      date: e.date ?? new Date().toISOString(),
    };
    const next = [item, ...expenses];
    setExpenses(next);
    await AsyncStorage.setItem(KEYS.expenses, JSON.stringify(next));
    await bumpStreak();
    await awardXp("expense_logged");
    await recomputeAchievements({ expensesCount: next.length });
  }, [expenses, bumpStreak, awardXp, recomputeAchievements]);

  const removeExpense: AppActions["removeExpense"] = useCallback(async (id) => {
    const next = expenses.filter((e) => e.id !== id);
    setExpenses(next);
    await AsyncStorage.setItem(KEYS.expenses, JSON.stringify(next));
  }, [expenses]);

  const startGoal: AppActions["startGoal"] = useCallback(async (templateId) => {
    const t = GOAL_TEMPLATES.find((g) => g.id === templateId);
    if (!t) return;
    const ag: ActiveGoal = {
      templateId: t.id,
      definition: definitionFromTemplate(t),
      startedAt: new Date().toISOString(),
      completedMilestones: [],
    };
    setActiveGoal(ag);
    await AsyncStorage.setItem(KEYS.activeGoal, JSON.stringify(ag));
    await awardXp("goal_started");
    await recomputeAchievements({ hasGoal: true });
  }, [awardXp, recomputeAchievements]);

  const startCustomGoal: AppActions["startCustomGoal"] = useCallback(
    async (definition, templateId) => {
      const ag: ActiveGoal = {
        templateId,
        definition: cloneDefinition(definition),
        startedAt: new Date().toISOString(),
        completedMilestones: [],
      };
      setActiveGoal(ag);
      await AsyncStorage.setItem(KEYS.activeGoal, JSON.stringify(ag));
      await awardXp("goal_started");
      await recomputeAchievements({ hasGoal: true });
    },
    [awardXp, recomputeAchievements],
  );

  const updateActiveGoal: AppActions["updateActiveGoal"] = useCallback(
    async (definition) => {
      if (!activeGoal) return;
      const cleaned = cloneDefinition(definition);
      const validIds = new Set(cleaned.milestones.map((m) => m.id));
      const prunedCompleted = activeGoal.completedMilestones.filter((id) =>
        validIds.has(id),
      );
      const next: ActiveGoal = {
        ...activeGoal,
        definition: cleaned,
        completedMilestones: prunedCompleted,
      };
      setActiveGoal(next);
      await AsyncStorage.setItem(KEYS.activeGoal, JSON.stringify(next));
      await recomputeAchievements({
        milestonesCount: next.completedMilestones.length,
        hasGoal: true,
      });
    },
    [activeGoal, recomputeAchievements],
  );

  const clearGoal: AppActions["clearGoal"] = useCallback(async () => {
    setActiveGoal(null);
    await AsyncStorage.removeItem(KEYS.activeGoal);
  }, []);

  const toggleMilestone: AppActions["toggleMilestone"] = useCallback(
    async (milestoneId) => {
      if (!activeGoal) return;
      const exists = activeGoal.completedMilestones.includes(milestoneId);
      const next: ActiveGoal = {
        ...activeGoal,
        completedMilestones: exists
          ? activeGoal.completedMilestones.filter((id) => id !== milestoneId)
          : [...activeGoal.completedMilestones, milestoneId],
      };
      setActiveGoal(next);
      await AsyncStorage.setItem(KEYS.activeGoal, JSON.stringify(next));
      if (!exists) {
        await bumpStreak();
        await awardXp("milestone");
        await recomputeAchievements({
          milestonesCount: next.completedMilestones.length,
          hasGoal: true,
        });
      }
    },
    [activeGoal, bumpStreak, awardXp, recomputeAchievements],
  );

  const weeklyCheckin: AppActions["weeklyCheckin"] = useCallback(
    async (note) => {
      if (!activeGoal) return null;
      const cleanNote = note?.trim() || undefined;

      let coach: { reply: string; nextMove: string } | null = null;
      try {
        const startedAt = new Date(activeGoal.startedAt).getTime();
        const weeksIn = Math.max(
          0,
          Math.round((Date.now() - startedAt) / (1000 * 60 * 60 * 24 * 7)),
        );
        coach = await coachReply({
          goalTitle: activeGoal.definition.title,
          goalTagline: activeGoal.definition.tagline || undefined,
          durationMonths: activeGoal.definition.durationMonths,
          totalMilestones: activeGoal.definition.milestones.length,
          completedMilestones: activeGoal.completedMilestones.length,
          weeksIn,
          note: cleanNote,
        });
      } catch {
        coach = null;
      }

      const next: ActiveGoal = {
        ...activeGoal,
        lastCheckinAt: new Date().toISOString(),
        // Store the coach paragraph here so the goals screen can re-display it.
        lastCheckinNote: coach?.reply,
        lastCoachNextMove: coach?.nextMove,
        lastCheckinUserNote: cleanNote,
      };
      setActiveGoal(next);
      await AsyncStorage.setItem(KEYS.activeGoal, JSON.stringify(next));
      await bumpStreak();
      await awardXp("weekly_checkin");
      return coach;
    },
    [activeGoal, bumpStreak, awardXp],
  );

  const toggleDailyMove: AppActions["toggleDailyMove"] = useCallback(
    async (id) => {
      const move = todayMoves.find((m) => m.id === id);
      const wasUndone = move?.done === false;
      const next = todayMoves.map((m) =>
        m.id === id ? { ...m, done: !m.done } : m,
      );
      await persistMoves(next);
      if (wasUndone && move) {
        await bumpStreak();
        await awardXp("daily_move");
        const cur = lifetimeRef.current;
        const lt: LifetimeStats = {
          dailyMoneyDone: cur.dailyMoneyDone + (move.tag === "Money" ? 1 : 0),
          dailyGlowDone: cur.dailyGlowDone + (move.tag === "Glow" ? 1 : 0),
          dailyLifeDone:
            cur.dailyLifeDone + (move.tag === "Life Design" ? 1 : 0),
          dailyMovesDone: cur.dailyMovesDone + 1,
        };
        await persistLifetime(lt);
        await recomputeAchievements({
          moneyMovesDone: lt.dailyMoneyDone,
          glowMovesDone: lt.dailyGlowDone,
          dailyMovesEverDone: lt.dailyMovesDone,
        });
      }
    },
    [
      todayMoves,
      persistMoves,
      bumpStreak,
      awardXp,
      persistLifetime,
      recomputeAchievements,
    ],
  );

  const dismissLevelUp = useCallback(() => setLevelUp(null), []);
  // Pop one achievement off the queue so multiple unlocks each get their moment.
  const dismissNewAchievements = useCallback(
    () => setNewAchievements((prev) => prev.slice(1)),
    [],
  );

  const value = useMemo<AppState & AppActions>(
    () => ({
      ready,
      persona,
      completedMoves,
      savedMoves,
      expenses,
      activeGoal,
      streak,
      lastActiveDay,
      activeDays,
      todayMoves,
      todayHotTake,
      totalXp,
      unlockedAchievements,
      lifetime,
      levelUp,
      newAchievements,
      seenMoveIds,
      totalMoveCount: MOVES.length,
      saveOnboarding,
      resetAll,
      toggleMoveComplete,
      toggleSavedMove,
      addExpense,
      removeExpense,
      startGoal,
      startCustomGoal,
      updateActiveGoal,
      clearGoal,
      toggleMilestone,
      weeklyCheckin,
      toggleDailyMove,
      updatePersona,
      dismissLevelUp,
      dismissNewAchievements,
    }),
    [
      ready,
      persona,
      completedMoves,
      savedMoves,
      expenses,
      activeGoal,
      streak,
      lastActiveDay,
      activeDays,
      todayMoves,
      todayHotTake,
      totalXp,
      unlockedAchievements,
      lifetime,
      levelUp,
      newAchievements,
      seenMoveIds,
      saveOnboarding,
      resetAll,
      toggleMoveComplete,
      toggleSavedMove,
      addExpense,
      removeExpense,
      startGoal,
      startCustomGoal,
      updateActiveGoal,
      clearGoal,
      toggleMilestone,
      weeklyCheckin,
      toggleDailyMove,
      updatePersona,
      dismissLevelUp,
      dismissNewAchievements,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}

// Helpers for derived data

export function monthlyBudgetTarget(persona: Persona | null) {
  const take = persona?.monthlyTakeHome ?? 5600;
  const split = SPLIT_BY_GOAL[persona?.topGoal ?? "wealth"]!;
  return {
    take,
    split,
    targets: {
      wealth: Math.round((take * split.wealth) / 100),
      glow: Math.round((take * split.glow) / 100),
      fixed: Math.round((take * split.fixed) / 100),
      fun: Math.round((take * split.fun) / 100),
    },
  };
}

export function monthSpendByCategory(
  expenses: Expense[],
  monthOffset = 0,
) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const month = target.getMonth();
  const year = target.getFullYear();
  const totals: Record<BudgetCategoryId, number> = {
    wealth: 0,
    glow: 0,
    fixed: 0,
    fun: 0,
  };
  for (const e of expenses) {
    const d = new Date(e.date);
    if (d.getMonth() === month && d.getFullYear() === year) {
      totals[e.category] += e.amount;
    }
  }
  return totals;
}

export function sumTotals(t: Record<BudgetCategoryId, number>): number {
  return t.wealth + t.glow + t.fixed + t.fun;
}

export function getMove(id: string): Move | undefined {
  return MOVES.find((m) => m.id === id);
}

export function getGoalTemplate(id: string): GoalTemplate | undefined {
  return GOAL_TEMPLATES.find((t) => t.id === id);
}

export { BUDGET_CATEGORIES, MOVES, GOAL_TEMPLATES };
