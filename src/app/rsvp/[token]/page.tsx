'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, Info, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// MVP: Companion functionality commented out - Input not needed
// import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { BrandingProvider } from '@/components/providers/theme-provider';
import { resolveEventBranding } from '@/lib/resolve-event-branding';

const rsvpSchema = z.object({
  response: z.enum(['attending', 'not-attending']),
  // MVP: Companion functionality commented out
  // bringingGuests: z.enum(['yes', 'no']).optional(),
  // guestCount: z.number().min(0).optional(),
  // guestEmails: z.array(z.string().email()).optional(),
  message: z.string().optional(),
});

type RSVPFormValues = z.infer<typeof rsvpSchema>;

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  description?: string;
  brandPrimary?: string | null;
  brandSecondary?: string | null;
  brandAccent?: string | null;
  brandText?: string | null;
  brandBg?: string | null;
  paletteName?: string | null;
  // MVP: Companion functionality commented out
  // guestLimit?: number;
}

interface Guest {
  id: string;
  name: string;
  email: string;
  rsvpStatus?: 'attending' | 'not-attending';
  invitationToken: string;
  // MVP: Companion functionality commented out
  // guestLimit?: number;
  // guestCount?: number;
  // companionEmails?: string[];
}

export default function RSVPPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [event, setEvent] = useState<Event | null>(null);
  const [guest, setGuest] = useState<Guest | null>(null);
  // MVP: Companion functionality commented out
  // const [guestEmailsInput, setGuestEmailsInput] = useState('');

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    // MVP: Companion functionality commented out
    // setError: setFormError,
    // clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RSVPFormValues>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      // MVP: Companion functionality commented out
      // bringingGuests: 'no',
      // guestCount: 0,
      // guestEmails: [],
      message: '',
    },
  });

  const responseValue = watch('response');
  // MVP: Companion functionality commented out
  // const bringingGuestsValue = watch('bringingGuests');
  // const guestCountValue = watch('guestCount') ?? 0;
  // const allowedGuestLimit = Math.max(0, guest?.guestLimit ?? event?.guestLimit ?? 0);
  // const guestCountOptions = Array.from({ length: allowedGuestLimit }, (_, index) => index + 1);
  // const canBringGuests = allowedGuestLimit > 0;
  // const showGuestPreferences = responseValue === 'attending';
  // const showGuestCountSelect =
  //   showGuestPreferences && bringingGuestsValue === 'yes' && canBringGuests;
  // const companionEmailCount = showGuestCountSelect ? guestCountValue : 0;
  // const showCompanionEmailInput = companionEmailCount > 0;

  useEffect(() => {
    if (!token) {
      return;
    }

    const fetchInvitation = async () => {
      try {
        setLoading(true);
        setLoadError(null);

        const response = await fetch(`/api/rsvp/${token}`);
        const data = await response.json();

        if (!response.ok) {
          setLoadError(data.error || 'Failed to load invitation details.');
          return;
        }

        console.log('[RSVPPage] Loaded branding data:', data.event); // Log for debugging

        setEvent(data.event);
        setGuest(data.guest);

        // MVP: Companion functionality commented out
        // const companionEmails = Array.isArray(data.guest.companionEmails)
        //   ? data.guest.companionEmails
        //   : [];
        // const clampedGuestLimit = Math.max(0, data.guest.guestLimit ?? data.event.guestLimit ?? 0);
        // const storedGuestCount = Math.max(0, data.guest.guestCount ?? 0);
        // const adjustedGuestCount = Math.min(storedGuestCount, clampedGuestLimit);
        // const bringingGuestsDefault: RSVPFormValues['bringingGuests'] =
        //   adjustedGuestCount > 0 ? 'yes' : 'no';

        reset({
          // MVP: Companion functionality commented out
          // bringingGuests: bringingGuestsDefault,
          // guestCount: adjustedGuestCount,
          // guestEmails: bringingGuestsDefault === 'yes' ? companionEmails : [],
          message: '',
        } as Partial<RSVPFormValues>);

        // MVP: Companion functionality commented out
        // setValue('bringingGuests', bringingGuestsDefault);
        // setValue('guestCount', adjustedGuestCount);
        // setValue('guestEmails', bringingGuestsDefault === 'yes' ? companionEmails : []);
        // setGuestEmailsInput(
        //   bringingGuestsDefault === 'yes' ? companionEmails.join(', ') : ''
        // );
        // clearErrors();

        if (data.guest.rsvpStatus === 'attending' || data.guest.rsvpStatus === 'not-attending') {
          // Guest has already RSVP'd - redirect to invite page to show digital card
          router.push(`/invite/${data.guest.id}`);
          return;
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
        setLoadError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    void fetchInvitation();
  }, [token, reset, setValue, router]);

  // MVP: Companion functionality commented out
  // useEffect(() => {
  //   if (responseValue !== 'attending') {
  //     setGuestEmailsInput('');
  //     setValue('bringingGuests', 'no');
  //     setValue('guestCount', 0);
  //     setValue('guestEmails', []);
  //     clearErrors(['guestEmails', 'guestCount', 'bringingGuests']);
  //   }
  // }, [responseValue, setValue, clearErrors]);

  // useEffect(() => {
  //   if (bringingGuestsValue !== 'yes') {
  //     if (guestCountValue !== 0) {
  //       setValue('guestCount', 0);
  //     }
  //     return;
  //   }
  //
  //   if (guestCountValue > allowedGuestLimit) {
  //     const nextCount = Math.max(0, allowedGuestLimit);
  //     setValue('guestCount', nextCount);
  //     setGuestEmailsInput('');
  //     setValue('guestEmails', []);
  //     clearErrors('guestEmails');
  //   }
  // }, [bringingGuestsValue, guestCountValue, allowedGuestLimit, setValue, clearErrors]);

  // useEffect(() => {
  //   if (!canBringGuests && bringingGuestsValue === 'yes') {
  //     setValue('bringingGuests', 'no');
  //     setValue('guestCount', 0);
  //     setGuestEmailsInput('');
  //     setValue('guestEmails', []);
  //     clearErrors(['guestEmails', 'guestCount', 'bringingGuests']);
  //   }
  // }, [canBringGuests, bringingGuestsValue, setValue, clearErrors]);

  const onSubmit = async (values: RSVPFormValues) => {
    try {
      // MVP: Companion functionality commented out
      // const bringingGuests = values.bringingGuests === 'yes';
      // const normalizedGuestCount = bringingGuests ? Math.max(0, values.guestCount ?? 0) : 0;

      // MVP: Companion validation commented out
      // if (values.response === 'attending') {
      //   if (bringingGuests && !canBringGuests) {
      //     setFormError('bringingGuests', {
      //       type: 'manual',
      //       message: 'This invitation does not include additional guests.',
      //     });
      //     return;
      //   }
      //
      //   if (bringingGuests) {
      //     if (normalizedGuestCount <= 0) {
      //       setFormError('guestCount', {
      //         type: 'manual',
      //         message: 'Please select how many guests you will bring.',
      //       });
      //       return;
      //     }
      //
      //     if (normalizedGuestCount > allowedGuestLimit) {
      //       setFormError('guestCount', {
      //         type: 'manual',
      //         message: `You can bring up to ${allowedGuestLimit} guest${allowedGuestLimit === 1 ? '' : 's'}.`,
      //       });
      //       return;
      //     }
      //   }
      //
      //   const providedGuestEmails = bringingGuests ? values.guestEmails?.length ?? 0 : 0;
      //
      //   if (bringingGuests) {
      //     if (providedGuestEmails !== normalizedGuestCount) {
      //       setFormError('guestEmails', {
      //         type: 'manual',
      //         message: `Please provide exactly ${normalizedGuestCount} email${normalizedGuestCount === 1 ? '' : 's'} for your guest${normalizedGuestCount === 1 ? '' : 's'}.`,
      //       });
      //       return;
      //     }
      //   } else {
      //     if ((values.guestEmails?.length ?? 0) > 0) {
      //       setGuestEmailsInput('');
      //       setValue('guestEmails', []);
      //     }
      //     clearErrors('guestEmails');
      //   }
      //
      //   clearErrors(['guestCount', 'bringingGuests']);
      // }

      const payload = {
        response: values.response,
        // MVP: Companion functionality commented out
        // bringingGuests: values.bringingGuests ?? 'no',
        // guestCount: values.response === 'attending' ? normalizedGuestCount : 0,
        // guestEmails:
        //   values.response === 'attending' && bringingGuests ? values.guestEmails ?? [] : [],
        message: values.message ?? '',
      };

      const response = await fetch(`/api/rsvp/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Failed to submit RSVP.');
        return;
      }

      toast.success('Your RSVP has been submitted. Thank you!');

      setTimeout(() => {
        router.push(`/invite/${guest?.id}`);
      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
      toast.error(errorMessage);
    }
  };

  const resolvedBranding = event ? resolveEventBranding({
    brandPrimary: event.brandPrimary ?? null,
    brandSecondary: event.brandSecondary ?? null,
    brandAccent: event.brandAccent ?? null,
    brandText: event.brandText ?? null,
    brandBg: event.brandBg ?? null,
    paletteName: event.paletteName ?? null,
  }) : undefined;
  
  // Convert BrandingColors (with nullable) to Partial<BrandColors> (non-nullable strings only)
  const brandingColors = resolvedBranding ? {
    ...(resolvedBranding.primary && { primary: resolvedBranding.primary }),
    ...(resolvedBranding.secondary && { secondary: resolvedBranding.secondary }),
    ...(resolvedBranding.accent && { accent: resolvedBranding.accent }),
    ...(resolvedBranding.text && { text: resolvedBranding.text }),
    ...(resolvedBranding.background && { background: resolvedBranding.background }),
  } : undefined;

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg/50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl animate-pulse bg-white">
          <CardHeader className="space-y-2">
            <div className="h-8 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-200 rounded" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loadError || !event || !guest) {
    return (
      <div className="min-h-screen bg-brand-bg/50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl bg-white">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-destructive">
              {loadError || 'Invalid Invitation'}
            </CardTitle>
            <CardDescription>
              This invitation link appears to be invalid or has expired.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please contact the event organizer for assistance.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <BrandingProvider initialColors={brandingColors ?? {}} initialPalette={event.paletteName ?? null}>
      <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 transition-colors duration-300">
        <Card className="w-full max-w-2xl shadow-2xl bg-brand-bg border-brand/20">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-brand font-playfair-display">
              {event.title}
            </CardTitle>
            <CardDescription className="text-lg font-inter text-brand-text/80">
              Dear {guest.name}, please confirm your attendance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="grid gap-4 p-6 bg-brand-accent/10 rounded-lg border border-brand-accent/20">
              <div className="flex items-center gap-2 text-brand">
                <Calendar className="h-5 w-5" />
                <span className="font-medium text-brand-text">
                  {format(new Date(event.date), 'EEEE, MMMM do, yyyy')}
                </span>
              </div>
              <div className="flex items-center gap-2 text-brand">
                <MapPin className="h-5 w-5" />
                <span className="text-brand-text">{event.location}</span>
              </div>
              {event.description && (
                <div className="flex items-start gap-2 text-brand">
                  <Info className="h-5 w-5 mt-1" />
                  <p className="text-sm text-brand-text/90">{event.description}</p>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-brand-text">Will you be attending?</Label>
                <Select
                  value={responseValue ?? ''}
                  onValueChange={(value) => setValue('response', value as RSVPFormValues['response'])}
                >
                  <SelectTrigger className="border-brand/30 focus:ring-brand">
                    <SelectValue placeholder="Select your response" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="attending">Yes, I will attend</SelectItem>
                    <SelectItem value="not-attending">No, I cannot attend</SelectItem>
                  </SelectContent>
                </Select>
                {errors.response && (
                  <p className="text-sm text-destructive">{errors.response.message}</p>
                )}
              </div>

              {/* MVP: Companion functionality commented out */}
              {/* ... (Kept existing comments) ... */}

              <div className="space-y-2">
                <Label className="text-brand-text">Message (Optional)</Label>
                <Textarea
                  placeholder="Leave a message for the couple..."
                  className="wedding-textarea border-brand/30 focus:ring-brand"
                  onChange={(event) => setValue('message', event.target.value)}
                />
              </div>

              <Button type="submit" className="w-full bg-royal-navy hover:bg-royal-navy/90 text-white" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit RSVP'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </BrandingProvider>
  );
}