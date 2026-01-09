'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import Link from 'next/link'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Mail,
  AlertTriangle,
  Calendar,
  TableIcon,
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Guest {
  id: string
  guestName: string
  email?: string
  rsvpStatus: 'PENDING' | 'CONFIRMED' | 'DECLINED'
  tableId?: string | null
  table?: {
    id: string
    number: number
    label: string | null
  } | null
  eventId: string
  event: {
    title: string
  }
}

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [filteredGuests, setFilteredGuests] = useState<Guest[]>([])
  const [events, setEvents] = useState<{ id: string; title: string }[]>([])
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [eventFilter, setEventFilter] = useState<string>('all')
  const [noTableModalOpen, setNoTableModalOpen] = useState(false)
  const [selectedGuestForModal, setSelectedGuestForModal] =
    useState<Guest | null>(null)
  const [eventHasTables, setEventHasTables] = useState(false)
  const [checkingTables, setCheckingTables] = useState(false)

  useEffect(() => {
    fetchGuests()
    fetchEvents()
  }, [])

  useEffect(() => {
    let filtered = guests

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        guest =>
          guest.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          guest.email?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Event filter
    if (eventFilter !== 'all') {
      filtered = filtered.filter(guest => guest.eventId === eventFilter)
    }

    setFilteredGuests(filtered)
  }, [searchTerm, eventFilter, guests])

  const fetchGuests = async () => {
    try {
      setError(null)
      const response = await fetch('/api/guests')
      if (!response.ok) {
        throw new Error('Failed to fetch guests')
      }
      const data = await response.json()
      setGuests(data.guests || [])
      setFilteredGuests(data.guests || [])
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to fetch guests'
      setError(errorMessage)
      toast.error(errorMessage)
    }
  }

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events')
      if (!response.ok) throw new Error('Failed to fetch events')
      const data = await response.json()
      setEvents(data.events || [])
    } catch (err) {
      console.error('Error fetching events:', err)
    }
  }

  const checkEventTables = async (eventId: string) => {
    try {
      setCheckingTables(true)
      const response = await fetch(`/api/tables?eventId=${eventId}`)
      if (!response.ok) throw new Error('Failed to fetch tables')
      const data = await response.json()
      setEventHasTables((data.tables || []).length > 0)
    } catch (err) {
      console.error('Error checking tables:', err)
      setEventHasTables(false)
    } finally {
      setCheckingTables(false)
    }
  }

  const openNoTableModal = (guest: Guest) => {
    setSelectedGuestForModal(guest)
    setNoTableModalOpen(true)
    checkEventTables(guest.eventId)
  }

  const handleDelete = async (guestId: string) => {
    const promise = new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(`/api/guests/${guestId}`, {
          method: 'DELETE',
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Failed to delete guest')
        }

        setGuests(prev => prev.filter(guest => guest.id !== guestId))
        resolve('Guest deleted successfully')
      } catch (err) {
        reject(err)
      }
    })

    toast.promise(promise, {
      loading: 'Deleting guest...',
      success: 'Guest deleted successfully',
      error: 'Failed to delete guest',
    })
  }

  const handleResendInvite = async (guestId: string) => {
    const promise = new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(`/api/guests/${guestId}/resend-invite`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ baseUrl: process.env.NEXT_PUBLIC_APP_URL }),
        })

        if (!response.ok) {
          throw new Error('Failed to resend invitation')
        }

        resolve('Invitation sent successfully')
      } catch (err) {
        reject(err)
      }
    })

    toast.promise(promise, {
      loading: 'Sending invitation...',
      success: 'Invitation sent successfully',
      error: 'Failed to send invitation',
    })
  }

  const getRsvpStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      PENDING: 'badge-soft-pending',
      CONFIRMED: 'badge-soft-success',
      DECLINED: 'badge-soft-declined',
    }
    return (
      <Badge className={`${map[status] || 'badge-soft-pending'} capitalize`}>
        {status.toLowerCase()}
      </Badge>
    )
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <Card className="w-full max-w-4xl text-center mx-auto shadow-stats-card">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-red-600 font-playfair-display">
              Error
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 font-inter">
            <p className="text-lg text-red-600">{error}</p>
            <Button onClick={fetchGuests} className="wedding-button-primary">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="section-frame py-8 space-y-8 animate-fade-up-soft overflow-x-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="accent-bar-gold">
            <h1 className="text-4xl font-bold text-brand font-playfair-display leading-tight">
              Guest Management
            </h1>
          </div>
          <p className="text-slate-gray font-inter text-base md:text-lg">
            Manage your event guests and their RSVP status
          </p>
        </div>
        <div className="flex gap-3 pt-2 w-full md:w-auto">
          <Button
            asChild
            className="btn-gradient-primary font-inter font-semibold tracking-wide rounded-lg px-6 py-2.5 w-full md:w-auto"
          >
            <Link href="/dashboard/guests/new">
              <Plus className="w-4 h-4 mr-2" /> Add Guest
            </Link>
          </Button>
        </div>
      </div>
      <Card className="wedding-elevated-card max-w-full overflow-hidden">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-medium text-brand">
            Guest Directory
          </CardTitle>
          <CardDescription className="text-slate-gray">
            Search, review and manage guests
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-gray absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search guests..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 input-elevated h-12 rounded-lg"
              />
            </div>
            <div className="w-full sm:w-64">
              <Select value={eventFilter} onValueChange={setEventFilter}>
                <SelectTrigger className="input-elevated h-12 rounded-lg">
                  <Calendar className="w-4 h-4 text-slate-gray mr-2" />
                  <SelectValue placeholder="Filter by event" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Events</SelectItem>
                  {events.map(event => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="rounded-xl border overflow-x-auto max-w-full">
            <Table>
              <TableHeader>
                <TableRow className="bg-pearl-beige/40">
                  <TableHead className="font-semibold text-brand">
                    Name
                  </TableHead>
                  <TableHead className="font-semibold text-brand">
                    Email
                  </TableHead>
                  <TableHead className="font-semibold text-brand">
                    Event
                  </TableHead>
                  <TableHead className="font-semibold text-brand">
                    Table
                  </TableHead>
                  <TableHead className="font-semibold text-brand">
                    RSVP Status
                  </TableHead>
                  <TableHead className="font-semibold text-brand">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGuests.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-6 text-slate-gray"
                    >
                      No guests found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredGuests.map(guest => (
                    <TableRow
                      key={guest.id}
                      className="transition-colors hover:bg-pearl-beige/50"
                    >
                      <TableCell className="font-medium text-brand whitespace-nowrap">
                        {guest.guestName}
                      </TableCell>
                      <TableCell className="text-slate-gray">
                        {guest.email || '-'}
                      </TableCell>
                      <TableCell className="text-slate-gray">
                        {guest.event.title}
                      </TableCell>
                      <TableCell className="text-slate-gray">
                        {guest.table ? (
                          <Badge
                            variant="outline"
                            className="bg-pearl-beige/50 text-brand border-brand-accent/30"
                          >
                            {guest.table.label || `Table ${guest.table.number}`}
                          </Badge>
                        ) : (
                          <span className="text-slate-gray/60 italic">
                            Unassigned
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {getRsvpStatusBadge(guest.rsvpStatus)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (!guest.tableId) {
                                openNoTableModal(guest)
                              } else {
                                handleResendInvite(guest.id)
                              }
                            }}
                            title={
                              guest.tableId ? 'Send Email' : 'No table assigned'
                            }
                            className={
                              guest.tableId
                                ? 'hover:text-brand-accent'
                                : 'text-slate-gray/40 cursor-not-allowed'
                            }
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            className="hover:text-brand-accent"
                          >
                            <Link href={`/dashboard/guests/${guest.id}/edit`}>
                              <Edit className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(guest.id)}
                            title="Delete Guest"
                            className="hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* No Table Assignment Modal */}
      <AlertDialog open={noTableModalOpen} onOpenChange={setNoTableModalOpen}>
        <AlertDialogContent className="wedding-elevated-card max-w-[95vw] sm:max-w-md mx-auto p-4 sm:p-6">
          <AlertDialogHeader className="space-y-3">
            <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-accent/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-brand-accent" />
            </div>
            <AlertDialogTitle className="text-center text-brand font-playfair-display text-lg sm:text-xl">
              No Table Assigned
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-slate-gray font-inter text-sm sm:text-base">
              {checkingTables ? (
                'Checking tables...'
              ) : eventHasTables ? (
                <>
                  <span className="font-medium">{selectedGuestForModal?.guestName}</span> hasn&apos;t been assigned to a
                  table yet. Please assign a table before sending the invitation so
                  they know where to sit.
                </>
              ) : (
                <>
                  <span className="font-medium">{selectedGuestForModal?.guestName}</span> cannot be assigned to a table
                  because no tables have been created for this event yet. Please create
                  tables first.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 mt-4">
            <AlertDialogCancel className="btn-outline-gold w-full sm:w-auto">
              Cancel
            </AlertDialogCancel>
            {checkingTables ? (
              <Button disabled className="btn-gradient-primary w-full sm:w-auto">
                Loading...
              </Button>
            ) : eventHasTables ? (
              <AlertDialogAction asChild>
                <Link
                  href={`/dashboard/guests/${selectedGuestForModal?.id}/edit`}
                  className="btn-gradient-primary inline-flex items-center justify-center w-full sm:w-auto"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Assign Table
                </Link>
              </AlertDialogAction>
            ) : (
              <AlertDialogAction asChild>
                <Link
                  href={`/dashboard/tables?eventId=${selectedGuestForModal?.eventId}`}
                  className="btn-gradient-primary inline-flex items-center justify-center w-full sm:w-auto"
                >
                  <TableIcon className="mr-2 h-4 w-4" />
                  Create Tables
                </Link>
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
