/**
 * Utility to resolve event branding colors.
 * Handles both explicit color values and palette names.
 * Used by email sending APIs to ensure branding is applied correctly.
 */

import { COLOR_PALETTES } from '@/lib/branding-definitions';
import { BrandingColors } from './email-templates';

interface EventBrandingData {
    brandPrimary?: string | null;
    brandSecondary?: string | null;
    brandAccent?: string | null;
    brandText?: string | null;
    brandBg?: string | null;
    paletteName?: string | null;
}

/**
 * Resolves event branding to actual color values.
 * - If explicit brand colors are set, use them
 * - If only paletteName is set, resolve colors from the palette
 * - Falls back to defaults if neither is set
 */
export function resolveEventBranding(event: EventBrandingData): BrandingColors {
    // If explicit colors are set, use them
    if (event.brandPrimary || event.brandSecondary || event.brandAccent || event.brandText || event.brandBg) {
        return {
            primary: event.brandPrimary ?? null,
            secondary: event.brandSecondary ?? null,
            accent: event.brandAccent ?? null,
            text: event.brandText ?? null,
            background: event.brandBg ?? null,
        };
    }

    // If a palette is set, resolve the colors
    if (event.paletteName) {
        const palette = COLOR_PALETTES[event.paletteName];
        if (palette) {
            return {
                primary: palette.colors.primary,
                secondary: palette.colors.secondary,
                accent: palette.colors.accent,
                text: palette.colors.text,
                background: palette.colors.background,
            };
        }
    }

    // No branding set - return empty (email templates will use defaults)
    return {};
}
