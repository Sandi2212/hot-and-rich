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
  {
    id: "m057",
    num: "057",
    category: "Income",
    title: "Stack a second W-2 during open-enrollment season",
    hook: "Two health plans, one calendar, one quiet quarter of double pay.",
    minutes: 9,
    body:
      "Pick a second remote role with a low-key calendar — the goal is overlap, not chaos. Use one company's HSA, the other's 401(k) match. Set up two color-coded calendars and an out-of-office that protects deep work blocks. Run it for one quarter and bank the entire second paycheck.",
    unconventionalNote:
      "The corporate ladder isn't the only ladder. Two short ones can outpace one long one.",
  },
  {
    id: "m058",
    num: "058",
    category: "Income",
    title: "Write a 'scope ladder' before you ask for the promotion",
    hook: "Stop performing seniority. Document it on one page.",
    minutes: 15,
    body:
      "List your current scope, the next-level scope, and which next-level items you've already done. Hand it to your manager and say, 'I'm operating here — let's align titles and pay.' The doc does the persuasion so you don't have to.",
    unconventionalNote:
      "Without a sponsor, you have to be your own paper trail. Receipts beat reputation.",
  },
  {
    id: "m059",
    num: "059",
    category: "Income",
    title: "Charge for the deliverable, not the hour",
    hook: "Hourly rates cap your raise. Project rates don't.",
    minutes: 6,
    body:
      "Take your last freelance project, divide what you charged by the value it created, then 3x your number for the next quote. Frame it as a flat fee with a scope. Clients buy outcomes — only competitors buy your time.",
    unconventionalNote:
      "Selling time is the immigrant's first instinct. Selling outcomes is the second-generation upgrade.",
  },
  {
    id: "m060",
    num: "060",
    category: "Income",
    title: "Run a quiet referral economy with three friends",
    hook: "10% to whoever brings you the gig. Pay it gladly.",
    minutes: 5,
    body:
      "Pick three trusted friends in adjacent industries. Agree to a 10% finder's fee on any paid intro. Tell them what you charge and what counts as a great-fit lead. The first $5,000 contract pays for the next four lunches.",
    unconventionalNote:
      "Old money hires from the family. New money hires from the group chat.",
  },
  {
    id: "m061",
    num: "061",
    category: "Income",
    title: "Build a three-tier rate card before the next inquiry lands",
    hook: "Decide your prices once, on a calm Tuesday.",
    minutes: 10,
    body:
      "Make Bronze, Silver, Gold packages with clear deliverables and prices. Send the whole card on every inquiry. Anchoring works: most clients pick the middle tier, and you stop discounting under pressure.",
    unconventionalNote:
      "If you negotiate every time, you'll under-charge every time. The card does the spine work.",
  },
  {
    id: "m062",
    num: "062",
    category: "Income",
    title: "Run an annual 'market check' interview — even if you love your job",
    hook: "Get one offer a year, just to know what you're worth.",
    minutes: 14,
    body:
      "Each spring, take three intro calls and one full loop. Decline politely; learn the band. Bring the offer to your manager as data, not a threat. The market is the only honest mirror.",
    unconventionalNote:
      "Loyalty is taxed at companies that didn't grow up paying us first.",
  },
  {
    id: "m063",
    num: "063",
    category: "Income",
    title: "Convert one client gig into a monthly retainer",
    hook: "Goodbye feast-or-famine, hello predictable rent.",
    minutes: 8,
    body:
      "Pick the client you'd happily talk to weekly. Propose a monthly retainer at 80% of last quarter's average spend in exchange for guaranteed availability. They get peace of mind, you get a floor under your income.",
    unconventionalNote:
      "Stable cash beats spicy cash. Boring revenue is what funds the brave moves.",
  },
  {
    id: "m064",
    num: "064",
    category: "Income",
    title: "Bundle every income stream into one clean PDF for the lender",
    hook: "Your mortgage approval is a paperwork problem, not an income problem.",
    minutes: 20,
    body:
      "Pull two years of W-2s, 1099s, and bank statements. Make a one-page summary that shows total income trending up. Hand it to a mortgage broker before you tour a single house. You'll qualify for more than the calculator says.",
    unconventionalNote:
      "Banks were built for traditional W-2s. The rest of us have to pre-package the story.",
  },
  {
    id: "m065",
    num: "065",
    category: "Investing",
    title: "Use the HSA as a stealth retirement account",
    hook: "Triple tax-free. Most people use it for Band-Aids.",
    minutes: 7,
    body:
      "If you're on a high-deductible plan, max the HSA ($4,300 single / $8,550 family). Invest the balance — don't leave it in cash. Pay current medical bills out of pocket and save the receipts; you can reimburse yourself decades later, tax-free.",
    unconventionalNote:
      "Nobody told us about the HSA either. Now you know it's the best account in the tax code.",
  },
  {
    id: "m066",
    num: "066",
    category: "Investing",
    title: "Grab the full 401(k) match before any 'smart' investing",
    hook: "Free money first. Cleverness later.",
    minutes: 4,
    body:
      "Log in to your 401(k). Set the contribution to at least the percentage your employer matches. That's a 50–100% instant return — nothing else in finance comes close. Do it before lunch.",
    unconventionalNote:
      "We were taught to be grateful for a paycheck. The match is part of the paycheck — claim it.",
  },
  {
    id: "m067",
    num: "067",
    category: "Investing",
    title: "Tax-loss harvest in the last week of December",
    hook: "Turn a bad stock pick into a $3,000 deduction.",
    minutes: 12,
    body:
      "In your taxable brokerage, sell positions that are down to lock in losses. Immediately buy a similar (not identical) fund to stay invested. You can deduct up to $3,000 against ordinary income and carry the rest forward.",
    unconventionalNote:
      "Losses aren't shame. To the IRS, they're a coupon — clip it.",
  },
  {
    id: "m068",
    num: "068",
    category: "Investing",
    title: "Rebalance once a year — never on a news cycle",
    hook: "Pick a date. Set a calendar reminder. That's the strategy.",
    minutes: 15,
    body:
      "Once a year, look at your allocation. If stocks drifted from 70% to 80%, sell the excess and buy bonds back to target. That's literally it. The discipline is the alpha; the math is trivia.",
    unconventionalNote:
      "Wealthy families rebalance. Anxious people refresh the app. Choose your camp.",
  },
  {
    id: "m069",
    num: "069",
    category: "Investing",
    title: "Open the taxable brokerage and actually fund it this week",
    hook: "Account opened doesn't count. Money in does.",
    minutes: 10,
    body:
      "After your Roth and 401(k) match are handled, open a Fidelity or Schwab brokerage. Link your bank, transfer $500, buy a total-market index. The hard part was the link, not the investment.",
    unconventionalNote:
      "Our parents used savings accounts. We use brokerage accounts. The vocabulary is the gate.",
  },
  {
    id: "m070",
    num: "070",
    category: "Investing",
    title: "Park the emergency fund in I-bonds or a HYSA — not checking",
    hook: "Your emergency money should earn 4%+ while it waits.",
    minutes: 8,
    body:
      "Move 3-6 months of expenses to a HYSA paying 4%+ (Marcus, Ally, Wealthfront). Or split it: half HYSA, half I-bonds for inflation protection. Same liquidity, ten times the yield.",
    unconventionalNote:
      "Idle cash is a tax on people who weren't taught about yield. You're not idle anymore.",
  },
  {
    id: "m071",
    num: "071",
    category: "Investing",
    title: "Write a 'do-not-sell' note to future you",
    hook: "When the headline screams, your past self does the talking.",
    minutes: 6,
    body:
      "On a calm day, write: 'I will not sell during a downturn. My horizon is 20+ years. Drops are sales, not disasters. — me, [date].' Save it as your investing app's home-screen note. Read it before any trade.",
    unconventionalNote:
      "Panic selling is how generational wealth doesn't get started. Pre-commitment is the antidote.",
  },
  {
    id: "m072",
    num: "072",
    category: "Investing",
    title: "Set a 'future me payroll' the day after payday",
    hook: "Pay yourself before rent gets a chance to.",
    minutes: 5,
    body:
      "Schedule recurring transfers to brokerage, Roth, and HYSA for the day after each paycheck lands. The money never sits in checking long enough to feel spendable. This is 80% of the wealth-building game.",
    unconventionalNote:
      "Automation is how working people out-discipline trust funds. Set it, then live your life.",
  },
  {
    id: "m073",
    num: "073",
    category: "Tax",
    title: "Form an LLC only after you cross $20k of side income",
    hook: "Don't pay $800 in state fees to legitimize a hobby.",
    minutes: 6,
    body:
      "Below $20k of net side income, sole proprietorship is fine — file a Schedule C. Above that, an LLC + S-corp election can save real self-employment tax. Don't let LegalZoom ads bully you into a structure you don't need yet.",
    unconventionalNote:
      "Looking like a business and being one are different. Earn the structure.",
  },
  {
    id: "m074",
    num: "074",
    category: "Tax",
    title: "Track mileage with one app and stop guessing in April",
    hook: "67¢ a mile adds up to a real deduction.",
    minutes: 5,
    body:
      "Install MileIQ or Stride. Auto-classify business vs personal. At year-end, export the report and hand it to your CPA. A typical freelancer with 4,000 business miles deducts $2,680 — without lifting another finger.",
    unconventionalNote:
      "Rich people document. The rest of us are told 'just remember' — then lose the deduction.",
  },
  {
    id: "m075",
    num: "075",
    category: "Tax",
    title: "Set the four quarterly tax reminders today",
    hook: "April 15, June 15, Sept 15, Jan 15. Forever.",
    minutes: 4,
    body:
      "If you have any 1099 income, set four recurring calendar reminders for the IRS estimated payment due dates. Pay through IRS Direct Pay — no signup. One missed quarter is a $300 underpayment penalty you didn't have to eat.",
    unconventionalNote:
      "The penalty is a quiet first-gen tax. Set the reminder, stop paying it.",
  },
  {
    id: "m076",
    num: "076",
    category: "Tax",
    title: "Hire your CPA in February, not the week before April 15",
    hook: "The good ones are booked by March. Be early.",
    minutes: 8,
    body:
      "Ask three friends for referrals to a CPA who works with freelancers or small business owners. Schedule the intro call in February. Bring last year's return — they'll spot deductions you missed in 20 minutes.",
    unconventionalNote:
      "Wealthy families have an accountant on retainer. Yours is one $400 call away.",
  },
  {
    id: "m077",
    num: "077",
    category: "Tax",
    title: "Claim the home-office deduction the right way",
    hook: "$5/sq ft, up to 300 sq ft, no audit drama.",
    minutes: 6,
    body:
      "Use the IRS simplified method: $5 per sq ft of dedicated workspace, capped at $1,500. No receipts, no depreciation calculations. Just measure the room you actually work in and write the number down.",
    unconventionalNote:
      "Don't skip deductions because you're afraid of audits. The simplified method exists for exactly this reason.",
  },
  {
    id: "m078",
    num: "078",
    category: "Tax",
    title: "Open a donor-advised fund in your big-bonus year",
    hook: "Front-load 5 years of giving, deduct it all this year.",
    minutes: 10,
    body:
      "Had a windfall? Open a DAF at Fidelity Charitable or Schwab. Contribute appreciated stock — deduct the full market value, skip the capital gains. Then dole out grants to charities over years while the balance grows tax-free.",
    unconventionalNote:
      "Generosity is a tax strategy too. Rich families have known this for a hundred years.",
  },
  {
    id: "m079",
    num: "079",
    category: "Tax",
    title: "Run the backdoor Roth the year your income jumps",
    hook: "Roths aren't off-limits. They're just behind one extra step.",
    minutes: 12,
    body:
      "If you earn over the Roth income limit (~$165k single), contribute $7,000 to a traditional IRA non-deductibly, then convert it to Roth the next day. File Form 8606. Done — same Roth growth, just one form heavier.",
    unconventionalNote:
      "The income cap was meant to stop you. The conversion is how the wealthy step around it. Now you do too.",
  },
  {
    id: "m080",
    num: "080",
    category: "Tax",
    title: "Front-load a 529 the moment a kid is on the radar",
    hook: "Compound interest doesn't care about due dates.",
    minutes: 9,
    body:
      "Open a 529 in your state for the future kid (or yourself, then change the beneficiary). Most states give a state-tax deduction on contributions. Even $200/mo for 10 years before college beats $1,000/mo starting at age 14.",
    unconventionalNote:
      "Old money plans for grandkids. New money plans for the kid that doesn't exist yet — that's how the gap closes.",
  },
  {
    id: "m081",
    num: "081",
    category: "Networking",
    title: "Host a six-person dinner once a quarter",
    hook: "The room makes the room. You make the room.",
    minutes: 25,
    body:
      "Pick a restaurant with a private table. Invite five people who don't know each other but should. You don't need a 'theme' — your guest list is the theme. Pay for the wine; let the conversation pay you back over the next decade.",
    unconventionalNote:
      "We weren't born into the dinner party. We host one.",
  },
  {
    id: "m082",
    num: "082",
    category: "Networking",
    title: "Send a specific thank-you within 24 hours, every single time",
    hook: "Two sentences. One detail. Sent before you sleep.",
    minutes: 3,
    body:
      "After every coffee, intro, or favor, send a note that names a specific thing you're using or thinking about from the convo. 'Took your advice on X, already saw Y' beats 'thanks again!' a hundred times. Speed and specificity are the whole game.",
    unconventionalNote:
      "Manners are an asset class. Compounded across a decade, they outperform credentials.",
  },
  {
    id: "m083",
    num: "083",
    category: "Networking",
    title: "Be the connector — intro two people every Friday",
    hook: "The person who connects rooms eventually owns one.",
    minutes: 7,
    body:
      "Every Friday, send one double-opt-in intro email. 'Hey both, [name] is doing X, [name] is doing Y, you should know each other — over to you.' Do this for a year and you become the most useful person in three industries.",
    unconventionalNote:
      "Generosity scales faster than self-promotion. Be the bridge people walk over.",
  },
  {
    id: "m084",
    num: "084",
    category: "Networking",
    title: "Keep a 'warm 50' list and refresh it every quarter",
    hook: "Your network has a database. Make it a real one.",
    minutes: 12,
    body:
      "Open a Notion table: name, last contact, what they're working on, next touch. Pick the top 50 people you actually know and care about. Quarterly, scan the list and send three messages to the ones gone quiet. That's it — that's the system.",
    unconventionalNote:
      "Relationships are an asset. CRMs aren't just for sales — they're for staying somebody.",
  },
  {
    id: "m085",
    num: "085",
    category: "Networking",
    title: "Attend one conference outside your industry each year",
    hook: "Adjacent rooms have your next opportunity in them.",
    minutes: 30,
    body:
      "Pick a 2-day conference in a field next to yours — design if you're in finance, biotech if you're in tech. You'll be the most interesting person there because you don't sound like everyone else. Two intros pays for the ticket.",
    unconventionalNote:
      "The same-room people share the same ceilings. Different rooms, different ceilings.",
  },
  {
    id: "m086",
    num: "086",
    category: "Networking",
    title: "Send the voice-note follow-up — it lands harder than email",
    hook: "60 seconds of your real voice beats a perfect paragraph.",
    minutes: 4,
    body:
      "After a meaningful intro, record a 45-second voice note: 'Hey, I'm walking to a coffee, just wanted to say thank you and here's the one thing I'm taking with me…' Send via text. People save these. Nobody saves emails.",
    unconventionalNote:
      "The unwritten rules of networking favor the polished. Voice notes feel human — that's the edge.",
  },
  {
    id: "m087",
    num: "087",
    category: "Networking",
    title: "Become quotable — bring one strong line to every coffee",
    hook: "If they can repeat one sentence about you, they will.",
    minutes: 5,
    body:
      "Before any meeting, prep one crisp sentence about what you're doing or believe. 'I'm building the financial app for women whose moms didn't have one.' Now they have a line for the next dinner party. That line becomes your referrals.",
    unconventionalNote:
      "Reputation moves in sentences, not resumes. Write yours.",
  },
  {
    id: "m088",
    num: "088",
    category: "Networking",
    title: "Pay for your mentor's lunch, then ask the real question",
    hook: "An $80 sandwich is the cheapest tuition you'll ever buy.",
    minutes: 6,
    body:
      "Invite a senior person to lunch. Pick the spot, grab the check before they reach. Then ask: 'What's the one thing you wish you'd done in your 30s?' Listen, take notes on your phone after, follow up with what you actually did.",
    unconventionalNote:
      "Mentorship doesn't come from asking 'will you be my mentor.' It comes from being the person who picked up the check.",
  },
  {
    id: "m089",
    num: "089",
    category: "Unconventional",
    title: "Take the off-peak vacation and look richer than people who paid double",
    hook: "Same beach. Half the price. Empty pool.",
    minutes: 8,
    body:
      "Travel in shoulder season — Caribbean in May, Italy in October, ski towns in March. Same suite, half the rate, no crowds. Then post the photos that look like everyone else's $8k week. The math is the move.",
    unconventionalNote:
      "Looking rich and being rich diverge here. Pick the second one.",
  },
  {
    id: "m090",
    num: "090",
    category: "Unconventional",
    title: "Hire one hour of help a week — laundry, cleaning, errands",
    hook: "You don't have a time problem. You have a delegation problem.",
    minutes: 10,
    body:
      "Find a Taskrabbit or local helper for 1-2 hours/week, $30-50. Have them fold laundry, run the dry cleaner, grocery pickup. The hour you reclaim is worth more than the cash. Start before you 'can afford' it.",
    unconventionalNote:
      "Wealthy families have always paid for time back. There's no badge for doing your own laundry tired.",
  },
  {
    id: "m091",
    num: "091",
    category: "Unconventional",
    title: "Buy the better mattress — sleep is the alpha you're skipping",
    hook: "Eight hours, every night, for ten years. Spend the $2k.",
    minutes: 15,
    body:
      "Replace the mattress you've had since college. Splurge on one good pillow, blackout curtains, and a real top sheet. Calculate cost-per-night across 10 years — it's about a dollar. Your career runs on REM, not hustle.",
    unconventionalNote:
      "Hustle culture taught us to underspend on rest. The actually-rich sleep on the upgrade.",
  },
  {
    id: "m092",
    num: "092",
    category: "Unconventional",
    title: "Trade one nightlife habit for one wellness habit this month",
    hook: "Sub a $90 dinner-and-drinks for an $90 reformer class block.",
    minutes: 5,
    body:
      "Pick the weekly outing you don't actually love. Replace it with a Pilates package, a sauna pass, or a standing yoga class. Same line item in your budget, completely different ROI on your face, sleep, and mood.",
    unconventionalNote:
      "We were sold 'treat yourself' as alcohol. The upgrade is treating yourself as recovery.",
  },
  {
    id: "m093",
    num: "093",
    category: "Unconventional",
    title: "Carry $200 cash in a 'rich girl' fold, always",
    hook: "Tip the valet. Cover the friend. Walk taller.",
    minutes: 2,
    body:
      "Pull $200 from the ATM in twenties. Keep it folded in a card holder, separate from daily cash. Use it for tips, emergencies, picking up checks for friends in tighter spots. The fold is psychological as much as practical.",
    unconventionalNote:
      "Cash is power that doesn't decline. Old money knows. Now you do.",
  },
  {
    id: "m094",
    num: "094",
    category: "Unconventional",
    title: "Schedule beauty maintenance like a board meeting",
    hook: "Skin, hair, nails — all on the calendar before January 15.",
    minutes: 12,
    body:
      "Open your calendar. Book the entire year of standing appointments now: hair every 6-8 weeks, facial quarterly, nails biweekly if that's your thing. The decision is made once. The slots are protected like work.",
    unconventionalNote:
      "Calendar maintenance is wealth maintenance. The expensive women you admire are simply scheduled.",
  },
  {
    id: "m095",
    num: "095",
    category: "Unconventional",
    title: "Build a 'no-debate budget' line just for joy",
    hook: "$200/mo you don't justify to anyone, including yourself.",
    minutes: 6,
    body:
      "Add one line to your budget called 'joy.' Fund it monthly. It pays for the impulse flowers, the spontaneous concert ticket, the weird ceramic. The point is no guilt and no spreadsheet drama. Joy is a category.",
    unconventionalNote:
      "First-gen brains pre-justify every dollar of pleasure. The reset: pre-approve it instead.",
  },
  {
    id: "m096",
    num: "096",
    category: "Unconventional",
    title: "Write yourself a quarterly permission slip",
    hook: "Name three things you're allowed to want this quarter.",
    minutes: 7,
    body:
      "Once a quarter, write: 'This quarter I'm allowed to want X, Y, Z.' Could be the apartment upgrade, the louder career ask, the rest. Sign it. Take a picture. Re-read on the day you waver.",
    unconventionalNote:
      "We weren't handed permission. We have to write our own — in ink.",
  },
];

export type GoalCategory = "Wealth" | "Career" | "Lifestyle" | "Property";

export const GOAL_CATEGORIES: GoalCategory[] = [
  "Wealth",
  "Career",
  "Lifestyle",
  "Property",
];

export type GoalMilestone = {
  id: string;
  title: string;
  weeks: number;
};

export type GoalDefinition = {
  title: string;
  tagline: string;
  category: GoalCategory;
  durationMonths: number;
  milestones: GoalMilestone[];
};

export type GoalTemplate = GoalDefinition & {
  id: string;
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
