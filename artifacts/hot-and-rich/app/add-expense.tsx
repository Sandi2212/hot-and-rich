import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Body,
  Eyebrow,
  Serif,
} from "@/components/HR";
import { useApp } from "@/context/AppContext";
import { BUDGET_CATEGORIES, BudgetCategoryId } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

export default function AddExpense() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addExpense } = useApp();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<BudgetCategoryId>("glow");

  const numeric = parseFloat(amount.replace(/[^0-9.]/g, "")) || 0;
  const valid = name.trim().length > 0 && numeric > 0;

  async function save() {
    if (!valid) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
    await addExpense({ name: name.trim(), amount: numeric, category });
    router.back();
  }

  const colorByCat = (id: BudgetCategoryId): string =>
    id === "wealth" ? c.forest : id === "glow" ? c.rose : id === "fixed" ? c.espresso : c.gold;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.ivory2 }}
      contentContainerStyle={{
        padding: 24,
        paddingBottom: insets.bottom + 24,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <Eyebrow color={colorByCat(category)}>
        {BUDGET_CATEGORIES.find((b) => b.id === category)!.name}
      </Eyebrow>

      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="$0"
        placeholderTextColor={c.mute}
        keyboardType="decimal-pad"
        style={{
          fontFamily: "PlayfairDisplay_600SemiBold",
          fontSize: 56,
          color: c.ink,
          marginTop: 8,
          paddingVertical: 4,
        }}
      />

      <View
        style={{
          marginTop: 12,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: c.line,
          paddingBottom: 8,
        }}
      >
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="What was it? e.g. Vanguard auto-buy"
          placeholderTextColor={c.mute}
          style={{
            fontFamily: "Inter_500Medium",
            fontSize: 16,
            color: c.ink,
            paddingVertical: 8,
          }}
        />
      </View>

      <Eyebrow style={{ marginTop: 28 }}>Category</Eyebrow>
      <View style={{ marginTop: 12, gap: 10 }}>
        {BUDGET_CATEGORIES.map((b) => {
          const id = b.id as BudgetCategoryId;
          const active = category === id;
          return (
            <Pressable key={b.id} onPress={() => setCategory(id)}>
              <View
                style={{
                  padding: 14,
                  borderRadius: 18,
                  borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                  borderColor: active ? colorByCat(id) : c.line,
                  backgroundColor: c.ivory,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: colorByCat(id),
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Serif size={15}>{b.name}</Serif>
                  <Body size={11} color={c.mute} style={{ marginTop: 2 }}>
                    {b.hint}
                  </Body>
                </View>
                {active ? <Feather name="check" size={16} color={colorByCat(id)} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={save}
        disabled={!valid}
        style={{
          marginTop: 28,
          height: 54,
          borderRadius: 27,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: valid ? c.espresso : c.cream,
        }}
      >
        <Body size={14} color={valid ? c.ivory : c.mute} weight="semi">
          Log it
        </Body>
      </Pressable>
    </ScrollView>
  );
}
