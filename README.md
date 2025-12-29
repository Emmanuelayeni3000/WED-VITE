# Elivra - Elegant Event Invitations & Management Platform

A comprehensive, feature-rich event planning application built with modern web technologies to help couples and event planners manage every aspect of their special celebrations—from guest lists and invitations to table seating and real-time check-ins.

## 👨‍💻 Developer

**Emmanuel Ayeni** - Full-Stack Developer

## 📋 Overview

Elivra is a powerful, all-in-one event management platform that streamlines the entire event planning process. From event creation and guest management to invitation handling, RSVP tracking, table seating arrangements, and custom branding, Elivra provides all the tools needed to create unforgettable celebrations with elegance and efficiency.

## ✨ Key Features

### 🎉 Event Management
- **Multi-Event Support**: Create and manage multiple events simultaneously
- **Event Templates**: Quick setup with pre-designed elegant templates
- **Comprehensive Details**: Date, time, location, description, hashtags, dress codes
- **Event Customization**: Full control over event settings and configurations
- **RSVP Deadlines**: Set and manage response deadlines
- **Guest Limits**: Control maximum attendees per event

### 👥 Advanced Guest Management
- **Complete Guest Database**: Comprehensive guest list with detailed information
- **Bulk Import**: CSV import for quick guest list creation
- **Guest Tracking**: Name, email, phone, RSVP status, dietary requirements
- **Guest Categorization**: Filter and organize guests by status and attributes
- **Companion Guest System**: Allow guests to bring plus-ones with email invitations
- **Real-Time Updates**: Live guest count and RSVP statistics

### 🪑 Table Seating Management
- **Visual Table Layout**: Create and organize tables with custom capacities
- **Smart Assignment**: Assign guests to tables with capacity validation
- **Table Customization**: Number tables, add labels (VIP, Family, Friends)
- **Companion Seating**: Keep primary guests and companions together
- **Flexible Capacity**: Set default and custom table capacities
- **Seating Overview**: View complete seating arrangements at a glance
- **Unassigned Guest Tracking**: Monitor guests without table assignments

### 💌 Invitation System
- **Digital Invitations**: Beautiful, responsive email invitations
- **Bulk Sending**: Send invitations to multiple guests at once
- **QR Code Generation**: Unique QR codes for each invitation
- **QR Code Scanning**: Real-time check-in system with QR scanner
- **Invitation Tracking**: Monitor sent, viewed, and responded invitations
- **Custom Messages**: Personalize invitations with custom text
- **Companion Invites**: Automated companion guest invitation system
- **Resend Capability**: Easily resend invitations to guests

### 🎨 Branding & Theming
- **Custom Color Palettes**: Define primary, secondary, accent, text, and background colors
- **Preset Themes**: Choose from elegant pre-designed color schemes:
  - Elegant Gold
  - Romantic Blush
  - Modern Minimal
  - Garden Sage
  - Royal Navy
- **Live Preview**: See branding changes in real-time
- **Email Template Branding**: Custom colors applied to all email communications
- **Event-Specific Branding**: Different themes for different events
- **Hex Color Support**: Full control with hex color inputs

### ⚙️ Comprehensive Settings System
- **User Profile Settings**: 
  - Name, email, phone, avatar
  - Timezone and locale preferences
- **Notification Preferences**:
  - Email notifications toggle
  - RSVP alerts
  - Reminder alerts
  - Marketing emails
  - Weekly digest
- **Event Defaults**:
  - Default guest limits
  - Default templates
  - Auto-send reminders
- **Security Settings**:
  - Password management
  - Two-factor authentication (2FA)
  - Session timeout configuration
- **UI Preferences**:
  - Dashboard layout (grid/list)
  - Sidebar collapse state
  - Theme selection (light/dark/system)

### 📊 Dashboard & Analytics
- **Interactive Dashboard**: Real-time event overview
- **Guest Statistics**: Accepted, declined, pending RSVPs
- **Event Progress**: Visual progress tracking
- **Quick Actions**: Fast access to common tasks
- **Recent Activity**: Monitor latest guest responses
- **Multi-Event View**: Manage all events from one place

