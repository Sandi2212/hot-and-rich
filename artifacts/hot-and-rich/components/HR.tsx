import React from "react";
import {
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
  View,
  ViewProps,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { Type } from "@/constants/typography";

export function HRCard({
  style,
  children,
  inverted,
  ...rest
}: ViewProps & { inverted?: boolean }) {
  const c = useColors();
  return (
    <View
      style={[
        {
          backgroundColor: inverted ? c.espresso : c.ivory2,
          borderColor: inverted ? c.espresso : c.line,
          borderWidth: StyleSheet.hairlineWidth,
          borderRadius: 22,
          shadowColor: c.espresso,
          shadowOpacity: 0.06,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

export function Eyebrow({
  children,
  style,
  color,
}: {
  children: React.ReactNode;
  style?: TextStyle;
  color?: string;
}) {
  const c = useColors();
  return (
    <Text
      style={[
        {
          fontFamily: Type.sansSemi,
          fontSize: 10,
          letterSpacing: 1.6,
          textTransform: "uppercase",
          color: color ?? c.mute,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Serif({
  children,
  style,
  size = 16,
  color,
  italic,
}: {
  children: React.ReactNode;
  style?: TextStyle;
  size?: number;
  color?: string;
  italic?: boolean;
}) {
  const c = useColors();
  return (
    <Text
      style={[
        {
          fontFamily: italic ? Type.serifItalic : Type.serif,
          fontSize: size,
          color: color ?? c.ink,
          letterSpacing: -0.2,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Display({
  children,
  style,
  size = 28,
  color,
  italic,
}: {
  children: React.ReactNode;
  style?: TextStyle;
  size?: number;
  color?: string;
  italic?: boolean;
}) {
  const c = useColors();
  return (
    <Text
      style={[
        {
          fontFamily: italic ? Type.serifItalic : Type.serifBold,
          fontSize: size,
          color: color ?? c.ink,
          letterSpacing: -0.6,
          lineHeight: size * 1.1,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Body({
  children,
  style,
  size = 13,
  color,
  weight = "regular",
  ...rest
}: TextProps & {
  size?: number;
  color?: string;
  weight?: "regular" | "medium" | "semi" | "bold";
}) {
  const c = useColors();
  const family =
    weight === "bold"
      ? Type.sansBold
      : weight === "semi"
        ? Type.sansSemi
        : weight === "medium"
          ? Type.sansMedium
          : Type.sans;
  return (
    <Text
      style={[
        { fontFamily: family, fontSize: size, color: color ?? c.ink, lineHeight: size * 1.4 },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

export function Chip({
  label,
  active,
  onPress: _onPress,
  style,
  color,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
  color?: string;
}) {
  const c = useColors();
  const bg = active ? c.espresso : c.ivory2;
  const fg = active ? c.ivory : color ?? c.ink;
  const border = active ? c.espresso : c.line;
  return (
    <View
      style={[
        {
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 999,
          backgroundColor: bg,
          borderColor: border,
          borderWidth: StyleSheet.hairlineWidth,
        },
        style,
      ]}
    >
      <Text
        style={{
          fontFamily: Type.sansMedium,
          fontSize: 11,
          color: fg,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function Divider({ style }: { style?: ViewStyle }) {
  const c = useColors();
  return (
    <View
      style={[
        { height: StyleSheet.hairlineWidth, backgroundColor: c.line },
        style,
      ]}
    />
  );
}

export function Ring({
  pct,
  color,
  size = 68,
  stroke = 6,
  label,
}: {
  pct: number;
  color: string;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const c = useColors();
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(100, Math.max(0, pct)) / 100) * circ;
  // SVG via expo: react-native-svg
  const Svg = require("react-native-svg").default as typeof import("react-native-svg").default;
  const Circle = require("react-native-svg").Circle;
  const SvgText = require("react-native-svg").Text;
  const G = require("react-native-svg").G;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={c.line}
        strokeWidth={stroke}
        fill="none"
      />
      <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circ}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </G>
      <SvgText
        x={size / 2}
        y={size / 2 + 4}
        fontSize={size > 80 ? 18 : 13}
        textAnchor="middle"
        fontFamily={Type.serif}
        fill={c.ink}
      >
        {label ?? `${Math.round(pct)}%`}
      </SvgText>
    </Svg>
  );
}

export function ScreenHeader({
  eyebrow,
  title,
  italicAccent,
  italicColor,
  subtitle,
  right,
}: {
  eyebrow?: string;
  title: string;
  italicAccent?: string;
  italicColor?: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const c = useColors();
  return (
    <View
      style={{
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: 8,
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Display size={28} style={{ marginTop: eyebrow ? 4 : 0 }}>
          {title}
          {italicAccent ? (
            <>
              {" "}
              <Display size={28} italic color={italicColor ?? c.gold}>
                {italicAccent}
              </Display>
            </>
          ) : null}
        </Display>
        {subtitle ? (
          <Body size={13} color={c.mute} style={{ marginTop: 6 }}>
            {subtitle}
          </Body>
        ) : null}
      </View>
      {right}
    </View>
  );
}
