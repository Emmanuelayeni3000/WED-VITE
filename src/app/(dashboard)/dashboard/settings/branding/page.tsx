"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Palette, Check, RotateCcw, Paintbrush } from "lucide-react";
import { getAllPalettes, COLOR_PALETTES, useBranding } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

interface UiPreferences {
  defaultPalette: string | null;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
  } | null;
}

const defaultColors = {
  primary: "#0b5fff",
  secondary: "#6366f1",
  accent: "#ffd700",
  text: "#0b2540",
  background: "#ffffff",
};

export default function BrandingSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedPalette, setSelectedPalette] = useState<string | null>(null);
  const [customColors, setCustomColors] = useState(defaultColors);
  const [useCustom, setUseCustom] = useState(false);
  
  const { setColors, setPalette, resetColors } = useBranding();

  const palettes = getAllPalettes();

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const data = await response.json();
          if (data.uiPreferences) {
            if (data.uiPreferences.defaultPalette) {
              setSelectedPalette(data.uiPreferences.defaultPalette);
              setUseCustom(false);
              setPalette(data.uiPreferences.defaultPalette);
            } else if (data.uiPreferences.customColors) {
              setCustomColors(data.uiPreferences.customColors);
              setUseCustom(true);
              setColors(data.uiPreferences.customColors);
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch settings:", error);
        toast.error("Failed to load branding settings");
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, [setPalette, setColors]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const uiPreferences: UiPreferences = useCustom
        ? { defaultPalette: null, customColors }
        : { defaultPalette: selectedPalette, customColors: null };

      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uiPreferences }),
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      toast.success("Branding settings updated");
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Failed to save branding settings");
    } finally {
      setSaving(false);
    }
  };

  const selectPalette = (paletteId: string) => {
    setSelectedPalette(paletteId);
    setUseCustom(false);
    const palette = COLOR_PALETTES[paletteId];
    if (palette) {
      setCustomColors(palette.colors);
      setPalette(paletteId);
    }
  };

  const handleCustomColorChange = (key: keyof typeof customColors, value: string) => {
    const newColors = { ...customColors, [key]: value };
    setCustomColors(newColors);
    setUseCustom(true);
    setSelectedPalette(null);
    setColors(newColors);
  };

  const resetToDefaults = () => {
    setCustomColors(defaultColors);
    setSelectedPalette(null);
    setUseCustom(false);
    resetColors();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-brand-accent/20">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand/10 to-brand-accent/10 shadow-sm">
          <Palette className="h-6 w-6 text-brand" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand font-playfair-display">
            Branding
          </h2>
          <p className="text-sm text-slate-gray">
            Customize your invitation colors
          </p>
        </div>
      </div>

      {/* Color Palettes Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand/10 rounded-lg">
              <Palette className="h-5 w-5 text-brand" />
            </div>
            <CardTitle className="text-lg text-brand">Color Palettes</CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Choose a pre-designed color palette for your events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {palettes.map((palette) => (
              <button
                key={palette.id}
                onClick={() => selectPalette(palette.id)}
                className={cn(
                  "relative flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all hover:shadow-md",
                  selectedPalette === palette.id && !useCustom
                    ? "border-brand bg-brand/5 shadow-sm"
                    : "border-brand/10 hover:border-brand/30 bg-white/50"
                )}
              >
                {selectedPalette === palette.id && !useCustom && (
                  <div className="absolute right-3 top-3 p-1 bg-brand rounded-full">
                    <Check className="h-3 w-3 text-white" />
                  </div>
                )}
                <div className="flex gap-1.5 mb-3">
                  {palette.previewColors.map((color, i) => (
                    <div
                      key={i}
                      className="h-6 w-6 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span className="font-medium text-brand">{palette.name}</span>
                <span className="text-xs text-slate-gray line-clamp-1">
                  {palette.description}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Colors Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-brand-accent/10 rounded-lg">
                <Paintbrush className="h-5 w-5 text-brand-accent" />
              </div>
              <div>
                <CardTitle className="text-lg text-brand">Custom Colors</CardTitle>
                <CardDescription className="text-slate-gray">
                  Create your own custom color scheme
                </CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={resetToDefaults}
              className="btn-outline-gold gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="primary" className="text-sm font-medium text-brand">Primary Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-11 w-11 rounded-lg border-2 border-brand/10 shrink-0 shadow-sm"
                  style={{ backgroundColor: customColors.primary }}
                />
                <Input
                  id="primary"
                  type="text"
                  value={customColors.primary}
                  onChange={(e) =>
                    handleCustomColorChange("primary", e.target.value)
                  }
                  placeholder="#0b5fff"
                  className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="secondary" className="text-sm font-medium text-brand">Secondary Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-11 w-11 rounded-lg border-2 border-brand/10 shrink-0 shadow-sm"
                  style={{ backgroundColor: customColors.secondary }}
                />
                <Input
                  id="secondary"
                  type="text"
                  value={customColors.secondary}
                  onChange={(e) =>
                    handleCustomColorChange("secondary", e.target.value)
                  }
                  placeholder="#6366f1"
                  className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accent" className="text-sm font-medium text-brand">Accent Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-11 w-11 rounded-lg border-2 border-brand/10 shrink-0 shadow-sm"
                  style={{ backgroundColor: customColors.accent }}
                />
                <Input
                  id="accent"
                  type="text"
                  value={customColors.accent}
                  onChange={(e) =>
                    handleCustomColorChange("accent", e.target.value)
                  }
                  placeholder="#ffd700"
                  className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="text" className="text-sm font-medium text-brand">Text Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-11 w-11 rounded-lg border-2 border-brand/10 shrink-0 shadow-sm"
                  style={{ backgroundColor: customColors.text }}
                />
                <Input
                  id="text"
                  type="text"
                  value={customColors.text}
                  onChange={(e) =>
                    handleCustomColorChange("text", e.target.value)
                  }
                  placeholder="#0b2540"
                  className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="background" className="text-sm font-medium text-brand">Background Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-11 w-11 rounded-lg border-2 border-brand/10 shrink-0 shadow-sm"
                  style={{ backgroundColor: customColors.background }}
                />
                <Input
                  id="background"
                  type="text"
                  value={customColors.background}
                  onChange={(e) =>
                    handleCustomColorChange("background", e.target.value)
                  }
                  placeholder="#ffffff"
                  className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="mt-6">
            <Label className="mb-3 block text-sm font-medium text-brand">Preview</Label>
            <div
              className="rounded-xl border-2 border-brand/10 p-6 shadow-sm"
              style={{ backgroundColor: customColors.background }}
            >
              <div className="flex flex-col gap-4">
                <h3
                  className="text-xl font-bold"
                  style={{ color: customColors.text }}
                >
                  You&apos;re Invited!
                </h3>
                <p style={{ color: customColors.text }}>
                  Join us for a special celebration
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm"
                    style={{ backgroundColor: customColors.primary }}
                  >
                    Accept
                  </button>
                  <button
                    className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm"
                    style={{ backgroundColor: customColors.secondary }}
                  >
                    Decline
                  </button>
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium shadow-sm"
                    style={{
                      backgroundColor: customColors.accent,
                      color: customColors.text,
                    }}
                  >
                    Special Event
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t border-brand/10 pt-6 bg-gradient-to-r from-transparent to-brand/5">
          <Button 
            onClick={handleSave} 
            disabled={saving} 
            className="w-full sm:w-auto btn-gradient-primary font-inter font-semibold px-8"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Branding
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
