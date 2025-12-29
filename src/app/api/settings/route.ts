import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const settingsSchema = z.object({
  // Notification Preferences
  emailNotifications: z.boolean().optional(),
  rsvpAlerts: z.boolean().optional(),
  reminderAlerts: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),

  // Event Defaults
  defaultGuestLimit: z.number().min(1).max(10000).optional(),
  defaultTemplateId: z.string().uuid().optional().nullable(),
  defaultReminderDays: z.array(z.number().min(1).max(365)).optional(),
  autoSendReminders: z.boolean().optional(),

  // UI Preferences
  dashboardLayout: z.enum(['grid', 'list']).optional(),
  sidebarCollapsed: z.boolean().optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),

  // Branding Preferences
  uiPreferences: z.object({
    defaultPalette: z.string().nullable(),
    customColors: z.object({
      primary: z.string(),
      secondary: z.string(),
      accent: z.string(),
      text: z.string(),
      background: z.string(),
    }).nullable(),
  }).optional(),
});

const defaultSettings = {
  emailNotifications: true,
  rsvpAlerts: true,
  reminderAlerts: true,
  marketingEmails: false,
  weeklyDigest: true,
  defaultGuestLimit: 100,
  defaultTemplateId: null,
  defaultReminderDays: [7, 3, 1],
  autoSendReminders: true,
  dashboardLayout: 'grid',
  sidebarCollapsed: false,
  theme: 'system',
  twoFactorEnabled: false,
  sessionTimeout: 30,
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await prisma.userSettings.findUnique({
      where: { userId: session.user.id },
    });

    // Return settings and uiPreferences at top level for branding page compatibility
    return NextResponse.json({
      settings: settings ?? defaultSettings,
      uiPreferences: settings?.uiPreferences ?? null,
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid settings data', details: parsed.error.format() },
        { status: 400 }
      );
    }

    // Filter out undefined values to avoid Prisma issues
    const data = Object.fromEntries(
      Object.entries(parsed.data).filter(([_key, v]) => v !== undefined)
    );

    const settings = await prisma.userSettings.upsert({
      where: { userId: session.user.id },
      update: data,
      create: {
        userId: session.user.id,
        ...data,
      },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
