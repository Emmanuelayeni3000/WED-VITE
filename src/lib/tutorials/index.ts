import { Tutorial } from '@/components/tutorial';

/**
 * Global Welcome Tour
 * Brief 3-4 step overview shown on first dashboard visit
 */
export const globalWelcomeTour: Tutorial = {
    id: 'global-welcome',
    name: 'Welcome to Elivra',
    steps: [
        {
            id: 'welcome-header',
            targetSelector: '[data-tutorial="dashboard-header"]',
            title: 'Welcome to Elivra! 🎉',
            description: 'Your all-in-one platform for managing events, guests, and RSVPs. Let me show you around quickly!',
            position: 'bottom',
        },
        {
            id: 'quick-actions',
            targetSelector: '[data-tutorial="quick-actions"]',
            title: 'Quick Actions',
            description: 'Create new events, manage guests, and access key features right from your dashboard.',
            position: 'bottom',
        },
        {
            id: 'stats-overview',
            targetSelector: '[data-tutorial="stats-cards"]',
            title: 'Your Event Stats',
            description: 'Track your RSVPs, guest counts, and event progress at a glance.',
            position: 'bottom',
        },
        {
            id: 'sidebar-nav',
            targetSelector: '[data-tutorial="mobile-menu"], [data-tutorial="sidebar-nav"]',
            title: 'Navigation Menu',
            description: 'Tap the menu button to access Events, Guests, Tables, RSVP management, and Settings. Happy planning!',
            position: 'bottom',
        },
    ],
};

/**
 * Dashboard Page Tutorial
 */
export const dashboardTutorial: Tutorial = {
    id: 'dashboard-page',
    name: 'Dashboard Overview',
    steps: [
        {
            id: 'dashboard-welcome',
            targetSelector: '[data-tutorial="dashboard-header"]',
            title: 'Your Dashboard',
            description: 'This is your command center. Here you can see an overview of all your events and recent activity.',
            position: 'bottom',
        },
        {
            id: 'create-event-btn',
            targetSelector: '[data-tutorial="create-event-btn"]',
            title: 'Create Your First Event',
            description: 'Click here to create a new event. You can set up weddings, birthdays, corporate events, and more!',
            position: 'bottom',
        },
        {
            id: 'upcoming-events',
            targetSelector: '[data-tutorial="upcoming-events"]',
            title: 'Upcoming Events',
            description: 'Your upcoming events will appear here. Click on any event to view details and manage guests.',
            position: 'top',
        },
    ],
};

/**
 * Events Page Tutorial
 */
export const eventsTutorial: Tutorial = {
    id: 'events-page',
    name: 'Events Management',
    steps: [
        {
            id: 'events-list',
            targetSelector: '[data-tutorial="events-list"]',
            title: 'Your Events',
            description: 'All your events are listed here. Each card shows key details like date, location, and guest count.',
            position: 'bottom',
        },
        {
            id: 'event-title',
            targetSelector: '[data-tutorial="event-title"]',
            title: 'Event Details',
            description: 'Click on the event title to view the full event details page with RSVPs, guests, and more.',
            position: 'bottom',
        },
        {
            id: 'event-edit',
            targetSelector: '[data-tutorial="event-edit"]',
            title: 'Edit Event',
            description: 'Click here to edit your event details like date, time, location, and description.',
            position: 'top',
        },
        {
            id: 'event-branding',
            targetSelector: '[data-tutorial="event-branding"]',
            title: 'Customize Branding',
            description: 'Personalize your invitations with custom colors, styles, and branding to match your event theme.',
            position: 'top',
        },
        {
            id: 'event-guests',
            targetSelector: '[data-tutorial="event-guests"]',
            title: 'Add Guests',
            description: 'Add guests to your event and manage your guest list. You can also import guests from a spreadsheet!',
            position: 'top',
        },
        {
            id: 'new-event-btn',
            targetSelector: '[data-tutorial="new-event-btn"]',
            title: 'Create More Events',
            description: 'Ready to plan another celebration? Click here to create a new event!',
            position: 'bottom',
        },
    ],
};

/**
 * Guests Page Tutorial
 */
export const guestsTutorial: Tutorial = {
    id: 'guests-page',
    name: 'Guest Management',
    steps: [
        {
            id: 'guest-table',
            targetSelector: '[data-tutorial="guest-table"]',
            title: 'Guest List',
            description: 'View all your guests here. You can see their RSVP status, table assignment, and contact info.',
            position: 'bottom',
        },
        {
            id: 'add-guest-btn',
            targetSelector: '[data-tutorial="add-guest-btn"]',
            title: 'Add Guests',
            description: 'Click here to add new guests. You can add them one-by-one or import from a spreadsheet.',
            position: 'bottom',
        },
        {
            id: 'guest-filters',
            targetSelector: '[data-tutorial="guest-filters"]',
            title: 'Filter & Search',
            description: 'Use filters to find guests by event, RSVP status, or table. Search by name or email.',
            position: 'bottom',
        },
        {
            id: 'guest-actions',
            targetSelector: '[data-tutorial="guest-actions"]',
            title: 'Guest Actions',
            description: 'Send invitations, assign tables, and manage individual guests from the action buttons.',
            position: 'left',
        },
    ],
};

/**
 * Tables Page Tutorial
 */
export const tablesTutorial: Tutorial = {
    id: 'tables-page',
    name: 'Table Management',
    steps: [
        {
            id: 'tables-overview',
            targetSelector: '[data-tutorial="tables-grid"]',
            title: 'Seating Arrangement',
            description: 'Manage your event seating here. Each table shows capacity and assigned guests.',
            position: 'bottom',
        },
        {
            id: 'create-table-btn',
            targetSelector: '[data-tutorial="create-table-btn"]',
            title: 'Create Tables',
            description: 'Add individual tables or generate multiple tables at once for your event.',
            position: 'bottom',
        },
        {
            id: 'table-assignment',
            targetSelector: '[data-tutorial="table-card"]',
            title: 'Assign Guests',
            description: 'Click on a table to view and manage assigned guests. Drag-and-drop coming soon!',
            position: 'right',
        },
    ],
};

// Export all tutorials
export const tutorials = {
    'global-welcome': globalWelcomeTour,
    'dashboard-page': dashboardTutorial,
    'events-page': eventsTutorial,
    'guests-page': guestsTutorial,
    'tables-page': tablesTutorial,
};

export type TutorialId = keyof typeof tutorials;
