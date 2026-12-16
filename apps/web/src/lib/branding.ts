import type { CSSProperties } from "react";
import type { CompanySettings } from "./productCatalog";

type Branding = CompanySettings["branding"];

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "");
  const int = parseInt(normalized.length === 3 ? normalized.split("").map((c) => c + c).join("") : normalized, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function mix(hex: string, other: string, amount: number): [number, number, number] {
  const a = hexToRgb(hex);
  const b = hexToRgb(other);
  return a.map((value, i) => Math.round(value + ((b[i] ?? 0) - value) * amount)) as [number, number, number];
}

const triplet = (rgb: [number, number, number]) => rgb.join(" ");

/**
 * CSS variables that re-theme the app shell with the tenant's primary color.
 * The soft tint stays readable in both light and dark mode (primary text on
 * a light tint), so one derived value works for both themes.
 */
export function tenantThemeVars(branding: Branding): CSSProperties {
  const primary = branding.primaryColor || "#5B5CE2";
  return {
    "--color-primary": triplet(hexToRgb(primary)),
    "--color-primary-hover": triplet(mix(primary, "#000000", 0.18)),
    "--color-primary-soft": triplet(mix(primary, "#FFFFFF", 0.88)),
  } as CSSProperties;
}

export const COLOR_PRESETS = [
  "#5B5CE2",
  "#7C5CFF",
  "#1A4BE0",
  "#0F766E",
  "#059669",
  "#0891B2",
  "#D97706",
  "#DC2626",
  "#334155",
];
