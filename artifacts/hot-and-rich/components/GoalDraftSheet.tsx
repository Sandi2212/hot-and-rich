import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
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

import { Body, Eyebrow, Serif } from "@/components/HR";
import { VoiceMicButton } from "@/components/VoiceMicButton";
import { Type } from "@/constants/typography";
import { GOAL_CATEGORIES, GoalCategory, GoalDefinition } from "@/data/seed";
import { useColors } from "@/hooks/useColors";
import { draftGoalLoose } from "@/lib/aiClient";
import { useAiAction } from "@/hooks/useAiAction";

const HORIZONS = [3, 6, 12, 24, 36] as const;

type Props = {
  visible: boolean;
  onClose: () => void;
  onDrafted: (def: GoalDefinition) => void;
};

function newId(): string {
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function GoalDraftSheet({ visible, onClose, onDrafted }: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();

  const [prompt, setPrompt] = useState("");
  const [area, setArea] = useState<GoalCategory | null>(null);
  const [horizon, setHorizon] = useState<number | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const draftAction = useAiAction(draftGoalLoose);
  const { loading, error: aiError, run: runDraft, reset: resetDraft } = draftAction;
  const error = voiceError ?? aiError;

  useEffect(() => {
    if (!visible) return;
    setPrompt("");
    setArea(null);
    setHorizon(null);
    setVoiceError(null);
    resetDraft();
  }, [visible, resetDraft]);

  const haptic = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
  };

  // Category is required so the draft picks a real lane; prompt or horizon
  // alone can supply the rest.
  const canSubmit = !!area && !!(prompt.trim() || horizon);

  async function handleDraft() {
    if (!canSubmit || loading) return;
    setVoiceError(null);
    const draft = await runDraft({
      prompt: prompt.trim() || undefined,
      area: area ?? undefined,
      horizonMonths: horizon ?? undefined,
    });
    if (!draft) return;
    const def: GoalDefinition = {
      title: draft.title,
      tagline: draft.tagline,
      category: draft.category as GoalCategory,
      durationMonths: draft.durationMonths,
      milestones: draft.milestones.map((m) => ({
        id: newId(),
        title: m.title,
        weeks: m.weeks,
      })),
    };
    onDrafted(def);
  }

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
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Pressable onPress={onClose} hitSlop={12}>
            <Body size={13} color={c.mute}>
              Cancel
            </Body>
          </Pressable>
          <Eyebrow color={c.gold}>Draft a goal</Eyebrow>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 120,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Serif size={22} style={{ marginBottom: 6 }}>
            Tell me what you want.
          </Serif>
          <Body size={12} color={c.mute} style={{ marginBottom: 16 }}>
            One or two lines. Be honest, not polished. You'll review and edit before activating.
          </Body>

          <View
            style={{
              borderRadius: 18,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.line,
              backgroundColor: c.ivory2,
              padding: 12,
            }}
          >
            <TextInput
              value={prompt}
              onChangeText={setPrompt}
              placeholder="e.g. I want to leave my job in 18 months with $80K saved and a side income covering rent."
              placeholderTextColor={c.mute}
              multiline
              style={{
                fontFamily: Type.sans,
                fontSize: 14,
                color: c.ink,
                minHeight: 96,
                textAlignVertical: "top",
                padding: 4,
              }}
            />
            <View
              style={{
                marginTop: 8,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Body size={11} color={c.mute}>
                Or speak it
              </Body>
              <VoiceMicButton
                size={40}
                onTranscribed={(t) =>
                  setPrompt((p) => (p ? `${p.trim()} ${t}`.trim() : t))
                }
                onError={(m) => setVoiceError(m)}
              />
            </View>
          </View>

          <Eyebrow style={{ marginTop: 22, marginBottom: 8 }}>Area (optional)</Eyebrow>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {GOAL_CATEGORIES.map((cat) => {
              const active = area === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => {
                    haptic();
                    setArea(active ? null : (cat as GoalCategory));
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
                      {cat}
                    </Body>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Eyebrow style={{ marginTop: 22, marginBottom: 8 }}>Horizon (optional)</Eyebrow>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {HORIZONS.map((m) => {
              const active = horizon === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => {
                    haptic();
                    setHorizon(active ? null : m);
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
                      {m} mo
                    </Body>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {error ? (
            <Body size={12} color={c.destructive} style={{ marginTop: 16 }}>
              {error}
            </Body>
          ) : null}

          <Pressable
            onPress={handleDraft}
            disabled={!canSubmit || loading}
            style={{ marginTop: 28 }}
          >
            <View
              style={{
                paddingVertical: 16,
                borderRadius: 22,
                backgroundColor: canSubmit ? c.espresso : c.line,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 10,
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? (
                <ActivityIndicator color={c.ivory} />
              ) : (
                <Feather name="zap" size={14} color={c.ivory} />
              )}
              <Serif size={15} color={c.ivory}>
                {loading ? "Drafting…" : "Draft my goal"}
              </Serif>
            </View>
          </Pressable>
          <Body size={11} color={c.mute} style={{ marginTop: 10, textAlign: "center" }}>
            You'll see the draft and can edit anything before it's saved.
          </Body>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
