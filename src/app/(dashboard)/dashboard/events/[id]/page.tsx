"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Edit2,
  Palette,
  Send,
  Trash2,
  ArrowLeft,
  UserPlus,
  CheckCircle,
  XCircle,
  HelpCircle,
} from 'lucide-react';

interface Guest {
  id: string;
  guestName: string;
  email?: string;
  rsvpStatus: string | null;
  tableId?: string | null;
  table?: {
    id: string;
    number: number;
    label: string | null;
  } | null;
}

interface EventDetails {
  id: string;
  title: string;
  type: string;
  date: string;
  time?: string;
  location: string;
  description?: string;
  hashtag?: string;
  guestLimit?: number;
  dressCode?: string;
  invites?: Guest[];
  _count?: {
    invites: number;
  };
}

export default function EventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string>('');
  const router = useRouter();
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendingInvites, setSendingInvites] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Resolve params promise
  useEffect(() => {
    let active = true;
    params.then(p => { if (active) setId(p.id); });
    return () => { active = false; };
  }, [params]);

  // Fetch event details
  useEffect(() => {
    if (!id) return;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/events/${id}`);
        const data = await response.json();

        if (!response.ok) {
          setError(data.error || 'Failed to fetch event.');
          return;
        }

        setEvent(data.event);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleSendInvitations = async () => {
    if (!id) return;
    setSendingInvites(true);
    try {
      const response = await fetch(`/api/events/${id}/invites/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseUrl: process.env.NEXT_PUBLIC_APP_URL }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to send invitations');
      }

      toast.success('Invitations sent successfully!');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send invitations';
      toast.error(errorMessage);
    } finally {
      setSendingInvites(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete event');
      }

      toast.success('Event deleted successfully');
      router.push('/dashboard/events');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete event';
      toast.error(errorMessage);
      setDeleting(false);
    }
  };

  const getRsvpStatusBadge = (status: string | null) => {
    const statusLower = status?.toLowerCase() || 'pending';
    const map: Record<string, { class: string; icon: React.ReactNode }> = {
      pending: { class: 'badge-soft-pending', icon: <HelpCircle className="h-3 w-3" /> },
      accepted: { class: 'badge-soft-success', icon: <CheckCircle className="h-3 w-3" /> },
      declined: { class: 'badge-soft-declined', icon: <XCircle className="h-3 w-3" /> },
    };
    const defaultConfig = { class: 'badge-soft-pending', icon: <HelpCircle className="h-3 w-3" /> };
    const config = map[statusLower] ?? defaultConfig;
    return (
      <Badge className={`${config.class} capitalize flex items-center gap-1`}>
        {config.icon}
        {statusLower}
      </Badge>
    );
  };

  const getRsvpStats = () => {
    if (!event?.invites) return { pending: 0, accepted: 0, declined: 0, total: 0 };
    const pending = event.invites.filter(g => !g.rsvpStatus || g.rsvpStatus.toLowerCase() === 'pending').length;
    const accepted = event.invites.filter(g => g.rsvpStatus?.toLowerCase() === 'accepted').length;
    const declined = event.invites.filter(g => g.rsvpStatus?.toLowerCase() === 'declined').length;
    return { pending, accepted, declined, total: event.invites.length };
  };

  if (loading) {
    return (
      <div className="section-frame py-8 space-y-6 animate-fade-up-soft">
        <Button variant="ghost" className="mb-4" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Card className="wedding-elevated-card">
          <CardHeader>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
            <Skeleton className="h-64" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="section-frame py-8 space-y-6">
        <Button variant="ghost" className="mb-4" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Card className="wedding-elevated-card bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive font-playfair-display">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{error || 'Event not found'}</p>
            <Button variant="outline" onClick={() => router.push('/dashboard/events')} className="mt-4">
              Back to Events
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = getRsvpStats();

  return (
    <div className="section-frame py-8 space-y-6 animate-fade-up-soft">
      {/* Back Button */}
      <Button variant="ghost" className="mb-2" onClick={() => router.back()}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      {/* Event Header */}
      <Card className="wedding-elevated-card">
        <CardHeader className="pb-4">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="space-y-2">
              <div className="accent-bar-gold">
                <CardTitle className="text-2xl sm:text-3xl font-bold text-royal-navy font-playfair-display">
                  {event.title}
                </CardTitle>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="text-royal-navy border-royal-navy/40 bg-gold-sand/10">
                  {event.type || 'Event'}
                </Badge>
                {event.hashtag && (
                  <Badge variant="secondary" className="bg-brand-accent/10 text-brand-accent">
                    #{event.hashtag}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/dashboard/events/${id}/edit`}>
                <Button variant="outline" size="sm" className="btn-outline-gold">
                  <Edit2 className="mr-1.5 h-3.5 w-3.5" />
                  Edit
                </Button>
              </Link>
              <Link href={`/dashboard/events/${id}/branding`}>
                <Button variant="outline" size="sm" className="btn-outline-gold">
                  <Palette className="mr-1.5 h-3.5 w-3.5" />
                  Branding
                </Button>
              </Link>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10">
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="wedding-elevated-card">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-playfair-display text-royal-navy">Delete Event</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete &quot;{event.title}&quot; and all associated guests and invitations. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="btn-outline-gold">Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive hover:bg-destructive/90 text-white"
                      onClick={handleDelete}
                      disabled={deleting}
                    >
                      {deleting ? 'Deleting...' : 'Delete Event'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Event Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-pearl-beige/50">
              <Calendar className="h-5 w-5 text-brand-accent" />
              <div>
                <p className="text-xs text-slate-gray">Date</p>
                <p className="font-medium text-royal-navy">{format(new Date(event.date), 'PPP')}</p>
              </div>
            </div>
            {event.time && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-pearl-beige/50">
                <Clock className="h-5 w-5 text-brand-accent" />
                <div>
                  <p className="text-xs text-slate-gray">Time</p>
                  <p className="font-medium text-royal-navy">{event.time}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-pearl-beige/50">
              <MapPin className="h-5 w-5 text-brand-accent" />
              <div>
                <p className="text-xs text-slate-gray">Location</p>
                <p className="font-medium text-royal-navy">{event.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-pearl-beige/50">
              <Users className="h-5 w-5 text-brand-accent" />
              <div>
                <p className="text-xs text-slate-gray">Guests</p>
                <p className="font-medium text-royal-navy">{stats.total} guests</p>
              </div>
            </div>
          </div>

          {event.description && (
            <div className="p-4 rounded-lg bg-pearl-beige/30 border border-brand-accent/10">
              <p className="text-sm text-slate-gray">{event.description}</p>
            </div>
          )}

          {event.dressCode && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-gray">Dress Code:</span>
              <Badge variant="outline" className="bg-white">{event.dressCode}</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* RSVP Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="wedding-elevated-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
                <p className="text-sm text-slate-gray">Pending</p>
              </div>
              <div className="p-3 rounded-full bg-amber-100">
                <HelpCircle className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="wedding-elevated-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
                <p className="text-sm text-slate-gray">Accepted</p>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="wedding-elevated-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-red-600">{stats.declined}</p>
                <p className="text-sm text-slate-gray">Declined</p>
              </div>
              <div className="p-3 rounded-full bg-red-100">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Guests Section */}
      <Card className="wedding-elevated-card">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold text-royal-navy font-playfair-display">
                Guests
              </CardTitle>
              <CardDescription className="text-slate-gray">
                Manage guests for this event
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/dashboard/guests/new?eventId=${id}`}>
                <Button variant="outline" size="sm" className="btn-outline-gold">
                  <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                  Add Guest
                </Button>
              </Link>
              {stats.total > 0 && (
                <Button
                  size="sm"
                  className="btn-gradient-primary"
                  onClick={handleSendInvitations}
                  disabled={sendingInvites}
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  {sendingInvites ? 'Sending...' : 'Send Invitations'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {(!event.invites || event.invites.length === 0) ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-gray text-lg font-medium mb-2">No guests yet</p>
              <p className="text-slate-400 text-sm mb-4">Start adding guests to your event</p>
              <Link href={`/dashboard/guests/new?eventId=${id}`}>
                <Button className="btn-gradient-primary">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Your First Guest
                </Button>
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-pearl-beige/40">
                    <TableHead className="font-semibold text-brand">Name</TableHead>
                    <TableHead className="font-semibold text-brand">Email</TableHead>
                    <TableHead className="font-semibold text-brand">Table</TableHead>
                    <TableHead className="font-semibold text-brand">RSVP Status</TableHead>
                    <TableHead className="font-semibold text-brand">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {event.invites.map((guest) => (
                    <TableRow key={guest.id} className="transition-colors hover:bg-pearl-beige/50">
                      <TableCell className="font-medium text-brand whitespace-nowrap">
                        {guest.guestName}
                      </TableCell>
                      <TableCell className="text-slate-gray">
                        {guest.email || '-'}
                      </TableCell>
                      <TableCell className="text-slate-gray">
                        {guest.table ? (
                          <Badge variant="outline" className="bg-pearl-beige/50 text-brand border-brand-accent/30">
                            {guest.table.label || `Table ${guest.table.number}`}
                          </Badge>
                        ) : (
                          <span className="text-slate-gray/60 italic">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>{getRsvpStatusBadge(guest.rsvpStatus)}</TableCell>
                      <TableCell>
                        <Link href={`/dashboard/guests/${guest.id}/edit`}>
                          <Button variant="ghost" size="icon" className="hover:text-brand-accent">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
