import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Schema for bulk assign request
const bulkAssignSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  tableId: z.string().min(1, 'Table ID is required'),
  guestIds: z.array(z.string()).min(1, 'At least one guest ID is required'),
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { eventId, tableId, guestIds } = bulkAssignSchema.parse(body);

    // Verify event ownership
    const event = await prisma.event.findFirst({
      where: { id: eventId, userId: session.user.id },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Verify table ownership and get capacity info
    const table = await prisma.table.findFirst({
      where: { id: tableId, eventId },
      include: { _count: { select: { guests: true } } },
    });

    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    // Check if we have enough capacity
    const currentOccupancy = table._count.guests;
    const availableSeats = table.capacity - currentOccupancy;

    // Get the guests that are not already at this table
    const guests = await prisma.invite.findMany({
      where: {
        id: { in: guestIds },
        eventId,
        OR: [
          { tableId: null },
          { tableId: { not: tableId } },
        ],
      },
    });

    if (guests.length > availableSeats) {
      return NextResponse.json({
        error: `Not enough seats. Table ${table.number} has ${availableSeats} available seats, but ${guests.length} guests selected.`,
      }, { status: 400 });
    }

    // Bulk update
    await prisma.invite.updateMany({
      where: {
        id: { in: guests.map((g: typeof guests[number]) => g.id) },
        eventId,
      },
      data: { tableId },
    });

    return NextResponse.json({
      message: `${guests.length} guests assigned to Table ${table.number}`,
      assigned: guests.length,
      table: {
        id: table.id,
        number: table.number,
        label: table.label,
        newOccupancy: currentOccupancy + guests.length,
        capacity: table.capacity,
      },
    }, { status: 200 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.issues }, { status: 400 });
    }
    console.error('[POST /api/tables/bulk-assign] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
