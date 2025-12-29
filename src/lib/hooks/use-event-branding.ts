"use client";

import { useEffect, useState } from "react";
import { useBranding } from "@/components/providers/theme-provider";

interface EventBranding {
  primaryColor?: string | null;
  secondaryColor?: string | null;
  accentColor?: string | null;
  fontFamily?: string | null;
  colorPalette?: string | null;
}

interface UseEventBrandingOptions {
  eventId?: string;
  branding?: EventBranding | null;
}

/**
 * Hook to apply event-specific branding colors.
 * Can receive branding data directly or fetch it from an event.
 * 
 * @param options - Either pass eventId to fetch, or pass branding data directly
 */
export function useEventBranding(options: UseEventBrandingOptions = {}) {
  const { setColors, setPalette, resetColors } = useBranding();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const applyBranding = async () => {
      // If branding data is passed directly, apply it
      if (options.branding) {
        const { primaryColor, secondaryColor, accentColor, colorPalette } = options.branding;
        
        // If a palette is specified, use it
        if (colorPalette) {
          setPalette(colorPalette);
          return;
        }
        
        // Otherwise, apply custom colors
        const customColors: Record<string, string> = {};
        if (primaryColor) customColors.primary = primaryColor;
        if (secondaryColor) customColors.secondary = secondaryColor;
        if (accentColor) customColors.accent = accentColor;
        
        if (Object.keys(customColors).length > 0) {
          setColors(customColors);
        }
        return;
      }

      // If eventId is provided, fetch the branding
      if (options.eventId) {
        setLoading(true);
        setError(null);
        
        try {
          const response = await fetch(`/api/events/${options.eventId}/branding`);
          if (!response.ok) {
            throw new Error("Failed to fetch event branding");
          }
          
          const data = await response.json();
          const { primaryColor, secondaryColor, accentColor, colorPalette } = data;
          
          if (colorPalette) {
            setPalette(colorPalette);
          } else {
            const customColors: Record<string, string> = {};
            if (primaryColor) customColors.primary = primaryColor;
            if (secondaryColor) customColors.secondary = secondaryColor;
            if (accentColor) customColors.accent = accentColor;
            
            if (Object.keys(customColors).length > 0) {
              setColors(customColors);
            }
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to load branding");
          console.error("Failed to fetch event branding:", err);
        } finally {
          setLoading(false);
        }
      }
    };

    applyBranding();

    // Reset branding when unmounting or when options change
    return () => {
      resetColors();
    };
  }, [options.eventId, options.branding, setColors, setPalette, resetColors]);

  return { loading, error };
}

/**
 * Apply event branding from server-side data.
 * Use this in pages that receive branding data from the server.
 */
export function applyEventBrandingStyles(branding: EventBranding | null): string {
  if (!branding) return "";
  
  const styles: string[] = [];
  
  if (branding.primaryColor) {
    styles.push(`--brand-primary: ${branding.primaryColor}`);
  }
  if (branding.secondaryColor) {
    styles.push(`--brand-secondary: ${branding.secondaryColor}`);
  }
  if (branding.accentColor) {
    styles.push(`--brand-accent: ${branding.accentColor}`);
  }
  
  return styles.length > 0 ? `:root { ${styles.join("; ")}; }` : "";
}
