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
import { Loader2, Palette, Check, RotateCcw, ArrowLeft } from "lucide-react";
import { getAllPalettes, COLOR_PALETTES } from "@/lib/branding-definitions";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface EventBranding {
  brandPrimary: string | null;
  brandSecondary: string | null;
  brandAccent: string | null;
  brandText: string | null;
  brandBg: string | null;
  paletteName: string | null;
}

const defaultColors = {
  primary: "#1D3557",
  secondary: "#C9A368",
  accent: "#C9A368",
  text: "#1D3557",
  background: "#FFFFFF",
};

export default function EventBrandingPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [selectedPalette, setSelectedPalette] = useState<string | null>(null);
  const [customColors, setCustomColors] = useState(defaultColors);
  const [useCustom, setUseCustom] = useState(false);

  const palettes = getAllPalettes();

  // Resolve params promise
  useEffect(() => {
    let active = true;
    params.then(p => { if (active) setId(p.id); });
    return () => { active = false; };
  }, [params]);

  useEffect(() => {
    if (!id) return;

    async function fetchEventBranding() {
      try {
        // Fetch event details including branding
        const response = await fetch(`/api/events/${id}`);
        if (response.ok) {
          const data = await response.json();
          setEventTitle(data.event.title || "Event");
          
          // If event has a palette set, use it
          if (data.event.paletteName) {
            setSelectedPalette(data.event.paletteName);
            setUseCustom(false);
            // Load palette colors
            const palette = COLOR_PALETTES[data.event.paletteName];
            if (palette) {
              setCustomColors(palette.colors);
            }
          } else if (data.event.brandPrimary) {
            // Event has custom colors
            setCustomColors({
              primary: data.event.brandPrimary || defaultColors.primary,
              secondary: data.event.brandSecondary || defaultColors.secondary,
              accent: data.event.brandAccent || defaultColors.accent,
              text: data.event.brandText || defaultColors.text,
              background: data.event.brandBg || defaultColors.background,
            });
            setUseCustom(true);
            setSelectedPalette(null);
          }
        }
      } catch (error) {
        console.error("Failed to fetch event branding:", error);
        toast.error("Failed to load event branding");
      } finally {
        setLoading(false);
      }
    }

    fetchEventBranding();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const branding: EventBranding = useCustom
        ? {
            brandPrimary: customColors.primary,
            brandSecondary: customColors.secondary,
            brandAccent: customColors.accent,
            brandText: customColors.text,
            brandBg: customColors.background,
            paletteName: null,
          }
        : {
            brandPrimary: null,
            brandSecondary: null,
            brandAccent: null,
            brandText: null,
            brandBg: null,
            paletteName: selectedPalette,
          };

      console.log("[BrandingPage] Saving branding payload:", JSON.stringify(branding, null, 2));

      const response = await fetch(`/api/events/${id}/branding`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(branding),
      });

      console.log("[BrandingPage] Save response status:", response.status);
      
      const responseText = await response.text();
      console.log("[BrandingPage] Raw response text:", responseText);

      if (!response.ok) {
        console.error("[BrandingPage] Save failed. Status:", response.status, "Body:", responseText);
        throw new Error(`Failed to save branding: ${response.status}`);
      }
      
      const responseData = JSON.parse(responseText);
      console.log("[BrandingPage] Save success response:", responseData);

      toast.success("Event branding updated! These colors will be used in email invitations.");
    } catch (error) {
      console.error("Failed to save branding:", error);
      toast.error("Failed to save event branding");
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
    }
  };

  const handleCustomColorChange = (key: keyof typeof customColors, value: string) => {
    setCustomColors(prev => ({ ...prev, [key]: value }));
    setUseCustom(true);
    setSelectedPalette(null);
  };

  const resetToDefaults = () => {
    setCustomColors(defaultColors);
    setSelectedPalette(null);
    setUseCustom(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Back Button */}
      <Link 
        href={`/dashboard/events`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-brand transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      {/* Page Header */}
      <div className="flex items-center gap-3 pb-2 border-b border-brand/10">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10">
          <Palette className="h-5 w-5 text-brand" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-brand">
            Event Branding: {eventTitle}
          </h2>
          <p className="text-sm text-muted-foreground">
            Customize colors for email invitations and invitation cards
          </p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> These branding colors will be applied to email invitations and 
          invitation cards for this specific event. Each event can have its own unique branding.
        </p>
      </div>

      {/* Color Palettes Card */}
      <Card className="border-brand/10">
        <CardHeader className="pb-3 sm:pb-6">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-brand" />
            <CardTitle className="text-base sm:text-lg">Color Palettes</CardTitle>
          </div>
          <CardDescription className="text-xs sm:text-sm">
            Choose a pre-designed color palette for this event
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {palettes.map((palette) => (
              <button
                key={palette.id}
                onClick={() => selectPalette(palette.id)}
                className={cn(
                  "relative flex flex-col items-start rounded-lg border-2 p-3 sm:p-4 text-left transition-all hover:bg-brand/5",
                  selectedPalette === palette.id && !useCustom
                    ? "border-brand bg-brand/5"
                    : "border-brand/20"
                )}
              >
                {selectedPalette === palette.id && !useCustom && (
                  <div className="absolute right-2 top-2">
                    <Check className="h-4 w-4 text-brand" />
                  </div>
                )}
                <div className="flex gap-1 mb-2">
                  {palette.previewColors.map((color, i) => (
                    <div
                      key={i}
                      className="h-5 w-5 sm:h-6 sm:w-6 rounded-full border border-brand/20"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span className="font-medium text-sm sm:text-base">{palette.name}</span>
                <span className="text-xs text-muted-foreground line-clamp-1">
                  {palette.description}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Colors Card */}
      <Card className="border-brand/10">
        <CardHeader className="pb-3 sm:pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base sm:text-lg">Custom Colors</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Create your own custom color scheme for this event
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={resetToDefaults}
              className="gap-2 w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="primary" className="text-sm">Primary Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-10 w-10 rounded-md border shrink-0"
                  style={{ backgroundColor: customColors.primary }}
                />
                <Input
                  id="primary"
                  type="text"
                  value={customColors.primary}
                  onChange={(e) => handleCustomColorChange("primary", e.target.value)}
                  placeholder="#1D3557"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="secondary" className="text-sm">Secondary Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-10 w-10 rounded-md border shrink-0"
                  style={{ backgroundColor: customColors.secondary }}
                />
                <Input
                  id="secondary"
                  type="text"
                  value={customColors.secondary}
                  onChange={(e) => handleCustomColorChange("secondary", e.target.value)}
                  placeholder="#C9A368"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accent" className="text-sm">Accent Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-10 w-10 rounded-md border shrink-0"
                  style={{ backgroundColor: customColors.accent }}
                />
                <Input
                  id="accent"
                  type="text"
                  value={customColors.accent}
                  onChange={(e) => handleCustomColorChange("accent", e.target.value)}
                  placeholder="#C9A368"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="text" className="text-sm">Text Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-10 w-10 rounded-md border shrink-0"
                  style={{ backgroundColor: customColors.text }}
                />
                <Input
                  id="text"
                  type="text"
                  value={customColors.text}
                  onChange={(e) => handleCustomColorChange("text", e.target.value)}
                  placeholder="#1D3557"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="background" className="text-sm">Background Color</Label>
              <div className="flex gap-2">
                <div
                  className="h-10 w-10 rounded-md border shrink-0"
                  style={{ backgroundColor: customColors.background }}
                />
                <Input
                  id="background"
                  type="text"
                  value={customColors.background}
                  onChange={(e) => handleCustomColorChange("background", e.target.value)}
                  placeholder="#FFFFFF"
                  className="h-10"
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="mt-6">
            <Label className="mb-2 block text-sm">Email Preview</Label>
            <div
              className="rounded-lg border p-4 sm:p-6"
              style={{ backgroundColor: customColors.background }}
            >
              <div className="flex flex-col gap-3 sm:gap-4">
                <h3
                  className="text-lg sm:text-xl font-bold"
                  style={{ color: customColors.text }}
                >
                  You&apos;re Invited to {eventTitle}!
                </h3>
                <p className="text-sm sm:text-base" style={{ color: customColors.text }}>
                  Join us for a special celebration
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="rounded-md px-3 sm:px-4 py-2 text-sm font-medium text-white"
                    style={{ backgroundColor: customColors.primary }}
                  >
                    RSVP Now
                  </button>
                  <button
                    className="rounded-md px-3 sm:px-4 py-2 text-sm font-medium text-white"
                    style={{ backgroundColor: customColors.secondary }}
                  >
                    View Details
                  </button>
                  <span
                    className="inline-flex items-center rounded-full px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-medium"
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
        <CardFooter className="border-t pt-4 sm:pt-6">
          <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto bg-brand hover:bg-brand/90">
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Event Branding
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
