const palette = {
  ivory: "#F6F1E8",
  ivory2: "#FBF7F0",
  cream: "#EFE7D7",
  espresso: "#1F1813",
  ink: "#2A211B",
  mute: "#7A6B5D",
  line: "#E5DCCB",
  gold: "#B8894A",
  goldSoft: "#D6B27A",
  blush: "#E5BFA8",
  rose: "#C97A6A",
  forest: "#2F4938",
  sage: "#8FA08C",
  plum: "#5B3242",
};

const colors = {
  light: {
    text: palette.ink,
    tint: palette.gold,

    background: palette.ivory,
    foreground: palette.ink,

    card: palette.ivory2,
    cardForeground: palette.ink,

    primary: palette.espresso,
    primaryForeground: palette.ivory,

    secondary: palette.cream,
    secondaryForeground: palette.ink,

    muted: palette.cream,
    mutedForeground: palette.mute,

    accent: palette.gold,
    accentForeground: palette.ivory,

    destructive: "#B5483A",
    destructiveForeground: palette.ivory,

    border: palette.line,
    input: palette.line,

    ivory: palette.ivory,
    ivory2: palette.ivory2,
    cream: palette.cream,
    espresso: palette.espresso,
    ink: palette.ink,
    mute: palette.mute,
    line: palette.line,
    gold: palette.gold,
    goldSoft: palette.goldSoft,
    blush: palette.blush,
    rose: palette.rose,
    forest: palette.forest,
    sage: palette.sage,
    plum: palette.plum,
  },
  radius: 22,
};

export default colors;
export { palette };
