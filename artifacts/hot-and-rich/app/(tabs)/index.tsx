import Feather from "@expo/vector-icons/Feather";
type FeatherIconName = React.ComponentProps<typeof Feather>["name"];
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Body,
  Display,
  Divider,
  Eyebrow,
  HRCard,
  Serif,
} from "@/components/HR";
import {
  monthlyBudgetTarget,
  monthSpendByCategory,
  useApp,
} from "@/context/AppContext";
import { GOAL_TEMPLATES } from "@/data/seed";
import { useColors } from "@/hooks/useColors";
import { levelFromXp } from "@/lib/gamification";

export default function TodayScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    persona,
    todayMoves,
    todayHotTake,
    streak,
    activeGoal,
    expenses,
    totalXp,
    seenMoveIds,
    totalMoveCount,
    toggleDailyMove,
  } = useApp();
  const lvl = levelFromXp(totalXp);

  const targets = monthlyBudgetTarget(persona);
  const spend = monthSpendByCategory(expenses);
  const glowLeft = Math.max(0, targets.targets.glow - spend.glow);
  const glowPct = Math.min(
    100,
    Math.round((spend.glow / Math.max(1, targets.targets.glow)) * 100),
  );
  const wealthSpent = spend.wealth;

  const goalTpl = activeGoal
    ? GOAL_TEMPLATES.find((g) => g.id === activeGoal.templateId)
    : undefined;
  const goalPct = goalTpl
    ? Math.round(
        (activeGoal!.completedMilestones.length / goalTpl.milestones.length) *
          100,
      )
    : 0;

  const today = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }, []);

  const initials = (persona?.name ?? "M").slice(0, 1).toUpperCase();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.ivory }}
      contentContainerStyle={{
        paddingTop: insets.top + (Platform.OS === "web" ? 24 : 8),
        paddingBottom: insets.bottom + 110,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 8,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View style={{ flex: 1 }}>
          <Eyebrow>{today}</Eyebrow>
          <Display size={28} style={{ marginTop: 4 }}>
            Morning,{" "}
            <Serif size={28} italic color={c.gold}>
              {persona?.name ?? "you"}
            </Serif>
            .
          </Display>
          <Body size={13} color={c.mute} style={{ marginTop: 6 }}>
            Three small moves today. Money, glow, life — one of each.
          </Body>
        </View>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: c.cream,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Serif size={15} color={c.espresso}>{initials}</Serif>
        </View>
      </View>

      {/* Stat strip */}
      <HRCard
        style={{
          marginHorizontal: 20,
          marginTop: 16,
          paddingVertical: 14,
          flexDirection: "row",
        }}
      >
        <Stat label="Streak" value={String(streak)} suffix="days" color={c.gold} />
        <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: c.line }} />
        <Stat
          label="Goal"
          value={goalTpl ? `${goalPct}%` : "—"}
          suffix={goalTpl ? `of ${goalTpl.title}` : "pick one"}
          color={c.forest}
        />
        <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: c.line }} />
        <Stat
          label="Glow left"
          value={`$${glowLeft}`}
          suffix="this mo."
          color={c.rose}
        />
      </HRCard>

      {/* Variety indicator */}
      <View
        style={{
          marginHorizontal: 20,
          marginTop: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 14,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: c.line,
          backgroundColor: c.cream,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Feather name="layers" size={14} color={c.gold} />
        <View style={{ flex: 1 }}>
          <Eyebrow>Variety</Eyebrow>
          <Body size={12} color={c.espresso} style={{ marginTop: 2 }}>
            You&apos;ve seen{" "}
            <Serif size={13} italic color={c.gold}>
              {seenMoveIds.length}
            </Serif>{" "}
            of {totalMoveCount} moves
          </Body>
        </View>
        <View
          style={{
            flex: 1,
            height: 4,
            borderRadius: 2,
            backgroundColor: c.line,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${Math.min(100, Math.round((seenMoveIds.length / Math.max(1, totalMoveCount)) * 100))}%`,
              height: "100%",
              backgroundColor: c.gold,
            }}
          />
        </View>
      </View>

      {/* Level chip */}
      <View
        style={{
          marginHorizontal: 20,
          marginTop: 12,
          padding: 14,
          borderRadius: 18,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: c.line,
          backgroundColor: c.cream,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
            <Eyebrow>Level {lvl.level.index + 1}</Eyebrow>
            <Serif size={15} italic color={c.gold}>
              {lvl.level.title}
            </Serif>
          </View>
          <Body size={11} color={c.mute}>
            {lvl.next ? `${lvl.xpToNext} XP to ${lvl.next.title}` : "Top tier"}
          </Body>
        </View>
        <View
          style={{
            marginTop: 10,
            height: 4,
            borderRadius: 2,
            backgroundColor: c.line,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${lvl.pctToNext}%`,
              height: "100%",
              backgroundColor: c.gold,
            }}
          />
        </View>
      </View>

      {/* Today's moves */}
      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 28,
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <Serif size={20}>Today&apos;s moves</Serif>
        <Eyebrow>3 · 12 min</Eyebrow>
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 12 }}>
        {todayMoves.map((m) => (
          <DailyMoveCard
            key={m.id}
            tag={m.tag}
            title={m.title}
            meta={m.meta}
            done={m.done}
            onToggle={() => {
              if (Platform.OS !== "web") {
                Haptics.selectionAsync().catch(() => {});
              }
              toggleDailyMove(m.id);
            }}
          />
        ))}
      </View>

      {/* Hot Take */}
      <HRCard
        inverted
        style={{
          marginHorizontal: 20,
          marginTop: 24,
          padding: 22,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            right: -22,
            top: -22,
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: c.gold,
            opacity: 0.2,
          }}
        />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Feather name="zap" size={12} color={c.goldSoft} />
          <Eyebrow color={c.goldSoft}>Hot take · daily</Eyebrow>
        </View>
        <Serif size={19} color={c.ivory} style={{ marginTop: 8, lineHeight: 26 }}>
          {todayHotTake.quote}
        </Serif>
        <View
          style={{
            marginTop: 14,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Body size={11} color={c.goldSoft}>
            — Hot &amp; Rich, {todayHotTake.vol}
          </Body>
        </View>
      </HRCard>

      {/* Quick row */}
      <View
        style={{
          paddingHorizontal: 20,
          marginTop: 20,
          flexDirection: "row",
          gap: 12,
        }}
      >
        <QuickTile
          icon="dollar-sign"
          label="Wealth this mo."
          value={`$${wealthSpent.toLocaleString()}`}
          delta={`target $${targets.targets.wealth.toLocaleString()}`}
          deltaColor={c.forest}
        />
        <QuickTile
          icon="shopping-bag"
          label="Glow budget"
          value={`$${spend.glow} / $${targets.targets.glow}`}
          delta={`${glowPct}%`}
          deltaColor={c.rose}
        />
      </View>

      {!activeGoal ? (
        <Pressable
          onPress={() => router.push("/(tabs)/goals")}
          style={{
            marginHorizontal: 20,
            marginTop: 20,
            padding: 18,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
            borderRadius: 22,
            backgroundColor: c.cream,
          }}
        >
          <Eyebrow color={c.plum}>Life design</Eyebrow>
          <Serif size={16} style={{ marginTop: 6 }}>
            Pick a goal to design toward.
          </Serif>
          <Body size={12} color={c.mute} style={{ marginTop: 4 }}>
            First $100K · Quit by 32 · First property · 90-day glow-up.
          </Body>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

function Stat({
  label,
  value,
  suffix,
  color,
}: {
  label: string;
  value: string;
  suffix: string;
  color: string;
}) {
  const c = useColors();
  return (
    <View style={{ flex: 1, alignItems: "center", paddingHorizontal: 8 }}>
      <Eyebrow>{label}</Eyebrow>
      <Serif size={20} color={color} style={{ marginTop: 4 }}>
        {value}
      </Serif>
      <Body size={10} color={c.mute} style={{ marginTop: 2 }}>
        {suffix}
      </Body>
    </View>
  );
}

function DailyMoveCard({
  tag,
  title,
  meta,
  done,
  onToggle,
}: {
  tag: "Money" | "Glow" | "Life Design";
  title: string;
  meta: string;
  done: boolean;
  onToggle: () => void;
}) {
  const c = useColors();
  const tagColor =
    tag === "Money" ? c.forest : tag === "Glow" ? c.rose : c.plum;
  const icon: FeatherIconName =
    tag === "Money" ? "trending-up" : tag === "Glow" ? "sun" : "compass";
  return (
    <Pressable onPress={onToggle}>
      <HRCard
        style={{
          padding: 16,
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 12,
          opacity: done ? 0.55 : 1,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: tagColor,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name={icon} size={16} color={c.ivory} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Eyebrow color={tagColor}>{tag}</Eyebrow>
            <Body size={10} color={c.mute}>
              · today
            </Body>
          </View>
          <Serif
            size={15}
            style={{
              marginTop: 2,
              textDecorationLine: done ? "line-through" : "none",
            }}
          >
            {title}
          </Serif>
          <Body size={11} color={c.mute} style={{ marginTop: 4 }}>
            {meta}
          </Body>
        </View>
        <Feather
          name={done ? "check-circle" : "circle"}
          size={20}
          color={done ? tagColor : c.mute}
          style={{ marginTop: 4 }}
        />
      </HRCard>
    </Pressable>
  );
}

function QuickTile({
  icon,
  label,
  value,
  delta,
  deltaColor,
}: {
  icon: FeatherIconName;
  label: string;
  value: string;
  delta: string;
  deltaColor: string;
}) {
  const c = useColors();
  return (
    <HRCard style={{ flex: 1, padding: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Feather name={icon} size={12} color={c.gold} />
        <Eyebrow>{label}</Eyebrow>
      </View>
      <Serif size={20} style={{ marginTop: 6 }}>
        {value}
      </Serif>
      <Body size={11} color={deltaColor} weight="medium" style={{ marginTop: 2 }}>
        {delta}
      </Body>
    </HRCard>
  );
}
