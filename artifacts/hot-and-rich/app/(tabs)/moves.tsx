import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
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
const QUICK_READ_MAX = 5;
const FILTER_KEYS = {
  category: "@hr/movesFilter/category",
  quickReads: "@hr/movesFilter/quickReads",
};

export default function MovesScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completedMoves, savedMoves } = useApp();
  const [active, setActive] = useState<MoveCategory | typeof ALL>(ALL);
  const [quickReads, setQuickReads] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [cat, qr] = await Promise.all([
          AsyncStorage.getItem(FILTER_KEYS.category),
          AsyncStorage.getItem(FILTER_KEYS.quickReads),
        ]);
        if (
          cat &&
          (cat === ALL ||
            (MOVE_CATEGORIES as string[]).includes(cat))
        ) {
          setActive(cat as MoveCategory | typeof ALL);
        }
        if (qr === "1") setQuickReads(true);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(FILTER_KEYS.category, active);
  }, [active, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(FILTER_KEYS.quickReads, quickReads ? "1" : "0");
  }, [quickReads, hydrated]);

  const filtered = useMemo(() => {
    return MOVES.filter((m) => {
      if (active !== ALL && m.category !== active) return false;
      if (quickReads && m.minutes > QUICK_READ_MAX) return false;
      return true;
    });
  }, [active, quickReads]);

  const featured = MOVES[0]!;
  const featuredVisible =
    (active === ALL || featured.category === active) &&
    (!quickReads || featured.minutes <= QUICK_READ_MAX);
  const list = filtered.filter((m) => m.id !== featured.id);
  const hasResults = filtered.length > 0;
  const filtersActive = active !== ALL || quickReads;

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
          paddingTop: 16,
          paddingBottom: 8,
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

      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 4,
          paddingBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Pressable onPress={() => setQuickReads((q) => !q)}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: quickReads ? c.espresso : c.ivory2,
              borderColor: quickReads ? c.espresso : c.line,
              borderWidth: StyleSheet.hairlineWidth,
            }}
          >
            <Feather
              name="zap"
              size={12}
              color={quickReads ? c.gold : c.mute}
            />
            <Body size={12} color={quickReads ? c.ivory : c.ink}>
              Quick reads · ≤{QUICK_READ_MAX} min
            </Body>
          </View>
        </Pressable>
        {filtersActive ? (
          <Pressable
            onPress={() => {
              setActive(ALL);
              setQuickReads(false);
            }}
          >
            <Body size={11} color={c.mute}>
              Clear
            </Body>
          </Pressable>
        ) : null}
      </View>

      {/* Featured */}
      {featuredVisible ? (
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
      ) : null}

      <View
        style={{
          paddingHorizontal: 24,
          marginTop: 24,
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <Serif size={17}>
          {filtersActive ? "Filtered plays" : "This week's plays"}
        </Serif>
        <Body size={11} color={c.mute}>
          {filtered.length} {filtered.length === 1 ? "play" : "plays"}
        </Body>
      </View>

      {!hasResults ? (
        <HRCard
          style={{
            marginHorizontal: 20,
            marginTop: 12,
            padding: 20,
            alignItems: "center",
            gap: 8,
          }}
        >
          <Feather name="search" size={18} color={c.mute} />
          <Serif size={15} style={{ marginTop: 4, textAlign: "center" }}>
            No plays match those filters
          </Serif>
          <Body
            size={12}
            color={c.mute}
            style={{ textAlign: "center", maxWidth: 240 }}
          >
            Try a different category or turn off quick reads.
          </Body>
          <Pressable
            onPress={() => {
              setActive(ALL);
              setQuickReads(false);
            }}
            style={{ marginTop: 4 }}
          >
            <Chip label="Clear filters" />
          </Pressable>
        </HRCard>
      ) : null}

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
