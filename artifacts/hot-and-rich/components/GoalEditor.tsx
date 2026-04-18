import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Body, Eyebrow, HRCard, Serif } from "@/components/HR";
import { Type } from "@/constants/typography";
import {
  GOAL_CATEGORIES,
  GoalCategory,
  GoalDefinition,
  GoalMilestone,
} from "@/data/seed";
import { useColors } from "@/hooks/useColors";
import { useAiAction } from "@/hooks/useAiAction";
import { suggestMilestones, tightenMilestone } from "@/lib/aiClient";

const DURATION_OPTIONS = [3, 6, 12, 24, 36];

export type GoalEditorMode = "create" | "from-template" | "edit";

type Props = {
  visible: boolean;
  mode: GoalEditorMode;
  initial?: GoalDefinition;
  onClose: () => void;
  onSave: (def: GoalDefinition) => void | Promise<void>;
};

const EMPTY: GoalDefinition = {
  title: "",
  tagline: "",
  category: "Wealth",
  durationMonths: 12,
  milestones: [],
};

function newMilestone(weeks: number): GoalMilestone {
  return {
    id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    title: "",
    weeks,
  };
}

export function GoalEditor({ visible, mode, initial, onClose, onSave }: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();

  const [draft, setDraft] = useState<GoalDefinition>(EMPTY);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);

  // AI: suggest milestones — show preview with replace / append / cancel.
  const suggestAction = useAiAction(suggestMilestones);
  const {
    loading: aiBusy,
    error: suggestError,
    data: suggestData,
    run: runSuggest,
    reset: resetSuggest,
  } = suggestAction;

  // AI: tighten one milestone — show inline accept/dismiss preview.
  const tightenAction = useAiAction(tightenMilestone);
  const {
    loading: tightenBusy,
    error: tightenError,
    run: runTighten,
    reset: resetTighten,
  } = tightenAction;
  const [tighteningId, setTighteningId] = useState<string | null>(null);
  const [tightenPreview, setTightenPreview] = useState<{
    id: string;
    original: string;
    suggestion: string;
  } | null>(null);

  const aiError = suggestError ?? tightenError;

  useEffect(() => {
    if (!visible) return;
    setShowErrors(false);
    setSaving(false);
    resetSuggest();
    resetTighten();
    setTighteningId(null);
    setTightenPreview(null);
    if (initial) {
      setDraft({
        title: initial.title,
        tagline: initial.tagline,
        category: initial.category,
        durationMonths: initial.durationMonths,
        milestones: initial.milestones.map((m) => ({ ...m })),
      });
    } else {
      setDraft({ ...EMPTY, milestones: [] });
    }
  }, [visible, initial]);

  const titleValid = draft.title.trim().length > 0;
  const milestonesValid = draft.milestones.length > 0
    && draft.milestones.every((m) => m.title.trim().length > 0);
  const canSave = titleValid && milestonesValid;

  const headline = useMemo(() => {
    if (mode === "edit") return "Edit goal";
    if (mode === "from-template") return "Make it yours";
    return "Build your own";
  }, [mode]);

  const subhead = useMemo(() => {
    if (mode === "edit") return "Tweak the title, timeline, or milestones.";
    if (mode === "from-template")
      return "Activate as-is, or change anything you want first.";
    return "Define a goal that's actually yours.";
  }, [mode]);

  const saveLabel = mode === "edit" ? "Save changes" : "Activate goal";

  const haptic = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
  };

  function setField<K extends keyof GoalDefinition>(key: K, value: GoalDefinition[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function updateMilestone(idx: number, patch: Partial<GoalMilestone>) {
    setDraft((d) => ({
      ...d,
      milestones: d.milestones.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    }));
  }

  function addMilestone() {
    haptic();
    setDraft((d) => {
      const lastWeek = d.milestones.length
        ? d.milestones[d.milestones.length - 1]!.weeks
        : 0;
      return {
        ...d,
        milestones: [...d.milestones, newMilestone(Math.max(1, lastWeek + 4))],
      };
    });
  }

  function removeMilestone(idx: number) {
    haptic();
    setDraft((d) => ({
      ...d,
      milestones: d.milestones.filter((_, i) => i !== idx),
    }));
  }

  async function handleSuggestMilestones() {
    if (!draft.title.trim() || aiBusy) {
      setShowErrors(true);
      return;
    }
    haptic();
    await runSuggest({
      title: draft.title.trim(),
      tagline: draft.tagline.trim() || undefined,
      category: draft.category,
      durationMonths: draft.durationMonths,
    });
  }

  function applySuggestionsAsReplacement() {
    if (!suggestData) return;
    haptic();
    setDraft((d) => ({
      ...d,
      milestones: suggestData.milestones.map((m) => ({
        id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        title: m.title,
        weeks: m.weeks,
      })),
    }));
    resetSuggest();
  }

  function applySuggestionsAsAppend() {
    if (!suggestData) return;
    haptic();
    const maxWeeks = draft.durationMonths * 4;
    setDraft((d) => {
      const lastWeek = d.milestones.length
        ? d.milestones[d.milestones.length - 1]!.weeks
        : 0;
      const appended = suggestData.milestones.map((m, i) => ({
        id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7 + i)}`,
        title: m.title,
        weeks: Math.min(maxWeeks, Math.max(lastWeek + (i + 1) * 2, m.weeks)),
      }));
      return { ...d, milestones: [...d.milestones, ...appended] };
    });
    resetSuggest();
  }

  async function handleTighten(idx: number) {
    const m = draft.milestones[idx];
    if (!m || !m.title.trim() || tighteningId || tightenBusy) return;
    haptic();
    setTighteningId(m.id);
    setTightenPreview(null);
    const result = await runTighten({
      goalTitle: draft.title.trim() || "Untitled goal",
      milestone: m.title.trim(),
      weeks: m.weeks,
    });
    setTighteningId(null);
    if (result?.milestone && result.milestone.trim() !== m.title.trim()) {
      setTightenPreview({
        id: m.id,
        original: m.title,
        suggestion: result.milestone,
      });
    }
  }

  function acceptTighten() {
    if (!tightenPreview) return;
    haptic();
    const idx = draft.milestones.findIndex((mm) => mm.id === tightenPreview.id);
    if (idx >= 0) updateMilestone(idx, { title: tightenPreview.suggestion });
    setTightenPreview(null);
    resetTighten();
  }

  function dismissTighten() {
    setTightenPreview(null);
    resetTighten();
  }

  function moveMilestone(idx: number, direction: -1 | 1) {
    haptic();
    setDraft((d) => {
      const next = idx + direction;
      if (next < 0 || next >= d.milestones.length) return d;
      const ms = [...d.milestones];
      const tmp = ms[idx]!;
      ms[idx] = ms[next]!;
      ms[next] = tmp;
      return { ...d, milestones: ms };
    });
  }

  async function handleSave() {
    if (!canSave) {
      setShowErrors(true);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title: draft.title.trim(),
        tagline: draft.tagline.trim(),
        category: draft.category,
        durationMonths: draft.durationMonths,
        milestones: draft.milestones.map((m) => ({
          ...m,
          title: m.title.trim(),
        })),
      });
    } finally {
      setSaving(false);
    }
  }

  const inputBase = {
    fontFamily: Type.sans,
    fontSize: 14,
    color: c.ink,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: c.line,
    backgroundColor: c.ivory2,
  } as const;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: c.ivory }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={{
            paddingTop: insets.top + (Platform.OS === "web" ? 18 : 8),
            paddingHorizontal: 20,
            paddingBottom: 12,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: c.line,
            backgroundColor: c.ivory,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <Pressable onPress={onClose} hitSlop={12}>
            <Body size={13} color={c.mute}>
              Cancel
            </Body>
          </Pressable>
          <Eyebrow color={c.gold}>{headline}</Eyebrow>
          <Pressable
            onPress={handleSave}
            disabled={saving}
            hitSlop={12}
            style={{ opacity: saving ? 0.5 : 1 }}
          >
            <Body size={13} color={canSave ? c.gold : c.mute} weight="semi">
              Save
            </Body>
          </Pressable>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 120,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Serif size={22} style={{ marginBottom: 4 }}>
            {headline}.
          </Serif>
          <Body size={12} color={c.mute} style={{ marginBottom: 18 }}>
            {subhead}
          </Body>

          {/* Title */}
          <Eyebrow style={{ marginBottom: 8 }}>Goal title</Eyebrow>
          <TextInput
            value={draft.title}
            onChangeText={(t) => setField("title", t)}
            placeholder="e.g. First $100K, Quit by 32, Buy a place in Lisbon"
            placeholderTextColor={c.mute}
            style={[
              inputBase,
              showErrors && !titleValid
                ? { borderColor: c.destructive }
                : null,
            ]}
          />
          {showErrors && !titleValid ? (
            <Body size={11} color={c.destructive} style={{ marginTop: 6 }}>
              Give your goal a title.
            </Body>
          ) : null}

          {/* Tagline */}
          <Eyebrow style={{ marginTop: 18, marginBottom: 8 }}>
            Tagline (optional)
          </Eyebrow>
          <TextInput
            value={draft.tagline}
            onChangeText={(t) => setField("tagline", t)}
            placeholder="One line that reminds you why."
            placeholderTextColor={c.mute}
            style={inputBase}
          />

          {/* Category */}
          <Eyebrow style={{ marginTop: 18, marginBottom: 8 }}>Category</Eyebrow>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {GOAL_CATEGORIES.map((cat) => {
              const tone =
                cat === "Wealth"
                  ? c.forest
                  : cat === "Career"
                    ? c.gold
                    : cat === "Property"
                      ? c.plum
                      : c.rose;
              const active = draft.category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => {
                    haptic();
                    setField("category", cat as GoalCategory);
                  }}
                >
                  <View
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: active ? tone : c.ivory2,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: active ? tone : c.line,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: active ? c.ivory : tone,
                      }}
                    />
                    <Body
                      size={12}
                      color={active ? c.ivory : c.ink}
                      weight="semi"
                    >
                      {cat}
                    </Body>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Duration */}
          <Eyebrow style={{ marginTop: 18, marginBottom: 8 }}>
            Timeline
          </Eyebrow>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {DURATION_OPTIONS.map((months) => {
              const active = draft.durationMonths === months;
              return (
                <Pressable
                  key={months}
                  onPress={() => {
                    haptic();
                    setField("durationMonths", months);
                  }}
                >
                  <View
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: active ? c.espresso : c.ivory2,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: active ? c.espresso : c.line,
                    }}
                  >
                    <Body
                      size={12}
                      color={active ? c.ivory : c.ink}
                      weight="semi"
                    >
                      {months} mo
                    </Body>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Body size={11} color={c.mute} style={{ marginTop: 8 }}>
            Pick a horizon you actually believe in. You can change it later.
          </Body>

          {/* Milestones */}
          <View
            style={{
              marginTop: 24,
              marginBottom: 10,
              flexDirection: "row",
              alignItems: "baseline",
              justifyContent: "space-between",
            }}
          >
            <Serif size={18}>Milestones</Serif>
            <Body size={11} color={c.mute}>
              {draft.milestones.length} step
              {draft.milestones.length === 1 ? "" : "s"}
            </Body>
          </View>

          {draft.milestones.length === 0 ? (
            <Body size={12} color={c.mute} style={{ marginBottom: 12 }}>
              Add at least one milestone — it's how the goal gets real.
            </Body>
          ) : null}

          <View style={{ gap: 10 }}>
            {draft.milestones.map((m, idx) => {
              const empty = m.title.trim().length === 0;
              const showError = showErrors && empty;
              return (
                <HRCard
                  key={m.id}
                  style={{
                    padding: 12,
                    borderColor: showError ? c.destructive : c.line,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        backgroundColor: c.cream,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Body size={11} color={c.mute} weight="semi">
                        {idx + 1}
                      </Body>
                    </View>
                    <View style={{ flex: 1 }} />
                    <RowIcon
                      icon="zap"
                      tone={c.gold}
                      busy={tighteningId === m.id}
                      onPress={() => handleTighten(idx)}
                      disabled={
                        m.title.trim().length === 0 || tighteningId !== null
                      }
                    />
                    <RowIcon
                      icon="arrow-up"
                      onPress={() => moveMilestone(idx, -1)}
                      disabled={idx === 0}
                    />
                    <RowIcon
                      icon="arrow-down"
                      onPress={() => moveMilestone(idx, 1)}
                      disabled={idx === draft.milestones.length - 1}
                    />
                    <RowIcon
                      icon="trash-2"
                      onPress={() => removeMilestone(idx)}
                      tone={c.destructive}
                    />
                  </View>

                  <TextInput
                    value={m.title}
                    onChangeText={(t) => updateMilestone(idx, { title: t })}
                    placeholder="What does done look like?"
                    placeholderTextColor={c.mute}
                    multiline
                    style={[
                      inputBase,
                      {
                        minHeight: 44,
                        paddingTop: 10,
                        paddingBottom: 10,
                      },
                    ]}
                  />

                  {tightenPreview && tightenPreview.id === m.id ? (
                    <View
                      style={{
                        marginTop: 10,
                        padding: 12,
                        borderRadius: 14,
                        backgroundColor: c.cream,
                        borderWidth: StyleSheet.hairlineWidth,
                        borderColor: c.gold,
                      }}
                    >
                      <Eyebrow color={c.gold} style={{ marginBottom: 6 }}>
                        Tightened
                      </Eyebrow>
                      <Body size={13} color={c.ink} style={{ marginBottom: 10 }}>
                        {tightenPreview.suggestion}
                      </Body>
                      <View
                        style={{
                          flexDirection: "row",
                          gap: 8,
                          justifyContent: "flex-end",
                        }}
                      >
                        <Pressable onPress={dismissTighten} hitSlop={8}>
                          <View
                            style={{
                              paddingHorizontal: 12,
                              paddingVertical: 8,
                              borderRadius: 999,
                              backgroundColor: c.ivory2,
                              borderWidth: StyleSheet.hairlineWidth,
                              borderColor: c.line,
                            }}
                          >
                            <Body size={11} color={c.mute} weight="semi">
                              Keep mine
                            </Body>
                          </View>
                        </Pressable>
                        <Pressable onPress={acceptTighten} hitSlop={8}>
                          <View
                            style={{
                              paddingHorizontal: 12,
                              paddingVertical: 8,
                              borderRadius: 999,
                              backgroundColor: c.espresso,
                            }}
                          >
                            <Body size={11} color={c.ivory} weight="semi">
                              Use this
                            </Body>
                          </View>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  <View
                    style={{
                      marginTop: 10,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Body size={11} color={c.mute}>
                      Target week
                    </Body>
                    <TextInput
                      value={String(m.weeks)}
                      onChangeText={(t) => {
                        const n = parseInt(t.replace(/[^0-9]/g, ""), 10);
                        updateMilestone(idx, {
                          weeks: Number.isFinite(n) && n > 0 ? n : 1,
                        });
                      }}
                      keyboardType="number-pad"
                      style={[
                        inputBase,
                        {
                          width: 70,
                          paddingVertical: 6,
                          textAlign: "center",
                          fontSize: 13,
                        },
                      ]}
                    />
                    <Body size={11} color={c.mute}>
                      of {draft.durationMonths * 4} wks
                    </Body>
                  </View>

                  {showError ? (
                    <Body
                      size={11}
                      color={c.destructive}
                      style={{ marginTop: 6 }}
                    >
                      Add a title for this milestone.
                    </Body>
                  ) : null}
                </HRCard>
              );
            })}
          </View>

          {suggestData ? (
            <View
              style={{
                marginTop: 12,
                padding: 14,
                borderRadius: 18,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.gold,
                backgroundColor: c.cream,
              }}
            >
              <Eyebrow color={c.gold} style={{ marginBottom: 6 }}>
                {suggestData.milestones.length} suggested milestones
              </Eyebrow>
              <Body size={12} color={c.mute} style={{ marginBottom: 10 }}>
                Replace what's here, append to it, or regenerate. Nothing is
                applied until you choose.
              </Body>
              <View style={{ gap: 6, marginBottom: 12 }}>
                {suggestData.milestones.map((m, i) => (
                  <View
                    key={`sug-${i}`}
                    style={{ flexDirection: "row", gap: 8 }}
                  >
                    <Body size={11} color={c.mute} weight="semi">
                      wk {m.weeks}
                    </Body>
                    <Body size={12} color={c.ink} style={{ flex: 1 }}>
                      {m.title}
                    </Body>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                <Pressable
                  onPress={applySuggestionsAsReplacement}
                  hitSlop={6}
                >
                  <View
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: c.espresso,
                    }}
                  >
                    <Body size={11} color={c.ivory} weight="semi">
                      Replace
                    </Body>
                  </View>
                </Pressable>
                <Pressable onPress={applySuggestionsAsAppend} hitSlop={6}>
                  <View
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: c.ivory2,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: c.line,
                    }}
                  >
                    <Body size={11} color={c.ink} weight="semi">
                      Append
                    </Body>
                  </View>
                </Pressable>
                <Pressable
                  onPress={handleSuggestMilestones}
                  disabled={aiBusy}
                  hitSlop={6}
                >
                  <View
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: c.ivory2,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: c.line,
                      opacity: aiBusy ? 0.6 : 1,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {aiBusy ? (
                      <ActivityIndicator size="small" color={c.ink} />
                    ) : (
                      <Feather name="refresh-cw" size={11} color={c.ink} />
                    )}
                    <Body size={11} color={c.ink} weight="semi">
                      Regenerate
                    </Body>
                  </View>
                </Pressable>
                <Pressable onPress={resetSuggest} hitSlop={6}>
                  <View
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: c.ivory2,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: c.line,
                    }}
                  >
                    <Body size={11} color={c.mute} weight="semi">
                      Cancel
                    </Body>
                  </View>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={handleSuggestMilestones}
              disabled={aiBusy || !draft.title.trim()}
              style={{ marginTop: 12 }}
            >
              <View
                style={{
                  padding: 14,
                  borderRadius: 18,
                  backgroundColor: c.espresso,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 8,
                  opacity: !draft.title.trim() ? 0.5 : aiBusy ? 0.7 : 1,
                }}
              >
                {aiBusy ? (
                  <ActivityIndicator size="small" color={c.ivory} />
                ) : (
                  <Feather name="zap" size={14} color={c.ivory} />
                )}
                <Body size={12} color={c.ivory} weight="semi">
                  {aiBusy
                    ? "Drafting milestones…"
                    : draft.milestones.length > 0
                      ? "Suggest milestones"
                      : "Suggest milestones"}
                </Body>
              </View>
            </Pressable>
          )}

          {aiError ? (
            <Body
              size={11}
              color={c.destructive}
              style={{ marginTop: 8, textAlign: "center" }}
            >
              {aiError}
            </Body>
          ) : null}

          <Pressable onPress={addMilestone} style={{ marginTop: 12 }}>
            <View
              style={{
                padding: 14,
                borderRadius: 18,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.line,
                borderStyle: "dashed",
                backgroundColor: c.ivory2,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Feather name="plus" size={14} color={c.gold} />
              <Body size={12} color={c.gold} weight="semi">
                Add milestone
              </Body>
            </View>
          </Pressable>

          {showErrors && draft.milestones.length === 0 ? (
            <Body
              size={11}
              color={c.destructive}
              style={{ marginTop: 8, textAlign: "center" }}
            >
              Add at least one milestone to activate the goal.
            </Body>
          ) : null}

          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={{ marginTop: 24 }}
          >
            <View
              style={{
                paddingVertical: 16,
                borderRadius: 22,
                backgroundColor: canSave ? c.espresso : c.line,
                alignItems: "center",
                opacity: saving ? 0.6 : 1,
              }}
            >
              <Serif size={15} color={c.ivory}>
                {saveLabel}
              </Serif>
            </View>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function RowIcon({
  icon,
  onPress,
  disabled,
  tone,
  busy,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  onPress: () => void;
  disabled?: boolean;
  tone?: string;
  busy?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} disabled={disabled || busy} hitSlop={8}>
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: c.cream,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.35 : 1,
        }}
      >
        {busy ? (
          <ActivityIndicator size="small" color={tone ?? c.ink} />
        ) : (
          <Feather name={icon} size={14} color={tone ?? c.ink} />
        )}
      </View>
    </Pressable>
  );
}
