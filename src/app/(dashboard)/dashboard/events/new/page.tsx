"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Clock, MapPin, Type, Users, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { TimePickerInput } from '@/components/ui/time-picker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const createEventSchema = z.object({
  title: z.string().min(1, 'Event title is required'),
  type: z.enum(['wedding', 'birthday', 'anniversary', 'baby-shower', 'burial', 'corporate', 'graduation', 'reception', 'shower', 'rehearsal', 'other']).describe('Please select an event type'),
  customType: z.string().optional(),
  date: z.date({
    message: 'Please select a date',
  }),
  time: z.string().optional(),
  location: z.string().min(1, 'Event location is required'),
  description: z.string().optional(),
  hashtag: z.string().optional(),
  capacity: z.number().min(1, 'Capacity must be at least 1').optional(),
  dressCode: z.string().optional(),
  emailTemplate: z.enum(['wedding', 'birthday', 'anniversary', 'baby-shower', 'burial', 'corporate', 'graduation', 'event']).optional(),
  additionalInfo: z.string().optional(),
}).refine((data) => {
  if (data.type === 'other' && (!data.customType || data.customType.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: 'Custom event type is required when "Other" is selected',
  path: ['customType'],
});

type CreateEventFormValues = z.infer<typeof createEventSchema>;

// Get current year and extend range
const currentYear = new Date().getFullYear();
const startYear = currentYear;
const endYear = currentYear + 10;

export default function CreateEventPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventSchema),
  });

  const onSubmit = async (values: CreateEventFormValues) => {
    setError(null);
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error || 'Failed to create event.';
        setError(errorMsg);
        toast.error(errorMsg);
        return;
      }

      toast.success("Event created successfully!");
      router.push('/dashboard/events');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  return (
    <div className="section-frame py-6 sm:py-8 animate-fade-up-soft px-4 sm:px-6">
      <Card className="max-w-4xl mx-auto wedding-elevated-card">
        <CardHeader className="p-4 sm:p-6">
          <div className="accent-bar-gold mb-2">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-royal-navy" />
              <CardTitle className="text-2xl sm:text-3xl font-bold text-royal-navy font-playfair-display">
                Create New Event
              </CardTitle>
            </div>
          </div>
          <CardDescription className="text-slate-gray font-inter text-sm sm:text-base">
            Fill in the details for your upcoming celebration event.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 md:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <Label className="text-royal-navy font-inter flex items-center gap-2">
                  <Type className="h-4 w-4" />
                  Event Title
                </Label>
                <Input
                  placeholder="e.g., Wedding Ceremony"
                  {...register('title')}
                  disabled={isSubmitting}
                  className="input-elevated h-11 sm:h-12"
                />
                {errors.title && (
                  <p className="text-sm text-destructive font-inter">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-royal-navy font-inter">Event Type</Label>
                <Select
                  {...register('type')}
                  value={watch('type')}
                  onValueChange={(value: 'wedding' | 'birthday' | 'anniversary' | 'baby-shower' | 'burial' | 'corporate' | 'graduation' | 'reception' | 'shower' | 'rehearsal' | 'other') => setValue('type', value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="input-elevated h-11 sm:h-12">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="wedding">Wedding Ceremony</SelectItem>
                    <SelectItem value="birthday">Birthday Party</SelectItem>
                    <SelectItem value="anniversary">Anniversary</SelectItem>
                    <SelectItem value="baby-shower">Baby Shower</SelectItem>
                    <SelectItem value="burial">Memorial / Funeral</SelectItem>
                    <SelectItem value="corporate">Corporate Event</SelectItem>
                    <SelectItem value="graduation">Graduation</SelectItem>
                    <SelectItem value="reception">Reception</SelectItem>
                    <SelectItem value="shower">Bridal Shower</SelectItem>
                    <SelectItem value="rehearsal">Rehearsal Dinner</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-sm text-destructive font-inter">{errors.type.message}</p>
                )}
              </div>
            </div>

            {/* Custom Event Type Input - Shows when "other" is selected */}
            {watch('type') === 'other' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-royal-navy font-inter flex items-center gap-2">
                    <Type className="h-4 w-4" />
                    Custom Event Type
                  </Label>
                  <Input
                    placeholder="e.g., Housewarming, Retirement Party"
                    {...register('customType')}
                    disabled={isSubmitting}
                    className="input-elevated h-11 sm:h-12"
                  />
                  {errors.customType && (
                    <p className="text-sm text-destructive font-inter">{errors.customType.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-royal-navy font-inter flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Email Template Style
                  </Label>
                  <Select
                    value={watch('emailTemplate') || ''}
                    onValueChange={(value: 'wedding' | 'birthday' | 'anniversary' | 'baby-shower' | 'burial' | 'corporate' | 'graduation' | 'event') => setValue('emailTemplate', value)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="input-elevated h-11 sm:h-12">
                      <SelectValue placeholder="Select an email template style" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="event">General Event</SelectItem>
                      <SelectItem value="wedding">Wedding Style</SelectItem>
                      <SelectItem value="birthday">Birthday Style</SelectItem>
                      <SelectItem value="anniversary">Anniversary Style</SelectItem>
                      <SelectItem value="baby-shower">Baby Shower Style</SelectItem>
                      <SelectItem value="burial">Memorial Style</SelectItem>
                      <SelectItem value="corporate">Corporate Style</SelectItem>
                      <SelectItem value="graduation">Graduation Style</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-slate-gray font-inter">
                    Choose a template style for your invitation emails.
                  </p>
                </div>
              </div>
            )}

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <Label className="text-royal-navy font-inter flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  Date
                </Label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'input-elevated h-11 sm:h-12 w-full justify-start text-left font-normal',
                        !watch('date') && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {watch('date') ? (
                        format(watch('date'), 'PPP')
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-4 bg-white border shadow-lg rounded-lg" align="start">
                    <Calendar
                      mode="single"
                      selected={watch('date')}
                      onSelect={(date) => {
                        if (date) {
                          setValue('date', date);
                          setCalendarOpen(false);
                        }
                      }}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      captionLayout="dropdown"
                      fromYear={startYear}
                      toYear={endYear}
                      hideNavigation
                      className="rounded-lg"
                    />
                  </PopoverContent>
                </Popover>
                {errors.date && (
                  <p className="text-sm text-destructive font-inter">{errors.date.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-royal-navy font-inter flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time (Optional)
                </Label>
                <TimePickerInput
                  value={watch('time') || null}
                  onChange={(value) => setValue('time', value || undefined)}
                  disabled={isSubmitting}
                  className="input-elevated h-11 sm:h-12"
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label className="text-royal-navy font-inter flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Location
              </Label>
              <Input
                placeholder="e.g., Grand Ballroom, City Hall"
                {...register('location')}
                disabled={isSubmitting}
                className="input-elevated h-11 sm:h-12"
              />
              {errors.location && (
                <p className="text-sm text-destructive font-inter">{errors.location.message}</p>
              )}
            </div>

            {/* Capacity */}
            <div className="space-y-2">
              <Label className="text-royal-navy font-inter flex items-center gap-2">
                <Users className="h-4 w-4" />
                Expected Guests
              </Label>
              <Input
                type="number"
                placeholder="e.g., 100"
                {...register('capacity', { valueAsNumber: true })}
                disabled={isSubmitting}
                className="input-elevated h-11 sm:h-12"
              />
              {errors.capacity && (
                <p className="text-sm text-destructive font-inter">{errors.capacity.message}</p>
              )}
            </div>

            {/* Additional Details */}
            <div className="space-y-2">
              <Label className="text-royal-navy font-inter flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Event Description
              </Label>
              <Textarea
                placeholder="Share more details about your event..."
                {...register('description')}
                disabled={isSubmitting}
                className="input-elevated min-h-[100px] sm:min-h-[120px]"
              />
            </div>

            {/* Dress Code */}
            <div className="space-y-2">
              <Label className="text-royal-navy font-inter flex items-center gap-2">
                <span className="text-gold-foil">🎨</span>
                Dress Code Colour
              </Label>
              <Input
                placeholder="e.g., Navy Blue, Burgundy, Sage Green, Black"
                {...register('dressCode')}
                disabled={isSubmitting}
                className="input-elevated h-11 sm:h-12"
              />
              <p className="text-xs text-slate-gray font-inter">
                Specify a color theme to help your guests coordinate their attire.
              </p>
            </div>

            {/* Wedding Hashtag - Only show for wedding and reception */}
            {(watch('type') === 'wedding' || watch('type') === 'reception') && (
              <div className="space-y-2">
                <Label className="text-royal-navy font-inter flex items-center gap-2">
                  <span className="text-gold-foil">#</span>
                  Wedding Hashtag
                </Label>
                <Input
                  placeholder="e.g., #TobiMart2025"
                  {...register('hashtag')}
                  disabled={isSubmitting}
                  className="input-elevated h-11 sm:h-12"
                />
                <p className="text-xs text-slate-gray font-inter">
                  Perfect for social media! Guests can use this hashtag when sharing photos and memories.
                </p>
              </div>
            )}

            {error && (
              <div className="bg-destructive/10 p-3 rounded-md">
                <p className="text-sm text-destructive font-inter text-center">{error}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1 btn-outline-gold h-11 sm:h-auto order-2 sm:order-1"
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 btn-gradient-primary h-11 sm:h-auto order-1 sm:order-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating Event...' : 'Create Event'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
