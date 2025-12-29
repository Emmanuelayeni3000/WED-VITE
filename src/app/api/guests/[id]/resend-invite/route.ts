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

    const { id } = await params;
    const body = await request.json();
    const { baseUrl } = body;

    // Fetch the guest and verify ownership
    const guest = await prisma.invite.findFirst({
      where: {
        id,
        event: {
          userId: session.user.id,
        },
      },
      include: {
        event: true,
      },
    });

    if (!guest) {
      return NextResponse.json({ error: 'Guest not found or unauthorized' }, { status: 404 });
    }

    if (!guest.email) {
      return NextResponse.json({ error: 'Guest does not have an email address' }, { status: 400 });
    }

    // Create RSVP link using guest token
    const token = guest.qrCode?.includes('/')
      ? guest.qrCode.split('/').filter(Boolean).pop() || guest.id
      : guest.qrCode ?? guest.id;
    const rsvpLink = `${baseUrl || process.env.NEXT_PUBLIC_APP_URL}/rsvp/${token}`;

    // Format event details
    const eventDate = format(new Date(guest.event.date), 'EEEE, MMMM d, yyyy');
    const eventTime = guest.event.time || '12:00 PM';
    const rsvpDate = format(addDays(new Date(guest.event.date), -7), 'MMMM d, yyyy');

    // Send email using the template system
    await sendEventEmail({
      type: 'invitation',
      to: guest.email,
      subject: `You're Invited to ${guest.event.title}`,
      baseUrl: baseUrl || process.env.NEXT_PUBLIC_APP_URL || '',
      branding: resolveEventBranding(guest.event),
      data: {
        guestName: guest.guestName,
        eventTitle: guest.event.title,
        eventType: guest.event.type || 'other',
        eventDate,
        eventTime,
        eventLocation: guest.event.location,
        ...(guest.event.description && { eventDescription: guest.event.description }),
        ...(guest.event.dressCode && { eventDressCode: guest.event.dressCode }),
        rsvpLink,
        rsvpDate,
      },
    });

    // Update the sentAt timestamp
    await prisma.invite.update({
      where: { id: guest.id },
      data: { sentAt: new Date() },
    });

    return NextResponse.json({ message: 'Invitation sent successfully' }, { status: 200 });
  } catch (error: unknown) {
    console.error('Send invitation error:', error);
    return NextResponse.json({ error: 'Failed to send invitation' }, { status: 500 });
  }
}