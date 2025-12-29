import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Schema for updating a table
const updateTableSchema = z.object({
  number: z.number().int().min(1).optional(),
  label: z.string().nullable().optional(),
  capacity: z.number().int().min(1).max(50).optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const table = await prisma.table.findUnique({
      where: { id },
      include: {
        event: { select: { userId: true, title: true } },
        guests: {
          select: {
            id: true,
            guestName: true,
            email: true,
            rsvpStatus: true,
          },
        },
      },
    });

    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    // Verify ownership
    if (table.event.userId !== session.user.id) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    return NextResponse.json({
      table: {
        ...table,
        seatedCount: table.guests.length,
        availableSeats: table.capacity - table.guests.length,
        isFull: table.guests.length >= table.capacity,
      },
    }, { status: 200 });
  } catch (error: unknown) {
    console.error('[GET /api/tables/[id]] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateTableSchema.parse(body);

    // Fetch table with event to verify ownership
    const existingTable = await prisma.table.findUnique({
      where: { id },
      include: { event: { select: { userId: true } } },
    });

    if (!existingTable || existingTable.event.userId !== session.user.id) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    // If changing the number, check it doesn't conflict
    if (validatedData.number && validatedData.number !== existingTable.number) {
      const conflictingTable = await prisma.table.findUnique({
        where: {
          eventId_number: {
            eventId: existingTable.eventId,
            number: validatedData.number,
          },
        },
      });

      if (conflictingTable) {
        return NextResponse.json(
          { error: `Table ${validatedData.number} already exists for this event` },
          { status: 409 }
        );
      }
    }

    // Check capacity isn't less than current guest count
    if (validatedData.capacity !== undefined) {
      const guestCount = await prisma.invite.count({
        where: { tableId: id },
      });

      if (validatedData.capacity < guestCount) {
        return NextResponse.json(
          { error: `Cannot reduce capacity below ${guestCount} (current guest count)` },
          { status: 400 }
        );
      }
    }

    const updatedTable = await prisma.table.update({
      where: { id },
      data: {
        ...(validatedData.number !== undefined && { number: validatedData.number }),
        ...(validatedData.label !== undefined && { label: validatedData.label }),
        ...(validatedData.capacity !== undefined && { capacity: validatedData.capacity }),
      },
      include: {
        guests: {
          select: {
            id: true,
            guestName: true,
            rsvpStatus: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: 'Table updated successfully',
      table: {
        ...updatedTable,
        seatedCount: updatedTable.guests.length,
        availableSeats: updatedTable.capacity - updatedTable.guests.length,
        isFull: updatedTable.guests.length >= updatedTable.capacity,
      },
    }, { status: 200 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.issues }, { status: 400 });
    }
    console.error('[PUT /api/tables/[id]] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Fetch table with event to verify ownership
    const table = await prisma.table.findUnique({
      where: { id },
      include: { event: { select: { userId: true } } },
    });

    if (!table || table.event.userId !== session.user.id) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    // Delete will automatically set tableId to null for assigned guests (onDelete: SetNull)
    await prisma.table.delete({ where: { id } });

    return NextResponse.json({ message: 'Table deleted successfully' }, { status: 200 });
  } catch (error: unknown) {
    console.error('[DELETE /api/tables/[id]] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
