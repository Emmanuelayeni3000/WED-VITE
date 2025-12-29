"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useBranding } from "./theme-provider";

/**
 * Component that loads and applies user's branding settings on login.
 * Should be placed inside both BrandingProvider and SessionProvider.
 */
export function BrandingLoader() {
  const { data: session, status } = useSession();
  const { setColors, setPalette, resetColors } = useBranding();

  useEffect(() => {
    // Only load branding when user is authenticated
    if (status !== "authenticated" || !session?.user) {
      // Reset to defaults when logged out
      if (status === "unauthenticated") {
        resetColors();
      }
      return;
    }

    async function loadUserBranding() {
      try {
        const response = await fetch("/api/settings");
        if (!response.ok) return;

        const data = await response.json();
        if (data.uiPreferences) {
          if (data.uiPreferences.defaultPalette) {
            setPalette(data.uiPreferences.defaultPalette);
          } else if (data.uiPreferences.customColors) {
            setColors(data.uiPreferences.customColors);
          }
        }
      } catch (error) {
        console.error("Failed to load user branding:", error);
      }
    }

    loadUserBranding();
  }, [status, session?.user, setColors, setPalette, resetColors]);

  return null;
}
