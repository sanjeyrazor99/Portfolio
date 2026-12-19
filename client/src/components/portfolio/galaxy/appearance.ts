export type GalaxyTheme = "dark" | "light";

export const galaxyPalette = {
  dark: {
    sky: "#000000",
    ground: "#080a0e",
    defender: "#a2a6ae",
    signal: "#b4d9ff",
  },
  light: {
    sky: "#f5f7fa",
    ground: "#dce4ec",
    defender: "#63717f",
    signal: "#315d87",
  },
} as const;
