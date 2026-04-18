import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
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
  Ring,
  Serif,
} from "@/components/HR";
import {
  monthlyBudgetTarget,
  monthSpendByCategory,
  sumTotals,
  useApp,
} from "@/context/AppContext";
import { BUDGET_CATEGORIES, BudgetCategoryId } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

export default function GlowScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { persona, expenses } = useApp();

  const targets = monthlyBudgetTarget(persona);
  const spend = monthSpendByCategory(expenses);
  const lastMonthSpend = monthSpendByCategory(expenses, -1);

  const totalSpend = sumTotals(spend);
  const totalLastMonth = sumTotals(lastMonthSpend);
  const totalTarget =
    targets.targets.wealth +
    targets.targets.glow +
    targets.targets.fixed +
    targets.targets.fun;
  const momDelta = totalSpend - totalLastMonth;
  const momPct =
    totalLastMonth > 0
      ? Math.round((momDelta / totalLastMonth) * 100)
      : null;

  const monthLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  }, []);

  const daysLeft = useMemo(() => {
    const d = new Date();
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return Math.max(0, end.getDate() - d.getDate());
  }, []);

  const colorByCat = (id: BudgetCategoryId): string =>
    id === "wealth" ? c.forest : id === "glow" ? c.rose : id === "fixed" ? c.espresso : c.gold;

  const now = new Date();
  const recentExpenses = expenses
    .filter((e) => {
      const d = new Date(e.date);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    })
    .slice(0, 12);

  return (
    <View style={{ flex: 1, backgroundColor: c.ivory }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + (Platform.OS === "web" ? 24 : 8),
          paddingBottom: insets.bottom + 110,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            paddingHorizontal: 20,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ width: 36, height: 36 }} />
          <Eyebrow>{monthLabel}</Eyebrow>
          <View style={{ width: 36, height: 36 }} />
        </View>

        <View style={{ paddingHorizontal: 24, paddingTop: 16 }}>
          <Eyebrow color={c.rose}>Glow Budget</Eyebrow>
          <Display size={28} style={{ marginTop: 4 }}>
            ${totalSpend.toLocaleString()}{" "}
            <Serif size={16} color={c.mute}>
              / ${totalTarget.toLocaleString()}
            </Serif>
          </Display>
          <Body size={12} color={c.mute} style={{ marginTop: 4 }}>
            {daysLeft} days left ·{" "}
            {totalSpend <= totalTarget
              ? `pacing $${(totalTarget - totalSpend).toLocaleString()} ahead. Coast a little.`
              : `$${(totalSpend - totalTarget).toLocaleString()} over. Recalibrate gently.`}
          </Body>

          <View
            style={{
              marginTop: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Feather
              name={
                momDelta < 0
                  ? "arrow-down-right"
                  : momDelta > 0
                    ? "arrow-up-right"
                    : "minus"
              }
              size={12}
              color={momDelta <= 0 ? c.forest : c.rose}
            />
            <Body size={11} color={c.mute}>
              {momPct === null
                ? "First month logged — your baseline starts here."
                : momDelta === 0
                  ? "Flat vs. last month."
                  : `${Math.abs(momPct)}% ${momDelta < 0 ? "less" : "more"} than last month ($${totalLastMonth.toLocaleString()})`}
            </Body>
          </View>
        </View>

        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: 20,
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          {BUDGET_CATEGORIES.map((cat) => {
            const id = cat.id as BudgetCategoryId;
            const spent = spend[id];
            const target = targets.targets[id];
            const pct = Math.min(100, Math.round((spent / Math.max(1, target)) * 100));
            return (
              <HRCard
                key={cat.id}
                style={{
                  width: "48%",
                  padding: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <Ring pct={pct} color={colorByCat(id)} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Eyebrow color={colorByCat(id)}>{cat.name}</Eyebrow>
                  <Serif size={15} style={{ marginTop: 2 }}>
                    ${spent.toLocaleString()}
                  </Serif>
                  <Body size={10} color={c.mute}>
                    of ${target.toLocaleString()}
                  </Body>
                </View>
              </HRCard>
            );
          })}
        </View>

        {/* Recommended split */}
        <View
          style={{
            marginHorizontal: 20,
            marginTop: 20,
            padding: 16,
            backgroundColor: c.cream,
            borderRadius: 22,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
            flexDirection: "row",
            gap: 12,
            alignItems: "flex-start",
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: c.espresso,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather name="zap" size={16} color={c.goldSoft} />
          </View>
          <View style={{ flex: 1 }}>
            <Eyebrow>Recommended split</Eyebrow>
            <Serif size={14.5} style={{ marginTop: 2 }}>
              Try{" "}
              <Serif size={14.5} color={c.forest}>
                {targets.split.wealth}
              </Serif>{" "}
              /{" "}
              <Serif size={14.5} color={c.rose}>
                {targets.split.glow}
              </Serif>{" "}
              /{" "}
              <Serif size={14.5} color={c.espresso}>
                {targets.split.fixed}
              </Serif>{" "}
              /{" "}
              <Serif size={14.5} color={c.gold}>
                {targets.split.fun}
              </Serif>{" "}
              next month.
            </Serif>
            <Body size={11} color={c.mute} style={{ marginTop: 4 }}>
              Wealth · Glow · Fixed · Fun. Tuned for a $
              {(persona?.monthlyTakeHome ?? 5600).toLocaleString()} take-home.
            </Body>
          </View>
        </View>

        <View
          style={{
            paddingHorizontal: 24,
            marginTop: 24,
            flexDirection: "row",
            alignItems: "baseline",
            justifyContent: "space-between",
          }}
        >
          <Serif size={18}>Recent</Serif>
          <Body size={11} color={c.mute}>
            This month
          </Body>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 8 }}>
          {recentExpenses.length === 0 ? (
            <View
              style={{
                paddingVertical: 28,
                alignItems: "center",
              }}
            >
              <Feather name="inbox" size={22} color={c.mute} />
              <Body size={13} color={c.mute} style={{ marginTop: 8, textAlign: "center" }}>
                No spends logged yet. Tap the + to log one.
              </Body>
            </View>
          ) : (
            recentExpenses.map((e) => {
              const cat = BUDGET_CATEGORIES.find((b) => b.id === e.category)!;
              const tagColor = colorByCat(e.category);
              const day = new Date(e.date)
                .toLocaleDateString(undefined, { weekday: "short" })
                .toUpperCase();
              const isWealth = e.category === "wealth";
              return (
                <View
                  key={e.id}
                  style={{
                    paddingVertical: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: c.line,
                  }}
                >
                  <View style={{ width: 36, alignItems: "center" }}>
                    <Eyebrow>{day}</Eyebrow>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Body size={13.5} color={c.ink} numberOfLines={1}>
                      {e.name}
                    </Body>
                    <Eyebrow color={tagColor} style={{ marginTop: 2 }}>
                      {cat.name}
                    </Eyebrow>
                  </View>
                  <Serif
                    size={14}
                    color={isWealth ? c.forest : c.ink}
                  >
                    {isWealth ? "+" : "-"}${e.amount.toFixed(2)}
                  </Serif>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <Pressable
        onPress={() => router.push("/add-expense")}
        style={{
          position: "absolute",
          bottom: insets.bottom + 90,
          right: 24,
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: c.espresso,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: c.espresso,
          shadowOpacity: 0.35,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 6,
        }}
      >
        <Feather name="plus" size={22} color={c.ivory} />
      </Pressable>
    </View>
  );
}
