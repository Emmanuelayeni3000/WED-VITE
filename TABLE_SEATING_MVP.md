# Table Seating Management - MVP Implementation

> **Perspective**: As an experienced event manager who has coordinated 500+ weddings and galas, here's how I approach table seating in the real world and how Elivra should implement it.

---

## 🎯 The Real-World Problem

When I manage an event, here's my actual workflow:

1. **Venue Confirmation** → I know how many tables fit and their capacity
2. **Guest List Building** → I add guests as RSVPs come in or from a pre-invited list
3. **Strategic Seating** → I place guests at tables considering relationships, VIP status, etc.
4. **Last-Minute Changes** → Someone cancels, I move people around
5. **Final Cards** → Generate place cards/invite cards with table numbers

The companion logic adds complexity we don't need for MVP. **One guest = One seat = One table assignment.**

---

## 📋 MVP User Flow

### Step 1: Event Manager Creates Tables

When creating or editing an event, there should be a **"Table Setup"** section:

```
┌─────────────────────────────────────────────────────────────┐
│  TABLE SETUP                                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  How many tables does your venue have?                      │
│  ┌──────────┐                                               │
│  │    12    │  tables                                       │
│  └──────────┘                                               │
│                                                             │
│  Seats per table (default):                                 │
│  ┌──────────┐                                               │
│  │    10    │  seats                                        │
│  └──────────┘                                               │
│                                                             │
│  [ Generate Tables ]                                        │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│                                                             │
│  Generated Tables:                                          │
│                                                             │
│  ┌─────────┬──────────┬─────────┬──────────────┐           │
│  │ Table   │ Capacity │ Seated  │ Label        │           │
│  ├─────────┼──────────┼─────────┼──────────────┤           │
│  │ 1       │ 10       │ 0/10    │ VIP Table    │  [Edit]   │
│  │ 2       │ 10       │ 0/10    │ Family       │  [Edit]   │
│  │ 3       │ 10       │ 0/10    │ Friends      │  [Edit]   │
│  │ 4       │ 8        │ 0/8     │ Colleagues   │  [Edit]   │
│  │ ...     │          │         │              │           │
│  └─────────┴──────────┴─────────┴──────────────┘           │
│                                                             │
│  [ + Add Custom Table ]                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Key Features:**

- Bulk generate tables with a default capacity
- Edit individual table capacity (some tables might be smaller)
- Add custom labels (VIP, Family, Friends, Bride's Side, Groom's Side, etc.)
- Tables are numbered automatically (1, 2, 3...) or can have custom names

---

### Step 2: Assigning Guests to Tables

There are **TWO approaches** an event manager uses. Elivra should support both:

#### Approach A: Assign During Guest Creation/Edit

When adding or editing a guest, there's a table dropdown:

```
┌─────────────────────────────────────────────────────────────┐
│  ADD GUEST                                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Name: ┌────────────────────────────────────┐               │
│        │ John Smith                         │               │
│        └────────────────────────────────────┘               │
│                                                             │
│  Email: ┌────────────────────────────────────┐              │
│         │ john@example.com                   │              │
│         └────────────────────────────────────┘              │
│                                                             │
│  Table Assignment:                                          │
│  ┌────────────────────────────────────────────────────┐     │
│  │ ▼ Select Table                                     │     │
│  ├────────────────────────────────────────────────────┤     │
│  │   Unassigned                                       │     │
│  │   ─────────────────────────────────────────────    │     │
│  │   Table 1 - VIP Table (3/10 seats)                 │     │
│  │   Table 2 - Family (8/10 seats)                    │     │
│  │   Table 3 - Friends (5/10 seats)                   │     │
│  │   Table 4 - Colleagues (2/8 seats) ← Shows space   │     │
│  │   ...                                              │     │
│  └────────────────────────────────────────────────────┘     │
│                                                             │
│  [ Save Guest ]                                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Approach B: Bulk Assign via Seating Chart View

A dedicated **Seating Chart** page for drag-and-drop or quick assignment:

