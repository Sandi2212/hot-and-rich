import { Feather } from "@expo/vector-icons";
import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, View } from "react-native";

import { Body } from "@/components/HR";
import { useColors } from "@/hooks/useColors";
import { transcribeAudio } from "@/lib/aiClient";

type Props = {
  onTranscribed: (text: string) => void;
  onError?: (msg: string) => void;
  size?: number;
};

type Phase = "idle" | "recording" | "transcribing";

async function readBase64FromUri(uri: string): Promise<string> {
  const res = await fetch(uri);
  const blob = await res.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("unexpected reader result"));
        return;
      }
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.readAsDataURL(blob);
  });
}

export function VoiceMicButton({ onTranscribed, onError, size = 48 }: Props) {
  const c = useColors();
  const [phase, setPhase] = useState<Phase>("idle");
  const recordingRef = useRef<Audio.Recording | null>(null);

  useEffect(() => {
    return () => {
      const r = recordingRef.current;
      if (r) {
        r.stopAndUnloadAsync().catch(() => {});
        recordingRef.current = null;
      }
    };
  }, []);

  async function start() {
    try {
      if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        onError?.("Microphone permission needed.");
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();
      recordingRef.current = rec;
      setPhase("recording");
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Could not start recording.");
      setPhase("idle");
    }
  }

  async function stop() {
    const rec = recordingRef.current;
    recordingRef.current = null;
    if (!rec) {
      setPhase("idle");
      return;
    }
    setPhase("transcribing");
    try {
      await rec.stopAndUnloadAsync();
      const uri = rec.getURI();
      if (!uri) throw new Error("No recording captured.");
      const base64 = await readBase64FromUri(uri);
      const { text } = await transcribeAudio({ audioBase64: base64 });
      onTranscribed(text.trim());
      if (Platform.OS !== "web")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Transcription failed.");
    } finally {
      setPhase("idle");
    }
  }

  const handle = phase === "recording" ? stop : phase === "idle" ? start : undefined;
  const bg =
    phase === "recording" ? c.destructive : phase === "transcribing" ? c.line : c.gold;

  return (
    <Pressable onPress={handle} disabled={phase === "transcribing"} hitSlop={8}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: "center",
          justifyContent: "center",
          opacity: phase === "transcribing" ? 0.7 : 1,
        }}
      >
        {phase === "transcribing" ? (
          <ActivityIndicator color={c.ink} size="small" />
        ) : (
          <Feather
            name={phase === "recording" ? "square" : "mic"}
            size={Math.round(size * 0.42)}
            color={c.ivory}
          />
        )}
      </View>
      {phase === "recording" ? (
        <Body
          size={10}
          color={c.destructive}
          style={{ marginTop: 4, textAlign: "center" }}
          weight="semi"
        >
          Tap to stop
        </Body>
      ) : phase === "transcribing" ? (
        <Body size={10} color={c.mute} style={{ marginTop: 4, textAlign: "center" }}>
          Transcribing…
        </Body>
      ) : null}
    </Pressable>
  );
}
