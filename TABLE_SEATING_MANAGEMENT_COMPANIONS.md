# Table & Seating Management — Implementation Guide

This document outlines a comprehensive plan to implement a table/seating management system for ELIVRA, allowing event managers to assign guests (including companion/plus-one guests) to tables, handle no-shows dynamically, and optimize seating arrangements.

---

## Table of Contents
1. [Overview & Goals](#overview--goals)
2. [Key Challenges](#key-challenges)
3. [Data Models](#data-models)
4. [Seating Assignment Logic](#seating-assignment-logic)
5. [No-Show & Empty Seat Management](#no-show--empty-seat-management)
6. [API Routes](#api-routes)
7. [UI Implementation](#ui-implementation)
8. [Real-Time Check-In System](#real-time-check-in-system)
9. [Reporting & Analytics](#reporting--analytics)
10. [Implementation Checklist](#implementation-checklist)

---

## Overview & Goals

### Primary Objectives
- Allow event managers to create and configure tables with capacities
- Enable assignment of primary guests AND their companions to tables
- Handle dynamic seating when companions haven't RSVP'd or don't show up
- Provide real-time check-in to track actual attendance vs. expected
- Optimize table utilization by reassigning empty seats

### Key Features
- **Table Management**: Create, edit, delete tables with names and capacities
- **Drag-and-Drop Seating**: Visual seating chart for easy assignment
- **Group Seating**: Keep primary guest and companions together (or split if needed)
- **Provisional Assignments**: Assign seats before RSVP confirmation
- **Check-In System**: Track actual arrivals and trigger seat reallocation
- **Waitlist Management**: Fill empty seats from a waitlist
- **Seating Reports**: Export seating charts and table lists

---

## Key Challenges

### Challenge 1: Companion Guests Without Full Details
**Problem**: When an invitee is allowed to bring guests (via `guestLimit`), they may:
- Not provide companion names/emails until RSVP
- Only provide a count (e.g., "bringing 2 guests") without names
- Change their mind about bringing guests

**Solution**: 
- Create **placeholder seat assignments** based on `guestLimit`
- Upgrade placeholders to named assignments when companion details are provided
- Track assignment type: `primary` | `companion_named` | `companion_placeholder`

### Challenge 2: No-Shows Leaving Empty Seats
**Problem**: Reserved seats go unused when guests don't arrive, wasting table space.

**Solution**: Implement a **check-in based reallocation system**:
1. Set a **check-in deadline** (e.g., 30 min after event start)
2. After deadline, unoccupied seats become available for reassignment
3. Auto-notify waitlisted guests or show available seats in real-time
4. Allow manual seat release by event manager

### Challenge 3: Last-Minute RSVP Changes
**Problem**: Guests change their `guestCount` after seating is arranged.

**Solution**:
- Lock seating assignments after a configurable deadline
- Notify event manager of RSVP changes that affect seating
- Provide "pending review" queue for seating conflicts

---

## Data Models

### Prisma Schema Additions

```prisma
// Add to prisma/schema.prisma

model Table {
  id        String   @id @default(uuid())
  eventId   String
  name      String   // e.g., "Table 1", "Head Table", "Family Table"
  capacity  Int      // Maximum seats at this table
  tableType String   @default("round") // "round" | "rectangular" | "banquet" | "custom"
  position  Json?    // { x: number, y: number } for visual seating chart
  notes     String?  // Special notes (e.g., "Near stage", "Wheelchair accessible")
  sortOrder Int      @default(0) // For manual ordering
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  event       Event            @relation(fields: [eventId], references: [id], onDelete: Cascade)
  assignments SeatAssignment[]

  @@unique([eventId, name]) // No duplicate table names per event
  @@index([eventId])
  @@map("tables")
}

model SeatAssignment {
  id              String    @id @default(uuid())
  tableId         String
  inviteId        String?   // Primary guest invite (null for manual additions)
  companionInviteId String? // If this is a companion guest
  
  // Assignment details
  seatNumber      Int?      // Optional specific seat number (1, 2, 3...)
  assignmentType  String    // "primary" | "companion_named" | "companion_placeholder" | "manual"
  guestName       String    // Denormalized for display (can be "Guest of [Primary]" for placeholders)
  
  // Status tracking
  status          String    @default("assigned") // "assigned" | "checked_in" | "no_show" | "released" | "waitlist"
  checkedInAt     DateTime?
  releasedAt      DateTime?
  
  // For placeholder companions
  placeholderIndex Int?     // If this is placeholder #1, #2, etc. for unnamed companions
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  // Relations
  table           Table            @relation(fields: [tableId], references: [id], onDelete: Cascade)
  invite          Invite?          @relation(fields: [inviteId], references: [id], onDelete: SetNull)
  companionInvite CompanionInvite? @relation(fields: [companionInviteId], references: [id], onDelete: SetNull)

  @@index([tableId])
  @@index([inviteId])
  @@index([companionInviteId])
  @@index([status])
  @@map("seat_assignments")
}

model SeatingWaitlist {
  id        String   @id @default(uuid())
  eventId   String
  inviteId  String?  // For existing invite
  guestName String   // Name (for manual additions)
  email     String?
  partySize Int      @default(1) // How many seats they need together
  priority  Int      @default(0) // Higher = higher priority
  notes     String?
  status    String   @default("waiting") // "waiting" | "assigned" | "declined" | "expired"
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  event  Event   @relation(fields: [eventId], references: [id], onDelete: Cascade)
  invite Invite? @relation(fields: [inviteId], references: [id], onDelete: SetNull)

  @@index([eventId])
  @@index([status])
  @@map("seating_waitlist")
}
```

### Update Existing Models

```prisma
// Update Event model - add these fields
model Event {
  // ... existing fields ...
  
  // Seating configuration
  seatingEnabled      Boolean   @default(false)
  seatingLockDate     DateTime? // After this date, auto-assignment is disabled
  checkInDeadlineMin  Int?      @default(30) // Minutes after event start for check-in deadline
  autoReleaseSeats    Boolean   @default(false) // Auto-release no-show seats after deadline
  
  // Relations (add these)
  tables          Table[]
  seatingWaitlist SeatingWaitlist[]
  
  // ... rest of existing fields ...
}

// Update Invite model - add relation
model Invite {
  // ... existing fields ...
  
  // Add relation to seat assignments
  seatAssignments SeatAssignment[]
  waitlistEntries SeatingWaitlist[]
  
  // ... rest of existing fields ...
}

// Update CompanionInvite model - add relation
model CompanionInvite {
  // ... existing fields ...
  
  // Add relation to seat assignment
  seatAssignment SeatAssignment?
  
  // ... rest of existing fields ...
}
```

### Entity Relationship Diagram

```
Event
 ├── Table (1:N)
 │    └── SeatAssignment (1:N)
 │         ├── Invite (N:1, optional)
 │         └── CompanionInvite (N:1, optional)
 │
 ├── Invite (1:N)
 │    ├── CompanionInvite (1:N)
 │    └── SeatAssignment (1:N)
 │
 └── SeatingWaitlist (1:N)
      └── Invite (N:1, optional)
```

---

## Seating Assignment Logic

### Assignment Types

| Type | Description | Example |
|------|-------------|---------|
| `primary` | The main invited guest | "John Smith" |
| `companion_named` | A companion with known details | "Jane Smith" (John's +1) |
| `companion_placeholder` | Unnamed companion seat reserved | "Guest of John Smith" |
| `manual` | Manually added guest (not in invite system) | Walk-in, last-minute addition |

### Assignment Flow

```
1. Guest is invited with guestLimit = 2
   └── No seat assignments yet

2. Event manager enables seating for event
   └── Tables are created

3. Event manager assigns John Smith to Table 5
   └── Creates SeatAssignment:
       - inviteId: john's invite
       - assignmentType: "primary"
       - guestName: "John Smith"
       - status: "assigned"

4. Option A: Manager also reserves seats for John's potential companions
   └── Creates 2 more SeatAssignments:
       - assignmentType: "companion_placeholder"
       - guestName: "Guest of John Smith"
       - placeholderIndex: 1, 2

5. John RSVPs with guestCount: 1, provides companion email
   └── System:
       a. Creates CompanionInvite record
       b. Upgrades placeholder #1 to "companion_named"
       c. Releases placeholder #2 (or keeps as buffer)

6. Event day: Check-in begins
   └── Each guest is checked in:
       - status: "assigned" → "checked_in"
       - checkedInAt: timestamp

7. Check-in deadline passes
   └── Unchecked guests:
       - status: "assigned" → "no_show"
       - Auto-release if autoReleaseSeats enabled
       - Waitlist guests notified
```

### Smart Assignment Algorithm

```typescript
// lib/seating/assign-guest.ts

interface AssignmentOptions {
  inviteId: string;
  tableId: string;
  includeCompanions: boolean; // Assign companion placeholders
  seatNumbers?: number[];     // Specific seats (optional)
}

async function assignGuestToTable(options: AssignmentOptions) {
  const invite = await prisma.invite.findUnique({
    where: { id: options.inviteId },
    include: { companionInvites: true, event: true }
  });

  // Calculate total seats needed
  const confirmedCompanions = invite.companionInvites.length;
  const placeholdersNeeded = options.includeCompanions 
    ? Math.max(0, (invite.guestLimit ?? 0) - confirmedCompanions)
    : 0;

  const totalSeats = 1 + confirmedCompanions + placeholdersNeeded;

  // Check table capacity
  const table = await prisma.table.findUnique({
    where: { id: options.tableId },
    include: { 
      assignments: { where: { status: { not: 'released' } } } 
    }
  });

  const availableSeats = table.capacity - table.assignments.length;
  if (availableSeats < totalSeats) {
    throw new Error(`Not enough seats. Need ${totalSeats}, have ${availableSeats}`);
  }

  // Create assignments in transaction
  return prisma.$transaction(async (tx) => {
    const assignments = [];

    // 1. Primary guest
    assignments.push(await tx.seatAssignment.create({
      data: {
        tableId: options.tableId,
        inviteId: invite.id,
        assignmentType: 'primary',
        guestName: invite.guestName,
        seatNumber: options.seatNumbers?.[0],
        status: 'assigned'
      }
    }));

    // 2. Named companions
    for (let i = 0; i < confirmedCompanions; i++) {
      const companion = invite.companionInvites[i];
      assignments.push(await tx.seatAssignment.create({
        data: {
          tableId: options.tableId,
          inviteId: invite.id,
          companionInviteId: companion.id,
          assignmentType: 'companion_named',
          guestName: companion.name ?? companion.email,
          seatNumber: options.seatNumbers?.[i + 1],
          status: 'assigned'
        }
      }));
    }

    // 3. Placeholder companions
    for (let i = 0; i < placeholdersNeeded; i++) {
      assignments.push(await tx.seatAssignment.create({
        data: {
          tableId: options.tableId,
          inviteId: invite.id,
          assignmentType: 'companion_placeholder',
          guestName: `Guest of ${invite.guestName}`,
          placeholderIndex: i + 1,
          seatNumber: options.seatNumbers?.[1 + confirmedCompanions + i],
          status: 'assigned'
        }
      }));
    }

    return assignments;
  });
}
```

---

## No-Show & Empty Seat Management

### Status Lifecycle

```
                 ┌──────────────────────────────────────────────┐
                 │                                              │
                 v                                              │
assigned ──> checked_in                                         │
    │                                                           │
    │ (deadline passes)                                         │
    v                                                           │
 no_show ──> released ──> (seat becomes available) ──> assigned (new guest)
    │            ^
    │            │
    └────────────┘ (manual release)
```

### Check-In Deadline Logic

```typescript
// lib/seating/check-in-deadline.ts

async function processCheckInDeadline(eventId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      tables: {
        include: {
          assignments: {
            where: { status: 'assigned' } // Not yet checked in
          }
        }
      }
    }
  });

  const deadlineTime = addMinutes(event.date, event.checkInDeadlineMin ?? 30);
  
  if (new Date() < deadlineTime) {
    return { processed: false, message: 'Deadline not yet reached' };
  }

  // Mark unchecked guests as no-shows
  const noShowAssignments = await prisma.seatAssignment.updateMany({
    where: {
      table: { eventId },
      status: 'assigned',
      checkedInAt: null
    },
    data: {
      status: 'no_show',
      updatedAt: new Date()
    }
  });

  // Auto-release if enabled
  if (event.autoReleaseSeats) {
    await prisma.seatAssignment.updateMany({
      where: {
        table: { eventId },
        status: 'no_show'
      },
      data: {
        status: 'released',
        releasedAt: new Date()
      }
    });

    // Notify waitlist
    await notifyWaitlistOfAvailability(eventId);
  }

  return {
    processed: true,
    noShowCount: noShowAssignments.count,
    message: `Processed ${noShowAssignments.count} no-shows`
  };
}
```

### Seat Release & Reallocation

```typescript
// lib/seating/release-seats.ts

interface ReleaseOptions {
  assignmentId?: string;      // Release specific seat
  tableId?: string;           // Release all no-shows at table
  inviteId?: string;          // Release all seats for an invite
  notifyWaitlist?: boolean;   // Trigger waitlist notifications
}

async function releaseSeats(options: ReleaseOptions) {
  const whereClause = buildWhereClause(options);

  const released = await prisma.seatAssignment.updateMany({
    where: {
      ...whereClause,
      status: { in: ['assigned', 'no_show'] }
    },
    data: {
      status: 'released',
      releasedAt: new Date()
    }
  });

  if (options.notifyWaitlist && released.count > 0) {
    const sample = await prisma.seatAssignment.findFirst({
      where: whereClause,
      include: { table: true }
    });
    
    if (sample) {
      await notifyWaitlistOfAvailability(sample.table.eventId);
    }
  }

  return released;
}
```

### Waitlist Processing

```typescript
// lib/seating/waitlist.ts

async function processWaitlist(eventId: string) {
  // Get available seats per table
  const tables = await prisma.table.findMany({
    where: { eventId },
    include: {
      assignments: {
        where: { status: { not: 'released' } }
      }
    }
  });

  const tablesWithSpace = tables
    .map(t => ({
      ...t,
      available: t.capacity - t.assignments.length
    }))
    .filter(t => t.available > 0)
    .sort((a, b) => b.available - a.available);

  if (tablesWithSpace.length === 0) {
    return { assigned: 0, remaining: 0 };
  }

  // Get waiting entries by priority
  const waitlist = await prisma.seatingWaitlist.findMany({
    where: { eventId, status: 'waiting' },
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }]
  });

  let assignedCount = 0;

  for (const entry of waitlist) {
    const suitableTable = tablesWithSpace.find(t => t.available >= entry.partySize);
    
    if (suitableTable) {
      await prisma.$transaction(async (tx) => {
        for (let i = 0; i < entry.partySize; i++) {
          await tx.seatAssignment.create({
            data: {
              tableId: suitableTable.id,
              inviteId: entry.inviteId,
              assignmentType: entry.inviteId ? 'primary' : 'manual',
              guestName: i === 0 
                ? entry.guestName 
                : `Guest of ${entry.guestName}`,
              status: 'assigned'
            }
          });
        }

        await tx.seatingWaitlist.update({
          where: { id: entry.id },
          data: { status: 'assigned' }
        });
      });

      suitableTable.available -= entry.partySize;
      assignedCount++;

      if (entry.email) {
        await sendWaitlistAssignedEmail(entry, suitableTable);
      }
    }
  }

  const remaining = await prisma.seatingWaitlist.count({
    where: { eventId, status: 'waiting' }
  });

  return { assigned: assignedCount, remaining };
}
```

---

## API Routes

### API Structure

```
src/app/api/
├── events/
│   └── [id]/
│       └── seating/
│           ├── route.ts              # GET settings, PUT enable/configure
│           ├── tables/
│           │   ├── route.ts          # GET all, POST create
│           │   └── [tableId]/
│           │       └── route.ts      # GET, PUT, DELETE table
│           ├── assignments/
│           │   ├── route.ts          # GET all, POST create
│           │   ├── [assignmentId]/
│           │   │   └── route.ts      # PUT update, DELETE
│           │   └── bulk/
│           │       └── route.ts      # POST bulk assign
│           ├── check-in/
│           │   └── route.ts          # POST check-in guest
│           ├── release/
│           │   └── route.ts          # POST release seats
│           ├── stats/
│           │   └── route.ts          # GET seating statistics
│           └── waitlist/
│               ├── route.ts          # GET, POST
│               └── [entryId]/
│                   └── route.ts      # DELETE, PUT priority
```

### Example API Implementations

#### Create Table (`POST /api/events/[id]/seating/tables`)

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createTableSchema = z.object({
  name: z.string().min(1).max(50),
  capacity: z.number().int().min(1).max(100),
  tableType: z.enum(['round', 'rectangular', 'banquet', 'custom']).default('round'),
  position: z.object({ x: z.number(), y: z.number() }).optional(),
  notes: z.string().max(500).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Verify event ownership
  const event = await prisma.event.findFirst({
    where: { id: params.id, userId: session.user.id }
  });

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  const body = await req.json();
  const parsed = createTableSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 });
  }

  // Check for duplicate name
  const existing = await prisma.table.findFirst({
    where: { eventId: params.id, name: parsed.data.name }
  });

  if (existing) {
    return NextResponse.json(
      { error: 'A table with this name already exists' },
      { status: 409 }
    );
  }

  // Get next sort order
  const lastTable = await prisma.table.findFirst({
    where: { eventId: params.id },
    orderBy: { sortOrder: 'desc' }
  });

  const table = await prisma.table.create({
    data: {
      eventId: params.id,
      ...parsed.data,
      sortOrder: (lastTable?.sortOrder ?? 0) + 1
    }
  });

  return NextResponse.json({ table }, { status: 201 });
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const tables = await prisma.table.findMany({
    where: { eventId: params.id },
    include: {
      assignments: {
        where: { status: { not: 'released' } },
        orderBy: { seatNumber: 'asc' }
      }
    },
    orderBy: { sortOrder: 'asc' }
  });

  return NextResponse.json({ tables });
}
```

#### Assign Guest to Table (`POST /api/events/[id]/seating/assignments`)

```typescript
const assignSchema = z.object({
  tableId: z.string().uuid(),
  inviteId: z.string().uuid().optional(),
  guestName: z.string().optional(),
  includeCompanions: z.boolean().default(true),
  assignPlaceholders: z.boolean().default(false),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = assignSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 });
  }

  const { tableId, inviteId, guestName, includeCompanions, assignPlaceholders } = parsed.data;

  // Validate table belongs to event
  const table = await prisma.table.findFirst({
    where: { id: tableId, eventId: params.id },
    include: {
      assignments: { where: { status: { not: 'released' } } }
    }
  });

  if (!table) {
    return NextResponse.json({ error: 'Table not found' }, { status: 404 });
  }

  // For invite-based assignment
  if (inviteId) {
    const invite = await prisma.invite.findFirst({
      where: { id: inviteId, eventId: params.id },
      include: { companionInvites: true }
    });

    if (!invite) {
      return NextResponse.json({ error: 'Invite not found' }, { status: 404 });
    }

    // Check for existing assignment
    const existingAssignment = await prisma.seatAssignment.findFirst({
      where: { inviteId, status: { not: 'released' } }
    });

    if (existingAssignment) {
      return NextResponse.json(
        { error: 'Guest already has a seat assignment' },
        { status: 409 }
      );
    }

    // Calculate seats needed
    const companionCount = includeCompanions ? invite.companionInvites.length : 0;
    const placeholderCount = assignPlaceholders 
      ? Math.max(0, (invite.guestLimit ?? 0) - companionCount)
      : 0;
    const totalNeeded = 1 + companionCount + placeholderCount;

    const available = table.capacity - table.assignments.length;
    if (available < totalNeeded) {
      return NextResponse.json(
        { error: `Need ${totalNeeded} seats, only ${available} available` },
        { status: 400 }
      );
    }

    // Create assignments in transaction
    const assignments = await prisma.$transaction(async (tx) => {
      const created = [];

      // Primary guest
      created.push(await tx.seatAssignment.create({
        data: {
          tableId,
          inviteId,
          assignmentType: 'primary',
          guestName: invite.guestName,
          status: 'assigned'
        }
      }));

      // Named companions
      if (includeCompanions) {
        for (const companion of invite.companionInvites) {
          created.push(await tx.seatAssignment.create({
            data: {
              tableId,
              inviteId,
              companionInviteId: companion.id,
              assignmentType: 'companion_named',
              guestName: companion.email,
              status: 'assigned'
            }
          }));
        }
      }

      // Placeholders
      if (assignPlaceholders) {
        for (let i = 0; i < placeholderCount; i++) {
          created.push(await tx.seatAssignment.create({
            data: {
              tableId,
              inviteId,
              assignmentType: 'companion_placeholder',
              guestName: `Guest of ${invite.guestName}`,
              placeholderIndex: i + 1,
              status: 'assigned'
            }
          }));
        }
      }

      return created;
    });

    return NextResponse.json({ assignments }, { status: 201 });
  }

  // Manual guest addition
  if (guestName) {
    const available = table.capacity - table.assignments.length;
    if (available < 1) {
      return NextResponse.json(
        { error: 'No seats available at this table' },
        { status: 400 }
      );
    }

    const assignment = await prisma.seatAssignment.create({
      data: {
        tableId,
        assignmentType: 'manual',
        guestName,
        status: 'assigned'
      }
    });

    return NextResponse.json({ assignment }, { status: 201 });
  }

  return NextResponse.json(
    { error: 'Either inviteId or guestName is required' },
    { status: 400 }
  );
}
```

#### Check-In Guest (`POST /api/events/[id]/seating/check-in`)

```typescript
const checkInSchema = z.object({
  assignmentId: z.string().uuid().optional(),
  inviteId: z.string().uuid().optional(),
  qrCode: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  const parsed = checkInSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 });
  }

  let result;

  if (parsed.data.assignmentId) {
    // Check in specific seat
    result = await prisma.seatAssignment.update({
      where: { id: parsed.data.assignmentId },
      data: {
        status: 'checked_in',
        checkedInAt: new Date()
      },
      include: { table: true }
    });
  } else if (parsed.data.inviteId || parsed.data.qrCode) {
    // Check in entire party
    let invite;
    
    if (parsed.data.qrCode) {
      invite = await prisma.invite.findUnique({
        where: { qrCode: parsed.data.qrCode }
      });
    } else {
      invite = await prisma.invite.findUnique({
        where: { id: parsed.data.inviteId }
      });
    }

    if (!invite) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    result = await prisma.seatAssignment.updateMany({
      where: {
        inviteId: invite.id,
        table: { eventId: params.id },
        status: 'assigned'
      },
      data: {
        status: 'checked_in',
        checkedInAt: new Date()
      }
    });
  } else {
    return NextResponse.json(
      { error: 'assignmentId, inviteId, or qrCode is required' },
      { status: 400 }
    );
  }

  return NextResponse.json({ 
    success: true, 
    result
  });
}
```

#### Get Seating Stats (`GET /api/events/[id]/seating/stats`)

```typescript
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const tables = await prisma.table.findMany({
    where: { eventId: params.id },
    include: {
      assignments: true
    }
  });

  const stats = {
    tableCount: tables.length,
    totalCapacity: tables.reduce((sum, t) => sum + t.capacity, 0),
    totalAssigned: 0,
    checkedIn: 0,
    noShows: 0,
    released: 0,
    primaryGuests: 0,
    namedCompanions: 0,
    placeholderCompanions: 0,
    manualAdditions: 0,
    availableSeats: 0,
    tables: [] as any[]
  };

  for (const table of tables) {
    const tableStats = {
      id: table.id,
      name: table.name,
      capacity: table.capacity,
      assigned: 0,
      checkedIn: 0,
      available: 0
    };

    for (const assignment of table.assignments) {
      if (assignment.status !== 'released') {
        stats.totalAssigned++;
        tableStats.assigned++;
      }

      switch (assignment.status) {
        case 'checked_in':
          stats.checkedIn++;
          tableStats.checkedIn++;
          break;
        case 'no_show':
          stats.noShows++;
          break;
        case 'released':
          stats.released++;
          break;
      }

      switch (assignment.assignmentType) {
        case 'primary':
          stats.primaryGuests++;
          break;
        case 'companion_named':
          stats.namedCompanions++;
          break;
        case 'companion_placeholder':
          stats.placeholderCompanions++;
          break;
        case 'manual':
          stats.manualAdditions++;
          break;
      }
    }

    tableStats.available = table.capacity - tableStats.assigned;
    stats.availableSeats += tableStats.available;
    stats.tables.push(tableStats);
  }

  // Waitlist stats
  const waitlistCount = await prisma.seatingWaitlist.count({
    where: { eventId: params.id, status: 'waiting' }
  });

  return NextResponse.json({
    ...stats,
    waitlistCount,
    utilizationRate: stats.totalCapacity > 0 
      ? (stats.totalAssigned / stats.totalCapacity) * 100 
      : 0,
    checkInRate: stats.totalAssigned > 0 
      ? (stats.checkedIn / stats.totalAssigned) * 100 
      : 0
  });
}
```

---

## UI Implementation

### Dashboard Pages Structure

```
src/app/(dashboard)/dashboard/
├── seating/
│   ├── page.tsx              # Seating overview & event selection
│   └── [eventId]/
│       ├── page.tsx          # Visual seating chart
│       ├── tables/
│       │   └── page.tsx      # Table list management
│       ├── assignments/
│       │   └── page.tsx      # Guest assignment list view
│       ├── check-in/
│       │   └── page.tsx      # Check-in interface
│       └── waitlist/
│           └── page.tsx      # Waitlist management
```

### Key Components

#### 1. Seating Chart Component

```tsx
// components/seating/seating-chart.tsx
'use client';

import { useState } from 'react';
import { DndContext, DragEndEvent, DragOverlay } from '@dnd-kit/core';
import { Table } from './table';
import { GuestList } from './guest-list';
import { GuestCard } from './guest-card';

interface SeatingChartProps {
  eventId: string;
  tables: TableWithAssignments[];
  unassignedGuests: Invite[];
  onAssign: (inviteId: string, tableId: string) => Promise<void>;
  onUnassign: (assignmentId: string) => Promise<void>;
}

export function SeatingChart({
  eventId,
  tables,
  unassignedGuests,
  onAssign,
  onUnassign
}: SeatingChartProps) {
  const [activeGuest, setActiveGuest] = useState<Invite | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const guest = unassignedGuests.find(g => g.id === event.active.id);
    setActiveGuest(guest || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveGuest(null);
    
    if (over && active.id !== over.id) {
      const inviteId = active.id as string;
      const tableId = over.id as string;
      await onAssign(inviteId, tableId);
    }
  };

  return (
    <DndContext 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 h-[calc(100vh-200px)]">
        {/* Unassigned guests sidebar */}
        <aside className="w-80 shrink-0 border-r pr-4">
          <h2 className="font-semibold mb-4">
            Unassigned ({unassignedGuests.length})
          </h2>
          <GuestList guests={unassignedGuests} />
        </aside>

        {/* Seating chart canvas */}
        <main className="flex-1 overflow-auto bg-muted/20 rounded-lg p-6">
          <div className="grid grid-cols-3 gap-6">
            {tables.map((table) => (
              <Table
                key={table.id}
                table={table}
                onUnassign={onUnassign}
              />
            ))}
          </div>
        </main>
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activeGuest && <GuestCard guest={activeGuest} isDragging />}
      </DragOverlay>
    </DndContext>
  );
}
```

#### 2. Table Component

```tsx
// components/seating/table.tsx
'use client';

import { useDroppable } from '@dnd-kit/core';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Users } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TableProps {
  table: TableWithAssignments;
  onUnassign: (assignmentId: string) => Promise<void>;
}

export function Table({ table, onUnassign }: TableProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: table.id,
  });

  const activeAssignments = table.assignments.filter(a => a.status !== 'released');
  const checkedIn = activeAssignments.filter(a => a.status === 'checked_in').length;
  const available = table.capacity - activeAssignments.length;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'bg-card border-2 rounded-xl p-4 transition-all min-h-[200px]',
        isOver && 'border-primary ring-2 ring-primary/20',
        available === 0 && 'border-muted'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-lg">{table.name}</h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{activeAssignments.length}/{table.capacity}</span>
            {checkedIn > 0 && (
              <Badge variant="success" className="text-xs">
                {checkedIn} checked in
              </Badge>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Edit Table</DropdownMenuItem>
            <DropdownMenuItem>Clear All Seats</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Capacity bar */}
      <div className="h-2 bg-muted rounded-full mb-4 overflow-hidden">
        <div 
          className={cn(
            'h-full transition-all',
            available > 0 ? 'bg-primary' : 'bg-destructive'
          )}
          style={{ width: `${(activeAssignments.length / table.capacity) * 100}%` }}
        />
      </div>

      {/* Assignments */}
      <div className="space-y-2">
        {activeAssignments.map((assignment) => (
          <div
            key={assignment.id}
            className={cn(
              'flex items-center justify-between p-2 rounded-lg text-sm',
              assignment.status === 'checked_in' && 'bg-green-50 dark:bg-green-950',
              assignment.status === 'no_show' && 'bg-red-50 dark:bg-red-950',
              assignment.status === 'assigned' && 'bg-muted'
            )}
          >
            <div>
              <span className="font-medium">{assignment.guestName}</span>
              {assignment.assignmentType === 'companion_placeholder' && (
                <Badge variant="outline" className="ml-2 text-xs">
                  Placeholder
                </Badge>
              )}
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onUnassign(assignment.id)}
            >
              ×
            </Button>
          </div>
        ))}

        {/* Empty seats indicator */}
        {available > 0 && (
          <div className="border-2 border-dashed rounded-lg p-3 text-center text-muted-foreground">
            {available} seat{available !== 1 ? 's' : ''} available
          </div>
        )}
      </div>
    </div>
  );
}
```

#### 3. Check-In Interface

```tsx
// components/seating/check-in-scanner.tsx
'use client';

