"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

import { COLOR_PALETTES, BrandColors, getAllPalettes } from "@/lib/branding-definitions";

interface BrandingContextType {
  colors: BrandColors;
  setColors: (colors: Partial<BrandColors>) => void;
  resetColors: () => void;
  paletteName: string | null;
  setPalette: (name: string) => void;
}

const defaultColors: BrandColors = {
  primary: "#0b5fff",
  secondary: "#6366f1",
  accent: "#ffd700",
  text: "#0b2540",
  background: "#ffffff",
};

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

// Helper function to compute shade variations
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result || !result[1] || !result[2] || !result[3]) return null;
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => {
        const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
      })
      .join("")
  );
}

function lightenColor(hex: string, percent: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const factor = percent / 100;
  return rgbToHex(
    rgb.r + (255 - rgb.r) * factor,
    rgb.g + (255 - rgb.g) * factor,
    rgb.b + (255 - rgb.b) * factor
  );
}

function darkenColor(hex: string, percent: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const factor = 1 - percent / 100;
  return rgbToHex(rgb.r * factor, rgb.g * factor, rgb.b * factor);
}

interface BrandingProviderProps {
  children: React.ReactNode;
  initialColors?: Partial<BrandColors>;
  initialPalette?: string | null;
}

export function BrandingProvider({
  children,
  initialColors,
  initialPalette = null,
}: BrandingProviderProps) {
  const [colors, setColorsState] = useState<BrandColors>({
    ...defaultColors,
    ...initialColors,
  });
  const [paletteName, setPaletteName] = useState<string | null>(initialPalette);

  // Apply CSS variables whenever colors change
  useEffect(() => {
    console.log("[BrandingProvider] Applying colors:", colors);
    const root = document.documentElement;
    root.style.setProperty("--brand-primary", colors.primary);
    root.style.setProperty("--brand-secondary", colors.secondary);
    root.style.setProperty("--brand-accent", colors.accent);
    root.style.setProperty("--brand-text", colors.text);
    root.style.setProperty("--brand-bg", colors.background);
    root.style.setProperty("--brand-primary-light", lightenColor(colors.primary, 15));
    root.style.setProperty("--brand-primary-dark", darkenColor(colors.primary, 15));
  }, [colors]);

  const setColors = (newColors: Partial<BrandColors>) => {
    setColorsState((prev) => ({ ...prev, ...newColors }));
    setPaletteName(null); // Clear palette name when manually setting colors
  };

  const resetColors = () => {
    setColorsState(defaultColors);
    setPaletteName(null);
  };

  const setPalette = (name: string) => {
    const palette = COLOR_PALETTES[name];
    if (palette) {
      setColorsState(palette.colors);
      setPaletteName(name);
    }
  };

  return (
    <BrandingContext.Provider
      value={{ colors, setColors, resetColors, paletteName, setPalette }}
    >
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  const context = useContext(BrandingContext);
  if (context === undefined) {
    throw new Error("useBranding must be used within a BrandingProvider");
  }
  return context;
}

// Re-export for compatibility
export { COLOR_PALETTES, getAllPalettes };
export type { BrandColors };
