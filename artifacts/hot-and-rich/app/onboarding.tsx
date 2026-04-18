import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Body,
  Display,
  Eyebrow,
  Serif,
} from "@/components/HR";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const AGE_RANGES = ["22–26", "27–31", "32–36", "37–41", "42+"];
const INCOME_RANGES = [
  "<$50K",
  "$50–80K",
  "$80–120K",
  "$120–180K",
  "$180K+",
];
const JOB_STATUSES = [
  "9-to-5 only",
  "9-to-5 + side hustle",
  "Freelance / contract",
  "Building my own thing",
  "Between things",
];
const TOP_GOAL = [
  { id: "wealth", label: "Build wealth", hint: "Compound, invest, $$" },
  { id: "glow", label: "Glow up", hint: "Look, feel, calm" },
  { id: "freedom", label: "Buy freedom", hint: "Quit the day job" },
] as const;
const VIBES = [
  "Editorial",
  "Quiet luxury",
  "Soft life",
  "Boss energy",
  "First-gen",
  "Creative",
  "Immigrant",
  "Hustler",
];

const TAKE_HOMES: Record<string, number> = {
  "<$50K": 3000,
  "$50–80K": 4500,
  "$80–120K": 6500,
  "$120–180K": 9000,
  "$180K+": 12000,
};

export default function Onboarding() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { saveOnboarding, persona, updatePersona } = useApp();
  const params = useLocalSearchParams<{ edit?: string }>();
  const isEdit = params.edit === "1" && !!persona;

  const [step, setStep] = useState(0);
  const [name, setName] = useState(persona?.name ?? "");
  const [age, setAge] = useState(persona?.ageRange ?? "");
  const [income, setIncome] = useState(persona?.incomeRange ?? "");
  const [job, setJob] = useState(persona?.jobStatus ?? "");
  const [goal, setGoal] = useState<"wealth" | "glow" | "freedom" | "">(
    persona?.topGoal ?? "",
  );
  const [vibes, setVibes] = useState<string[]>(persona?.vibes ?? []);

  const steps = [
    { title: "What should we call you?", needs: () => name.trim().length > 0 },
    { title: "How old are you, roughly?", needs: () => age !== "" },
    { title: "What's your income looking like?", needs: () => income !== "" },
    { title: "How are you working right now?", needs: () => job !== "" },
    { title: "What's the top goal?", needs: () => goal !== "" },
    { title: "Pick a few vibes.", needs: () => vibes.length > 0 },
  ];

  const isLast = step === steps.length - 1;
  const canNext = steps[step]!.needs();

  async function next() {
    if (!canNext) return;
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }
    const monthlyTakeHome = TAKE_HOMES[income] ?? 5600;
    if (isEdit) {
      await updatePersona({
        name: name.trim(),
        ageRange: age,
        incomeRange: income,
        jobStatus: job,
        topGoal: goal as "wealth" | "glow" | "freedom",
        vibes,
        monthlyTakeHome,
      });
      router.replace("/(tabs)/profile");
    } else {
      await saveOnboarding({
        name: name.trim(),
        ageRange: age,
        incomeRange: income,
        jobStatus: job,
        topGoal: goal as "wealth" | "glow" | "freedom",
        vibes,
        monthlyTakeHome,
      });
      router.replace("/");
    }
  }

  function toggleVibe(v: string) {
    setVibes((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
    );
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: c.ivory,
        paddingTop: insets.top + (Platform.OS === "web" ? 40 : 16),
        paddingBottom: insets.bottom + 16,
      }}
    >
      <View
        style={{
          paddingHorizontal: 24,
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
        }}
      >
        {steps.map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 3,
              borderRadius: 2,
              backgroundColor: i <= step ? c.gold : c.line,
            }}
          />
        ))}
      </View>

      <View style={{ paddingHorizontal: 24, marginTop: 28 }}>
        <Eyebrow color={c.gold}>
          Step {step + 1} of {steps.length}
        </Eyebrow>
        <Display size={30} style={{ marginTop: 8 }}>
          {steps[step]!.title}
        </Display>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 28 }}>
        {step === 0 ? (
          <View>
            <Body size={13} color={c.mute} style={{ marginBottom: 16 }}>
              First name is fine. We use it on your morning brief.
            </Body>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Maya"
              placeholderTextColor={c.mute}
              style={{
                fontFamily: "PlayfairDisplay_500Medium",
                fontSize: 28,
                color: c.ink,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: c.line,
              }}
              autoFocus
              autoCapitalize="words"
            />
          </View>
        ) : null}

        {step === 1 ? (
          <OptionList options={AGE_RANGES} value={age} onChange={setAge} />
        ) : null}

        {step === 2 ? (
          <View>
            <Body size={13} color={c.mute} style={{ marginBottom: 16 }}>
              Used to tune your budget split. Stays on your phone.
            </Body>
            <OptionList options={INCOME_RANGES} value={income} onChange={setIncome} />
          </View>
        ) : null}

        {step === 3 ? (
          <OptionList options={JOB_STATUSES} value={job} onChange={setJob} />
        ) : null}

        {step === 4 ? (
          <View style={{ gap: 12 }}>
            {TOP_GOAL.map((g) => {
              const active = goal === g.id;
              return (
                <Pressable key={g.id} onPress={() => setGoal(g.id)}>
                  <View
                    style={{
                      padding: 18,
                      borderRadius: 22,
                      borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                      borderColor: active ? c.espresso : c.line,
                      backgroundColor: active ? c.cream : c.ivory2,
                    }}
                  >
                    <Serif size={20}>{g.label}</Serif>
                    <Body size={12} color={c.mute} style={{ marginTop: 4 }}>
                      {g.hint}
                    </Body>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {step === 5 ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {VIBES.map((v) => {
              const active = vibes.includes(v);
              return (
                <Pressable key={v} onPress={() => toggleVibe(v)}>
                  <View
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: 999,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: active ? c.espresso : c.line,
                      backgroundColor: active ? c.espresso : c.ivory2,
                    }}
                  >
                    <Body
                      size={13}
                      color={active ? c.ivory : c.ink}
                      weight="medium"
                    >
                      {v}
                    </Body>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      <View
        style={{
          paddingHorizontal: 24,
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
        }}
      >
        {step > 0 ? (
          <Pressable
            onPress={() => setStep((s) => s - 1)}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.line,
              backgroundColor: c.ivory2,
            }}
          >
            <Feather name="arrow-left" size={20} color={c.ink} />
          </Pressable>
        ) : null}
        <Pressable
          onPress={next}
          disabled={!canNext}
          style={{
            flex: 1,
            height: 56,
            borderRadius: 28,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: canNext ? c.espresso : c.cream,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Body
            size={14}
            color={canNext ? c.ivory : c.mute}
            weight="semi"
          >
            {isLast ? (isEdit ? "Save" : "Build my brief") : "Next"}
          </Body>
          <Feather
            name="arrow-right"
            size={18}
            color={canNext ? c.ivory : c.mute}
          />
        </Pressable>
      </View>
    </View>
  );
}

function OptionList({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const c = useColors();
  return (
    <View style={{ gap: 10 }}>
      {options.map((o) => {
        const active = value === o;
        return (
          <Pressable key={o} onPress={() => onChange(o)}>
            <View
              style={{
                padding: 16,
                borderRadius: 18,
                borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                borderColor: active ? c.espresso : c.line,
                backgroundColor: active ? c.cream : c.ivory2,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Serif size={16}>{o}</Serif>
              {active ? (
                <Feather name="check" size={18} color={c.espresso} />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
