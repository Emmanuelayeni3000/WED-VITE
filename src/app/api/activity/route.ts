import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface ActivityItem {
    id: string;
    type: 'rsvp' | 'invitation_sent' | 'reminder_sent' | 'event_created';
    title: string;
    description: string;
    eventTitle: string;
    guestName?: string;
    status?: string;
    createdAt: Date;
}

// GET /api/activity - Get all user activities with pagination
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const type = searchParams.get('type'); // Filter by type

        const userId = session.user.id;

        // Fetch RSVPs (guests who responded)
        const rsvps = await prisma.invite.findMany({
            where: {
                event: { userId },
                rsvpAt: { not: null },
            },
            orderBy: { rsvpAt: 'desc' },
            take: 50,
            select: {
                id: true,
                guestName: true,
                rsvpStatus: true,
                rsvpAt: true,
                event: {
                    select: { title: true },
                },
            },
        });

        // Fetch sent invitations
        const sentInvites = await prisma.invite.findMany({
            where: {
                event: { userId },
                sentAt: { not: null },
            },
            orderBy: { sentAt: 'desc' },
            take: 50,
            select: {
                id: true,
                guestName: true,
                sentAt: true,
                event: {
                    select: { title: true },
                },
            },
        });

        // Fetch reminders sent
        const reminders = await prisma.reminder.findMany({
            where: {
                event: { userId },
            },
            orderBy: { sentAt: 'desc' },
            take: 50,
            select: {
                id: true,
                type: true,
                sentAt: true,
                invite: {
                    select: { guestName: true },
                },
                event: {
                    select: { title: true },
                },
            },
        });

        // Fetch recently created events
        const events = await prisma.event.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 20,
            select: {
                id: true,
                title: true,
                createdAt: true,
            },
        });

        // Combine all activities
        const activities: ActivityItem[] = [];

        // Add RSVPs
        rsvps.forEach((rsvp) => {
            activities.push({
                id: `rsvp-${rsvp.id}`,
                type: 'rsvp',
                title: rsvp.rsvpStatus === 'accepted' ? 'RSVP Accepted' : rsvp.rsvpStatus === 'declined' ? 'RSVP Declined' : 'RSVP Response',
                description: `${rsvp.guestName} ${rsvp.rsvpStatus === 'accepted' ? 'accepted the invitation' : rsvp.rsvpStatus === 'declined' ? 'declined the invitation' : 'responded'}`,
                eventTitle: rsvp.event.title,
                guestName: rsvp.guestName,
                status: rsvp.rsvpStatus || 'pending',
                createdAt: rsvp.rsvpAt!,
            });
        });

        // Add sent invitations
        sentInvites.forEach((invite) => {
            activities.push({
                id: `invite-${invite.id}`,
                type: 'invitation_sent',
                title: 'Invitation Sent',
                description: `Invitation sent to ${invite.guestName}`,
                eventTitle: invite.event.title,
                guestName: invite.guestName,
                createdAt: invite.sentAt!,
            });
        });

        // Add reminders
        reminders.forEach((reminder) => {
            activities.push({
                id: `reminder-${reminder.id}`,
                type: 'reminder_sent',
                title: 'Reminder Sent',
                description: `${reminder.type} reminder sent to ${reminder.invite.guestName}`,
                eventTitle: reminder.event.title,
                guestName: reminder.invite.guestName,
                createdAt: reminder.sentAt,
            });
        });

        // Add event creation
        events.forEach((event) => {
            activities.push({
                id: `event-${event.id}`,
                type: 'event_created',
                title: 'Event Created',
                description: `Created event "${event.title}"`,
                eventTitle: event.title,
                createdAt: event.createdAt,
            });
        });

        // Filter by type if specified
        let filteredActivities = activities;
        if (type && type !== 'all') {
            filteredActivities = activities.filter((a) => a.type === type);
        }

        // Sort by date (newest first)
        filteredActivities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        // Paginate
        const total = filteredActivities.length;
        const startIndex = (page - 1) * limit;
        const paginatedActivities = filteredActivities.slice(startIndex, startIndex + limit);

        return NextResponse.json({
            activities: paginatedActivities,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Error fetching activities:', error);
        return NextResponse.json(
            { error: 'Failed to fetch activities' },
            { status: 500 }
        );
    }
}
