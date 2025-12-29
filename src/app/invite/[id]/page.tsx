import { prisma } from '@/lib/prisma'
import { notFound, redirect } from 'next/navigation'
import Image from 'next/image'
import { generateQRCodeDataURL } from '@/lib/qr-code'
import { format } from 'date-fns'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CalendarDays, MapPin, Clock, Users } from 'lucide-react'
import Link from 'next/link'
import DownloadInviteCard from '@/components/download-invite-card'
import { BrandingProvider } from '@/components/providers/theme-provider'
import { resolveEventBranding } from '@/lib/resolve-event-branding'

interface InvitePageProps {
  params: Promise<{
    id: string
  }>
}

export const dynamic = 'force-dynamic' // Disable caching for this page

export default async function InvitePage({ params }: InvitePageProps) {
  const { id } = await params

  const invite = await prisma.invite.findUnique({
    where: { id },
    include: {
      event: true,
      table: {
        select: {
          id: true,
          number: true,
          label: true,
        },
      },
    },
  })

  if (!invite || !invite.event) {
    notFound()
  }

  // Resolve branding colors
  const resolvedColors = resolveEventBranding({
    brandPrimary: invite.event.brandPrimary,
    brandSecondary: invite.event.brandSecondary,
    brandAccent: invite.event.brandAccent,
    brandText: invite.event.brandText,
    brandBg: invite.event.brandBg,
    paletteName: invite.event.paletteName,
  })

  // Ensure mandatory fields for inline styles and BrandingProvider to prevent "undefined" in CSS
  const brandingColors = {
    primary: resolvedColors.primary || '#1D3557',
    secondary: resolvedColors.secondary || '#C9A368',
    accent: resolvedColors.accent || '#E63946',
    text: resolvedColors.text || '#1D3557',
    background: resolvedColors.background || '#F5F0E6',
  }

  console.log(`[InvitePage] Event ID: ${id}`);
  console.log(`[InvitePage] Raw Branding:`, {
    paletteName: invite.event.paletteName,
    brandPrimary: invite.event.brandPrimary,
    brandBg: invite.event.brandBg
  });
  console.log(`[InvitePage] Resolved Colors:`, brandingColors);

  // Ensure mandatory fields for BrandingProvider (fallback to safe defaults if resolve returns partial/empty)
  // BrandingProvider's initialColors expects Partial<BrandColors>, so this is compatible.
  
  const normalizedStatus = invite.rsvpStatus?.toLowerCase()
  const rsvpToken = invite.qrCode?.includes('/')
    ? invite.qrCode.split('/').filter(Boolean).pop()
    : invite.qrCode
  const effectiveToken = rsvpToken ?? invite.id

  // Enforce RSVP-first flow: if guest hasn't responded, send them to the RSVP form
  if (!normalizedStatus || normalizedStatus === 'pending') {
    redirect(`/rsvp/${effectiveToken}`)
  }

  // Generate QR code data URL for display on the page - use smart invitation link
  const invitationLink = `${process.env.NEXT_PUBLIC_APP_URL}/invitation/${effectiveToken}`
  const qrCodeDataURL = await generateQRCodeDataURL(invitationLink, 256) // Larger QR code for display

  return (
    <BrandingProvider initialColors={brandingColors} initialPalette={invite.event.paletteName}>
      <div 
        className="min-h-screen section-frame py-12 animate-fade-up-soft flex items-center justify-center bg-brand-bg transition-colors duration-300"
        style={{ backgroundColor: brandingColors.background }}
      >
        <Card
          id="invitation-card"
          className="w-full max-w-3xl mx-auto px-4 md:px-8 py-10 text-center space-y-8 bg-brand-bg bg-none border-brand/20 shadow-2xl rounded-3xl"
          style={{ 
            backgroundColor: brandingColors.background,
            borderColor: `${brandingColors.secondary}33` // 20% opacity approx 
          }}
        >
          <CardContent className="space-y-8 p-0">
            <div>
              <div 
                className="accent-bar-gold mb-4 mx-auto w-16 h-1 bg-brand-accent rounded-full"
                style={{ backgroundColor: brandingColors.accent }}
              ></div>
              <h1 
                className="text-4xl md:text-5xl font-bold text-brand font-playfair-display leading-tight tracking-tight"
                style={{ color: brandingColors.secondary }}
              >
                Dear {invite.guestName}!
              </h1>
              
              <p 
                className="text-xl md:text-2xl text-brand-text/80 font-inter leading-relaxed mt-4"
                style={{ color: brandingColors.text }}
              >
                You&apos;re invited to{' '}
                {invite.event.type === 'wedding'
                  ? 'the wedding celebration of'
                  : `our ${invite.event.type}`}
              </p>
              <h2 
                className="text-5xl md:text-6xl font-bold text-brand-secondary font-great-vibes leading-tight tracking-tight mt-4"
                style={{ color: brandingColors.secondary }}
              >
                {invite.event.title}
              </h2>
              {invite.event.hashtag && (
                <div className="mt-4">
                  <span 
                    className="inline-block bg-brand-accent/10 text-brand-accent px-4 py-2 rounded-full text-lg font-medium border border-brand-accent/20"
                    style={{ 
                      backgroundColor: `${brandingColors.secondary}10`, 
                      color: brandingColors.secondary,
                      borderColor: `${brandingColors.secondary}20`
                    }}
                  >
                    #{invite.event.hashtag}
                  </span>
                </div>
              )}
              {invite.message && (
                <p className="text-md text-brand-text/70 mt-6 italic font-inter max-w-xl mx-auto">
                  &ldquo;{invite.message}&rdquo;
                </p>
              )}
            </div>

            <div
              className={`grid gap-6 md:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 font-inter text-brand-text text-left max-w-4xl mx-auto items-stretch justify-items-center`}
            >
              <div className="flex flex-col items-center justify-center p-6 w-full h-full bg-brand-secondary/5 rounded-2xl border border-brand-secondary/10 hover:bg-brand-secondary/10 transition-colors text-center aspect-square md:aspect-auto min-h-[160px]">
                <CalendarDays className="h-8 w-8 text-brand mb-3" style={{ color: brandingColors.primary }} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-brand-text/60 mb-2 font-medium">
                    Date
                  </p>
                  <p 
                    className="text-lg font-semibold text-brand font-playfair-display"
                    style={{ color: brandingColors.secondary }}
                  >
                    {format(new Date(invite.event.date), 'MMMM do, yyyy')}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center p-6 w-full h-full bg-brand-secondary/5 rounded-2xl border border-brand-secondary/10 hover:bg-brand-secondary/10 transition-colors text-center aspect-square md:aspect-auto min-h-[160px]">
                <MapPin className="h-8 w-8 text-brand mb-3" style={{ color: brandingColors.primary }} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-brand-text/60 mb-2 font-medium">
                    Location
                  </p>
                  <p 
                    className="text-lg font-semibold text-brand font-playfair-display break-words max-w-[200px]"
                    style={{ color: brandingColors.secondary }}
                  >
                    {invite.event.location}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center p-6 w-full h-full bg-brand-secondary/5 rounded-2xl border border-brand-secondary/10 hover:bg-brand-secondary/10 transition-colors text-center aspect-square md:aspect-auto min-h-[160px]">
                <Clock className="h-8 w-8 text-brand mb-3" style={{ color: brandingColors.primary }} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-brand-text/60 mb-2 font-medium">
                    Time
                  </p>
                  <p 
                    className="text-lg font-semibold text-brand font-playfair-display"
                    style={{ color: brandingColors.secondary }}
                  >
                    {invite.event.time || 'TBA'}
                  </p>
                </div>
              </div>
              {invite.event.dressCode && (
                <div className="flex flex-col items-center justify-center p-6 w-full h-full bg-brand-secondary/5 rounded-2xl border border-brand-secondary/10 hover:bg-brand-secondary/10 transition-colors text-center aspect-square md:aspect-auto min-h-[160px] md:col-span-2 lg:col-span-3">
                  <span className="text-3xl mb-3">🎨</span>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-brand-text/60 mb-2 font-medium">
                      Dress Code Colour
                    </p>
                    <p 
                      className="text-lg font-semibold text-brand font-playfair-display"
                      style={{ color: brandingColors.secondary }}
                    >
                      {invite.event.dressCode}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* MVP: Table Assignment Display - Only show for attending guests with assigned tables */}
            {normalizedStatus === 'attending' && invite.table && (
              <div className="bg-linear-to-r from-brand-accent/5 via-brand-accent/10 to-brand-accent/5 border border-brand-accent/20 rounded-xl p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Users className="h-5 w-5 text-brand-accent" style={{ color: brandingColors.accent }} />
                  <p 
                    className="text-xs uppercase tracking-[0.2em] text-brand-accent font-medium"
                    style={{ color: brandingColors.accent }}
                  >
                    Your Table
                  </p>
                </div>
                <div className="flex items-center justify-center">
                  <div className="bg-brand-bg border-2 border-brand-accent rounded-lg px-8 py-4 shadow-sm" style={{ backgroundColor: brandingColors.background, borderColor: brandingColors.accent }}>
                    <p 
                      className="text-4xl font-bold text-brand font-playfair-display"
                      style={{ color: brandingColors.secondary }}
                    > 
                      {invite.table.number}
                    </p>
                  </div>
                </div>
                {invite.table.label && (
                  <p className="text-sm text-brand-text/80 mt-3 font-medium">
                    {invite.table.label}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col items-center space-y-5">
              <div className="relative group">
                <Image
                  src={qrCodeDataURL}
                  alt="Invitation QR Code"
                  width={256}
                  height={256}
                  className="border border-brand/20 rounded-lg shadow-lg bg-white p-2 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-brand-accent/40 pointer-events-none" />
              </div>
              <p className="text-sm text-brand-text/70 font-inter">
                Scan this code for quick access to your invitation.
              </p>
              <div className="flex flex-wrap gap-3 justify-center download-exclude">
                <DownloadInviteCard
                  cardElementId="invitation-card"
                  inviteTitle={invite.event.title}
                />
                {(!normalizedStatus || normalizedStatus === 'pending') && (
                  <Link href={`/rsvp/${effectiveToken}`}>
                    <Button className="font-medium bg-brand text-white hover:bg-brand/90 transition-colors">
                      RSVP Now
                    </Button>
                  </Link>
                )}
                {normalizedStatus && normalizedStatus !== 'pending' && (
                  <div className="text-center">
                    {normalizedStatus === 'attending' ? (
                      <>
                        <p className="text-sm text-green-600 font-medium">
                          ✓ RSVP Confirmed
                        </p>
                        <p className="text-xs text-brand-text/70">
                          Thank you for celebrating with us—we&apos;ll see you
                          there!
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-amber-600 font-medium">
                          RSVP Recorded
                        </p>
                        <p className="text-xs text-brand-text/70">
                          We&apos;re sorry you can&apos;t make it, but your
                          response has been saved.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-brand/10 font-inter">
              <p className="text-sm text-brand-text/60">
                RSVP Status:{' '}
                <span className="font-semibold capitalize text-brand">
                  {normalizedStatus?.replace('-', ' ') || 'pending'}
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </BrandingProvider>
  )
}
