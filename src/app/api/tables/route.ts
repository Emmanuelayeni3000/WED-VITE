import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Schema for creating a single table
const createTableSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  number: z.number().int().min(1, 'Table number must be at least 1'),
  label: z.string().optional(),
  capacity: z.number().int().min(1).max(50).default(10),
});

// Schema for bulk generating tables
const generateTablesSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  count: z.number().int().min(1).max(100, 'Maximum 100 tables allowed'),
  capacity: z.number().int().min(1).max(50).default(10),
});

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    if (!eventId) {
      return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
    }

    // Verify event ownership
    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        userId: session.user.id,
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const tables = await prisma.table.findMany({
      where: { eventId },
      include: {
        guests: {
          select: {
            id: true,
            guestName: true,
            rsvpStatus: true,
          },
        },
      },
      orderBy: { number: 'asc' },
    });

    // Add computed fields
    const tablesWithStats = tables.map((table: typeof tables[number]) => ({
      ...table,
      seatedCount: table.guests.length,
      availableSeats: table.capacity - table.guests.length,
      isFull: table.guests.length >= table.capacity,
    }));

    return NextResponse.json({ tables: tablesWithStats }, { status: 200 });
  } catch (error: unknown) {
    console.error('[GET /api/tables] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Check if this is a bulk generate request
    if ('count' in body) {
      const { eventId, count, capacity } = generateTablesSchema.parse(body);

      // Verify event ownership
      const event = await prisma.event.findFirst({
        where: { id: eventId, userId: session.user.id },
      });

      if (!event) {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
      }

      // Get the highest existing table number
      const lastTable = await prisma.table.findFirst({
        where: { eventId },
        orderBy: { number: 'desc' },
      });

      const startNumber = (lastTable?.number ?? 0) + 1;

      // Generate tables
      const tablesToCreate = Array.from({ length: count }, (_, i) => ({
        eventId,
        number: startNumber + i,
        capacity,
      }));

      await prisma.table.createMany({
        data: tablesToCreate,
      });

      // Fetch the created tables
      const tables = await prisma.table.findMany({
        where: { eventId },
        orderBy: { number: 'asc' },
      });

      return NextResponse.json({
        message: `${count} tables created successfully`,
        tables,
      }, { status: 201 });
    }

    // Single table creation
    const { eventId, number, label, capacity } = createTableSchema.parse(body);

    // Verify event ownership
    const event = await prisma.event.findFirst({
      where: { id: eventId, userId: session.user.id },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Check if table number already exists
    const existingTable = await prisma.table.findUnique({
      where: {
        eventId_number: { eventId, number },
      },
    });

    if (existingTable) {
      return NextResponse.json(
        { error: `Table ${number} already exists for this event` },
        { status: 409 }
      );
    }

    const table = await prisma.table.create({
      data: { eventId, number, label: label || null, capacity },
    });

    return NextResponse.json({
      message: 'Table created successfully',
      table,
    }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.issues }, { status: 400 });
    }
    console.error('[POST /api/tables] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