### 📧 Email Management
- **Automated Emails**: Invitation, reminder, and confirmation emails
- **Custom Templates**: Branded email templates with event colors
- **Resend Integration**: Reliable email delivery via Resend API
- **Email Tracking**: Monitor email delivery status
- **Companion Notifications**: Automated companion guest emails

### 📱 User Experience
- **Fully Responsive**: Optimized for desktop, tablet, and mobile
- **Modern UI**: Built with shadcn/ui components
- **Intuitive Navigation**: Sidebar navigation with mobile hamburger menu
- **Loading States**: Smooth loading indicators
- **Toast Notifications**: Real-time feedback with Sonner
- **Form Validation**: Comprehensive input validation with Zod
- **Accessibility**: WCAG-compliant design patterns

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router and Server Components
- **React 19** - Latest React with concurrent features
- **TypeScript 5** - Type-safe development
- **Tailwind CSS 4** - Utility-first CSS framework
- **shadcn/ui** - High-quality, accessible UI components
- **Lucide React** - Beautiful, consistent icon library
- **Framer Motion** - Smooth animations and transitions
- **React Hook Form** - Performant form management
- **Zod 4** - TypeScript-first schema validation

### Backend & Database
- **Next.js API Routes** - Server-side API endpoints
- **Prisma 6** - Next-generation ORM
- **PostgreSQL** - Robust relational database
- **NextAuth.js 4** - Complete authentication solution
- **bcryptjs** - Password hashing

### State Management & Data
- **Zustand** - Lightweight state management
- **React Query** (via Next.js) - Server state management
- **Server Components** - Efficient data fetching

### Email & Communications
- **Resend** - Modern email API
- **React Email** - Email template components
- **Custom Email Templates** - Branded, responsive emails

### Additional Features
- **QRCode.react** - QR code generation
- **html2canvas** - Screenshot/download capabilities
- **PapaParse** - CSV parsing for bulk imports
- **date-fns** - Modern date utility library
- **next-themes** - Theme management

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript ESLint** - TypeScript-specific linting
- **Jest** - Unit testing framework
- **Testing Library** - React component testing
- **Husky** - Git hooks
- **lint-staged** - Pre-commit linting

## 📋 Prerequisites

Before running this project, ensure you have:

- **Node.js** (version 20 or higher)
- **npm**, **yarn**, or **pnpm** package manager
- **PostgreSQL** database (local or cloud)
- **Git** for version control
- **Resend API Key** for email functionality

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Emmanuelayeni3000/ELIVRA.git
cd ELIVRA
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Set Up Environment Variables
Create a `.env.development.local` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/elivra"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-generate-with-openssl"

# Email (Resend)
RESEND_API_KEY="re_your_resend_api_key"
RESEND_FROM_EMAIL="noreply@yourdomain.com"

# Optional: Production settings
NODE_ENV="development"
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 4. Set Up the Database
```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Optional: Seed database with templates
npm run db:seed
```

### 5. Run the Development Server
```bash
npm run dev
```

### 6. Open Your Browser
Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage Guide

### Getting Started

1. **Create an Account**
   - Sign up with email and password
   - Verify your email address
   - Complete your profile

2. **Create Your First Event**
   - Click "Create Event" from the dashboard
   - Choose a template or start from scratch
   - Fill in event details (title, date, location, etc.)
   - Set guest limits and RSVP deadlines

3. **Customize Event Branding**
   - Navigate to Settings → Branding
   - Choose a preset palette or create custom colors
   - Preview changes in real-time
   - Save your branding preferences

4. **Add Guests**
   - Go to Guests page
   - Add guests manually or import via CSV
   - Set individual guest limits for plus-ones
   - Organize guests by categories

5. **Set Up Table Seating**
   - Navigate to Tables page
   - Create tables with numbers and capacities
   - Assign guests to tables
   - View seating arrangement overview

6. **Send Invitations**
   - Go to Invitations page
   - Select guests to invite
   - Customize invitation message
   - Send invitations (includes QR codes)

7. **Track RSVPs**
   - Monitor responses in real-time
   - View accepted, declined, and pending guests
   - Check guest counts and dietary requirements
   - Resend invitations if needed

