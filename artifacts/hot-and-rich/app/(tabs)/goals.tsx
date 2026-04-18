import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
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
  Eyebrow,
  HRCard,
  Serif,
} from "@/components/HR";
import {
  getGoalTemplate,
  useApp,
} from "@/context/AppContext";
import { GOAL_TEMPLATES } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

export default function GoalsScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { activeGoal, startGoal, clearGoal, toggleMilestone, weeklyCheckin } =
    useApp();

  const tpl = activeGoal ? getGoalTemplate(activeGoal.templateId) : undefined;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.ivory }}
      contentContainerStyle={{
        paddingTop: insets.top + (Platform.OS === "web" ? 24 : 8),
        paddingBottom: insets.bottom + 110,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
        <Eyebrow>Life Design</Eyebrow>
        <Display size={30} style={{ marginTop: 4 }}>
          The{" "}
          <Serif size={30} italic color={c.gold}>
            big
          </Serif>{" "}
          one.
        </Display>
        <Body size={13} color={c.mute} style={{ marginTop: 6 }}>
          Pick one. Your daily moves will earn against it.
        </Body>
      </View>

      {tpl && activeGoal ? (
        <View>
          <HRCard
            style={{
              marginHorizontal: 20,
              marginTop: 18,
              padding: 20,
              backgroundColor: c.espresso,
              borderColor: c.espresso,
            }}
          >
            <Eyebrow color={c.goldSoft}>Active goal</Eyebrow>
            <Serif size={22} color={c.ivory} style={{ marginTop: 6 }}>
              {tpl.title}
            </Serif>
            <Body size={12} color={c.goldSoft} style={{ marginTop: 4 }}>
              {tpl.tagline}
            </Body>
            <View
              style={{
                marginTop: 16,
                height: 6,
                borderRadius: 3,
                backgroundColor: "rgba(214,178,122,0.25)",
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  height: "100%",
                  width: `${(activeGoal.completedMilestones.length / tpl.milestones.length) * 100}%`,
                  backgroundColor: c.gold,
                }}
              />
            </View>
            <View
              style={{
                marginTop: 10,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Body size={11} color={c.goldSoft}>
                {activeGoal.completedMilestones.length} / {tpl.milestones.length} milestones
              </Body>
              <Body size={11} color={c.goldSoft}>
                {tpl.durationMonths} mo plan
              </Body>
            </View>
          </HRCard>

          <View
            style={{
              paddingHorizontal: 24,
              marginTop: 24,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <Serif size={18}>Milestones</Serif>
            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
                weeklyCheckin();
              }}
            >
              <Eyebrow color={c.gold}>Weekly check-in →</Eyebrow>
            </Pressable>
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 12, gap: 10 }}>
            {tpl.milestones.map((m, idx) => {
              const done = activeGoal.completedMilestones.includes(m.id);
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
                    toggleMilestone(m.id);
                  }}
                >
                  <HRCard
                    style={{
                      padding: 14,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      opacity: done ? 0.6 : 1,
                    }}
                  >
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: done ? c.gold : c.line,
                        backgroundColor: done ? c.gold : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {done ? (
                        <Feather name="check" size={14} color={c.ivory} />
                      ) : (
                        <Body size={11} color={c.mute}>
                          {idx + 1}
                        </Body>
                      )}
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Serif
                        size={14}
                        style={{
                          textDecorationLine: done ? "line-through" : "none",
                        }}
                      >
                        {m.title}
                      </Serif>
                      <Body size={11} color={c.mute} style={{ marginTop: 2 }}>
                        ~ week {m.weeks}
                      </Body>
                    </View>
                  </HRCard>
                </Pressable>
              );
            })}
          </View>

          {activeGoal.lastCheckinAt ? (
            <Body
              size={11}
              color={c.mute}
              style={{ paddingHorizontal: 24, marginTop: 16, textAlign: "center" }}
            >
              Last check-in {new Date(activeGoal.lastCheckinAt).toLocaleDateString()}
            </Body>
          ) : null}

          <Pressable
            onPress={() => clearGoal()}
            style={{
              marginTop: 18,
              alignSelf: "center",
            }}
          >
            <Body size={12} color={c.mute}>
              Switch goal
            </Body>
          </Pressable>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 20, paddingTop: 18, gap: 12 }}>
          <Eyebrow style={{ paddingHorizontal: 4 }}>Starter templates</Eyebrow>
          {GOAL_TEMPLATES.map((g) => {
            const tone =
              g.category === "Wealth"
                ? c.forest
                : g.category === "Career"
                  ? c.gold
                  : g.category === "Property"
                    ? c.plum
                    : c.rose;
            return (
              <Pressable
                key={g.id}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
                  startGoal(g.id);
                }}
              >
                <HRCard style={{ padding: 18 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: tone,
                      }}
                    />
                    <Eyebrow color={tone}>{g.category}</Eyebrow>
                    <Body size={11} color={c.mute}>
                      · {g.durationMonths} mo
                    </Body>
                  </View>
                  <Serif size={20} style={{ marginTop: 6 }}>
                    {g.title}
                  </Serif>
                  <Body size={12} color={c.mute} style={{ marginTop: 6 }}>
                    {g.tagline}
                  </Body>
                  <View
                    style={{
                      marginTop: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Eyebrow>{g.milestones.length} milestones</Eyebrow>
                    <View
                      style={{
                        flex: 1,
                        height: StyleSheet.hairlineWidth,
                        backgroundColor: c.line,
                      }}
                    />
                    <Eyebrow color={c.gold}>Activate →</Eyebrow>
                  </View>
                </HRCard>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
