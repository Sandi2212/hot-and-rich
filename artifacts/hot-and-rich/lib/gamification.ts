// Gamification rules for Hot & Rich.
// Editorial, quiet-luxury naming. No arcade noise — XP earned by acting on
// money, glow, and life-design. Levels are titles you'd actually wear.

export type XpEvent =
  | "daily_move"
  | "library_move"
  | "expense_logged"
  | "milestone"
  | "weekly_checkin"
  | "streak_day"
  | "saved_play"
  | "goal_started"
  | "onboarding";

export const XP_RULES: Record<XpEvent, number> = {
  daily_move: 10,
  library_move: 15,
  expense_logged: 3,
  milestone: 25,
  weekly_checkin: 20,
  streak_day: 5,
  saved_play: 2,
  goal_started: 30,
  onboarding: 50,
};

export type Level = {
  index: number;
  title: string;
  blurb: string;
  threshold: number;
};

export const LEVELS: Level[] = [
  { index: 0, title: "New Money", blurb: "Just getting started — energy is everything.", threshold: 0 },
  { index: 1, title: "Soft Saver", blurb: "Quietly building. The 401(k) finally has your name on it.", threshold: 100 },
  { index: 2, title: "On The Come Up", blurb: "Habits are stacking. So is the high-yield.", threshold: 250 },
  { index: 3, title: "Quiet Luxury", blurb: "Spending where it matters, saving where it doesn't show.", threshold: 500 },
  { index: 4, title: "Generational", blurb: "Building what your grandmother couldn't legally hold.", threshold: 1000 },
  { index: 5, title: "Self-Made", blurb: "You authored the receipts.", threshold: 2000 },
  { index: 6, title: "The Blueprint", blurb: "Other women screenshot your life. Carry on.", threshold: 4000 },
];

export type LevelInfo = {
  level: Level;
  next: Level | null;
  xpIntoLevel: number;
  xpToNext: number;
  pctToNext: number;
};

export function levelFromXp(xp: number): LevelInfo {
  let current = LEVELS[0]!;
  let next: Level | null = null;
  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i]!;
    if (xp >= lvl.threshold) {
      current = lvl;
      next = LEVELS[i + 1] ?? null;
    } else {
      break;
    }
  }
  const xpIntoLevel = xp - current.threshold;
  const span = next ? next.threshold - current.threshold : 0;
  const xpToNext = next ? next.threshold - xp : 0;
  const pctToNext = next && span > 0 ? Math.min(100, Math.round((xpIntoLevel / span) * 100)) : 100;
  return { level: current, next, xpIntoLevel, xpToNext, pctToNext };
}

export type Achievement = {
  id: string;
  title: string;
  blurb: string;
  icon: string; // Feather icon name
  tone: "gold" | "forest" | "rose" | "plum" | "espresso";
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_move", title: "First Move", blurb: "You did the thing. Once is the hardest time.", icon: "play-circle", tone: "gold" },
  { id: "week_one", title: "Week One", blurb: "7-day streak. Officially a habit.", icon: "calendar", tone: "forest" },
  { id: "two_week_witness", title: "Two-Week Witness", blurb: "14 days. You're watching yourself become her.", icon: "eye", tone: "plum" },
  { id: "month_made", title: "Month Made", blurb: "30 days unbroken. Quiet flex.", icon: "award", tone: "gold" },
  { id: "bag_logged", title: "Bag Logged", blurb: "First expense in. Money seen, money handled.", icon: "dollar-sign", tone: "forest" },
  { id: "money_mind", title: "Money Mind", blurb: "10 money moves done. Compounding now.", icon: "trending-up", tone: "forest" },
  { id: "glow_up", title: "Glow Up", blurb: "10 glow moves. Maintenance is wealth.", icon: "sun", tone: "rose" },
  { id: "designer", title: "Designer", blurb: "First goal picked. You're not just earning — you're aiming.", icon: "compass", tone: "plum" },
  { id: "milestone_maven", title: "Milestone Maven", blurb: "5 milestones cleared. The plan is working.", icon: "flag", tone: "plum" },
  { id: "tastemaker", title: "Tastemaker", blurb: "Saved 10 plays. Curating your playbook.", icon: "bookmark", tone: "gold" },
  { id: "century", title: "Century", blurb: "100 lifetime moves. You don't talk — you do.", icon: "star", tone: "espresso" },
];

export type AchievementCriteria = {
  completedMovesCount: number;
  savedMovesCount: number;
  expensesCount: number;
  milestonesCount: number;
  streak: number;
  hasGoal: boolean;
  moneyMovesDone: number;
  glowMovesDone: number;
  dailyMovesEverDone: number;
};

export function evaluateAchievements(c: AchievementCriteria): string[] {
  const unlocked: string[] = [];
  if (c.dailyMovesEverDone + c.completedMovesCount >= 1) unlocked.push("first_move");
  if (c.streak >= 7) unlocked.push("week_one");
  if (c.streak >= 14) unlocked.push("two_week_witness");
  if (c.streak >= 30) unlocked.push("month_made");
  if (c.expensesCount >= 1) unlocked.push("bag_logged");
  if (c.moneyMovesDone >= 10) unlocked.push("money_mind");
  if (c.glowMovesDone >= 10) unlocked.push("glow_up");
  if (c.hasGoal) unlocked.push("designer");
  if (c.milestonesCount >= 5) unlocked.push("milestone_maven");
  if (c.savedMovesCount >= 10) unlocked.push("tastemaker");
  if (c.completedMovesCount + c.dailyMovesEverDone >= 100) unlocked.push("century");
  return unlocked;
}
