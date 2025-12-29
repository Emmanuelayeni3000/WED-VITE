# ELIVRA Settings & Branding — Complete Implementation Guide

This document provides a comprehensive plan for implementing a full-featured Settings system for ELIVRA, covering user preferences, event configuration, notification settings, branding/theming, and account management.

---

## Table of Contents
1. [Overview & Goals](#overview--goals)
2. [Settings Architecture](#settings-architecture)
3. [Data Models](#data-models)
4. [API Routes](#api-routes)
5. [Settings Categories](#settings-categories)
   - [User Profile Settings](#1-user-profile-settings)
   - [Notification Settings](#2-notification-settings)
   - [Event Default Settings](#3-event-default-settings)
   - [Branding & Theming](#4-branding--theming)
   - [Email Templates](#5-email-templates)
   - [Security & Privacy](#6-security--privacy)
6. [UI Implementation](#ui-implementation)
7. [Runtime Theming](#runtime-theming)
8. [Testing & QA](#testing--qa)
9. [Implementation Checklist](#implementation-checklist)

---

## Overview & Goals

### Primary Objectives
- Provide a centralized settings management system for organizers
- Enable per-user preferences (notifications, defaults, security)
- Support per-event customization (branding, templates, guest limits)
- Maintain consistency across dashboard and invite pages
- Ensure accessibility and performance

### Key Features
- **User Settings**: Profile, password, notification preferences
- **Event Defaults**: Default values for new events (guest limits, templates, reminders)
- **Branding**: Color palettes, custom themes per event
- **Email Preferences**: Template customization, reminder schedules
- **Security**: Two-factor auth, session management, API keys

---

## Settings Architecture

### Hierarchy
```
User Settings (global defaults)
└── Event Settings (per-event overrides)
    └── Invite Settings (per-invite overrides)
```

### Storage Strategy
| Setting Type | Storage Location | Scope |
|-------------|------------------|-------|
| User Profile | `User` model | Global |
| Preferences | `UserSettings` model (JSON) | Global |
| Event Branding | `Event` model fields | Per-event |
| Notification Rules | `NotificationSettings` model | Global/Per-event |
| Email Templates | `Template` model + overrides | Per-event |

---

## Data Models

### Prisma Schema Additions

```prisma
// Add to prisma/schema.prisma

model User {
  id              String   @id @default(uuid())
  email           String   @unique
  password        String
  name            String?
  emailVerified   DateTime?
  avatarUrl       String?
  phone           String?
  timezone        String?  @default("UTC")
  locale          String?  @default("en")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  // Relations
  events             Event[]
  verificationTokens EmailVerificationToken[]
  settings           UserSettings?
  
  @@map("users")
}

model UserSettings {
  id     String @id @default(uuid())
  userId String @unique
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Notification Preferences
  emailNotifications    Boolean @default(true)
  rsvpAlerts            Boolean @default(true)
  reminderAlerts        Boolean @default(true)
  marketingEmails       Boolean @default(false)
  weeklyDigest          Boolean @default(true)
  
  // Event Defaults
  defaultGuestLimit     Int?    @default(100)
  defaultTemplateId     String?
  defaultReminderDays   Json?   // e.g., [7, 3, 1] days before event
  autoSendReminders     Boolean @default(true)
  
  // UI Preferences
  dashboardLayout       String? @default("grid") // "grid" | "list"
  sidebarCollapsed      Boolean @default(false)
  theme                 String? @default("system") // "light" | "dark" | "system"
  
  // Security
  twoFactorEnabled      Boolean @default(false)
  twoFactorSecret       String?
  sessionTimeout        Int?    @default(30) // minutes
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@map("user_settings")
}

model Event {
  id          String   @id @default(uuid())
  title       String
  type        String   @default("wedding")
  date        DateTime
  time        String?
  location    String
  description String?
  hashtag     String?
  guestLimit  Int?
  dressCode   String?
  
  // Branding (colors)
  brandPrimary   String?  // e.g., "#0b5fff"
  brandSecondary String?  // e.g., "#6366f1"
  brandAccent    String?  // e.g., "#ffd700"
  brandText      String?  // e.g., "#0b2540"
  brandBg        String?  // e.g., "#ffffff"
  paletteName    String?  // e.g., "elegant-gold"
  
  // Event-specific settings
  rsvpDeadline       DateTime?
  allowPlusOne       Boolean   @default(true)
  requireDietaryInfo Boolean   @default(false)
  showGuestCount     Boolean   @default(true)
  customMessage      String?   // Custom message for invite page
  
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  
  // Foreign Keys
  userId     String
  templateId String
  
  // Relations
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  template  Template   @relation(fields: [templateId], references: [id])
  invites   Invite[]
  reminders Reminder[]
  
  @@index([userId])
  @@index([date])
  @@map("events")
}

model NotificationLog {
  id        String   @id @default(uuid())
  userId    String
  eventId   String?
  type      String   // "rsvp" | "reminder" | "system" | "marketing"
  channel   String   // "email" | "push" | "sms"
  status    String   // "sent" | "delivered" | "failed" | "bounced"
  metadata  Json?
  sentAt    DateTime @default(now())
  
  @@index([userId])
  @@index([eventId])
  @@map("notification_logs")
}
```

---

## API Routes

### Settings API Structure

```
src/app/api/
├── settings/
│   ├── route.ts                    # GET/PUT user settings
│   ├── profile/
│   │   └── route.ts                # GET/PUT profile info
│   ├── notifications/
│   │   └── route.ts                # GET/PUT notification prefs
│   ├── security/
│   │   ├── route.ts                # GET security settings
│   │   ├── password/
│   │   │   └── route.ts            # PUT change password
│   │   └── two-factor/
│   │       └── route.ts            # POST enable/disable 2FA
│   └── defaults/
│       └── route.ts                # GET/PUT event defaults
├── events/
│   └── [id]/
│       ├── settings/
│       │   └── route.ts            # GET/PUT event settings
│       └── branding/
│           └── route.ts            # GET/PUT event branding
```

### API Route Examples

#### User Settings API (`src/app/api/settings/route.ts`)
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const settingsSchema = z.object({
  emailNotifications: z.boolean().optional(),
  rsvpAlerts: z.boolean().optional(),
  reminderAlerts: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
  defaultGuestLimit: z.number().min(1).max(10000).optional(),
  defaultTemplateId: z.string().uuid().optional(),
  defaultReminderDays: z.array(z.number().min(1).max(365)).optional(),
  autoSendReminders: z.boolean().optional(),
  dashboardLayout: z.enum(['grid', 'list']).optional(),
  sidebarCollapsed: z.boolean().optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const settings = await prisma.userSettings.findUnique({
    where: { userId: session.user.id },
  });

  // Return defaults if no settings exist
  return NextResponse.json({
    settings: settings ?? {
      emailNotifications: true,
      rsvpAlerts: true,
      reminderAlerts: true,
      marketingEmails: false,
      weeklyDigest: true,
      defaultGuestLimit: 100,
      autoSendReminders: true,
      dashboardLayout: 'grid',
      sidebarCollapsed: false,
      theme: 'system',
    },
  });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 });
  }

  const settings = await prisma.userSettings.upsert({
    where: { userId: session.user.id },
    update: parsed.data,
    create: {
      userId: session.user.id,
      ...parsed.data,
    },
  });

  return NextResponse.json({ settings });
}
```

#### Event Branding API (`src/app/api/events/[id]/branding/route.ts`)
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

const brandingSchema = z.object({
  brandPrimary: z.string().regex(hexColorRegex).optional(),
  brandSecondary: z.string().regex(hexColorRegex).optional(),
  brandAccent: z.string().regex(hexColorRegex).optional(),
  brandText: z.string().regex(hexColorRegex).optional(),
  brandBg: z.string().regex(hexColorRegex).optional(),
  paletteName: z.string().max(50).optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const event = await prisma.event.findUnique({
    where: { id: params.id },
    select: {
      brandPrimary: true,
      brandSecondary: true,
      brandAccent: true,
      brandText: true,
      brandBg: true,
      paletteName: true,
    },
  });

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  return NextResponse.json({ branding: event });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Verify ownership
  const event = await prisma.event.findFirst({
    where: { id: params.id, userId: session.user.id },
  });

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  const body = await req.json();
  const parsed = brandingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 });
  }

  const updated = await prisma.event.update({
    where: { id: params.id },
    data: parsed.data,
  });

  return NextResponse.json({ branding: updated });
}
```

---

## Settings Categories

### 1. User Profile Settings

**Location**: `src/app/(dashboard)/dashboard/settings/profile/page.tsx`

| Field | Type | Description |
|-------|------|-------------|
| name | string | Display name |
| email | string | Email (read-only, requires verification to change) |
| phone | string | Phone number (optional) |
| avatarUrl | string | Profile picture URL |
| timezone | string | User's timezone for date displays |
| locale | string | Language preference |

**UI Components**:
- Avatar upload with preview
- Form inputs with validation
- Timezone selector (searchable dropdown)
- Save/Cancel buttons with loading states

---

### 2. Notification Settings

**Location**: `src/app/(dashboard)/dashboard/settings/notifications/page.tsx`

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| emailNotifications | boolean | true | Master email toggle |
| rsvpAlerts | boolean | true | Get notified on RSVP responses |
| reminderAlerts | boolean | true | Get notified when reminders are sent |
| marketingEmails | boolean | false | Receive product updates |
| weeklyDigest | boolean | true | Weekly summary email |

**UI Components**:
- Toggle switches with descriptions
- Grouped by category (Transactional, Marketing)
- Email preview option

---

### 3. Event Default Settings

**Location**: `src/app/(dashboard)/dashboard/settings/defaults/page.tsx`

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| defaultGuestLimit | number | 100 | Default guest limit for new events |
| defaultTemplateId | string | null | Preferred template for new events |
| defaultReminderDays | number[] | [7, 3, 1] | Days before event to send reminders |
| autoSendReminders | boolean | true | Automatically send scheduled reminders |

**UI Components**:
- Number input with validation
- Template selector with previews
- Multi-select for reminder days
- Toggle for auto-reminders

---

### 4. Branding & Theming

**Location**: `src/app/(dashboard)/dashboard/settings/branding/page.tsx` (per-event)

#### Color Palette Configuration

| Property | CSS Variable | Default | Description |
|----------|--------------|---------|-------------|
| brandPrimary | --brand-primary | #0b5fff | Primary actions, CTAs |
| brandSecondary | --brand-secondary | #6366f1 | Secondary elements |
| brandAccent | --brand-accent | #ffd700 | Highlights, badges |
| brandText | --brand-text | #0b2540 | Text color |
| brandBg | --brand-bg | #ffffff | Background color |

#### Preset Palettes

```typescript
export const colorPalettes = {
  'elegant-gold': {
    name: 'Elegant Gold',
    brandPrimary: '#1a1a2e',
    brandSecondary: '#16213e',
    brandAccent: '#d4af37',
    brandText: '#ffffff',
    brandBg: '#0f0f23',
  },
  'romantic-blush': {
    name: 'Romantic Blush',
    brandPrimary: '#e8b4b8',
    brandSecondary: '#d4a5a5',
    brandAccent: '#a67c7c',
    brandText: '#4a3f3f',
    brandBg: '#fff5f5',
  },
  'modern-minimal': {
    name: 'Modern Minimal',
    brandPrimary: '#000000',
    brandSecondary: '#333333',
    brandAccent: '#ff6b6b',
    brandText: '#1a1a1a',
    brandBg: '#ffffff',
  },
  'garden-sage': {
    name: 'Garden Sage',
    brandPrimary: '#5f7161',
    brandSecondary: '#6d8b74',
    brandAccent: '#d0c9c0',
    brandText: '#3d3d3d',
    brandBg: '#f9f9f7',
  },
  'royal-navy': {
    name: 'Royal Navy',
    brandPrimary: '#1e3a5f',
    brandSecondary: '#2e5077',
    brandAccent: '#c9a227',
    brandText: '#1a1a1a',
    brandBg: '#f8f9fa',
  },
};
```

#### UI Components
- Color picker inputs (with hex validation)
- Preset palette buttons
- Live preview panel (shows invite card + dashboard elements)
- Contrast checker with accessibility warnings
- Reset to defaults button

---

### 5. Email Templates

**Location**: `src/app/(dashboard)/dashboard/settings/emails/page.tsx`

| Template | Description |
|----------|-------------|
| event-invitation | Initial event invite |
| event-reminder | Reminder emails |
| rsvp-confirmation | RSVP confirmation |
| companion-invite | Plus-one invitations |

**Customization Options**:
- Custom subject line
- Custom header text
- Custom footer text
- Preview with sample data

---

### 6. Security & Privacy

**Location**: `src/app/(dashboard)/dashboard/settings/security/page.tsx`

| Setting | Type | Description |
|---------|------|-------------|
| Change Password | action | Update password with current password verification |
| Two-Factor Auth | boolean | Enable/disable 2FA (TOTP) |
| Active Sessions | list | View and revoke active sessions |
| Delete Account | action | Permanently delete account (with confirmation) |

**UI Components**:
- Password change form (current + new + confirm)
- 2FA setup wizard with QR code
- Session list with device info and revoke buttons
- Danger zone with delete confirmation modal

---

## UI Implementation

### Settings Page Layout

**File**: `src/app/(dashboard)/dashboard/settings/layout.tsx`

```tsx
import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  User, Bell, Palette, Mail, Shield, Settings2 
} from 'lucide-react';

const settingsNav = [
  { href: '/dashboard/settings', label: 'General', icon: Settings2 },
  { href: '/dashboard/settings/profile', label: 'Profile', icon: User },
  { href: '/dashboard/settings/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/settings/branding', label: 'Branding', icon: Palette },
  { href: '/dashboard/settings/emails', label: 'Email Templates', icon: Mail },
  { href: '/dashboard/settings/security', label: 'Security', icon: Shield },
];

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="w-full md:w-64 shrink-0">
        <nav className="space-y-1">
          {settingsNav.map((item) => (
            <SettingsNavLink key={item.href} {...item} />
          ))}
        </nav>
      </aside>
      <main className="flex-1 min-w-0">
        {children}
      </main>
    </div>
  );
}
```

### Settings Form Pattern

```tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function SettingsSection({
  title,
  description,
  children,
  onSubmit,
  isLoading,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onSubmit: () => Promise<void>;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline">Cancel</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
```

---

## Runtime Theming

### CSS Variables Setup

**File**: `src/app/globals.css`

```css
:root {
  /* Brand colors (defaults) */
  --brand-primary: #0b5fff;
  --brand-secondary: #6366f1;
  --brand-accent: #ffd700;
  --brand-text: #0b2540;
  --brand-bg: #ffffff;
  
  /* Computed shades (can be set dynamically) */
  --brand-primary-light: color-mix(in srgb, var(--brand-primary) 20%, white);
  --brand-primary-dark: color-mix(in srgb, var(--brand-primary) 80%, black 20%);
}

.dark {
  --brand-bg: #0f0f23;
  --brand-text: #ffffff;
}
```

### Tailwind Configuration

**File**: `tailwind.config.ts`

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  // ... other config
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: 'var(--brand-primary)',
          secondary: 'var(--brand-secondary)',
          accent: 'var(--brand-accent)',
          light: 'var(--brand-primary-light)',
          dark: 'var(--brand-primary-dark)',
        },
        'brand-text': 'var(--brand-text)',
        'brand-bg': 'var(--brand-bg)',
      },
    },
  },
};

export default config;
```

### Theme Provider Component

**File**: `src/components/providers/theme-provider.tsx`

```tsx
'use client';

import { createContext, useContext, ReactNode } from 'react';

interface BrandingContextValue {
  brandPrimary: string;
  brandSecondary: string;
  brandAccent: string;
  brandText: string;
  brandBg: string;
}

const BrandingContext = createContext<BrandingContextValue | null>(null);

export function BrandingProvider({
  branding,
  children,
}: {
  branding: Partial<BrandingContextValue>;
  children: ReactNode;
}) {
  const cssVars = {
    '--brand-primary': branding.brandPrimary ?? '#0b5fff',
    '--brand-secondary': branding.brandSecondary ?? '#6366f1',
    '--brand-accent': branding.brandAccent ?? '#ffd700',
    '--brand-text': branding.brandText ?? '#0b2540',
    '--brand-bg': branding.brandBg ?? '#ffffff',
  } as React.CSSProperties;

  return (
    <BrandingContext.Provider value={branding as BrandingContextValue}>
      <div style={cssVars}>{children}</div>
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  return useContext(BrandingContext);
}
```

### Usage in Server Components

```tsx
// src/app/invite/[id]/page.tsx
import { prisma } from '@/lib/prisma';
import { BrandingProvider } from '@/components/providers/theme-provider';
import { InviteCard } from '@/components/invite-card';

export default async function InvitePage({ params }: { params: { id: string } }) {
  const invite = await prisma.invite.findUnique({
    where: { id: params.id },
    include: { event: true },
  });

  if (!invite) return notFound();

  const branding = {
    brandPrimary: invite.event.brandPrimary,
    brandSecondary: invite.event.brandSecondary,
    brandAccent: invite.event.brandAccent,
    brandText: invite.event.brandText,
    brandBg: invite.event.brandBg,
  };

  return (
    <BrandingProvider branding={branding}>
      <div className="min-h-screen bg-brand-bg text-brand-text">
        <InviteCard invite={invite} />
      </div>
    </BrandingProvider>
  );
}
```

---

## Testing & QA

### Unit Tests
- Settings form validation
- API route handlers
- Color contrast calculations
- Branding context provider

### Integration Tests
- Settings save/load flow
- Theme application across pages
- Permission checks (user can only edit own settings)

### Accessibility Tests
- Color contrast validation (WCAG AA)
- Form field labels and descriptions
- Keyboard navigation in settings
- Screen reader announcements for save states

### Visual Regression
- Settings pages with different themes
- Invite card with all preset palettes
- Dashboard components with custom branding

---

## Implementation Checklist

### Phase 1: Database & API Foundation
- [ ] Add `UserSettings` model to Prisma schema
- [ ] Add branding fields to `Event` model
- [ ] Add `NotificationLog` model
- [ ] Run Prisma migration
- [ ] Implement `GET/PUT /api/settings` route
- [ ] Implement `GET/PUT /api/events/[id]/branding` route
- [ ] Implement `GET/PUT /api/settings/profile` route
- [ ] Implement `PUT /api/settings/security/password` route

### Phase 2: CSS & Theming
- [ ] Add CSS variable defaults to `globals.css`
- [ ] Extend `tailwind.config.ts` with brand colors
- [ ] Create `BrandingProvider` component
- [ ] Update `Button` component to use brand colors
- [ ] Update `Card` component to use brand colors
- [ ] Update invite page to apply branding

### Phase 3: Settings UI
- [ ] Create settings layout with sidebar navigation
- [ ] Implement General settings page
- [ ] Implement Profile settings page
- [ ] Implement Notifications settings page
- [ ] Implement Branding settings page with:
  - [ ] Color pickers
  - [ ] Preset palettes
  - [ ] Live preview
  - [ ] Contrast checker
- [ ] Implement Security settings page
- [ ] Add toast notifications for save states

### Phase 4: Polish & Testing
- [ ] Add form validation with error messages
- [ ] Add loading states and skeletons
- [ ] Write unit tests for API routes
- [ ] Write integration tests for settings flow
- [ ] Run accessibility audit
- [ ] Create visual regression tests

### Phase 5: Documentation & Rollout
- [ ] Document API endpoints
- [ ] Create user guide for settings
- [ ] Deploy to staging for testing
- [ ] Collect feedback and iterate
- [ ] Full production release

---

## Quick Start Implementation

To begin implementing, start with these files in order:

1. **Update Prisma schema** - Add `UserSettings` model and branding fields
2. **Run migration** - `npx prisma migrate dev --name add_settings`
3. **Create API route** - `src/app/api/settings/route.ts`
4. **Add CSS variables** - Update `globals.css`
5. **Create settings page** - `src/app/(dashboard)/dashboard/settings/page.tsx`

Would you like me to implement any of these components now?
