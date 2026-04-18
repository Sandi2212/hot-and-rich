import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Body, Eyebrow, HRCard, Serif } from "@/components/HR";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function dayKey(year: number, month: number, day: number): string {
  return `${year}-${month + 1}-${day}`;
}

function monthLabel(year: number, month: number): string {
  const d = new Date(year, month, 1);
  return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export function HRCalendar() {
  const c = useColors();
  const { activeDays, streak } = useApp();
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState<{ year: number; month: number }>({
    year: today.getFullYear(),
    month: today.getMonth(),
  });

  const activeSet = useMemo(() => new Set(activeDays), [activeDays]);

  // Walk backwards from today (or yesterday if today not active) while days
  // remain consecutive — those are the current active-streak days.
  const streakSet = useMemo(() => {
    const set = new Set<string>();
    if (activeSet.size === 0) return set;
    const start = new Date();
    const startKey = dayKey(
      start.getFullYear(),
      start.getMonth(),
      start.getDate(),
    );
    if (!activeSet.has(startKey)) start.setDate(start.getDate() - 1);
    while (true) {
      const k = dayKey(start.getFullYear(), start.getMonth(), start.getDate());
      if (!activeSet.has(k)) break;
      set.add(k);
      start.setDate(start.getDate() - 1);
    }
    return set;
  }, [activeSet]);

  const grid = useMemo(() => {
    const firstDay = new Date(cursor.year, cursor.month, 1);
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const startWeekday = firstDay.getDay();
    const cells: ({ day: number; key: string } | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, key: dayKey(cursor.year, cursor.month, d) });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [cursor]);

  const monthActiveCount = useMemo(
    () =>
      grid.reduce(
        (acc, cell) => acc + (cell && activeSet.has(cell.key) ? 1 : 0),
        0,
      ),
    [grid, activeSet],
  );

  function shift(delta: number) {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  const todayK = dayKey(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <HRCard style={{ padding: 18 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View>
          <Eyebrow>Calendar</Eyebrow>
          <Serif size={18} style={{ marginTop: 4 }}>
            {monthLabel(cursor.year, cursor.month)}
          </Serif>
        </View>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <NavButton onPress={() => shift(-1)} icon="chevron-left" />
          <NavButton onPress={() => shift(1)} icon="chevron-right" />
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          marginTop: 16,
          marginBottom: 6,
        }}
      >
        {WEEKDAYS.map((w, i) => (
          <View key={i} style={{ flex: 1, alignItems: "center" }}>
            <Body size={10} color={c.mute} weight="medium">
              {w}
            </Body>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {grid.map((cell, i) => {
          if (!cell) {
            return <View key={`e-${i}`} style={{ width: `${100 / 7}%`, height: 38 }} />;
          }
          const isActive = activeSet.has(cell.key);
          const inStreak = streakSet.has(cell.key);
          const isToday = cell.key === todayK;
          const fill = inStreak ? c.forest : isActive ? c.gold : "transparent";
          return (
            <View
              key={cell.key}
              style={{
                width: `${100 / 7}%`,
                height: 38,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: fill,
                  borderWidth: isToday ? StyleSheet.hairlineWidth : 0,
                  borderColor: c.espresso,
                }}
              >
                {inStreak ? (
                  <Feather name="check" size={14} color={c.ivory} />
                ) : (
                  <Body
                    size={12}
                    color={
                      isActive ? c.ivory : isToday ? c.espresso : c.ink
                    }
                    weight={isToday ? "semi" : "regular"}
                  >
                    {cell.day}
                  </Body>
                )}
              </View>
            </View>
          );
        })}
      </View>

      <View
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.line,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Eyebrow>This month</Eyebrow>
          <Serif size={15} color={c.gold} style={{ marginTop: 2 }}>
            {monthActiveCount} active
          </Serif>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Eyebrow>Current streak</Eyebrow>
          <Serif size={15} color={c.forest} style={{ marginTop: 2 }}>
            {streak} {streak === 1 ? "day" : "days"}
          </Serif>
        </View>
      </View>

      <View
        style={{
          marginTop: 12,
          flexDirection: "row",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        <LegendDot color={c.forest} label="Active streak" icon="check" />
        <LegendDot color={c.gold} label="Active day" />
        <LegendDot color="transparent" label="Today" outline />
      </View>
    </HRCard>
  );
}

function LegendDot({
  color,
  label,
  icon,
  outline,
}: {
  color: string;
  label: string;
  icon?: React.ComponentProps<typeof Feather>["name"];
  outline?: boolean;
}) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View
        style={{
          width: 14,
          height: 14,
          borderRadius: 7,
          backgroundColor: color,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: outline ? StyleSheet.hairlineWidth : 0,
          borderColor: c.espresso,
        }}
      >
        {icon ? <Feather name={icon} size={8} color={c.ivory} /> : null}
      </View>
      <Body size={10} color={c.mute}>
        {label}
      </Body>
    </View>
  );
}

function NavButton({
  onPress,
  icon,
}: {
  onPress: () => void;
  icon: React.ComponentProps<typeof Feather>["name"];
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.line,
        backgroundColor: pressed ? c.cream : "transparent",
      })}
    >
      <Feather name={icon} size={14} color={c.espresso} />
    </Pressable>
  );
}
