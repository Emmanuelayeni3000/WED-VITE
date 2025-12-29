import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

const brandingSchema = z.object({
  brandPrimary: z.string().regex(hexColorRegex, 'Invalid hex color').optional().nullable(),
  brandSecondary: z.string().regex(hexColorRegex, 'Invalid hex color').optional().nullable(),
  brandAccent: z.string().regex(hexColorRegex, 'Invalid hex color').optional().nullable(),
  brandText: z.string().regex(hexColorRegex, 'Invalid hex color').optional().nullable(),
  brandBg: z.string().regex(hexColorRegex, 'Invalid hex color').optional().nullable(),
  paletteName: z.string().max(50).optional().nullable(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const event = await prisma.event.findUnique({
      where: { id },
      select: {
        id: true,
        brandPrimary: true,
        brandSecondary: true,
        brandAccent: true,
        brandText: true,
        brandBg: true,
        paletteName: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json({ branding: event });
  } catch (error) {
    console.error('Error fetching branding:', error);
    return NextResponse.json(
      { error: 'Failed to fetch branding' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const event = await prisma.event.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const body = await req.json();
    console.log(`[API Branding PUT] User ${session.user.email} (${session.user.id}) updating event ${id}`);
    console.log("[API Branding PUT] Received body:", JSON.stringify(body, null, 2));

    const parsed = brandingSchema.safeParse(body);

    if (!parsed.success) {
      console.error("[API Branding PUT] Validation failed:", parsed.error);
      return NextResponse.json(
        { error: 'Invalid branding data', details: parsed.error.format() },
        { status: 400 }
      );
    }

    // Filter out undefined values to avoid Prisma issues
    const data = Object.fromEntries(
      Object.entries(parsed.data).filter(([_key, v]) => v !== undefined)
    );

    console.log("[API Branding PUT] Filtering undefined values. Final update data:", JSON.stringify(data, null, 2));

    const updated = await prisma.event.update({
      where: { id },
      data,
      select: {
        id: true,
        brandPrimary: true,
        brandSecondary: true,
        brandAccent: true,
        brandText: true,
        brandBg: true,
        paletteName: true,
      },
    });

    console.log("[API Branding PUT] DB Update success. New state:", JSON.stringify(updated, null, 2));

    return NextResponse.json({ branding: updated });
  } catch (error) {
    console.error('Error updating branding:', error);
    return NextResponse.json(
      { error: 'Failed to update branding' },
      { status: 500 }
    );
  }
}
