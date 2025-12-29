import fs from 'fs';
import path from 'path';

// Safely escape a string for use inside a RegExp
function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Branding colors interface
export interface BrandingColors {
  primary?: string | null;    // Main brand color (buttons, headers)
  secondary?: string | null;  // Secondary color (accents)
  accent?: string | null;     // Accent color (highlights)
  text?: string | null;       // Text color
  background?: string | null; // Background color
}

// Default branding colors (Elivra brand colors)
const DEFAULT_BRANDING: Required<Record<keyof BrandingColors, string>> = {
  primary: '#1D3557',    // Royal Navy
  secondary: '#C9A368',  // Champagne Gold
  accent: '#E63946',     // Accent Red
  text: '#1D3557',       // Text color
  background: '#F5F0E6', // Pearl Beige background
};

export function getEmailTemplate(
  templateName: string,
  data: Record<string, string>,
  baseUrl: string,
  branding?: BrandingColors
): string {
  const templatePath = path.join(process.cwd(), `src/emails/templates/${templateName}.html`);
  let html = fs.readFileSync(templatePath, 'utf8');

  // Replace [BASE_URL] placeholder (literal square brackets)
  html = html.replace(new RegExp(escapeRegExp('[BASE_URL]'), 'g'), baseUrl);

  // Replace branding color placeholders with event branding or defaults
  const brandColors = {
    primary: branding?.primary || DEFAULT_BRANDING.primary,
    secondary: branding?.secondary || DEFAULT_BRANDING.secondary,
    accent: branding?.accent || DEFAULT_BRANDING.accent,
    text: branding?.text || DEFAULT_BRANDING.text,
    background: branding?.background || DEFAULT_BRANDING.background,
  };

  // Replace branding placeholders
  html = html.replace(new RegExp(escapeRegExp('[Brand Primary]'), 'g'), brandColors.primary);
  html = html.replace(new RegExp(escapeRegExp('[Brand Secondary]'), 'g'), brandColors.secondary);
  html = html.replace(new RegExp(escapeRegExp('[Brand Accent]'), 'g'), brandColors.accent);
  html = html.replace(new RegExp(escapeRegExp('[Brand Text]'), 'g'), brandColors.text);
  html = html.replace(new RegExp(escapeRegExp('[Brand Background]'), 'g'), brandColors.background);

  // Replace other placeholders like [Invitation Link], [Guest Name], etc.
  for (const key in data) {
    const token = `[${key}]`;
    html = html.replace(new RegExp(escapeRegExp(token), 'g'), data[key] ?? '');
  }

  return html;
}
