import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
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
import { HRCalendar } from "@/components/HRCalendar";
import {
  getGoalTemplate,
  useApp,
} from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { ACHIEVEMENTS, levelFromXp } from "@/lib/gamification";

const GOAL_LABEL: Record<string, string> = {
  wealth: "Build wealth",
  glow: "Glow up",
  freedom: "Buy freedom",
};

export default function ProfileScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    persona,
    streak,
    activeGoal,
    completedMoves,
    savedMoves,
    expenses,
    totalXp,
    unlockedAchievements,
    resetAll,
  } = useApp();
  const lvl = levelFromXp(totalXp);

  const tpl = activeGoal ? getGoalTemplate(activeGoal.templateId) : undefined;
  const goalPct = tpl
    ? Math.round(
        (activeGoal!.completedMilestones.length / tpl.milestones.length) * 100,
      )
    : 0;

  const initials = (persona?.name ?? "Y").slice(0, 1).toUpperCase();

  function confirmReset() {
    if (Platform.OS === "web") {
      const ok = window.confirm("Clear all your data? This can't be undone.");
      if (ok) resetAll();
      return;
    }
    Alert.alert(
      "Clear all data?",
      "This wipes your persona, streak, moves, expenses and goal. Can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: () => resetAll() },
      ],
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.ivory }}
      contentContainerStyle={{
        paddingTop: insets.top + (Platform.OS === "web" ? 24 : 8),
        paddingBottom: insets.bottom + 110,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 8,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: c.cream,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Serif size={26} color={c.espresso}>{initials}</Serif>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Eyebrow>Profile</Eyebrow>
          <Display size={26} style={{ marginTop: 2 }}>
            {persona?.name ?? "You"}
          </Display>
          <Body size={12} color={c.mute} style={{ marginTop: 2 }}>
            {persona ? `${persona.ageRange} · ${persona.jobStatus}` : ""}
          </Body>
        </View>
      </View>

      {persona ? (
        <HRCard
          style={{
            marginHorizontal: 20,
            marginTop: 20,
            padding: 18,
          }}
        >
          <Eyebrow>Persona</Eyebrow>
          <Serif size={16} style={{ marginTop: 6 }}>
            Aiming at{" "}
            <Serif size={16} italic color={c.gold}>
              {GOAL_LABEL[persona.topGoal]}
            </Serif>
            , earning {persona.incomeRange}.
          </Serif>
          <Body size={12} color={c.mute} style={{ marginTop: 8 }}>
            Vibes: {persona.vibes.join(" · ") || "—"}
          </Body>
          <Divider style={{ marginVertical: 14 }} />
          <Pressable onPress={() => router.push("/onboarding?edit=1")}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Body size={13} color={c.ink} weight="medium">
                Edit persona
              </Body>
              <Feather name="chevron-right" size={18} color={c.mute} />
            </View>
          </Pressable>
        </HRCard>
      ) : null}

      <HRCard
        inverted
        style={{
          marginHorizontal: 20,
          marginTop: 18,
          padding: 18,
          overflow: "hidden",
          borderRadius: 24,
        }}
      >
        <View
          style={{
            position: "absolute",
            right: -30,
            top: -30,
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: c.gold,
            opacity: 0.18,
          }}
        />
        <Eyebrow color={c.goldSoft}>Current title</Eyebrow>
        <Serif size={26} italic color={c.ivory} style={{ marginTop: 4 }}>
          {lvl.level.title}.
        </Serif>
        <Body size={12} color={c.goldSoft} style={{ marginTop: 6, lineHeight: 18 }}>
          {lvl.level.blurb}
        </Body>
        <View
          style={{
            marginTop: 14,
            height: 6,
            borderRadius: 3,
            backgroundColor: "rgba(246,241,232,0.18)",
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
        <View
          style={{
            marginTop: 8,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Body size={11} color={c.goldSoft}>
            {totalXp} XP earned
          </Body>
          <Body size={11} color={c.goldSoft}>
            {lvl.next ? `${lvl.xpToNext} to ${lvl.next.title}` : "Top tier"}
          </Body>
        </View>
      </HRCard>

      <View
        style={{
          marginHorizontal: 20,
          marginTop: 18,
          flexDirection: "row",
          gap: 12,
        }}
      >
        <Stat label="Streak" value={String(streak)} suffix="days" tone={c.gold} />
        <Stat
          label="Moves done"
          value={String(completedMoves.length)}
          suffix="all-time"
          tone={c.forest}
        />
        <Stat
          label="Saved"
          value={String(savedMoves.length)}
          suffix="plays"
          tone={c.rose}
        />
      </View>

      <View style={{ marginHorizontal: 20, marginTop: 22 }}>
        <HRCalendar />
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <Eyebrow>Achievements</Eyebrow>
          <Body size={11} color={c.mute}>
            {unlockedAchievements.length} / {ACHIEVEMENTS.length}
          </Body>
        </View>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10,
            marginTop: 10,
          }}
        >
          {ACHIEVEMENTS.map((a) => {
            const unlocked = unlockedAchievements.includes(a.id);
            const tone =
              a.tone === "gold"
                ? c.gold
                : a.tone === "forest"
                  ? c.forest
                  : a.tone === "rose"
                    ? c.rose
                    : a.tone === "plum"
                      ? c.plum
                      : c.espresso;
            return (
              <HRCard
                key={a.id}
                style={{
                  width: "31%",
                  padding: 12,
                  alignItems: "center",
                  opacity: unlocked ? 1 : 0.42,
                }}
              >
                <View
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: unlocked ? tone : c.line,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather
                    name={
                      a.icon as React.ComponentProps<typeof Feather>["name"]
                    }
                    size={15}
                    color={unlocked ? c.ivory : c.mute}
                  />
                </View>
                <Serif
                  size={12}
                  style={{ marginTop: 8, textAlign: "center" }}
                  color={unlocked ? c.espresso : c.mute}
                >
                  {a.title}
                </Serif>
              </HRCard>
            );
          })}
        </View>
      </View>

      {tpl ? (
        <HRCard style={{ marginHorizontal: 20, marginTop: 18, padding: 18 }}>
          <Eyebrow color={c.plum}>Active goal</Eyebrow>
          <Serif size={18} style={{ marginTop: 4 }}>
            {tpl.title}
          </Serif>
          <View
            style={{
              marginTop: 12,
              height: 6,
              borderRadius: 3,
              backgroundColor: c.line,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                width: `${goalPct}%`,
                height: "100%",
                backgroundColor: c.plum,
              }}
            />
          </View>
          <Body size={11} color={c.mute} style={{ marginTop: 8 }}>
            {activeGoal!.completedMilestones.length} / {tpl.milestones.length} milestones · {goalPct}%
          </Body>
        </HRCard>
      ) : (
        <Pressable onPress={() => router.push("/(tabs)/goals")}>
          <HRCard
            style={{
              marginHorizontal: 20,
              marginTop: 18,
              padding: 18,
              backgroundColor: c.cream,
            }}
          >
            <Eyebrow color={c.plum}>Life design</Eyebrow>
            <Serif size={16} style={{ marginTop: 4 }}>
              No active goal yet. Pick one →
            </Serif>
          </HRCard>
        </Pressable>
      )}

      <HRCard style={{ marginHorizontal: 20, marginTop: 18, padding: 18 }}>
        <Eyebrow>Money log</Eyebrow>
        <Serif size={16} style={{ marginTop: 4 }}>
          {expenses.length} entries
        </Serif>
        <Body size={11} color={c.mute} style={{ marginTop: 4 }}>
          Across Wealth, Glow, Fixed, Fun.
        </Body>
      </HRCard>

      <Pressable onPress={confirmReset}>
        <View
          style={{
            marginHorizontal: 20,
            marginTop: 24,
            padding: 16,
            borderRadius: 22,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
            alignItems: "center",
          }}
        >
          <Body size={12} color={c.destructive} weight="semi">
            Reset all data
          </Body>
        </View>
      </Pressable>

      <Body
        size={10}
        color={c.mute}
        style={{ textAlign: "center", marginTop: 18 }}
      >
        Hot &amp; Rich · v1.0 · made for the unconventionally ambitious.
      </Body>
    </ScrollView>
  );
}

function Stat({
  label,
  value,
  suffix,
  tone,
}: {
  label: string;
  value: string;
  suffix: string;
  tone: string;
}) {
  const c = useColors();
  return (
    <HRCard style={{ flex: 1, padding: 14, alignItems: "center" }}>
      <Eyebrow>{label}</Eyebrow>
      <Serif size={20} color={tone} style={{ marginTop: 4 }}>
        {value}
      </Serif>
      <Body size={10} color={c.mute} style={{ marginTop: 2 }}>
        {suffix}
      </Body>
    </HRCard>
  );
}
