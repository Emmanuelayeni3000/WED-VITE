import { NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';
import { sendEventEmail } from '@/lib/send-event-email';

// MVP: Companion functionality commented out
// import { randomUUID } from 'crypto';

const inviteInclude = {
  event: true,
  // MVP: Companion functionality commented out
  // companionInvites: true,
} as const;

interface InviteWithRelations {
  id: string;
  guestName: string;
  email: string | null;
  qrCode: string;
  // MVP: Companion functionality commented out
  // guestLimit: number | null;
  // guestCount: number | null;
  rsvpStatus: string | null;
  message: string | null;
  eventId: string;
  event: {
    id: string;
    title: string;
    date: Date;
    location: string;
    description: string | null;
    // MVP: Companion functionality commented out
    // guestLimit: number | null;
    time: string | null;
    userId: string;
    brandPrimary: string | null;
    brandSecondary: string | null;
    brandAccent: string | null;
    brandText: string | null;
    brandBg: string | null;
    paletteName: string | null;
  };
  // MVP: Companion functionality commented out
  // companionInvites: Array<{ id: string; email: string; token: string }>;
}

// MVP: Companion functionality commented out
// type CompanionInviteRecord = { id: string; email: string; token: string };

// type CompanionDelegate = {
//   findMany: (args: unknown) => Promise<CompanionInviteRecord[]>;
//   create: (args: unknown) => Promise<CompanionInviteRecord>;
//   deleteMany: (args: unknown) => Promise<unknown>;
// };

async function findInviteByToken(token: string): Promise<InviteWithRelations | null> {
  let invite = await prisma.invite.findUnique({
    where: { qrCode: token },
    include: inviteInclude,
  });

  if (!invite) {
    invite = await prisma.invite.findFirst({
      where: {
        qrCode: {
          contains: token,
        },
      },
      include: inviteInclude,
    });
  }

  if (!invite) {
    invite = await prisma.invite.findUnique({
      where: { id: token },
      include: inviteInclude,
    });
  }

  return invite as InviteWithRelations | null;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const invite = await findInviteByToken(token);

    if (!invite || !invite.event) {
      return NextResponse.json({ error: 'Invalid invitation token' }, { status: 404 });
    }

    if (invite.event.date < new Date()) {
      return NextResponse.json({ error: 'This event has already passed' }, { status: 400 });
    }

    return NextResponse.json({
      guest: {
        id: invite.id,
        name: invite.guestName,
        email: invite.email,
        rsvpStatus: invite.rsvpStatus,
        invitationToken: invite.qrCode,
        // MVP: Companion functionality commented out
        // guestLimit: invite.guestLimit ?? invite.event.guestLimit ?? undefined,
        // guestCount: invite.guestCount ?? undefined,
        // companionEmails: invite.companionInvites.map((companion) => companion.email),
      },
      event: {
        id: invite.event.id,
        title: invite.event.title,
        date: invite.event.date,
        location: invite.event.location,
        description: invite.event.description,
        // MVP: Companion functionality commented out
        // guestLimit: invite.event.guestLimit,
        brandPrimary: invite.event.brandPrimary,
        brandSecondary: invite.event.brandSecondary,
        brandAccent: invite.event.brandAccent,
        brandText: invite.event.brandText,
        brandBg: invite.event.brandBg,
        paletteName: invite.event.paletteName,
      },
    });
  } catch (error) {
    console.error('Error fetching RSVP details:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();
    // MVP: Companion functionality commented out
    const { response, message } = body as {
      response: 'attending' | 'not-attending';
      // bringingGuests?: 'yes' | 'no';
      // guestCount?: number;
      // guestEmails?: string[];
      message?: string;
    };

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!baseUrl) {
      return NextResponse.json({ error: 'Application URL is not configured.' }, { status: 500 });
    }

    const invite = await findInviteByToken(token);

    if (!invite || !invite.event) {
      return NextResponse.json({ error: 'Invalid invitation token' }, { status: 404 });
    }

    if (invite.event.date < new Date()) {
      return NextResponse.json({ error: 'This event has already passed' }, { status: 400 });
    }

    // MVP: Companion functionality commented out - simplified validation
    // const inviteGuestLimit = invite.guestLimit ?? invite.event.guestLimit ?? 0;
    // const maxAllowedGuests = Math.max(0, inviteGuestLimit);
    // const bringingGuestsSelected = bringingGuests === 'yes';
    // const requestedGuestCount = Math.max(0, guestCount ?? 0);
    // const additionalGuests = bringingGuestsSelected ? requestedGuestCount : 0;

    // if (response === 'attending') {
    //   if (bringingGuestsSelected && maxAllowedGuests === 0) {
    //     return NextResponse.json(
    //       { error: 'This invitation does not include additional guests.' },
    //       { status: 400 }
    //     );
    //   }
    //
    //   if (bringingGuestsSelected && additionalGuests === 0) {
    //     return NextResponse.json(
    //       { error: 'Please select how many guests you will bring.' },
    //       { status: 400 }
    //     );
    //   }
    //
    //   if (additionalGuests > maxAllowedGuests) {
    //     return NextResponse.json(
    //       {
    //         error: `You can bring up to ${maxAllowedGuests} guest${maxAllowedGuests === 1 ? '' : 's'}.`,
    //       },
    //       { status: 400 }
    //     );
    //   }
    // }

    // MVP: Companion functionality commented out
    // const trimmedGuestEmails = bringingGuestsSelected && Array.isArray(guestEmails)
    //   ? guestEmails
    //       .map((email) => (typeof email === 'string' ? email.trim() : ''))
    //       .filter((email) => email.length > 0)
    //   : [];

    // let companionEmailEntries: Array<{ original: string; normalized: string }> = [];

    // if (response === 'attending' && bringingGuestsSelected) {
    //   if (trimmedGuestEmails.length !== additionalGuests) {
    //     return NextResponse.json(
    //       { error: `Please provide exactly ${additionalGuests} guest email${additionalGuests === 1 ? '' : 's'}.` },
    //       { status: 400 }
    //     );
    //   }
    //
    //   const invalidEmails = trimmedGuestEmails.filter(
    //     (email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    //   );
    //
    //   if (invalidEmails.length > 0) {
    //     return NextResponse.json(
    //       {
    //         error: `Invalid guest email${invalidEmails.length === 1 ? '' : 's'} supplied: ${invalidEmails.join(', ')}`,
    //       },
    //       { status: 400 }
    //     );
    //   }
    //
    //   companionEmailEntries = trimmedGuestEmails.map((email) => ({
    //     original: email,
    //     normalized: email.toLowerCase(),
    //   }));
    //
    //   const duplicateEmails = companionEmailEntries.filter(
    //     (entry, index) =>
    //       companionEmailEntries.findIndex((candidate) => candidate.normalized === entry.normalized) !== index
    //   );
    //
    //   if (duplicateEmails.length > 0) {
    //     return NextResponse.json(
    //       {
    //         error: `Duplicate guest email${duplicateEmails.length === 1 ? '' : 's'} supplied: ${duplicateEmails
    //           .map((entry) => entry.original)
    //           .join(', ')}`,
    //       },
    //       { status: 400 }
    //     );
    //   }
    // }

    // MVP: Simplified update without companion logic
    const updatedInvite = await prisma.invite.update({
      where: { id: invite.id },
      data: {
        rsvpStatus: response,
        // MVP: Companion functionality commented out
        // guestCount: response === 'attending' ? additionalGuests : 0,
        message: message ?? null,
        rsvpAt: new Date(),
      },
    });

    // MVP: Companion invite creation commented out
    //   for (const entry of companionEmailEntries) {
    //     const existingCompanion = existingByEmail.get(entry.normalized);
    //
    //     if (existingCompanion) {
    //       emailsToKeep.add(existingCompanion.email);
    //       inviteRecords.push({ originalEmail: entry.original, token: existingCompanion.token });
    //       continue;
    //     }
    //
    //     const createdCompanion = await companionDelegate.create({
    //       data: {
    //         inviteId: invite.id,
    //         email: entry.normalized,
    //         token: randomUUID(),
    //       },
    //     });
    //
    //     emailsToKeep.add(createdCompanion.email);
    //     inviteRecords.push({ originalEmail: entry.original, token: createdCompanion.token });
    //   }
    //
    //   const companionsToDelete = existingCompanions.filter(
    //     (companion) => !emailsToKeep.has(companion.email)
    //   );
    //
    //   if (companionsToDelete.length > 0) {
    //     await companionDelegate.deleteMany({
    //       where: {
    //         id: {
    //           in: companionsToDelete.map((companion) => companion.id),
    //         },
    //       },
    //     });
    //   }
    //
    //   return { updatedInvite: updated, companionInvites: inviteRecords };
    // });

    if (invite.email) {
      await sendEventEmail({
        type: 'rsvp-confirmation',
        to: invite.email,
        subject: `RSVP Confirmation - ${invite.event.title}`,
        baseUrl,
        branding: {
          primary: invite.event.brandPrimary,
          secondary: invite.event.brandSecondary,
          accent: invite.event.brandAccent,
          text: invite.event.brandText,
          background: invite.event.brandBg,
        },
        data: {
          guestName: invite.guestName,
          eventTitle: invite.event.title,
          eventDate: new Date(invite.event.date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          eventLocation: invite.event.location,
          response,
          // MVP: Companion functionality commented out
          // additionalGuests,
        },
      });
    }

    // MVP: Companion invite emails commented out
    // if (response === 'attending' && companionInvites.length > 0) {
    //   const eventDateFormatted = new Date(invite.event.date).toLocaleDateString('en-US', {
    //     weekday: 'long',
    //     year: 'numeric',
    //     month: 'long',
    //     day: 'numeric',
    //   });
    //
    //   await Promise.all(
    //     companionInvites.map(({ originalEmail, token }) =>
    //       sendEventEmail({
    //         type: 'companion-invite',
    //         to: originalEmail,
    //         subject: `${invite.guestName} invited you to ${invite.event.title}`,
    //         baseUrl,
    //         data: {
    //           guestName: invite.guestName,
    //           primaryGuestName: invite.guestName,
    //           eventTitle: invite.event.title,
    //           eventDate: eventDateFormatted,
    //           eventLocation: invite.event.location,
    //           eventTime: invite.event.time ?? '',
    //           message: message || '',
    //           companionInviteLink: `${baseUrl}/invitation/companion/${token}`,
    //         },
    //       })
    //     )
    //   );
    // }

    const eventOwner = await prisma.user.findUnique({
      where: { id: invite.event.userId },
    });

    if (eventOwner?.email) {
      await sendEventEmail({
        type: 'rsvp-notification',
        to: eventOwner.email,
        subject: `New RSVP Response - ${invite.event.title}`,
        baseUrl,
        branding: {
          primary: invite.event.brandPrimary,
          secondary: invite.event.brandSecondary,
          accent: invite.event.brandAccent,
          text: invite.event.brandText,
          background: invite.event.brandBg,
        },
        data: {
          guestName: invite.guestName,
          eventTitle: invite.event.title,
          response,
          // MVP: Companion functionality disabled - just count as 1 guest
          guestCount: response === 'attending' ? 1 : 0,
          message: message ?? '',
        },
      });
    }

    return NextResponse.json({
      message: 'RSVP submitted successfully',
      guest: updatedInvite,
    });
  } catch (error) {
    console.error('Error processing RSVP:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}