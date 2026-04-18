import "./_group.css";
import {
  Sparkles,
  TrendingUp,
  Flame,
  Quote,
  ChevronRight,
  PiggyBank,
  ShoppingBag,
  Compass,
} from "lucide-react";

export function Home() {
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

        {/* Header */}
        <div className="px-6 pt-4 pb-3 flex items-center justify-between">
          <div>
            <div className="hr-eyebrow text-[var(--hr-mute)]">Tuesday · Apr 21</div>
            <h1 className="hr-display text-[28px] leading-[1.1] mt-1">
              Morning, <span className="italic text-[var(--hr-gold)]">Maya</span>.
            </h1>
            <p className="text-[13px] text-[var(--hr-mute)] mt-1.5 leading-snug">
              Three small moves today. Money, glow, life — one of each.
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[var(--hr-cream)] border border-[var(--hr-line)] flex items-center justify-center">
            <span className="hr-serif text-[15px] text-[var(--hr-espresso)]">M</span>
          </div>
        </div>

        {/* Stat strip */}
        <div className="mx-5 mt-2 hr-card flex items-stretch divide-x divide-[var(--hr-line)] py-3">
          <Stat label="Streak" value="14" suffix="days" tone="gold" />
          <Stat label="Goal" value="62%" suffix="of $25k" tone="forest" />
          <Stat label="Glow left" value="$184" suffix="this mo." tone="rose" />
        </div>

        {/* Today's moves */}
        <div className="px-6 pt-6 pb-1 flex items-baseline justify-between">
          <h2 className="hr-serif text-[20px]">Today's moves</h2>
          <span className="hr-eyebrow text-[var(--hr-mute)]">3 · 12 min</span>
        </div>

        <div className="px-5 pt-3 space-y-3">
          <MoveCard
            tag="Money"
            tagColor="var(--hr-forest)"
            icon={<TrendingUp className="w-4 h-4" />}
            title="Auto-bump your Roth by $50/mo"
            meta="4 min · feels like nothing, compounds like crazy"
          />
          <MoveCard
            tag="Glow"
            tagColor="var(--hr-rose)"
            icon={<Sparkles className="w-4 h-4" />}
            title="Book the silk press for Friday"
            meta="3 min · pre-pitch glow, on the calendar"
          />
          <MoveCard
            tag="Life Design"
            tagColor="var(--hr-plum)"
            icon={<Compass className="w-4 h-4" />}
            title="Draft your 'quit by 32' one-pager"
            meta="5 min · a paragraph counts as a draft"
          />
        </div>

        {/* Hot Take */}
        <div className="mx-5 mt-5 rounded-[22px] p-5 bg-[var(--hr-espresso)] text-[var(--hr-ivory)] relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[var(--hr-gold)] opacity-20" />
          <div className="flex items-center gap-2 hr-eyebrow text-[var(--hr-gold-soft)]">
            <Flame className="w-3.5 h-3.5" /> Hot Take · Daily
          </div>
          <p className="hr-serif text-[19px] leading-snug mt-2 text-[var(--hr-ivory)]">
            <Quote className="inline w-3.5 h-3.5 -translate-y-2 text-[var(--hr-gold-soft)] mr-1" />
            A 9-to-5 isn't a personality. It's a <span className="italic">grant</span> for the life you actually want.
          </p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--hr-gold-soft)]">
            <span>— Hot &amp; Rich, vol. 014</span>
            <button className="flex items-center gap-1 text-[var(--hr-ivory)]">
              Save <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Quick row */}
        <div className="px-5 mt-5 grid grid-cols-2 gap-3 pb-6">
          <QuickTile icon={<PiggyBank className="w-4 h-4" />} label="Net worth" value="$48,210" delta="+ $612" />
          <QuickTile icon={<ShoppingBag className="w-4 h-4" />} label="Glow budget" value="$316 / $500" delta="63%" />
        </div>

        {/* Tab bar */}
        <TabBar active="Today" />
      </div>
    </div>
  );
}

function Stat({ label, value, suffix, tone }: { label: string; value: string; suffix: string; tone: string }) {
  const color =
    tone === "gold" ? "var(--hr-gold)" : tone === "forest" ? "var(--hr-forest)" : "var(--hr-rose)";
  return (
    <div className="flex-1 px-3 flex flex-col items-center text-center">
      <div className="hr-eyebrow text-[var(--hr-mute)]">{label}</div>
      <div className="hr-serif text-[20px] mt-1" style={{ color }}>{value}</div>
      <div className="text-[10px] text-[var(--hr-mute)] mt-0.5">{suffix}</div>
    </div>
  );
}

function MoveCard({
  tag,
  tagColor,
  icon,
  title,
  meta,
}: {
  tag: string;
  tagColor: string;
  icon: React.ReactNode;
  title: string;
  meta: string;
}) {
  return (
    <div className="hr-card p-4 flex items-start gap-3">
      <div
        className="w-10 h-10 rounded-2xl flex items-center justify-center text-[var(--hr-ivory)] shrink-0"
        style={{ background: tagColor }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="hr-eyebrow"
            style={{ color: tagColor }}
          >
            {tag}
          </span>
          <span className="text-[10px] text-[var(--hr-mute)]">· today</span>
        </div>
        <div className="hr-serif text-[15px] leading-snug mt-0.5 text-[var(--hr-ink)]">
          {title}
        </div>
        <div className="text-[11px] text-[var(--hr-mute)] mt-1">{meta}</div>
      </div>
      <ChevronRight className="w-4 h-4 text-[var(--hr-mute)] mt-1" />
    </div>
  );
}

function QuickTile({ icon, label, value, delta }: { icon: React.ReactNode; label: string; value: string; delta: string }) {
  return (
    <div className="hr-card p-4">
      <div className="flex items-center gap-2 hr-eyebrow text-[var(--hr-mute)]">
        <span className="text-[var(--hr-gold)]">{icon}</span>
        {label}
      </div>
      <div className="hr-serif text-[20px] mt-1.5">{value}</div>
      <div className="text-[11px] text-[var(--hr-forest)] mt-0.5 font-medium">{delta}</div>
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
