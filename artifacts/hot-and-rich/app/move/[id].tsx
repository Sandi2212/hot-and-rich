import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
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
  getMove,
  useApp,
} from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function MoveDetail() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const move = getMove(String(id));
  const { completedMoves, savedMoves, toggleMoveComplete, toggleSavedMove } =
    useApp();

  if (!move) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: c.ivory,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <Feather name="search" size={28} color={c.mute} />
        <Body size={13} color={c.mute} style={{ marginTop: 12 }}>
          Couldn&apos;t find that play.
        </Body>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Body size={13} color={c.gold} weight="semi">
            Back to library
          </Body>
        </Pressable>
      </View>
    );
  }

  const tagColor =
    move.category === "Investing"
      ? c.forest
      : move.category === "Tax"
        ? c.gold
        : move.category === "Income"
          ? c.rose
          : move.category === "Networking"
            ? c.plum
            : c.espresso;
  const done = completedMoves.includes(move.id);
  const saved = savedMoves.includes(move.id);

  return (
    <View style={{ flex: 1, backgroundColor: c.ivory }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 56,
          paddingBottom: insets.bottom + 120,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Eyebrow color={tagColor}>
            Play {move.num} · {move.category}
          </Eyebrow>
          <Pressable onPress={() => toggleSavedMove(move.id)}>
            <Feather
              name="bookmark"
              size={20}
              color={saved ? c.gold : c.mute}
            />
          </Pressable>
        </View>

        <Display size={28} style={{ marginTop: 12 }}>
          {move.title}
        </Display>

        <Body size={13} color={c.mute} style={{ marginTop: 12 }}>
          {move.minutes} min read · est. impact: high
        </Body>

        <HRCard
          style={{
            marginTop: 24,
            padding: 22,
            backgroundColor: c.cream,
          }}
        >
          <Serif size={17} italic style={{ lineHeight: 26 }}>
            &ldquo;{move.hook}&rdquo;
          </Serif>
        </HRCard>

        <Body size={15} color={c.ink} style={{ marginTop: 24, lineHeight: 24 }}>
          {move.body}
        </Body>

        <View
          style={{
            marginTop: 24,
            padding: 18,
            borderRadius: 22,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
            backgroundColor: c.ivory2,
          }}
        >
          <Eyebrow color={c.plum}>Why it works for us</Eyebrow>
          <Serif size={15} style={{ marginTop: 8, lineHeight: 22 }}>
            {move.unconventionalNote}
          </Serif>
        </View>
      </ScrollView>

      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 16,
          backgroundColor: c.ivory,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.line,
        }}
      >
        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                () => {},
              );
            }
            toggleMoveComplete(move.id);
          }}
          style={{
            height: 54,
            borderRadius: 27,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: done ? c.cream : c.espresso,
            flexDirection: "row",
            gap: 8,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: done ? c.line : c.espresso,
          }}
        >
          <Feather
            name={done ? "check-circle" : "check"}
            size={18}
            color={done ? c.ink : c.ivory}
          />
          <Body
            size={14}
            color={done ? c.ink : c.ivory}
            weight="semi"
          >
            {done ? "Done · feeds your streak" : "Mark as done"}
          </Body>
        </Pressable>
      </View>
    </View>
  );
}
