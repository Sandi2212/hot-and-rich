import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  View,
} from "react-native";

import { Body, Eyebrow, HRCard, Serif } from "@/components/HR";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export function GamificationOverlay() {
  const c = useColors();
  const { levelUp, newAchievements, dismissLevelUp, dismissNewAchievements } =
    useApp();

  return (
    <>
      <Modal
        visible={!!levelUp}
        transparent
        animationType="fade"
        onRequestClose={dismissLevelUp}
      >
        <Pressable
          onPress={dismissLevelUp}
          style={{
            flex: 1,
            backgroundColor: "rgba(31,24,19,0.55)",
            justifyContent: "center",
            paddingHorizontal: 28,
          }}
        >
          {levelUp ? (
            <Pressable onPress={() => {}}>
              <HRCard
                inverted
                style={{ padding: 28, overflow: "hidden", borderRadius: 28 }}
              >
                <View
                  style={{
                    position: "absolute",
                    right: -40,
                    top: -40,
                    width: 160,
                    height: 160,
                    borderRadius: 80,
                    backgroundColor: c.gold,
                    opacity: 0.18,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: -50,
                    bottom: -50,
                    width: 140,
                    height: 140,
                    borderRadius: 70,
                    backgroundColor: c.rose,
                    opacity: 0.14,
                  }}
                />
                <Eyebrow color={c.goldSoft}>You leveled up</Eyebrow>
                <Serif size={14} color={c.goldSoft} style={{ marginTop: 14 }}>
                  From {levelUp.from.title}
                </Serif>
                <Serif
                  size={34}
                  italic
                  color={c.ivory}
                  style={{ marginTop: 4, lineHeight: 38 }}
                >
                  {levelUp.to.title}.
                </Serif>
                <Body
                  size={13}
                  color={c.goldSoft}
                  style={{ marginTop: 12, lineHeight: 19 }}
                >
                  {levelUp.to.blurb}
                </Body>
                <Pressable
                  onPress={dismissLevelUp}
                  style={{
                    marginTop: 22,
                    alignSelf: "flex-start",
                    paddingHorizontal: 18,
                    paddingVertical: 10,
                    borderRadius: 999,
                    backgroundColor: c.gold,
                  }}
                >
                  <Body size={12} color={c.espresso} weight="semi">
                    Worn quietly · close
                  </Body>
                </Pressable>
              </HRCard>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>

      <AchievementToast
        achievements={newAchievements}
        onDismiss={dismissNewAchievements}
      />
    </>
  );
}

function AchievementToast({
  achievements,
  onDismiss,
}: {
  achievements: ReturnType<typeof useApp>["newAchievements"];
  onDismiss: () => void;
}) {
  const c = useColors();
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const visible = achievements.length > 0;
  const a = achievements[0];

  useEffect(() => {
    if (!visible) return;
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -100,
          duration: 320,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
      ]).start(() => onDismiss());
    }, 3200);
    return () => clearTimeout(t);
  }, [visible, achievements.length, translateY, opacity, onDismiss]);

  if (!visible || !a) return null;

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
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: Platform.OS === "web" ? 24 : 56,
        left: 16,
        right: 16,
        opacity,
        transform: [{ translateY }],
        zIndex: 9999,
      }}
    >
      <Pressable onPress={onDismiss}>
        <HRCard
          style={{
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            borderColor: tone,
            shadowOpacity: 0.18,
          }}
        >
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: tone,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather
              name={a.icon as React.ComponentProps<typeof Feather>["name"]}
              size={18}
              color={c.ivory}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Eyebrow color={tone}>Unlocked</Eyebrow>
            <Serif size={15} style={{ marginTop: 2 }}>
              {a.title}
            </Serif>
            <Body size={11} color={c.mute} style={{ marginTop: 2 }}>
              {a.blurb}
            </Body>
          </View>
        </HRCard>
      </Pressable>
    </Animated.View>
  );
}
