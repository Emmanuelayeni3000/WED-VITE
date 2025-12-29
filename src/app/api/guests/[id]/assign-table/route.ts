import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Schema for assigning a guest to a table
const assignTableSchema = z.object({
  tableId: z.string().nullable(), // null to unassign
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: guestId } = await params;
    const body = await request.json();
    const { tableId } = assignTableSchema.parse(body);

    // Fetch guest with event to verify ownership
    const guest = await prisma.invite.findUnique({
      where: { id: guestId },
      include: { event: { select: { userId: true, id: true } } },
    });

    if (!guest || guest.event.userId !== session.user.id) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    // If assigning to a table (not unassigning)
    if (tableId) {
      const table = await prisma.table.findUnique({
        where: { id: tableId },
        include: {
          event: { select: { userId: true, id: true } },
          _count: { select: { guests: true } },
        },
      });

      if (!table || table.event.userId !== session.user.id) {
        return NextResponse.json({ error: 'Table not found' }, { status: 404 });
      }

      // Verify table belongs to the same event as the guest
      if (table.eventId !== guest.eventId) {
        return NextResponse.json(
          { error: 'Table does not belong to the same event as the guest' },
          { status: 400 }
        );
      }

      // Check table capacity (unless guest is already at this table)
      if (guest.tableId !== tableId && table._count.guests >= table.capacity) {
        return NextResponse.json(
          { error: `Table ${table.number} is full (${table.capacity} seats)` },
          { status: 400 }
        );
      }
    }

    // Update the guest's table assignment
    const updatedGuest = await prisma.invite.update({
      where: { id: guestId },
      data: { tableId },
      include: {
        table: {
          select: {
            id: true,
            number: true,
            label: true,
            capacity: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: tableId ? 'Guest assigned to table successfully' : 'Guest unassigned from table',
      guest: {
        id: updatedGuest.id,
        guestName: updatedGuest.guestName,
        tableId: updatedGuest.tableId,
        table: updatedGuest.table,
      },
    }, { status: 200 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.issues }, { status: 400 });
    }
    console.error('[PUT /api/guests/[id]/assign-table] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
