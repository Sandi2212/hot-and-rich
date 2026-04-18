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

import { Body, Eyebrow, HRCard, Serif } from "@/components/HR";
import { VoiceMicButton } from "@/components/VoiceMicButton";
import { Type } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

type Props = {
  visible: boolean;
  onClose: () => void;
  // Returns { reply, nextMove } from the backend coach.
  onSubmit: (note: string) => Promise<{ reply: string; nextMove: string } | null>;
  lastNote?: string | null;
};

export function WeeklyCheckinSheet({ visible, onClose, onSubmit, lastNote }: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();

  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ reply: string; nextMove: string } | null>(null);

  useEffect(() => {
    if (!visible) return;
    setNote("");
    setLoading(false);
    setError(null);
    setResult(null);
  }, [visible]);

  async function handleSubmit() {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
      const out = await onSubmit(note.trim());
      if (out) setResult(out);
      else setError("Couldn't generate a coach reply. Your check-in was still logged.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check in.");
    } finally {
      setLoading(false);
    }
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
              {result ? "Done" : "Cancel"}
            </Body>
          </Pressable>
          <Eyebrow color={c.gold}>Weekly check-in</Eyebrow>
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
          {result ? (
            <>
              <Serif size={22} style={{ marginBottom: 6 }}>
                Coach says.
              </Serif>
              <HRCard style={{ padding: 18, marginTop: 6 }}>
                <Body size={14} color={c.ink} style={{ lineHeight: 22 }}>
                  {result.reply}
                </Body>
              </HRCard>
              <Eyebrow color={c.gold} style={{ marginTop: 22, marginBottom: 8 }}>
                This week's move
              </Eyebrow>
              <HRCard
                style={{
                  padding: 18,
                  backgroundColor: c.espresso,
                  borderColor: c.espresso,
                }}
              >
                <Serif size={16} color={c.ivory}>
                  {result.nextMove}
                </Serif>
              </HRCard>
              <Pressable onPress={onClose} style={{ marginTop: 28 }}>
                <View
                  style={{
                    paddingVertical: 16,
                    borderRadius: 22,
                    backgroundColor: c.gold,
                    alignItems: "center",
                  }}
                >
                  <Serif size={15} color={c.ivory}>
                    Got it
                  </Serif>
                </View>
              </Pressable>
            </>
          ) : (
            <>
              <Serif size={22} style={{ marginBottom: 6 }}>
                How did the week land?
              </Serif>
              <Body size={12} color={c.mute} style={{ marginBottom: 16 }}>
                One honest paragraph. The coach replies with a real take, not a pep talk.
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
                  value={note}
                  onChangeText={setNote}
                  placeholder="What moved? What stalled? What's the actual blocker?"
                  placeholderTextColor={c.mute}
                  multiline
                  style={{
                    fontFamily: Type.sans,
                    fontSize: 14,
                    color: c.ink,
                    minHeight: 110,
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
                      setNote((p) => (p ? `${p.trim()} ${t}`.trim() : t))
                    }
                    onError={(m) => setError(m)}
                  />
                </View>
              </View>

              {lastNote ? (
                <View style={{ marginTop: 18 }}>
                  <Eyebrow style={{ marginBottom: 6 }}>Last week you said</Eyebrow>
                  <Body size={12} color={c.mute} style={{ fontStyle: "italic" }}>
                    "{lastNote}"
                  </Body>
                </View>
              ) : null}

              {error ? (
                <Body size={12} color={c.destructive} style={{ marginTop: 16 }}>
                  {error}
                </Body>
              ) : null}

              <Pressable
                onPress={handleSubmit}
                disabled={loading}
                style={{ marginTop: 28 }}
              >
                <View
                  style={{
                    paddingVertical: 16,
                    borderRadius: 22,
                    backgroundColor: c.espresso,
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
                    <Feather name="send" size={14} color={c.ivory} />
                  )}
                  <Serif size={15} color={c.ivory}>
                    {loading ? "Thinking…" : "Check in"}
                  </Serif>
                </View>
              </Pressable>
              <Body
                size={11}
                color={c.mute}
                style={{ marginTop: 10, textAlign: "center" }}
              >
                Skip the note if you just want to mark the week done.
              </Body>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
