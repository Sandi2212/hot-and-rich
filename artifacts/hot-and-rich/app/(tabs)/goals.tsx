import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoalDraftSheet } from "@/components/GoalDraftSheet";
import { GoalEditor, GoalEditorMode } from "@/components/GoalEditor";
import {
  Body,
  Display,
  Eyebrow,
  HRCard,
  Serif,
} from "@/components/HR";
import { WeeklyCheckinSheet } from "@/components/WeeklyCheckinSheet";
import { useApp } from "@/context/AppContext";
import { GOAL_TEMPLATES, GoalDefinition } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

type EditorState =
  | { open: false }
  | {
      open: true;
      mode: GoalEditorMode;
      initial?: GoalDefinition;
      templateId?: string;
    };

export default function GoalsScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const {
    activeGoal,
    startGoal,
    startCustomGoal,
    updateActiveGoal,
    clearGoal,
    toggleMilestone,
    weeklyCheckin,
  } = useApp();

  const [editor, setEditor] = useState<EditorState>({ open: false });
  const [draftOpen, setDraftOpen] = useState(false);
  const [checkinOpen, setCheckinOpen] = useState(false);

  const def = activeGoal?.definition;

  function categoryTone(cat: string) {
    return cat === "Wealth"
      ? c.forest
      : cat === "Career"
        ? c.gold
        : cat === "Property"
          ? c.plum
          : c.rose;
  }

  function openCreate() {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    setEditor({ open: true, mode: "create" });
  }

  function openFromTemplate(templateId: string) {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    const t = GOAL_TEMPLATES.find((g) => g.id === templateId);
    if (!t) return;
    setEditor({
      open: true,
      mode: "from-template",
      templateId: t.id,
      initial: {
        title: t.title,
        tagline: t.tagline,
        category: t.category,
        durationMonths: t.durationMonths,
        milestones: t.milestones.map((m) => ({ ...m })),
      },
    });
  }

  function openEdit() {
    if (!activeGoal) return;
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    setEditor({
      open: true,
      mode: "edit",
      initial: activeGoal.definition,
    });
  }

  async function handleSave(next: GoalDefinition) {
    if (editor.open === false) return;
    if (editor.mode === "edit") {
      await updateActiveGoal(next);
    } else {
      await startCustomGoal(next, editor.templateId);
    }
    setEditor({ open: false });
  }

  return (
    <>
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

        {def && activeGoal ? (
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
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Eyebrow color={c.goldSoft}>Active goal</Eyebrow>
                <Pressable onPress={openEdit} hitSlop={10}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 999,
                      backgroundColor: "rgba(214,178,122,0.18)",
                    }}
                  >
                    <Feather name="edit-2" size={11} color={c.goldSoft} />
                    <Body size={11} color={c.goldSoft} weight="semi">
                      Edit
                    </Body>
                  </View>
                </Pressable>
              </View>
              <Serif size={22} color={c.ivory} style={{ marginTop: 8 }}>
                {def.title}
              </Serif>
              {def.tagline ? (
                <Body size={12} color={c.goldSoft} style={{ marginTop: 4 }}>
                  {def.tagline}
                </Body>
              ) : null}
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
                    width: `${
                      def.milestones.length === 0
                        ? 0
                        : (activeGoal.completedMilestones.length /
                            def.milestones.length) *
                          100
                    }%`,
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
                  {activeGoal.completedMilestones.length} /{" "}
                  {def.milestones.length} milestones
                </Body>
                <Body size={11} color={c.goldSoft}>
                  {def.durationMonths} mo plan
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
                  if (Platform.OS !== "web")
                    Haptics.selectionAsync().catch(() => {});
                  setCheckinOpen(true);
                }}
              >
                <Eyebrow color={c.gold}>Weekly check-in →</Eyebrow>
              </Pressable>
            </View>

            <View style={{ paddingHorizontal: 20, marginTop: 12, gap: 10 }}>
              {def.milestones.map((m, idx) => {
                const done = activeGoal.completedMilestones.includes(m.id);
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      if (Platform.OS !== "web")
                        Haptics.selectionAsync().catch(() => {});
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

            {activeGoal.lastCheckinNote ? (
              <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
                <Eyebrow color={c.gold} style={{ marginBottom: 8 }}>
                  Coach · last check-in
                </Eyebrow>
                <HRCard style={{ padding: 16 }}>
                  <Body size={13} color={c.ink} style={{ lineHeight: 20 }}>
                    {activeGoal.lastCheckinNote}
                  </Body>
                  {activeGoal.lastCoachNextMove ? (
                    <View
                      style={{
                        marginTop: 12,
                        paddingTop: 12,
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: c.line,
                      }}
                    >
                      <Eyebrow style={{ marginBottom: 4 }}>This week</Eyebrow>
                      <Serif size={14}>{activeGoal.lastCoachNextMove}</Serif>
                    </View>
                  ) : null}
                  {activeGoal.lastCheckinAt ? (
                    <Body size={10} color={c.mute} style={{ marginTop: 10 }}>
                      {new Date(activeGoal.lastCheckinAt).toLocaleDateString()}
                    </Body>
                  ) : null}
                </HRCard>
              </View>
            ) : activeGoal.lastCheckinAt ? (
              <Body
                size={11}
                color={c.mute}
                style={{
                  paddingHorizontal: 24,
                  marginTop: 16,
                  textAlign: "center",
                }}
              >
                Last check-in{" "}
                {new Date(activeGoal.lastCheckinAt).toLocaleDateString()}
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
              const tone = categoryTone(g.category);
              return (
                <HRCard key={g.id} style={{ padding: 18 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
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
                  <Eyebrow style={{ marginTop: 12 }}>
                    {g.milestones.length} milestones
                  </Eyebrow>
                  <View
                    style={{
                      marginTop: 14,
                      flexDirection: "row",
                      gap: 8,
                    }}
                  >
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== "web")
                          Haptics.selectionAsync().catch(() => {});
                        startGoal(g.id);
                      }}
                      style={{ flex: 1 }}
                    >
                      <View
                        style={{
                          paddingVertical: 12,
                          borderRadius: 999,
                          backgroundColor: c.espresso,
                          alignItems: "center",
                        }}
                      >
                        <Body size={12} color={c.ivory} weight="semi">
                          Activate as-is
                        </Body>
                      </View>
                    </Pressable>
                    <Pressable
                      onPress={() => openFromTemplate(g.id)}
                      style={{ flex: 1 }}
                    >
                      <View
                        style={{
                          paddingVertical: 12,
                          borderRadius: 999,
                          backgroundColor: c.ivory2,
                          borderWidth: StyleSheet.hairlineWidth,
                          borderColor: c.gold,
                          alignItems: "center",
                        }}
                      >
                        <Body size={12} color={c.gold} weight="semi">
                          Customize
                        </Body>
                      </View>
                    </Pressable>
                  </View>
                </HRCard>
              );
            })}

            <Eyebrow style={{ paddingHorizontal: 4, marginTop: 6 }}>
              Or do it your way
            </Eyebrow>

            <Pressable onPress={openCreate}>
              <HRCard
                style={{
                  padding: 18,
                  borderColor: c.gold,
                  borderStyle: "dashed",
                  backgroundColor: c.ivory2,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: c.gold,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather name="plus" size={16} color={c.ivory} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Eyebrow color={c.gold}>Build your own</Eyebrow>
                    <Serif size={17} style={{ marginTop: 4 }}>
                      Start from a blank page.
                    </Serif>
                    <Body size={12} color={c.mute} style={{ marginTop: 4 }}>
                      Title, timeline, milestones — entirely yours.
                    </Body>
                  </View>
                  <Feather name="chevron-right" size={18} color={c.mute} />
                </View>
              </HRCard>
            </Pressable>

            <Pressable
              onPress={() => {
                if (Platform.OS !== "web")
                  Haptics.selectionAsync().catch(() => {});
                setDraftOpen(true);
              }}
            >
              <HRCard
                style={{
                  padding: 18,
                  backgroundColor: c.espresso,
                  borderColor: c.espresso,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: c.gold,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather name="zap" size={16} color={c.ivory} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Eyebrow color={c.goldSoft}>Draft me a goal</Eyebrow>
                    <Serif size={17} color={c.ivory} style={{ marginTop: 4 }}>
                      Tell me what you want.
                    </Serif>
                    <Body size={12} color={c.goldSoft} style={{ marginTop: 4 }}>
                      A few honest lines. AI drafts, you edit, then activate.
                    </Body>
                  </View>
                  <Feather name="chevron-right" size={18} color={c.goldSoft} />
                </View>
              </HRCard>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <GoalEditor
        visible={editor.open}
        mode={editor.open ? editor.mode : "create"}
        initial={editor.open ? editor.initial : undefined}
        onClose={() => setEditor({ open: false })}
        onSave={handleSave}
      />

      <GoalDraftSheet
        visible={draftOpen}
        onClose={() => setDraftOpen(false)}
        onDrafted={(def) => {
          setDraftOpen(false);
          setEditor({ open: true, mode: "from-template", initial: def });
        }}
      />

      <WeeklyCheckinSheet
        visible={checkinOpen}
        onClose={() => setCheckinOpen(false)}
        onSubmit={(note) => weeklyCheckin(note)}
        lastNote={activeGoal?.lastCheckinUserNote ?? null}
      />
    </>
  );
}