8. **Event Day Check-In**
   - Use QR Scanner for quick check-ins
   - Track actual attendance
   - Monitor table occupancy

### Key Workflows

#### Bulk Guest Import
1. Prepare CSV file with columns: `name`, `email`, `phone` (optional)
2. Navigate to Guests → Import
3. Upload CSV file
4. Review and confirm import
5. Guests are added to your event

#### Companion Guest Management
1. Set `guestLimit` when adding a guest
2. Guest receives invitation with companion option
3. Guest provides companion email during RSVP
4. System automatically sends companion invitation
5. Track companion RSVPs separately

#### Table Seating Assignment
1. Create tables with capacities
2. Assign primary guests to tables
3. System validates capacity
4. Companions are seated with primary guests
5. View and adjust assignments as needed

#### Custom Branding Setup
1. Go to Settings → Branding
2. Select a preset palette or create custom
3. Adjust colors using hex inputs
4. Preview changes on invitation card
5. Save and apply to all event communications

## 📁 Project Structure

```
elivra/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                  # Authentication pages
│   │   │   ├── signin/              # Sign in page
│   │   │   └── signup/              # Sign up page
│   │   ├── (dashboard)/             # Dashboard layout group
│   │   │   ├── dashboard/           # Main dashboard pages
│   │   │   │   ├── events/          # Events management
│   │   │   │   ├── guests/          # Guest list management
│   │   │   │   ├── invitations/     # Invitation management
│   │   │   │   ├── rsvp/            # RSVP tracking
│   │   │   │   ├── tables/          # Table seating
│   │   │   │   └── settings/        # User settings
│   │   │   │       ├── profile/     # Profile settings
│   │   │   │       ├── notifications/ # Notification preferences
│   │   │   │       ├── branding/    # Branding & theming
│   │   │   │       ├── event-defaults/ # Event defaults
│   │   │   │       └── security/    # Security settings
│   │   │   └── layout.tsx           # Dashboard layout
│   │   ├── api/                     # API routes
│   │   │   ├── auth/                # Authentication endpoints
│   │   │   ├── events/              # Event CRUD
│   │   │   ├── guests/              # Guest management
│   │   │   ├── invites/             # Invitation handling
│   │   │   ├── tables/              # Table management
│   │   │   └── settings/            # Settings API
│   │   ├── invite/[id]/             # Public invitation page
│   │   ├── rsvp/[token]/            # RSVP response page
│   │   ├── qr-scanner/              # QR code scanner
│   │   └── layout.tsx               # Root layout
│   ├── components/                   # React components
│   │   ├── ui/                      # shadcn/ui components
│   │   ├── layout/                  # Layout components
│   │   ├── providers/               # Context providers
│   │   └── ...                      # Feature components
│   ├── lib/                         # Utility libraries
│   │   ├── auth.ts                  # NextAuth configuration
│   │   ├── prisma.ts                # Prisma client
│   │   ├── email.ts                 # Email utilities
│   │   └── utils.ts                 # Helper functions
│   ├── emails/                      # Email templates
│   │   ├── invitation-email.tsx     # Invitation template
│   │   ├── reminder-email.tsx       # Reminder template
│   │   └── companion-email.tsx      # Companion invite template
│   ├── store/                       # Zustand stores
│   │   └── event-store.ts           # Event state management
│   └── types/                       # TypeScript definitions
│       └── index.ts                 # Type exports
├── prisma/                          # Database
│   ├── schema.prisma                # Database schema
│   └── seed.ts                      # Database seeding
├── public/                          # Static assets
│   ├── images/                      # Image files
│   └── ...                          # Other static files
├── .env.development.local           # Environment variables
├── .env.example                     # Environment template
├── next.config.ts                   # Next.js configuration
├── tailwind.config.ts               # Tailwind configuration
├── tsconfig.json                    # TypeScript configuration
└── package.json                     # Dependencies
```

## 🗄️ Database Schema

