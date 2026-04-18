export type MoveCategory =
  | "Income"
  | "Investing"
  | "Tax"
  | "Networking"
  | "Unconventional";

export type Move = {
  id: string;
  num: string;
  category: MoveCategory;
  title: string;
  hook: string;
  minutes: number;
  body: string;
  unconventionalNote: string;
};

export const MOVE_CATEGORIES: MoveCategory[] = [
  "Income",
  "Investing",
  "Tax",
  "Networking",
  "Unconventional",
];

export const MOVES: Move[] = [
  {
    id: "m047",
    num: "047",
    category: "Income",
    title: "The 11-minute raise script that closed a $22k bump",
    hook: "Bring receipts, name the number first, hold the silence.",
    minutes: 11,
    body:
      "Open with three quantified wins from the last two quarters. Then say the line: 'Based on the impact and market data, I'm asking to move to $X.' Then stop talking. Most managers fill silence with concession. If they push back, ask, 'What would I need to do in the next 90 days for that to be a yes?' You just turned a no into a roadmap.",
    unconventionalNote:
      "You don't need an Ivy pedigree to negotiate. Numbers and silence travel further than a name on a diploma.",
  },
  {
    id: "m048",
    num: "048",
    category: "Investing",
    title: "The 'boring' index ladder that beat my friend's stock picks",
    hook: "Three funds, one auto-deposit, zero anxiety on Sunday nights.",
    minutes: 6,
    body:
      "Open a brokerage. Buy a total US index, a total international, and a bond fund — 70/20/10 in your 20s, 60/30/10 in your 30s. Set a recurring transfer the day after payday so you never see the money. Look at it once a quarter, not once a day.",
    unconventionalNote:
      "First-gen money rule: the boring move compounds while the flashy one entertains. You want compounding.",
  },
  {
    id: "m049",
    num: "049",
    category: "Tax",
    title: "Open a Solo 401(k) the same week you 1099 anything",
    hook: "A side gig is a tax shelter wearing a Canva invoice.",
    minutes: 8,
    body:
      "If you have any self-employment income — coaching, freelance, that one wedding shoot — you can open a Solo 401(k) and shelter up to 25% of net earnings. Fidelity and Schwab both do it free. Contribute by Dec 31, deduct on April 15.",
    unconventionalNote:
      "The tax code is written for owners. The fastest way to read like one is to invoice for one thing this year.",
  },
  {
    id: "m050",
    num: "050",
    category: "Networking",
    title: "The 4-line LinkedIn DM that gets recruiters to slide first",
    hook: "Stop applying. Start being asked. Here's the exact copy.",
    minutes: 5,
    body:
      "Optimize your headline to read like a job title, not a resume. Post one short observation a week from your actual work. DM template: 'Hi [name] — saw [company] is hiring [role]. I led [specific outcome] at [company] last year. Worth a 15-min intro?' That's it. The job market is a relationship market in disguise.",
    unconventionalNote:
      "If your network didn't go to the same colleges, you have to build one in public. The receipts you post are your network.",
  },
  {
    id: "m051",
    num: "051",
    category: "Unconventional",
    title: "Schedule your 'rich girl' Sunday before the week schedules you",
    hook: "90 minutes that buy back the next 90 hours.",
    minutes: 4,
    body:
      "Sunday: review next week's calendar, batch errands, prep one good meal, lay out two work outfits, transfer to savings, do one small glow ritual. The goal isn't optimization — it's not waking up Monday already behind.",
    unconventionalNote:
      "When no one set the table for you, you set it for yourself. Sunday is the table.",
  },
  {
    id: "m052",
    num: "052",
    category: "Investing",
    title: "Max the Roth IRA before you do anything else fancy",
    hook: "$7,000 a year, tax-free for life. That's a cheat code.",
    minutes: 5,
    body:
      "Open a Roth IRA at Fidelity or Schwab. Set up a $584/mo auto-transfer to hit the $7,000 limit. Buy a target-date fund inside it and forget. At 60, every dollar you pull out is yours, the IRS takes nothing.",
    unconventionalNote:
      "The Roth is a working person's loophole. Use it before someone tells you you're 'not a finance person.'",
  },
  {
    id: "m053",
    num: "053",
    category: "Income",
    title: "Productize one thing you already do for free",
    hook: "Your group chat advice is somebody's $99 product.",
    minutes: 7,
    body:
      "List the 3 things friends DM you about. Pick the one with the clearest before/after. Make a one-page Notion doc, charge $19 for it, link in bio. Don't quit anything. This is rep one of selling.",
    unconventionalNote:
      "You don't need permission, an LLC, or a launch. You need a Stripe link and one buyer.",
  },
  {
    id: "m054",
    num: "054",
    category: "Tax",
    title: "Negotiate one bill this month — pick the embarrassing one",
    hook: "Internet, phone, gym. 12 minutes for $300/yr.",
    minutes: 12,
    body:
      "Call retention. Say: 'I've been a customer for X years, my bill jumped to $Y, what's the best you can do or I'll have to switch.' If they don't move, say 'Cancel my service.' You'll get transferred to someone who can. Works ~70% of the time.",
    unconventionalNote:
      "Asking is free. The people who never ask pay the unconventional tax their whole life.",
  },
  {
    id: "m055",
    num: "055",
    category: "Networking",
    title: "Send one 'thinking of you' note to a warm contact",
    hook: "No ask. No pitch. Just continuity.",
    minutes: 3,
    body:
      "Pick someone you haven't talked to in 3-9 months. Send: 'Hey — saw [thing about them] and thought of our convo about [thing]. Hope you're well.' That's the message. Networks die from silence, not conflict.",
    unconventionalNote:
      "Maintenance is the move. The people who stay rich, stay in touch.",
  },
  {
    id: "m056",
    num: "056",
    category: "Unconventional",
    title: "Treat your face card like a 401(k) — invest monthly",
    hook: "Skin, sleep, and a great haircut compound too.",
    minutes: 4,
    body:
      "Pick three: dermatologist 2x/yr, color appointment every 8 weeks, one bodywork session a month. Auto-book them. Looking expensive isn't vanity — it's a discount on every room you walk into.",
    unconventionalNote:
      "Glow is a wealth lever. Pretending it isn't is how the privileged keep the edge quiet.",
  },
];