```
┌─────────────────────────────────────────────────────────────────────────┐
│  SEATING CHART                                          [Auto-Assign]   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────────────┐    ┌──────────────────────────────────────┐  │
│  │  UNASSIGNED (15)     │    │  TABLES                              │  │
│  │                      │    │                                      │  │
│  │  ☐ Alice Johnson     │    │  ┌────────────────────────────────┐  │  │
│  │  ☐ Bob Williams      │    │  │ TABLE 1 - VIP (7/10)           │  │  │
│  │  ☐ Carol Davis       │    │  │ • James Smith                  │  │  │
│  │  ☐ David Brown       │    │  │ • Mary Smith                   │  │  │
│  │  ☐ Emma Wilson       │    │  │ • Robert Johnson               │  │  │
│  │  ☐ Frank Miller      │    │  │ • ...                          │  │  │
│  │  ...                 │    │  │ [+ Add Guest]                  │  │  │
│  │                      │    │  └────────────────────────────────┘  │  │
│  │  [Select All]        │    │                                      │  │
│  │  [Assign Selected →] │    │  ┌────────────────────────────────┐  │  │
│  │                      │    │  │ TABLE 2 - Family (10/10) ✓     │  │  │
│  │  Filter:             │    │  │ • Full                         │  │  │
│  │  ┌────────────────┐  │    │  └────────────────────────────────┘  │  │
│  │  │ RSVP Attending │  │    │                                      │  │
│  │  └────────────────┘  │    │  ┌────────────────────────────────┐  │  │
│  │                      │    │  │ TABLE 3 - Friends (4/10)       │  │  │
│  └──────────────────────┘    │  │ • Emily Chen                   │  │  │
│                              │  │ • ...                          │  │  │
│                              │  └────────────────────────────────┘  │  │
│                              └──────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Approach C: Auto-Assignment

One-click "Auto-Assign" button that:

1. Takes all unassigned guests who RSVP'd "Attending"
2. Fills tables in order (Table 1 first, then Table 2, etc.)
3. Respects table capacity limits
4. Event manager can then manually adjust

---

### Step 3: Table Number on Invite Card

After a guest is assigned to a table and has RSVP'd "Attending", their downloadable invite card shows:

```
┌─────────────────────────────────────────────┐
│                                             │
│        ✨ You're Invited ✨                 │
│                                             │
│           John Smith                        │
│                                             │
│      The Wedding of                         │
│      Sarah & Michael                        │
│                                             │
│      June 15, 2025 • 4:00 PM               │
│      Grand Ballroom, City Hotel            │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │                                       │ │
│  │         YOUR TABLE                    │ │
│  │            ┌───┐                      │ │
│  │            │ 3 │                      │ │
│  │            └───┘                      │ │
│  │         Friends                       │ │
│  │                                       │ │
│  └───────────────────────────────────────┘ │
│                                             │
│           [QR CODE]                         │
│                                             │
└─────────────────────────────────────────────┘
```

**Note**: Table number only appears if:

- Guest has RSVP'd "Attending"
- Guest is assigned to a table
- Otherwise, the table section is hidden

---

## 🗄️ Database Schema Changes

### New Table Model

```prisma
model Table {
  id          String   @id @default(cuid())
  eventId     String
  event       Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)

  number      Int      // Table number (1, 2, 3...)
  label       String?  // Optional label (VIP, Family, etc.)
  capacity    Int      @default(10)

  guests      Guest[]  // Guests assigned to this table

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([eventId, number]) // No duplicate table numbers per event
  @@index([eventId])
}
```

### Guest Model Update

```prisma
model Guest {
  id              String   @id @default(cuid())
  eventId         String
  event           Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)

  name            String
  email           String
  // ... other existing fields ...

  // Table assignment (nullable - can be unassigned)
  tableId         String?
  table           Table?   @relation(fields: [tableId], references: [id], onDelete: SetNull)

  // ... rest of model ...

  @@index([tableId])
}
```

### Event Model Update

```prisma
model Event {
  // ... existing fields ...

  tables          Table[]

  // Default table settings
  defaultTableCapacity  Int @default(10)
}
```

---

## 🔌 API Endpoints

### Tables API

```
GET    /api/events/[eventId]/tables          - List all tables for event
POST   /api/events/[eventId]/tables          - Create tables (bulk or single)
PUT    /api/events/[eventId]/tables/[id]     - Update table (label, capacity)
DELETE /api/events/[eventId]/tables/[id]     - Delete table (unassigns guests)

POST   /api/events/[eventId]/tables/generate - Bulk generate tables
POST   /api/events/[eventId]/tables/auto-assign - Auto-assign unassigned guests
```

### Guest Table Assignment

```
PUT    /api/guests/[id]                      - Update guest (including tableId)
PUT    /api/guests/[id]/assign-table         - Quick assign guest to table
POST   /api/events/[eventId]/guests/bulk-assign - Assign multiple guests to a table
```

---

## 📱 UI Components Needed

### 1. Table Setup Section (in Event Create/Edit)

- Number input for table count
- Default capacity input
- "Generate Tables" button
- Table list with edit capabilities

### 2. Table Dropdown (in Guest Create/Edit)

- Shows all tables with current occupancy
- Shows "Unassigned" option
- Visual indicator for full tables

### 3. Seating Chart Page

- Split view: Unassigned guests | Tables
- Drag-and-drop or select-and-assign
- Filter by RSVP status
- Auto-assign button

### 4. Invite Card Update

- Conditional table section
- Table number prominently displayed
- Optional table label

---

## 🚀 Implementation Priority

### Phase 1: Core (MVP)

1. ✅ Table model in Prisma
2. ✅ API for CRUD tables
3. ✅ Table dropdown in guest form
4. ✅ Table number on invite card

### Phase 2: Enhanced UX

1. ⬜ Seating chart page with visual assignment
2. ⬜ Auto-assign functionality
3. ⬜ Bulk table generation
4. ⬜ Drag-and-drop seating

### Phase 3: Advanced (Post-MVP)

1. ⬜ Visual floor plan editor
2. ⬜ Table shape options (round, rectangular)
3. ⬜ Dietary/accessibility grouping suggestions
4. ⬜ Companion seating (re-enable)

---

## 💡 Event Manager Tips Built Into UX

1. **Capacity Warnings**: Show warning when assigning to a nearly-full table
2. **VIP Suggestions**: Prompt to assign VIP guests to Table 1
3. **Balance Indicator**: Show if tables are unbalanced (one has 2, another has 9)
4. **RSVP Filter**: Default seating chart to show only "Attending" guests
5. **Export Option**: Export seating chart as PDF for venue staff

---

## 🎯 Success Metrics

- Event manager can set up tables in < 2 minutes
- Guest assignment takes < 30 seconds per guest
- Auto-assign handles 80%+ of seating correctly
- Invite cards clearly show table assignments
- Zero confusion about where guests should sit

---

## 📝 Summary

**The MVP approach is simple:**

1. **Tables are just numbered containers with capacity limits**
2. **Each guest has ONE optional table assignment**
3. **Assignment happens via dropdown or seating chart**
4. **Table number appears on invite card after RSVP**

No companions, no complex grouping logic, no seat-level assignments. Just tables and guests. This covers 90% of real-world event management needs and can be enhanced later.