### Core Models
- **User**: User accounts and authentication
- **UserSettings**: User preferences and settings
- **Event**: Event details and configuration
- **Invite**: Guest invitations and RSVP tracking
- **CompanionInvite**: Companion guest invitations
- **Table**: Table seating arrangements
- **Template**: Event templates
- **Reminder**: Email reminders
- **NotificationLog**: Email delivery tracking
- **RSVP**: RSVP responses and details

### Key Relationships
- User → Events (1:N)
- User → UserSettings (1:1)
- Event → Invites (1:N)
- Event → Tables (1:N)
- Event → Template (N:1)
- Invite → CompanionInvites (1:N)
- Invite → Table (N:1)
- Invite → RSVP (1:1)

## 📄 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint errors
npm run type-check       # TypeScript type checking
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting

# Database
npm run db:generate      # Generate Prisma Client
npm run db:push          # Push schema to database
npm run db:migrate       # Run migrations
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database
npm run db:reset         # Reset database

# Testing
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report

# Analysis
npm run analyze          # Analyze bundle size
```

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

### How to Contribute

1. **Fork the Repository**
   ```bash
   git clone https://github.com/Emmanuelayeni3000/ELIVRA.git
   ```

2. **Create a Feature Branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make Your Changes**
   - Write clean, documented code
   - Follow existing code style
   - Add tests for new features
   - Update documentation

4. **Commit Your Changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```

5. **Push to Your Branch**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **Open a Pull Request**
   - Describe your changes
   - Reference any related issues
   - Wait for review

### Code Style Guidelines
- Use TypeScript for all new code
- Follow ESLint and Prettier configurations
- Write meaningful commit messages
- Add comments for complex logic
- Keep components small and focused

## 🐛 Known Issues & Roadmap

### Current Limitations
- Companion guest feature is currently in MVP stage
- Advanced seating algorithms in development
- Mobile QR scanner requires camera permissions

### Upcoming Features
- [ ] Advanced table seating with drag-and-drop
- [ ] Real-time check-in dashboard
- [ ] Guest dietary requirement tracking
- [ ] Event timeline management
- [ ] Photo gallery integration
- [ ] Gift registry integration
- [ ] Multi-language support
- [ ] SMS notifications
- [ ] Calendar integration (Google, Apple)
- [ ] Printable seating charts

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact & Support

**Emmanuel Ayeni** - Full-Stack Developer

- **Email**: ayeniemmanuel914@gmail.com
- **LinkedIn**: [Emmanuel Ayeni](https://linkedin.com/in/emmanuel-ayeni)
- **GitHub**: [@Emmanuelayeni3000](https://github.com/Emmanuelayeni3000)
- **Project Repository**: [ELIVRA on GitHub](https://github.com/Emmanuelayeni3000/ELIVRA)

### Getting Help
- 📖 Check the documentation above
- 🐛 Report bugs via GitHub Issues
- 💡 Request features via GitHub Discussions
- 📧 Email for support inquiries

---

## 🎯 About Elivra

Elivra transforms the way you create and manage event invitations. From elegant weddings to exclusive galas, our platform helps you craft the perfect invite for life's most elegant moments.

### Why Choose Elivra?

✨ **Elegant Design** - Beautiful, modern interface with customizable branding  
📊 **Comprehensive Management** - Everything you need in one platform  
🎨 **Full Customization** - Make it yours with custom colors and themes  
📧 **Automated Communications** - Set it and forget it email system  
🪑 **Smart Seating** - Intelligent table assignment and management  
📱 **QR Code Integration** - Modern check-in with QR codes  
👥 **Companion Support** - Seamless plus-one management  
🔒 **Secure & Private** - Your data is safe and secure  
📈 **Real-Time Analytics** - Track everything in real-time  
💪 **Scalable** - From intimate gatherings to large celebrations  

### Perfect For
- 💍 Weddings & Receptions
- 🎉 Birthday Parties
- 🎓 Graduation Celebrations
- 🏢 Corporate Events
- 🎊 Anniversary Parties
- 🍽️ Dinner Parties
- 🎭 Galas & Fundraisers
- 👶 Baby Showers
- 💐 Bridal Showers
- And any special celebration!

---

**Made with ❤️ by Emmanuel Ayeni for couples and event planners creating unforgettable celebrations.**

*Last Updated: December 2025*
