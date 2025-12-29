import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Schema for auto-assign request
const autoAssignSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  onlyAttending: z.boolean().default(true), // Only assign guests who RSVP'd attending
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { eventId, onlyAttending } = autoAssignSchema.parse(body);

    // Verify event ownership
    const event = await prisma.event.findFirst({
      where: { id: eventId, userId: session.user.id },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Get unassigned guests
    const unassignedGuests = await prisma.invite.findMany({
      where: {
        eventId,
        tableId: null,
        ...(onlyAttending && {
          rsvpStatus: { in: ['attending', 'accepted', 'CONFIRMED'] },
        }),
      },
      orderBy: { createdAt: 'asc' },
    });

    if (unassignedGuests.length === 0) {
      return NextResponse.json({
        message: 'No unassigned guests to assign',
        assigned: 0,
      }, { status: 200 });
    }

    // Get all tables with their current occupancy, ordered by number
    const tables = await prisma.table.findMany({
      where: { eventId },
      include: { _count: { select: { guests: true } } },
      orderBy: { number: 'asc' },
    });

    if (tables.length === 0) {
      return NextResponse.json({
        error: 'No tables found for this event. Please create tables first.',
      }, { status: 400 });
    }

    // Calculate available space per table
    const tablesWithSpace = tables.map((table: typeof tables[number]) => ({
      ...table,
      availableSeats: table.capacity - table._count.guests,
    }));

    // Assign guests to tables
    let assignedCount = 0;
    const assignments: { guestId: string; tableId: string }[] = [];

    for (const guest of unassignedGuests) {
      // Find the first table with available space
      const tableWithSpace = tablesWithSpace.find((t: typeof tablesWithSpace[number]) => t.availableSeats > 0);

      if (!tableWithSpace) {
        // No more space available
        break;
      }

      assignments.push({ guestId: guest.id, tableId: tableWithSpace.id });
      tableWithSpace.availableSeats--;
      assignedCount++;
    }

    // Perform bulk update
    if (assignments.length > 0) {
      await prisma.$transaction(
        assignments.map(({ guestId, tableId }) =>
          prisma.invite.update({
            where: { id: guestId },
            data: { tableId },
          })
        )
      );
    }

    const unassignedRemaining = unassignedGuests.length - assignedCount;

    return NextResponse.json({
      message: `${assignedCount} guests assigned to tables`,
      assigned: assignedCount,
      remaining: unassignedRemaining,
      ...(unassignedRemaining > 0 && {
        warning: `${unassignedRemaining} guests could not be assigned (tables full)`,
      }),
    }, { status: 200 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.issues }, { status: 400 });
    }
    console.error('[POST /api/tables/auto-assign] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
