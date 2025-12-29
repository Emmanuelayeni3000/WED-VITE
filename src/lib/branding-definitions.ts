export interface BrandColors {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
}

// Pre-defined color palettes
export const COLOR_PALETTES: Record<
    string,
    { name: string; description: string; colors: BrandColors }
> = {
    "elegant-gold": {
        name: "Elegant Gold",
        description: "Classic and sophisticated with gold accents",
        colors: {
            primary: "#C9A368",
            secondary: "#1D3557",
            accent: "#D4B377",
            text: "#2C2C2C",
            background: "#F5F0E6",
        },
    },
    "romantic-blush": {
        name: "Romantic Blush",
        description: "Soft and romantic with pink tones",
        colors: {
            primary: "#E8B4B8",
            secondary: "#9B2335",
            accent: "#F7E7CE",
            text: "#4A3728",
            background: "#FFF9F5",
        },
    },
    "modern-minimal": {
        name: "Modern Minimal",
        description: "Clean and contemporary design",
        colors: {
            primary: "#0b5fff",
            secondary: "#6366f1",
            accent: "#10b981",
            text: "#0b2540",
            background: "#ffffff",
        },
    },
    "garden-sage": {
        name: "Garden Sage",
        description: "Natural and organic with green tones",
        colors: {
            primary: "#9CAF88",
            secondary: "#5C6B4F",
            accent: "#D4B377",
            text: "#2C3E2D",
            background: "#F5F7F2",
        },
    },
    "royal-navy": {
        name: "Royal Navy",
        description: "Regal and distinguished with deep blues",
        colors: {
            primary: "#1D3557",
            secondary: "#457B9D",
            accent: "#C9A368",
            text: "#1A1A2E",
            background: "#F8F9FA",
        },
    },
    "sunset-coral": {
        name: "Sunset Coral",
        description: "Warm and vibrant with coral highlights",
        colors: {
            primary: "#FF6B6B",
            secondary: "#4ECDC4",
            accent: "#FFE66D",
            text: "#2C3E50",
            background: "#FEFEFE",
        },
    },
    "lavender-dream": {
        name: "Lavender Dream",
        description: "Soft and dreamy with purple hues",
        colors: {
            primary: "#9B87C5",
            secondary: "#6B5B95",
            accent: "#E6E6FA",
            text: "#3D3D5C",
            background: "#FAF9FC",
        },
    },
    "rustic-earth": {
        name: "Rustic Earth",
        description: "Warm and earthy with natural tones",
        colors: {
            primary: "#8B4513",
            secondary: "#A0522D",
            accent: "#DAA520",
            text: "#3E2723",
            background: "#FAF3E0",
        },
    },
};

// Get palette preview colors for UI display
export function getPalettePreview(
    paletteName: string
): { name: string; colors: string[] } | null {
    const palette = COLOR_PALETTES[paletteName];
    if (!palette) return null;
    return {
        name: palette.name,
        colors: [
            palette.colors.primary,
            palette.colors.secondary,
            palette.colors.accent,
        ],
    };
}

// Get all palettes for selection UI
export function getAllPalettes(): Array<{
    id: string;
    name: string;
    description: string;
    previewColors: string[];
}> {
    return Object.entries(COLOR_PALETTES).map(([id, palette]) => ({
        id,
        name: palette.name,
        description: palette.description,
        previewColors: [
            palette.colors.primary,
            palette.colors.secondary,
            palette.colors.accent,
        ],
    }));
}
