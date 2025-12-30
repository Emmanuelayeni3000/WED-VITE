import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import Header from '@/components/layout/header'
import FaqSection from '@/components/home/FaqSection'
import {
  Mail,
  CalendarCheck,
  Users,
  Calendar,
  QrCode,
  Heart,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  MousePointerClick,
  ClipboardCheck,
  Bell,
  Download,
  Smartphone,
  PenLine,
  UserPlus,
  Table2,
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-pearl-beige to-pure-white text-royal-navy">
      <Header />

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden px-4 pt-28 pb-20 sm:px-6 md:pb-28 lg:px-10 lg:pt-32">
        <div className="absolute inset-0">
          <Image
            src="/images/hero1.jpg"
            alt="Elegant wedding celebration"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center transition-transform duration-[4s] ease-out hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/10  backdrop-blur-[1px]" />
        </div>

        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-10 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
          <div className="flex-1 space-y-8">
            <div
              className="mx-auto w-16 border-t-4 border-gold-foil sm:mx-0"
              aria-hidden="true"
            />
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.4em] text-royal-navy">
                digital invitations
              </p>
              <h1 className="font-playfair-display text-[2.6rem] font-bold leading-tight text-royal-navy sm:text-5xl lg:text-6xl xl:text-7xl">
                Craft the perfect invite for life&apos;s most{' '}
                <span className="text-gold-foil font-great-vibes">
                  elegant moments
                </span>
              </h1>
            </div>
            <p className="max-w-2xl text-base leading-relaxed text-pure-white sm:text-lg lg:text-xl">
              Create stunning digital invitations, manage RSVPs effortlessly,
              organize table seating, and deliver memorable guest experiences —
              all from one elegant platform.
            </p>
            <div className="flex w-full flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/signup" className="sm:w-auto">
                <Button className="w-full wedding-button-primary group relative overflow-hidden px-8 py-4 text-lg font-semibold shadow-xl sm:w-auto">
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    Start Creating Free
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="absolute inset-0 scale-x-0 bg-white/20 transition-transform duration-500 ease-in-out group-hover:scale-x-100" />
                </Button>
              </Link>
              <Link href="/qr-scanner" className="sm:w-auto">
                <Button
                  variant="outline"
                  className="w-full wedding-button-secondary items-center px-8 py-4 text-lg font-semibold text-pure-white shadow-lg transition-all duration-300 ease-out hover:-translate-y-1 hover:text-royal-navy hover:shadow-xl sm:w-auto"
                >
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                  <span>Scan Invite QR Code</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center gap-4 rounded-3xl bg-white/10 p-6 backdrop-blur-sm lg:max-w-sm">
            <p className="font-inter text-sm uppercase tracking-[0.4em] text-pure-white">
              Trusted by planners
            </p>
            <div className="grid w-full grid-cols-2 gap-4 text-left text-royal-navy">
              <div>
                <p className="text-3xl font-semibold">12k+</p>
                <p className="text-sm">Invitations created</p>
              </div>
              <div>
                <p className="text-3xl font-semibold">98%</p>
                <p className="text-sm">Five-star feedback</p>
              </div>
              <div>
                <p className="text-3xl font-semibold">4x</p>
                <p className="text-sm">Faster RSVPs</p>
              </div>
              <div>
                <p className="text-3xl font-semibold">30+</p>
                <p className="text-sm">Premium templates</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative overflow-hidden py-20 sm:py-24 bg-linear-to-b from-pure-white to-pearl-beige/50">
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold-foil/80">
              Simple & Elegant
            </p>
            <h2 className="mt-4 font-playfair-display text-3xl text-royal-navy sm:text-4xl lg:text-5xl">
              How{' '}
              <span className="text-gold-foil font-great-vibes">Elivra</span>{' '}
              Works
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-gray sm:text-lg">
              From event creation to guest check-in, manage your entire
              celebration in four simple steps.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Step 1 */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-gold-foil to-gold-sand text-royal-navy font-bold text-xl shadow-lg">
                1
              </div>
              <Card className="h-full pt-8 animate-featureIn bg-white/80 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-pearl-beige">
                    <PenLine className="h-8 w-8 text-royal-navy" />
                  </div>
                  <h3 className="text-lg font-semibold text-royal-navy mb-2">
                    Create Your Event
                  </h3>
                  <p className="text-sm text-slate-gray">
                    Set up your wedding, reception, or celebration with date,
                    venue, dress code, and custom branding colors.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-gold-foil to-gold-sand text-royal-navy font-bold text-xl shadow-lg">
                2
              </div>
              <Card
                className="h-full pt-8 animate-featureIn bg-white/80 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{ animationDelay: '100ms' }}
              >
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-pearl-beige">
                    <UserPlus className="h-8 w-8 text-royal-navy" />
                  </div>
                  <h3 className="text-lg font-semibold text-royal-navy mb-2">
                    Add Your Guests
                  </h3>
                  <p className="text-sm text-slate-gray">
                    Add your guests individually. Assign table seating and send
                    personalized digital invitations.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-gold-foil to-gold-sand text-royal-navy font-bold text-xl shadow-lg">
                3
              </div>
              <Card
                className="h-full pt-8 animate-featureIn bg-white/80 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{ animationDelay: '200ms' }}
              >
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-pearl-beige">
                    <ClipboardCheck className="h-8 w-8 text-royal-navy" />
                  </div>
                  <h3 className="text-lg font-semibold text-royal-navy mb-2">
                    Collect RSVPs
                  </h3>
                  <p className="text-sm text-slate-gray">
                    Guests respond through beautiful RSVP pages. Track
                    attendance in real-time with automated reminders.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Step 4 */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-gold-foil to-gold-sand text-royal-navy font-bold text-xl shadow-lg">
                4
              </div>
              <Card
                className="h-full pt-8 animate-featureIn bg-white/80 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{ animationDelay: '300ms' }}
              >
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-pearl-beige">
                    <QrCode className="h-8 w-8 text-royal-navy" />
                  </div>
                  <h3 className="text-lg font-semibold text-royal-navy mb-2">
                    Celebrate!
                  </h3>
                  <p className="text-sm text-slate-gray">
                    Guests download invite cards with QR codes. Scan at venue
                    for instant check-in with table assignments.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Connecting line for desktop */}
          <div className="hidden lg:block absolute top-[220px] left-[15%] right-[15%] h-0.5 bg-linear-to-r from-transparent via-gold-foil/30 to-transparent" />
        </div>
      </section>

      {/* Features Section */}
      <section className="relative overflow-hidden py-20 sm:py-24">
        <div className="absolute inset-0 bg-linear-to-br from-pearl-beige/90 to-pure-white" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold-foil/80">
              Everything You Need
            </p>
            <h2
              id="features-heading"
              className="mt-4 font-playfair-display text-3xl text-royal-navy sm:text-4xl lg:text-5xl"
            >
              Powerful features for a{' '}
              <span className="text-gold-foil font-great-vibes">flawless</span>{' '}
              celebration
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-gray sm:text-lg">
              From stunning invitations to seamless guest management — every
              tool designed for elegance and efficiency.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {/* Feature 1: Invitations */}
            <Card
              role="article"
              aria-labelledby="feature-1"
              className="animate-featureIn bg-white/70 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-within:ring-4 focus-within:ring-gold-foil/30"
            >
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/30">
                    <Mail
                      className="h-6 w-6 text-royal-navy"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3
                      id="feature-1"
                      className="text-xl font-semibold text-royal-navy"
                    >
                      Beautiful Invitations
                    </h3>
                    <p className="mt-2 text-slate-gray">
                      Create personalized digital invitations with premium
                      templates. Each guest gets a unique QR code for easy
                      access.
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-gray">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Custom event branding
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Downloadable invite cards
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature 2: RSVP */}
            <Card
              role="article"
              aria-labelledby="feature-2"
              className="animate-featureIn bg-white/70 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-within:ring-4 focus-within:ring-gold-foil/30"
            >
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/30">
                    <CalendarCheck
                      className="h-6 w-6 text-royal-navy"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3
                      id="feature-2"
                      className="text-xl font-semibold text-royal-navy"
                    >
                      Smart RSVP Tracking
                    </h3>
                    <p className="mt-2 text-slate-gray">
                      Guests RSVP through elegant forms. Get real-time
                      notifications and automatic attendance tracking.
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-gray">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Instant email notifications
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Guest message support
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature 3: Table Seating */}
            <Card
              role="article"
              aria-labelledby="feature-3"
              className="animate-featureIn bg-white/70 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-within:ring-4 focus-within:ring-gold-foil/30"
            >
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/30">
                    <Table2
                      className="h-6 w-6 text-royal-navy"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3
                      id="feature-3"
                      className="text-xl font-semibold text-royal-navy"
                    >
                      Table Seating Management
                    </h3>
                    <p className="mt-2 text-slate-gray">
                      Organize tables with custom labels and capacities.
                      Auto-assign guests or drag-and-drop for precise control.
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-gray">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Table numbers on invite cards
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Bulk table generation
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature 4: Guest Management */}
            <Card
              role="article"
              aria-labelledby="feature-4"
              className="animate-featureIn bg-white/70 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-within:ring-4 focus-within:ring-gold-foil/30"
            >
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/30">
                    <Users
                      className="h-6 w-6 text-royal-navy"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3
                      id="feature-4"
                      className="text-xl font-semibold text-royal-navy"
                    >
                      Guest Management
                    </h3>
                    <p className="mt-2 text-slate-gray">
                      Add guests manually or import in bulk. Search, filter, and
                      manage all your guests from one dashboard.
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-gray">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        CSV/Excel import
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Resend invitations easily
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature 5: QR Check-in */}
            <Card
              role="article"
              aria-labelledby="feature-5"
              className="animate-featureIn bg-white/70 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-within:ring-4 focus-within:ring-gold-foil/30"
            >
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/30">
                    <QrCode
                      className="h-6 w-6 text-royal-navy"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3
                      id="feature-5"
                      className="text-xl font-semibold text-royal-navy"
                    >
                      QR Code Check-in
                    </h3>
                    <p className="mt-2 text-slate-gray">
                      Every invite has a unique QR code. Scan at the venue for
                      instant guest verification and table lookup.
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-gray">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Built-in QR scanner
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Works on any device
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature 6: Reminders */}
            <Card
              role="article"
              aria-labelledby="feature-6"
              className="animate-featureIn bg-white/70 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-within:ring-4 focus-within:ring-gold-foil/30"
            >
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/30">
                    <Bell
                      className="h-6 w-6 text-royal-navy"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3
                      id="feature-6"
                      className="text-xl font-semibold text-royal-navy"
                    >
                      Automated Reminders
                    </h3>
                    <p className="mt-2 text-slate-gray">
                      Send email reminders to guests who haven&apos;t responded.
                      Customize timing and messages.
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-gray">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        RSVP deadline reminders
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-foil" />
                        Event day notifications
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Guest Experience Section */}
      <section className="relative overflow-hidden py-20 sm:py-24 bg-royal-navy">
        <div className="absolute inset-0 bg-[url('/patterns/elegant-pattern.svg')] opacity-5" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold-foil/80">
                For Your Guests
              </p>
              <h2 className="font-playfair-display text-3xl leading-tight text-pure-white sm:text-4xl lg:text-5xl">
                A{' '}
                <span className="text-gold-foil font-great-vibes">
                  delightful
                </span>{' '}
                experience for every guest
              </h2>
              <p className="text-base leading-relaxed text-pure-white/80 sm:text-lg">
                Your guests receive more than just an invitation — they get a
                complete digital experience that makes responding and attending
                effortless.
              </p>

              <div className="space-y-4 pt-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-foil/20">
                    <Smartphone className="h-5 w-5 text-gold-foil" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-pure-white">
                      Mobile-First Design
                    </h4>
                    <p className="text-sm text-pure-white/70">
                      Beautiful on every device — phone, tablet, or desktop.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-foil/20">
                    <MousePointerClick className="h-5 w-5 text-gold-foil" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-pure-white">
                      One-Click RSVP
                    </h4>
                    <p className="text-sm text-pure-white/70">
                      Guests respond in seconds with a simple, elegant form.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-foil/20">
                    <Download className="h-5 w-5 text-gold-foil" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-pure-white">
                      Downloadable Invite Card
                    </h4>
                    <p className="text-sm text-pure-white/70">
                      After RSVPing, guests can save their personalized invite
                      card with QR code and table number.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-2xl bg-linear-to-br from-white/10 to-white/5 p-6 backdrop-blur-sm border border-white/10">
                <div className="space-y-4">
                  {/* Mock Guest Journey */}
                  <div className="rounded-xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-wider text-gold-foil mb-2">
                      Step 1: Receive Invitation
                    </p>
                    <p className="text-sm text-pure-white/80">
                      📧 Guest receives email with personalized invitation link
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-wider text-gold-foil mb-2">
                      Step 2: View & RSVP
                    </p>
                    <p className="text-sm text-pure-white/80">
                      💌 Opens beautiful invitation page with event details →
                      Clicks &quot;Attending&quot;
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-wider text-gold-foil mb-2">
                      Step 3: Get Invite Card
                    </p>
                    <p className="text-sm text-pure-white/80">
                      🎫 Downloads invite card showing: Name, Table 5, QR Code
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-wider text-gold-foil mb-2">
                      Step 4: Check-in at Venue
                    </p>
                    <p className="text-sm text-pure-white/80">
                      ✨ Shows QR code → Staff scans → Instant verification!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FaqSection />

      {/* Call to Action Section */}
      <section className="relative overflow-hidden bg-linear-to-b from-[#ffffff] to-pearl-beige py-20">
        <div className="absolute inset-0 bg-[url('/patterns/elegant-pattern.svg')] opacity-5" />
        <div
          className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-gold-foil/30 to-transparent"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-2 md:items-center lg:px-8">
          <div className="space-y-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold-foil/80">
              ready to begin?
            </p>
            <h2 className="font-playfair-display text-3xl leading-tight text-royal-navy sm:text-4xl lg:text-5xl">
              Start planning your{' '}
              <span className="text-gold-foil font-great-vibes">perfect</span>{' '}
              celebration today
            </h2>
            <p className="text-base leading-relaxed text-slate-gray sm:text-lg">
              Join thousands of couples and event planners who trust Elivra to
              create unforgettable experiences — from the first invite to the
              final toast.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/signup">
                <Button
                  variant="brand"
                  className="group relative overflow-hidden bg-linear-to-r from-gold-foil to-gold-sand px-8 py-4 text-lg font-semibold text-royal-navy shadow-xl transition hover:-translate-y-1 focus-visible:ring-0"
                  style={{ WebkitTapHighlightColor: 'none' }}
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-royal-navy text-pure-white">
                      <Heart className="h-4 w-4" aria-hidden="true" />
                    </span>
                    Create Your First Event
                  </span>
                  <span className="absolute inset-0 scale-x-0 bg-white/10 transition-transform duration-500 ease-in-out group-hover:scale-x-100" />
                </Button>
              </Link>
              <Link
                href="/signin"
                className="text-center text-sm font-semibold text-royal-navy underline underline-offset-4 hover:text-gold-foil"
              >
                Already have an account?
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <Card className="animate-featureIn flex items-start gap-4 bg-white/70 p-6 backdrop-blur-md">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/40">
                <Sparkles
                  className="h-6 w-6 text-royal-navy"
                  aria-hidden="true"
                />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-royal-navy">
                  Free to Start
                </h3>
                <p className="mt-1 text-sm text-slate-gray">
                  Create events, add guests, and send invitations — no credit
                  card required to get started.
                </p>
              </div>
            </Card>
            <Card className="animate-featureIn flex items-start gap-4 bg-white/65 p-6 backdrop-blur-md">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pearl-beige ring-1 ring-white/40">
                <Calendar
                  className="h-6 w-6 text-royal-navy"
                  aria-hidden="true"
                />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-royal-navy">
                  All Event Types
                </h3>
                <p className="mt-1 text-sm text-slate-gray">
                  Weddings, receptions, showers, rehearsal dinners, galas —
                  Elivra handles them all beautifully.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Elegant Footer */}
      <footer className="relative overflow-hidden bg-royal-navy py-16 text-[#ffffff]">
        <div className="absolute inset-0 bg-[url('/patterns/footer-pattern.svg')] opacity-5" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-4">
            <div className="space-y-4">
              <Link href="/" className="inline-block">
                <Image
                  src="/Elivra-footer.png"
                  alt="Elivra Logo"
                  width={180}
                  height={48}
                  className="h-15 w-auto"
                />
              </Link>
              <p className="font-inter text-pure-white/80 leading-relaxed">
                Crafting beautiful event experiences through elegant digital
                invitations and seamless guest management.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-playfair-display text-xl">Product</h4>
              <nav className="space-y-2">
                <Link
                  href="/signup"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  Get Started
                </Link>
                <Link
                  href="/qr-scanner"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  QR Scanner
                </Link>
                <Link
                  href="/templates"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  Templates
                </Link>
              </nav>
            </div>

            <div className="space-y-4">
              <h4 className="font-playfair-display text-xl">Support</h4>
              <nav className="space-y-2">
                <Link
                  href="/help"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  Help Center
                </Link>
                <Link
                  href="/contact"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  Contact Us
                </Link>
                <Link
                  href="/faq"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  FAQs
                </Link>
              </nav>
            </div>

            <div className="space-y-4">
              <h4 className="font-playfair-display text-xl">Legal</h4>
              <nav className="space-y-2">
                <Link
                  href="/privacy"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  Terms of Service
                </Link>
                <Link
                  href="/cookies"
                  className="block text-pure-white/75 transition hover:text-gold-foil"
                >
                  Cookie Policy
                </Link>
              </nav>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-6 border-t border-white/20 pt-8 text-sm text-pure-white/65 sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} Elivra. All rights reserved.
            </p>
            <p className="text-pure-white/50">
              Developed by{' '}
              <a
                href="https://eawebcraft.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold-foil hover:text-gold-foil/80 transition"
              >
                Emmanuel Ayeni
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
