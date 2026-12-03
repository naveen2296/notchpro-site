// The app's 13 theme presets (src/Notchify/Core/ThemePresets.cs), as CSS variables for the island.

export type IslandTheme = {
  name: string;
  bg: string;
  grad: string;
  angle: number;
  accent: string;
  light: boolean;
  note: string;
};

export const THEMES: IslandTheme[] = [
  { name: "Graphite", bg: "#141418", grad: "#202028", angle: 90, accent: "#0A84FF", light: false, note: "Deep grey glass with a blue accent" },
  { name: "Midnight", bg: "#0A0E1C", grad: "#182040", angle: 120, accent: "#6E9BFF", light: false, note: "Inky navy fading to indigo" },
  { name: "Aurora", bg: "#0C1717", grad: "#241534", angle: 135, accent: "#3DDC97", light: false, note: "Teal-black into violet, with mint" },
  { name: "Ember", bg: "#181110", grad: "#2B1610", angle: 100, accent: "#FF9F0A", light: false, note: "Warm charcoal with an amber glow" },
  { name: "Lime", bg: "#111211", grad: "#1B1F12", angle: 90, accent: "#B4E61E", light: false, note: "Near-black with a lime accent" },
  { name: "Rose", bg: "#161012", grad: "#2A1420", angle: 120, accent: "#FF6B9A", light: false, note: "Dark plum with a rose accent" },
  { name: "Pure black", bg: "#000000", grad: "#000000", angle: 90, accent: "#0A84FF", light: false, note: "The original flat black" },
  { name: "Pure white", bg: "#F7F7F9", grad: "#F7F7F9", angle: 90, accent: "#0A84FF", light: true, note: "Clean white with a blue accent" },
  { name: "Lavender", bg: "#F6F2FF", grad: "#E4DBFF", angle: 135, accent: "#7B5CF0", light: true, note: "Lilac mist with a violet accent" },
  { name: "Peach", bg: "#FFF6EE", grad: "#FFE1CC", angle: 120, accent: "#F2692E", light: true, note: "Cream into apricot, with coral" },
  { name: "Sakura", bg: "#FFF7FA", grad: "#F9DAE8", angle: 150, accent: "#E0468E", light: true, note: "Blossom pink with a deep pink accent" },
  { name: "Mint", bg: "#F1FBF7", grad: "#D6F2E6", angle: 120, accent: "#10A37F", light: true, note: "Ice into soft mint, with jade" },
  { name: "Candy", bg: "#FFE4F2", grad: "#DCEBFF", angle: 135, accent: "#FF4FA3", light: true, note: "Pink into sky blue, with hot pink" },
];

/**
 * The site's own look for its demo islands: black glass with a white accent. Not one of the 13 presets, but a
 * setup the app allows (any background and accent colour can be set in Settings › Appearance).
 */
export const ONYX: IslandTheme = { name: "Black", bg: "#050505", grad: "#161618", angle: 100, accent: "#f5f5f7", light: false, note: "Black glass with a white accent (your own colours)" };

export const DEFAULT_THEME = ONYX;

const luminance = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(-6), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};

export function themeVars(t: IslandTheme): React.CSSProperties {
  const light = t.light;
  return {
    ["--is-bg" as string]: `linear-gradient(${t.angle + 90}deg, ${t.bg}, ${t.grad})`,
    ["--is-solid" as string]: t.bg,
    ["--is-accent" as string]: t.accent,
    ["--is-fg" as string]: light ? "#15162a" : "#f2f3fb",
    ["--is-fg2" as string]: light ? "rgba(21,22,42,.62)" : "rgba(242,243,251,.6)",
    ["--is-fg3" as string]: light ? "rgba(21,22,42,.42)" : "rgba(242,243,251,.38)",
    ["--is-card" as string]: light ? "rgba(255,255,255,.72)" : "rgba(255,255,255,.055)",
    ["--is-card2" as string]: light ? "rgba(21,22,42,.06)" : "rgba(255,255,255,.09)",
    ["--is-line" as string]: light ? "rgba(21,22,42,.09)" : "rgba(255,255,255,.07)",
    ["--is-track" as string]: light ? "rgba(21,22,42,.12)" : "rgba(255,255,255,.14)",
    ["--is-on-accent" as string]: luminance(t.accent) > 0.6 ? "#0a0a0b" : "#ffffff",
    ["--is-tint" as string]: `color-mix(in srgb, ${t.accent} ${light ? 16 : 22}%, transparent)`,
  };
}