export type GoalTemplate = {
  id: string;
  title: string;
  tagline: string;
  category: "Wealth" | "Career" | "Lifestyle" | "Property";
  durationMonths: number;
  milestones: { id: string; title: string; weeks: number }[];
};

export const GOAL_TEMPLATES: GoalTemplate[] = [
  {
    id: "g100k",
    title: "First $100K",
    tagline: "The hardest hundred. Then it snowballs.",
    category: "Wealth",
    durationMonths: 36,
    milestones: [
      { id: "m1", title: "Open + max Roth IRA for the year", weeks: 4 },
      { id: "m2", title: "Auto-invest 15% of every paycheck", weeks: 8 },
      { id: "m3", title: "Hit $10K invested + 3-mo emergency fund", weeks: 24 },
      { id: "m4", title: "Hit $25K — review fees, simplify funds", weeks: 52 },
      { id: "m5", title: "Hit $50K — negotiate a raise / new role", weeks: 80 },
      { id: "m6", title: "Hit $75K — add taxable brokerage", weeks: 120 },
      { id: "m7", title: "Cross $100K — celebrate properly", weeks: 156 },
    ],
  },
  {
    id: "gquit",
    title: "Quit the 9-to-5 in 3 years",
    tagline: "Build the runway before the resignation letter.",
    category: "Career",
    durationMonths: 36,
    milestones: [
      { id: "m1", title: "Pick the one thing you'd do for money", weeks: 2 },
      { id: "m2", title: "Make $500 from it on the side", weeks: 8 },
      { id: "m3", title: "Hit $2K/mo side income for 3 months straight", weeks: 26 },
      { id: "m4", title: "Save 12 months of expenses in cash", weeks: 78 },
      { id: "m5", title: "Replace 50% of salary from side income", weeks: 104 },
      { id: "m6", title: "Give notice. Quietly. On a Tuesday.", weeks: 156 },
    ],
  },
  {
    id: "gprop",
    title: "Buy your first property",
    tagline: "Even a small one. Even in a 'random' city.",
    category: "Property",
    durationMonths: 24,
    milestones: [
      { id: "m1", title: "Pull credit report, raise score 40 pts", weeks: 6 },
      { id: "m2", title: "Pick 3 markets within 2 hours of you", weeks: 10 },
      { id: "m3", title: "Save 5% down + closing costs", weeks: 52 },
      { id: "m4", title: "Get pre-approved by 2 lenders", weeks: 70 },
      { id: "m5", title: "Make 5 offers", weeks: 90 },
      { id: "m6", title: "Close on the right one", weeks: 104 },
    ],
  },
  {
    id: "gglow",
    title: "Glow-up plan",
    tagline: "A 90-day rebrand of you.",
    category: "Lifestyle",
    durationMonths: 3,
    milestones: [
      { id: "m1", title: "Book derm + dental + eye exam", weeks: 1 },
      { id: "m2", title: "Lock a hair appt cadence (6-8 wks)", weeks: 2 },
      { id: "m3", title: "Replace 5 wardrobe staples with quality", weeks: 4 },
      { id: "m4", title: "3 workouts a week for a full month", weeks: 6 },
      { id: "m5", title: "Take new headshots in good light", weeks: 10 },
      { id: "m6", title: "Audit social — post like the new you", weeks: 12 },
    ],
  },
];

export const HOT_TAKES: { quote: string; vol: string }[] = [
  {
    quote:
      "A 9-to-5 isn't a personality. It's a grant for the life you actually want.",
    vol: "vol. 014",
  },
  {
    quote: "Boring money moves are how interesting people stay interesting.",
    vol: "vol. 015",
  },
  {
    quote:
      "Your face card and your 401(k) are both compound interest. Fund them both.",
    vol: "vol. 016",
  },
  {
    quote:
      "Quiet luxury starts with a paid-off credit card and a calm Sunday.",
    vol: "vol. 017",
  },
  {
    quote:
      "If your friends can't talk salaries with you, expand the table — don't shrink yourself.",
    vol: "vol. 018",
  },
  {
    quote:
      "The grind is a tool, not an aesthetic. Set it down on Saturday.",
    vol: "vol. 019",
  },
  {
    quote:
      "First-gen rule: build a network you'd marry into, then stop performing.",
    vol: "vol. 020",
  },
];

export const BUDGET_CATEGORIES = [
  { id: "wealth", name: "Wealth", color: "forest" as const, hint: "Invested, paid down" },
  { id: "glow", name: "Glow", color: "rose" as const, hint: "Skin, hair, body, calm" },
  { id: "fixed", name: "Fixed", color: "espresso" as const, hint: "Rent, bills, basics" },
  { id: "fun", name: "Fun", color: "gold" as const, hint: "Dinners, trips, joy" },
];

export type BudgetCategoryId = "wealth" | "glow" | "fixed" | "fun";

export const SPLIT_BY_GOAL: Record<
  string,
  { wealth: number; glow: number; fixed: number; fun: number }
> = {
  wealth: { wealth: 50, glow: 15, fixed: 25, fun: 10 },
  glow: { wealth: 30, glow: 25, fixed: 30, fun: 15 },
  freedom: { wealth: 55, glow: 10, fixed: 25, fun: 10 },
};
