import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  BUDGET_CATEGORIES,
  BudgetCategoryId,
  GOAL_TEMPLATES,
  GoalTemplate,
  HOT_TAKES,
  MOVES,
  Move,
  SPLIT_BY_GOAL,
} from "@/data/seed";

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
  templateId: string;
  startedAt: string;
  completedMilestones: string[];
  lastCheckinAt?: string;
};

export type DailyMove = {
  id: string;
  tag: "Money" | "Glow" | "Life Design";
  title: string;
  meta: string;
  done: boolean;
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
};

type AppActions = {
  saveOnboarding: (p: Omit<Persona, "onboardedAt">) => Promise<void>;
  resetAll: () => Promise<void>;
  toggleMoveComplete: (moveId: string) => Promise<void>;
  toggleSavedMove: (moveId: string) => Promise<void>;
  addExpense: (e: Omit<Expense, "id" | "date"> & { date?: string }) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  startGoal: (templateId: string) => Promise<void>;
  clearGoal: () => Promise<void>;
  toggleMilestone: (milestoneId: string) => Promise<void>;
  weeklyCheckin: () => Promise<void>;
  toggleDailyMove: (id: string) => Promise<void>;
  updatePersona: (patch: Partial<Persona>) => Promise<void>;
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

function buildTodayMoves(persona: Persona | null): DailyMove[] {
  const seedDate = new Date();
  const day = seedDate.getDate();

  const moneyPool: { title: string; meta: string }[] = [
    { title: "Auto-bump your Roth by $50/mo", meta: "4 min · feels like nothing, compounds like crazy" },
    { title: "Negotiate one bill — pick the embarrassing one", meta: "12 min · ~$300/yr back in your pocket" },
    { title: "Move $100 to your high-yield savings", meta: "2 min · pay your future self first" },
    { title: "Open a Roth IRA if you haven't", meta: "10 min · the working girl's loophole" },
    { title: "Review last month's spending in 60 seconds", meta: "1 min · clarity beats restriction" },
  ];
  const glowPool: { title: string; meta: string }[] = [
    { title: "Book the silk press for Friday", meta: "3 min · pre-pitch glow, on the calendar" },
    { title: "Schedule a derm consult for the year", meta: "5 min · skin is a long game" },
    { title: "Lay out two outfits for the week", meta: "7 min · decision fatigue is a tax" },
    { title: "Drink water before your phone today", meta: "1 min · tiny shift, big difference" },
    { title: "Take a 20-min walk without your phone", meta: "20 min · silence is a luxury good" },
  ];
  const lifePool: { title: string; meta: string }[] = [
    { title: "Draft your 'quit by 32' one-pager", meta: "5 min · a paragraph counts as a draft" },
    { title: "Send one 'thinking of you' DM", meta: "3 min · networks die from silence" },
    { title: "Block 90 minutes for a 'rich girl' Sunday", meta: "2 min · it buys back 90 hours" },
    { title: "Write down one money belief to retire", meta: "4 min · scarcity is inherited, not yours" },
    { title: "Pick your number — what's 'enough'?", meta: "8 min · you can't aim at 'more'" },
  ];

  const idxOffset =
    persona?.topGoal === "wealth" ? 0 : persona?.topGoal === "glow" ? 1 : 2;

  return [
    {
      id: "money",
      tag: "Money",
      title: moneyPool[(day + idxOffset) % moneyPool.length]!.title,
      meta: moneyPool[(day + idxOffset) % moneyPool.length]!.meta,
      done: false,
    },
    {
      id: "glow",
      tag: "Glow",
      title: glowPool[(day + idxOffset) % glowPool.length]!.title,
      meta: glowPool[(day + idxOffset) % glowPool.length]!.meta,
      done: false,
    },
    {
      id: "life",
      tag: "Life Design",
      title: lifePool[(day + idxOffset) % lifePool.length]!.title,
      meta: lifePool[(day + idxOffset) % lifePool.length]!.meta,
      done: false,
    },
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

  useEffect(() => {
    (async () => {
      try {
        const [p, cm, sm, ex, ag, st, lad, tm, tmd] = await Promise.all([
          AsyncStorage.getItem(KEYS.persona),
          AsyncStorage.getItem(KEYS.completedMoves),
          AsyncStorage.getItem(KEYS.savedMoves),
          AsyncStorage.getItem(KEYS.expenses),
          AsyncStorage.getItem(KEYS.activeGoal),
          AsyncStorage.getItem(KEYS.streak),
          AsyncStorage.getItem(KEYS.lastActiveDay),
          AsyncStorage.getItem(KEYS.todayMoves),
          AsyncStorage.getItem(KEYS.todayMovesDate),
        ]);

        const personaParsed: Persona | null = p ? JSON.parse(p) : null;
        setPersona(personaParsed);
        setCompletedMoves(cm ? JSON.parse(cm) : []);
        setSavedMoves(sm ? JSON.parse(sm) : []);
        setExpenses(ex ? JSON.parse(ex) : []);
        setActiveGoal(ag ? JSON.parse(ag) : null);
        setStreak(st ? Number(st) : 0);
        setLastActiveDay(lad);

        const tk = todayKey();
        if (tmd === tk && tm) {
          setTodayMoves(JSON.parse(tm));
        } else {
          const fresh = buildTodayMoves(personaParsed);
          setTodayMoves(fresh);
          await AsyncStorage.setItem(KEYS.todayMoves, JSON.stringify(fresh));
          await AsyncStorage.setItem(KEYS.todayMovesDate, tk);
        }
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
  }, [lastActiveDay, streak]);

  const saveOnboarding: AppActions["saveOnboarding"] = useCallback(async (p) => {
    const full: Persona = { ...p, onboardedAt: new Date().toISOString() };
    setPersona(full);
    await AsyncStorage.setItem(KEYS.persona, JSON.stringify(full));
    const fresh = buildTodayMoves(full);
    await persistMoves(fresh);
  }, [persistMoves]);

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
  }, []);

  const toggleMoveComplete: AppActions["toggleMoveComplete"] = useCallback(
    async (moveId) => {
      const exists = completedMoves.includes(moveId);
      const next = exists
        ? completedMoves.filter((id) => id !== moveId)
        : [...completedMoves, moveId];
      setCompletedMoves(next);
      await AsyncStorage.setItem(KEYS.completedMoves, JSON.stringify(next));
      if (!exists) await bumpStreak();
    },
    [completedMoves, bumpStreak],
  );

  const toggleSavedMove: AppActions["toggleSavedMove"] = useCallback(
    async (moveId) => {
      const exists = savedMoves.includes(moveId);
      const next = exists
        ? savedMoves.filter((id) => id !== moveId)
        : [...savedMoves, moveId];
      setSavedMoves(next);
      await AsyncStorage.setItem(KEYS.savedMoves, JSON.stringify(next));
    },
    [savedMoves],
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
  }, [expenses, bumpStreak]);

  const removeExpense: AppActions["removeExpense"] = useCallback(async (id) => {
    const next = expenses.filter((e) => e.id !== id);
    setExpenses(next);
    await AsyncStorage.setItem(KEYS.expenses, JSON.stringify(next));
  }, [expenses]);

  const startGoal: AppActions["startGoal"] = useCallback(async (templateId) => {
    const ag: ActiveGoal = {
      templateId,
      startedAt: new Date().toISOString(),
      completedMilestones: [],
    };
    setActiveGoal(ag);
    await AsyncStorage.setItem(KEYS.activeGoal, JSON.stringify(ag));
  }, []);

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
      if (!exists) await bumpStreak();
    },
    [activeGoal, bumpStreak],
  );

  const weeklyCheckin: AppActions["weeklyCheckin"] = useCallback(async () => {
    if (!activeGoal) return;
    const next: ActiveGoal = {
      ...activeGoal,
      lastCheckinAt: new Date().toISOString(),
    };
    setActiveGoal(next);
    await AsyncStorage.setItem(KEYS.activeGoal, JSON.stringify(next));
    await bumpStreak();
  }, [activeGoal, bumpStreak]);

  const toggleDailyMove: AppActions["toggleDailyMove"] = useCallback(
    async (id) => {
      const next = todayMoves.map((m) =>
        m.id === id ? { ...m, done: !m.done } : m,
      );
      await persistMoves(next);
      const wasUndone = todayMoves.find((m) => m.id === id)?.done === false;
      if (wasUndone) await bumpStreak();
    },
    [todayMoves, persistMoves, bumpStreak],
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
      todayMoves,
      todayHotTake,
      saveOnboarding,
      resetAll,
      toggleMoveComplete,
      toggleSavedMove,
      addExpense,
      removeExpense,
      startGoal,
      clearGoal,
      toggleMilestone,
      weeklyCheckin,
      toggleDailyMove,
      updatePersona,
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
      todayMoves,
      todayHotTake,
      saveOnboarding,
      resetAll,
      toggleMoveComplete,
      toggleSavedMove,
      addExpense,
      removeExpense,
      startGoal,
      clearGoal,
      toggleMilestone,
      weeklyCheckin,
      toggleDailyMove,
      updatePersona,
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