import { useState, useCallback } from 'react';
import { QrReader } from 'react-qr-reader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Users } from 'lucide-react';

interface CheckInResult {
  guest: {
    name: string;
    email: string;
  };
  table?: {
    name: string;
  };
  seatNumber?: number;
  companionCount: number;
  checkedIn: number;
}

export function CheckInScanner({ eventId }: { eventId: string }) {
  const [isScanning, setIsScanning] = useState(true);
  const [lastResult, setLastResult] = useState<CheckInResult | null>(null);
  const [manualCode, setManualCode] = useState('');

  const handleCheckIn = useCallback(async (code: string) => {
    try {
      const response = await fetch(`/api/events/${eventId}/seating/check-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCode: code })
      });

      const data = await response.json();

      if (response.ok) {
        setLastResult(data);
        toast.success(`Checked in ${data.checkedIn} guest(s)`);
        
        // Play success sound
        const audio = new Audio('/sounds/success.mp3');
        audio.play().catch(() => {});
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error('Check-in failed');
    }
  }, [eventId]);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Scanner */}
      <Card>
        <CardHeader>
          <CardTitle>Scan QR Code</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-square bg-black rounded-lg overflow-hidden mb-4">
            {isScanning && (
              <QrReader
                onResult={(result) => {
                  if (result) {
                    handleCheckIn(result.getText());
                  }
                }}
                constraints={{ facingMode: 'environment' }}
              />
            )}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Or enter code manually"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCheckIn(manualCode);
                  setManualCode('');
                }
              }}
            />
            <Button onClick={() => {
              handleCheckIn(manualCode);
              setManualCode('');
            }}>
              Check In
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Result display */}
      <Card>
        <CardHeader>
          <CardTitle>Last Check-In</CardTitle>
        </CardHeader>
        <CardContent>
          {lastResult ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-10 w-10 text-green-500" />
                <div>
                  <p className="text-xl font-bold">{lastResult.guest.name}</p>
                  <p className="text-muted-foreground">{lastResult.guest.email}</p>
                </div>
              </div>

              {lastResult.table && (
                <div className="p-4 bg-primary/10 rounded-lg">
                  <p className="text-sm text-muted-foreground">Assigned to</p>
                  <p className="text-2xl font-bold">{lastResult.table.name}</p>
                  {lastResult.seatNumber && (
                    <p>Seat #{lastResult.seatNumber}</p>
                  )}
                </div>
              )}

              {lastResult.companionCount > 0 && (
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <span>+{lastResult.companionCount} companion(s)</span>
                  <Badge>{lastResult.checkedIn} checked in</Badge>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12">
              <XCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No check-ins yet</p>
              <p className="text-sm">Scan a QR code to check in guests</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

#### 4. Seating Status Dashboard

```tsx
// components/seating/seating-status.tsx
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface SeatingStats {
  tableCount: number;
  totalCapacity: number;
  totalAssigned: number;
  checkedIn: number;
  noShows: number;
  availableSeats: number;
  waitlistCount: number;
  utilizationRate: number;
  checkInRate: number;
}

export function SeatingStatus({ 
  eventId, 
  refreshInterval = 10000 
}: { 
  eventId: string;
  refreshInterval?: number;
}) {
  const [stats, setStats] = useState<SeatingStats | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await fetch(`/api/events/${eventId}/seating/stats`);
      const data = await res.json();
      setStats(data);
    };

    fetchStats();
    const interval = setInterval(fetchStats, refreshInterval);
    return () => clearInterval(interval);
  }, [eventId, refreshInterval]);

  if (!stats) {
    return <div>Loading...</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Total Capacity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalCapacity}</div>
          <p className="text-xs text-muted-foreground">
            {stats.tableCount} tables
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Assigned</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalAssigned}</div>
          <Progress 
            value={stats.utilizationRate} 
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {stats.utilizationRate.toFixed(0)}% utilization
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Checked In</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {stats.checkedIn}
          </div>
          <Progress 
            value={stats.checkInRate} 
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {stats.checkInRate.toFixed(0)}% arrived
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Available</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.availableSeats}</div>
          {stats.waitlistCount > 0 && (
            <Badge variant="secondary" className="mt-2">
              {stats.waitlistCount} on waitlist
            </Badge>
          )}
          {stats.noShows > 0 && (
            <p className="text-xs text-red-500 mt-1">
              {stats.noShows} no-shows
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## Real-Time Check-In System

### Check-In Modes

| Mode | Description | Best For |
|------|-------------|----------|
| **QR Scan** | Scan guest's QR code from invitation | Fast entry, large events |
| **Name Search** | Search and select guest by name | Small events, personal touch |
| **Manual Entry** | Enter guest code manually | Backup, accessibility |
| **Bulk Check-In** | Check in entire table at once | Seated dinners |

### Check-In Workflow

```
Guest Arrives
     │
     ▼
┌─────────────────────┐
│  Scan QR / Search   │
└─────────┬───────────┘
          │
          ▼
    ┌──────────┐     No      ┌─────────────────────┐
    │ Has Seat │────────────▶│ Add to Waitlist or  │
    │Assignment│             │ Assign on the spot  │
    └────┬─────┘             └─────────────────────┘
         │ Yes
         ▼
┌─────────────────────┐
│  Show Table Number  │
│  & Seat Info        │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Mark as Checked In │
│  Update Status      │
└─────────────────────┘
          │
          ▼
┌─────────────────────┐
│  Print/Display      │
│  Table Card (opt)   │
└─────────────────────┘
```

---

## Reporting & Analytics

### Available Reports

| Report | Description | Export Formats |
|--------|-------------|----------------|
| **Seating Chart** | Visual layout with guest names | PDF, PNG |
| **Table List** | All tables with assigned guests | CSV, PDF |
| **Check-In Report** | Arrival times, no-shows | CSV |
| **Waitlist Status** | Current waitlist with priorities | CSV |
| **Capacity Summary** | Utilization per table | PDF |

### Analytics Metrics

```typescript
interface SeatingAnalytics {
  // Capacity metrics
  totalCapacity: number;
  totalAssigned: number;
  utilizationRate: number;

  // Check-in metrics
  checkedIn: number;
  checkInRate: number;
  noShows: number;
  noShowRate: number;

  // Table metrics
  tableCount: number;
  fullTables: number;
  emptyTables: number;
  averageOccupancy: number;

  // Assignment breakdown
  primaryGuests: number;
  namedCompanions: number;
  placeholderCompanions: number;
  manualAdditions: number;

  // Waitlist metrics
  waitlistSize: number;
  waitlistFulfilled: number;
}
```

---

## Edge Case Handling Summary

| Scenario | System Behavior |
|----------|-----------------|
| Guest RSVP'd with 2 companions but only 1 shows | Check in who arrives; after deadline, release empty placeholder seat |
| Guest assigned but never RSVP'd | Assignment remains; marked no-show after deadline if not checked in |
| Guest changes guestCount after seating locked | Notify event manager; seating change requires manual approval |
| Table deleted with assigned guests | Prevent deletion; require reassignment first |
| Waitlist guest assigned to now-full table | Transaction fails; move to next suitable table |
| Guest checks in but not assigned | Show "no assignment" prompt; allow on-the-spot assignment |
| Companion checks in before primary guest | Allow; mark companion checked in; primary remains pending |
| Event manager force-releases occupied seat | Confirm action; update status; seat becomes available |

---

## Implementation Checklist

### Phase 1: Database & Core Logic
- [ ] Add `Table` model to Prisma schema
- [ ] Add `SeatAssignment` model to Prisma schema
- [ ] Add `SeatingWaitlist` model to Prisma schema
- [ ] Add seating fields to `Event` model
- [ ] Update `Invite` and `CompanionInvite` relations
- [ ] Run Prisma migration: `npx prisma migrate dev --name add_seating`
- [ ] Create `src/lib/seating/` utilities:
  - [ ] `assign-guest.ts`
  - [ ] `release-seats.ts`
  - [ ] `check-in.ts`
  - [ ] `waitlist.ts`
  - [ ] `deadline-processor.ts`

### Phase 2: API Routes
- [ ] `GET/POST /api/events/[id]/seating/tables`
- [ ] `GET/PUT/DELETE /api/events/[id]/seating/tables/[tableId]`
- [ ] `GET/POST /api/events/[id]/seating/assignments`
- [ ] `PUT/DELETE /api/events/[id]/seating/assignments/[assignmentId]`
- [ ] `POST /api/events/[id]/seating/assignments/bulk`
- [ ] `POST /api/events/[id]/seating/check-in`
- [ ] `POST /api/events/[id]/seating/release`
- [ ] `GET/POST /api/events/[id]/seating/waitlist`
- [ ] `GET /api/events/[id]/seating/stats`

### Phase 3: UI Components
- [ ] Create `src/components/seating/` directory
- [ ] Implement `SeatingChart` with drag-and-drop (@dnd-kit)
- [ ] Implement `Table` component (droppable)
- [ ] Implement `GuestCard` component (draggable)
- [ ] Implement `GuestList` (unassigned guests)
- [ ] Implement `CheckInScanner` (QR + manual)
- [ ] Implement `SeatingStatus` dashboard
- [ ] Implement `WaitlistManager`
- [ ] Implement `TableEditor` (create/edit modal)

### Phase 4: Dashboard Pages
- [ ] Create `/dashboard/seating` overview page
- [ ] Create `/dashboard/seating/[eventId]` seating chart page
- [ ] Create `/dashboard/seating/[eventId]/check-in` page
- [ ] Create `/dashboard/seating/[eventId]/waitlist` page
- [ ] Add seating tab/section to event detail page
- [ ] Add seating status to main dashboard

### Phase 5: Integration & Polish
- [ ] Integrate check-in with existing QR scanner (`/qr-scanner`)
- [ ] Add seating info to RSVP confirmation emails
- [ ] Add table assignment display to invite page (post-RSVP)
- [ ] Implement deadline processing (cron job or Vercel scheduled function)
- [ ] Add export functionality (PDF seating chart, CSV guest list)
- [ ] Add real-time updates (polling or WebSocket)
- [ ] Add print-friendly table cards

### Phase 6: Testing & QA
- [ ] Unit tests for assignment logic
- [ ] Unit tests for no-show handling
- [ ] Unit tests for waitlist processing
- [ ] API route integration tests
- [ ] E2E tests for full workflow:
  - [ ] Create tables
  - [ ] Assign guests with companions
  - [ ] Handle RSVP changes
  - [ ] Check-in flow
  - [ ] Process no-shows
  - [ ] Reassign released seats
  - [ ] Waitlist fulfillment

---

## Quick Start

To begin implementing, follow these steps in order:

1. **Update Prisma schema** - Add Table, SeatAssignment, SeatingWaitlist models
2. **Run migration** - `npx prisma migrate dev --name add_seating`
3. **Create seating utilities** - `src/lib/seating/index.ts`
4. **Create tables API** - `src/app/api/events/[id]/seating/tables/route.ts`
5. **Create assignments API** - `src/app/api/events/[id]/seating/assignments/route.ts`
6. **Install @dnd-kit** - `npm install @dnd-kit/core @dnd-kit/sortable`
7. **Create seating chart component** - `src/components/seating/seating-chart.tsx`
8. **Create dashboard page** - `src/app/(dashboard)/dashboard/seating/page.tsx`

---

## Dependencies to Install

```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install react-qr-reader  # For QR scanning
npm install jspdf  # For PDF export (optional)
```

---

Would you like me to implement any specific component from this guide?
