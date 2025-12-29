import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendEventEmail } from '@/lib/send-event-email';
import { resolveEventBranding } from '@/lib/resolve-event-branding';
import { format, addDays } from 'date-fns';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params; // This is the invite ID

    // Fetch the invite details
    const invite = await prisma.invite.findUnique({
      where: {
        id,
        event: { // Ensure user owns the event associated with the invite
          userId: session.user.id,
        },
      },
      include: {
        event: true, // Include event details for the email
      },
    });

    if (!invite) {
      return NextResponse.json({ error: 'Invitation not found or unauthorized' }, { status: 404 });
    }

    if (!invite.email) {
      return NextResponse.json({ error: 'Guest email not provided for this invitation' }, { status: 400 });
    }

    // Build RSVP link
    const rsvpLink = `${process.env.NEXT_PUBLIC_APP_URL}/rsvp/${invite.qrCode}`;

    // Format event details
    const eventDate = format(new Date(invite.event.date), 'EEEE, MMMM d, yyyy');
    const eventTime = invite.event.time || '12:00 PM';
    const rsvpDate = format(addDays(new Date(invite.event.date), -7), 'MMMM d, yyyy');

    // Send email using the template system
    await sendEventEmail({
      type: 'invitation',
      to: invite.email,
      subject: `Your Invitation to ${invite.event.title}`,
      baseUrl: process.env.NEXT_PUBLIC_APP_URL || '',
      branding: resolveEventBranding(invite.event),
      data: {
        guestName: invite.guestName,
        eventTitle: invite.event.title,
        eventType: invite.event.type || 'other',
        eventDate,
        eventTime,
        eventLocation: invite.event.location,
        ...(invite.event.description && { eventDescription: invite.event.description }),
        ...(invite.event.dressCode && { eventDressCode: invite.event.dressCode }),
        rsvpLink,
        rsvpDate,
      },
    });

    // Update invite status (e.g., sentAt timestamp)
    await prisma.invite.update({
      where: { id: invite.id },
      data: { sentAt: new Date() },
    });

    return NextResponse.json({ message: 'Invitation sent successfully' }, { status: 200 });
  } catch (error: unknown) {
    console.error('Send invitation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}