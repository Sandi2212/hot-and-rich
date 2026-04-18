import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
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
  Chip,
  Display,
  Eyebrow,
  HRCard,
  Serif,
} from "@/components/HR";
import { useApp } from "@/context/AppContext";
import { MOVES, MOVE_CATEGORIES, MoveCategory } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

const ALL: "All" = "All";

export default function MovesScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completedMoves, savedMoves } = useApp();
  const [active, setActive] = useState<MoveCategory | typeof ALL>(ALL);

  const filtered = useMemo(() => {
    if (active === ALL) return MOVES;
    return MOVES.filter((m) => m.category === active);
  }, [active]);

  const featured = MOVES[0]!;
  const list = filtered.filter((m) => m.id !== featured.id);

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
        <Eyebrow>The library</Eyebrow>
        <Display size={32} style={{ marginTop: 4 }}>
          Millionaire{" "}
          <Serif size={32} italic color={c.gold}>
            Moves
          </Serif>
        </Display>
        <Body size={12} color={c.mute} style={{ marginTop: 6, maxWidth: 280 }}>
          Small, repeatable plays from women who built it without a trust fund.
        </Body>
      </View>

      <HRCard
        style={{
          marginHorizontal: 20,
          marginTop: 16,
          paddingHorizontal: 14,
          paddingVertical: 11,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Feather name="search" size={16} color={c.mute} />
        <Body size={13} color={c.mute} style={{ flex: 1 }}>
          {MOVES.length} plays · &quot;Roth&quot;, &quot;raise&quot;...
        </Body>
        <Feather name="sliders" size={16} color={c.ink} />
      </HRCard>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingVertical: 16,
          gap: 8,
        }}
      >
        <Pressable onPress={() => setActive(ALL)}>
          <Chip label="All" active={active === ALL} />
        </Pressable>
        {MOVE_CATEGORIES.map((cat) => (
          <Pressable key={cat} onPress={() => setActive(cat)}>
            <Chip label={cat} active={active === cat} />
          </Pressable>
        ))}
      </ScrollView>

      {/* Featured */}
      <Pressable onPress={() => router.push(`/move/${featured.id}`)}>
        <HRCard
          style={{
            marginHorizontal: 20,
            marginTop: 4,
            padding: 0,
            overflow: "hidden",
            backgroundColor: c.espresso,
            borderColor: c.espresso,
          }}
        >
          <View
            style={{
              position: "absolute",
              right: -40,
              top: -40,
              width: 130,
              height: 130,
              borderRadius: 65,
              backgroundColor: c.gold,
              opacity: 0.25,
            }}
          />
          <View style={{ padding: 20 }}>
            <Eyebrow color={c.goldSoft}>Editor&apos;s pick</Eyebrow>
            <Serif size={20} color={c.ivory} style={{ marginTop: 6, lineHeight: 28 }}>
              {featured.title}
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
                {featured.category} · {featured.minutes} min read
              </Body>
              <Eyebrow color={c.goldSoft}>Play {featured.num} →</Eyebrow>
            </View>
          </View>
        </HRCard>
      </Pressable>

      <View
        style={{
          paddingHorizontal: 24,
          marginTop: 24,
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <Serif size={17}>This week&apos;s plays</Serif>
        <Body size={11} color={c.mute}>
          {list.length} plays
        </Body>
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 12 }}>
        {list.map((m) => {
          const tagColor =
            m.category === "Investing"
              ? c.forest
              : m.category === "Tax"
                ? c.gold
                : m.category === "Income"
                  ? c.rose
                  : m.category === "Networking"
                    ? c.plum
                    : c.espresso;
          const done = completedMoves.includes(m.id);
          const saved = savedMoves.includes(m.id);
          return (
            <Pressable
              key={m.id}
              onPress={() => router.push(`/move/${m.id}`)}
            >
              <HRCard
                style={{
                  padding: 16,
                  flexDirection: "row",
                  gap: 12,
                  alignItems: "flex-start",
                }}
              >
                <View style={{ width: 40, alignItems: "center" }}>
                  <Eyebrow>No.</Eyebrow>
                  <Serif size={18} color={tagColor}>
                    {m.num}
                  </Serif>
                </View>
                <View
                  style={{
                    width: StyleSheet.hairlineWidth,
                    backgroundColor: c.line,
                    alignSelf: "stretch",
                  }}
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                    <Eyebrow color={tagColor}>{m.category}</Eyebrow>
                    <Body size={10} color={c.mute}>
                      · {m.minutes} min
                    </Body>
                    {done ? (
                      <Feather name="check" size={12} color={c.forest} />
                    ) : null}
                  </View>
                  <Serif size={15} style={{ marginTop: 2 }}>
                    {m.title}
                  </Serif>
                  <Body
                    size={12}
                    color={c.mute}
                    style={{ marginTop: 6, fontStyle: "italic" }}
                  >
                    &quot;{m.hook}&quot;
                  </Body>
                </View>
                <Feather
                  name="bookmark"
                  size={16}
                  color={saved ? c.gold : c.mute}
                />
              </HRCard>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
