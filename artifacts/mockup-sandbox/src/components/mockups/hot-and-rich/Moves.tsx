import "./_group.css";
import { Search, SlidersHorizontal, Bookmark, ChevronRight } from "lucide-react";

export function Moves() {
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
        <div className="px-6 pt-3 pb-3">
          <div className="hr-eyebrow text-[var(--hr-mute)]">The Library</div>
          <h1 className="hr-display text-[30px] leading-[1.05] mt-1">
            Millionaire <span className="italic text-[var(--hr-gold)]">Moves</span>
          </h1>
          <p className="text-[12.5px] text-[var(--hr-mute)] mt-1.5 leading-snug max-w-[280px]">
            Small, repeatable plays from women who built it without a trust fund.
          </p>
        </div>

        {/* Search */}
        <div className="px-5">
          <div className="hr-card flex items-center gap-2 px-3.5 py-2.5">
            <Search className="w-4 h-4 text-[var(--hr-mute)]" />
            <span className="text-[13px] text-[var(--hr-mute)] flex-1">
              Search 240 plays · "Roth", "raise"...
            </span>
            <SlidersHorizontal className="w-4 h-4 text-[var(--hr-ink)]" />
          </div>
        </div>

        {/* Chips */}
        <div className="px-5 pt-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="hr-chip is-active">All</span>
            <span className="hr-chip">Invest</span>
            <span className="hr-chip">Earn more</span>
            <span className="hr-chip">Tax</span>
            <span className="hr-chip">Negotiate</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="hr-chip">Side hustle</span>
            <span className="hr-chip">Mindset</span>
            <span className="hr-chip">Real estate</span>
          </div>
        </div>

        {/* Featured */}
        <div className="mx-5 mt-5 rounded-[22px] overflow-hidden relative" style={{
          background: "linear-gradient(135deg, var(--hr-espresso) 0%, var(--hr-plum) 100%)",
        }}>
          <div className="absolute right-0 top-0 w-32 h-32 rounded-full bg-[var(--hr-gold)] opacity-25 -translate-y-10 translate-x-10" />
          <div className="relative p-5 text-[var(--hr-ivory)]">
            <div className="hr-eyebrow text-[var(--hr-gold-soft)]">Editor's pick</div>
            <h3 className="hr-serif text-[20px] leading-snug mt-1.5">
              The 11-minute raise script that closed a $22k bump
            </h3>
            <div className="flex items-center justify-between mt-3 text-[11px] text-[var(--hr-gold-soft)]">
              <span>Negotiate · 11 min read</span>
              <span className="hr-eyebrow">Play 047 →</span>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="px-5 mt-5 flex items-baseline justify-between">
          <h2 className="hr-serif text-[17px]">This week's plays</h2>
          <span className="text-[11px] text-[var(--hr-mute)]">Sort: Newest</span>
        </div>

        <div className="px-5 mt-3 space-y-3 pb-28">
          <PlayCard
            num="048"
            tag="Invest"
            tagColor="var(--hr-forest)"
            title="The 'boring' index ladder that beat my friend's stock picks"
            hook="Three funds, one auto-deposit, zero anxiety on Sunday nights."
            min="6"
          />
          <PlayCard
            num="049"
            tag="Tax"
            tagColor="var(--hr-gold)"
            title="Open a Solo 401(k) the same week you 1099 anything"
            hook="A side gig is a tax shelter wearing a Canva invoice."
            min="8"
          />
          <PlayCard
            num="050"
            tag="Earn more"
            tagColor="var(--hr-rose)"
            title="The 4-line LinkedIn DM that gets recruiters to slide first"
            hook="Stop applying. Start being asked. Here's the exact copy."
            min="5"
          />
          <PlayCard
            num="051"
            tag="Mindset"
            tagColor="var(--hr-plum)"
            title="Schedule your 'rich girl' Sunday before the week schedules you"
            hook="90 minutes that buy back the next 90 hours."
            min="4"
          />
        </div>

        <TabBar active="Moves" />
      </div>
    </div>
  );
}

function PlayCard({
  num,
  tag,
  tagColor,
  title,
  hook,
  min,
}: {
  num: string;
  tag: string;
  tagColor: string;
  title: string;
  hook: string;
  min: string;
}) {
  return (
    <div className="hr-card p-4 flex gap-3 items-start">
      <div className="flex flex-col items-center justify-center w-10 shrink-0 pt-0.5">
        <div className="hr-eyebrow text-[var(--hr-mute)]">No.</div>
        <div className="hr-serif text-[18px] -mt-0.5" style={{ color: tagColor }}>{num}</div>
      </div>
      <div className="flex-1 min-w-0 border-l border-[var(--hr-line)] pl-3">
        <div className="flex items-center gap-2">
          <span className="hr-eyebrow" style={{ color: tagColor }}>{tag}</span>
          <span className="text-[10px] text-[var(--hr-mute)]">· {min} min</span>
        </div>
        <div className="hr-serif text-[15px] leading-snug mt-0.5">{title}</div>
        <div className="text-[12px] text-[var(--hr-mute)] mt-1 italic leading-snug">"{hook}"</div>
      </div>
      <Bookmark className="w-4 h-4 text-[var(--hr-mute)] mt-1 shrink-0" />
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
