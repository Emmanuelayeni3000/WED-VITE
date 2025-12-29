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

    const { id: eventId } = await params; // This is the event ID

    // Fetch the event and its invites
    const event = await prisma.event.findUnique({
      where: {
        id: eventId,
        userId: session.user.id, // Ensure user owns the event
      },
      include: {
        invites: true, // Include all invites for this event
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found or unauthorized' }, { status: 404 });
    }

    if (event.invites.length === 0) {
      return NextResponse.json({ error: 'No guests have been added to this event yet. Please add guests before sending invitations.' }, { status: 400 });
    }

    // Format event details
    const eventDate = format(new Date(event.date), 'EEEE, MMMM d, yyyy');
    const eventTime = event.time || '12:00 PM';
    const rsvpDate = format(addDays(new Date(event.date), -7), 'MMMM d, yyyy');

    let sentCount = 0;
    let failedCount = 0;
    const failedEmails: { email: string; error: string }[] = [];

    for (const invite of event.invites) {
      if (!invite.email) {
        failedCount++;
        failedEmails.push({ email: invite.guestName || 'Unknown Guest', error: 'No email provided' });
        continue;
      }

      try {
        const token = invite.qrCode?.includes('/')
          ? invite.qrCode.split('/').filter(Boolean).pop() || invite.id
          : invite.qrCode ?? invite.id;
        const rsvpLink = `${process.env.NEXT_PUBLIC_APP_URL}/rsvp/${token}`;

        // Send email using the template system
        await sendEventEmail({
          type: 'invitation',
          to: invite.email,
          subject: `Your Invitation to ${event.title}`,
          baseUrl: process.env.NEXT_PUBLIC_APP_URL || '',
          branding: resolveEventBranding(event),
          data: {
            guestName: invite.guestName,
            eventTitle: event.title,
            eventType: event.type || 'other',
            eventDate,
            eventTime,
            eventLocation: event.location,
            ...(event.description && { eventDescription: event.description }),
            ...(event.dressCode && { eventDressCode: event.dressCode }),
            rsvpLink,
            rsvpDate,
          },
        });

        await prisma.invite.update({
          where: { id: invite.id },
          data: { sentAt: new Date() },
        });
        sentCount++;
      } catch (emailError: unknown) {
        failedCount++;
        const errorMessage = emailError instanceof Error ? emailError.message : 'An unexpected error occurred during email sending.';
        failedEmails.push({ email: invite.email, error: errorMessage });
        console.error(`Failed to send email to ${invite.email}:`, emailError);
      }
    }

    return NextResponse.json({
      message: `Invitations sent: ${sentCount}, Failed: ${failedCount}`,
      sentCount,
      failedCount,
      failedEmails,
    }, { status: 200 });
  } catch (error: unknown) {
    console.error('Bulk send invitation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}