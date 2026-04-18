import "./_group.css";
import { ChevronLeft, MoreHorizontal, Sparkles, Plus } from "lucide-react";

export function Glow() {
  return (
    <div className="hr-root min-h-screen flex items-start justify-center py-6 px-3">
      <div className="hr-frame rounded-[44px] border border-[var(--hr-line)] shadow-[0_30px_80px_-30px_rgba(31,24,19,0.35)]">
        {/* Status bar */}
        <div className="hr-statusbar">
          <span>9:41</span>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span>•••</span>
            <span>5G</span>
            <span>100%</span>
          </div>
        </div>

        {/* Top nav */}
        <div className="px-5 pt-2 flex items-center justify-between">
          <button className="w-9 h-9 rounded-full hr-card flex items-center justify-center">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-[12px] text-[var(--hr-mute)] hr-eyebrow">April · 2026</div>
          <button className="w-9 h-9 rounded-full hr-card flex items-center justify-center">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Title */}
        <div className="px-6 pt-4">
          <div className="hr-eyebrow text-[var(--hr-rose)]">Glow Budget</div>
          <h1 className="hr-display text-[28px] leading-[1.1] mt-1">
            $3,420 <span className="hr-serif text-[16px] text-[var(--hr-mute)]">/ $4,200</span>
          </h1>
          <p className="text-[12px] text-[var(--hr-mute)] mt-1">
            12 days left · pacing $24 ahead. Coast a little.
          </p>
        </div>

        {/* Rings */}
        <div className="px-5 pt-5 grid grid-cols-2 gap-3">
          <RingTile name="Wealth" pct={68} spent="$1,360" of="$2,000" color="var(--hr-forest)" />
          <RingTile name="Glow" pct={63} spent="$316" of="$500" color="var(--hr-rose)" />
          <RingTile name="Fixed" pct={92} spent="$1,288" of="$1,400" color="var(--hr-espresso)" />
          <RingTile name="Fun" pct={36} spent="$108" of="$300" color="var(--hr-gold)" />
        </div>

        {/* Recommended split */}
        <div className="mx-5 mt-5 rounded-[22px] p-4 bg-[var(--hr-cream)] border border-[var(--hr-line)] flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-[var(--hr-espresso)] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[var(--hr-gold-soft)]" />
          </div>
          <div className="flex-1">
            <div className="hr-eyebrow text-[var(--hr-mute)]">Recommended split</div>
            <div className="hr-serif text-[14.5px] leading-snug mt-0.5">
              Try <span className="text-[var(--hr-forest)] font-semibold">50</span> / <span className="text-[var(--hr-rose)] font-semibold">15</span> / <span className="text-[var(--hr-espresso)] font-semibold">25</span> / <span className="text-[var(--hr-gold)] font-semibold">10</span> next month.
            </div>
            <div className="text-[11px] text-[var(--hr-mute)] mt-1">
              Wealth · Glow · Fixed · Fun. Tuned for a $5.6k take-home.
            </div>
          </div>
        </div>

        {/* Recent expenses */}
        <div className="px-6 mt-6 flex items-baseline justify-between">
          <h2 className="hr-serif text-[18px]">Recent</h2>
          <span className="text-[11px] text-[var(--hr-mute)]">This week</span>
        </div>

        <div className="px-5 mt-2 pb-28">
          <Expense
            day="MON"
            name="Rhode lip set"
            cat="Glow"
            catColor="var(--hr-rose)"
            amount="-$32.00"
          />
          <Expense
            day="MON"
            name="Vanguard · auto-buy VTI"
            cat="Wealth"
            catColor="var(--hr-forest)"
            amount="-$250.00"
            positive
          />
          <Expense
            day="SUN"
            name="Pilates · Forme studio"
            cat="Glow"
            catColor="var(--hr-rose)"
            amount="-$48.00"
          />
          <Expense
            day="SAT"
            name="Dinner · Lasita"
            cat="Fun"
            catColor="var(--hr-gold)"
            amount="-$67.40"
          />
          <Expense
            day="FRI"
            name="Rent · April"
            cat="Fixed"
            catColor="var(--hr-espresso)"
            amount="-$1,150"
          />
          <Expense
            day="THU"
            name="Color appt · Hairstory"
            cat="Glow"
            catColor="var(--hr-rose)"
            amount="-$185.00"
          />
        </div>

        {/* FAB */}
        <button className="absolute bottom-24 right-6 w-12 h-12 rounded-full bg-[var(--hr-espresso)] text-[var(--hr-ivory)] flex items-center justify-center shadow-[0_18px_30px_-12px_rgba(31,24,19,0.45)]">
          <Plus className="w-5 h-5" />
        </button>

        <TabBar active="Glow" />
      </div>
    </div>
  );
}

function RingTile({
  name,
  pct,
  spent,
  of,
  color,
}: {
  name: string;
  pct: number;
  spent: string;
  of: string;
  color: string;
}) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="hr-card p-3.5 flex items-center gap-3">
      <svg width="68" height="68" viewBox="0 0 68 68" className="shrink-0">
        <circle cx="34" cy="34" r={r} stroke="var(--hr-line)" strokeWidth="6" fill="none" />
        <circle
          cx="34"
          cy="34"
          r={r}
          stroke={color}
          strokeWidth="6"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 34 34)"
        />
        <text x="34" y="38" textAnchor="middle" fontSize="13" fontFamily="Playfair Display, serif" fill="var(--hr-ink)">
          {pct}%
        </text>
      </svg>
      <div className="min-w-0">
        <div className="hr-eyebrow" style={{ color }}>{name}</div>
        <div className="hr-serif text-[15px] mt-0.5">{spent}</div>
        <div className="text-[10px] text-[var(--hr-mute)]">of {of}</div>
      </div>
    </div>
  );
}

function Expense({
  day,
  name,
  cat,
  catColor,
  amount,
  positive,
}: {
  day: string;
  name: string;
  cat: string;
  catColor: string;
  amount: string;
  positive?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-[var(--hr-line)] last:border-0">
      <div className="w-9 text-center">
        <div className="hr-eyebrow text-[var(--hr-mute)]">{day}</div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px] text-[var(--hr-ink)] truncate">{name}</div>
        <div className="hr-eyebrow mt-0.5" style={{ color: catColor }}>{cat}</div>
      </div>
      <div
        className="hr-serif text-[14px]"
        style={{ color: positive ? "var(--hr-forest)" : "var(--hr-ink)" }}
      >
        {amount}
      </div>
    </div>
  );
}

function TabBar({ active }: { active: string }) {
  const tabs = ["Today", "Moves", "Glow", "Goals", "You"];
  return (
    <div className="absolute bottom-0 left-0 right-0 px-3 pb-5 pt-2 bg-gradient-to-t from-[var(--hr-ivory)] via-[var(--hr-ivory)] to-transparent">
      <div className="hr-card flex items-center justify-around py-2.5">
        {tabs.map((t) => (
          <div
            key={t}
            className={`text-[11px] tracking-wide ${
              t === active ? "text-[var(--hr-espresso)] font-semibold" : "text-[var(--hr-mute)]"
            }`}
          >
            {t}
            {t === active && (
              <div className="h-0.5 w-4 mx-auto mt-1 rounded-full bg-[var(--hr-gold)]" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
