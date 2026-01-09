'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Users,
  Wand2,
  RefreshCw,
} from 'lucide-react'

interface TableGuest {
  id: string
  guestName: string
  rsvpStatus: string | null
}

interface EventTable {
  id: string
  eventId: string
  number: number
  label: string | null
  capacity: number
  guests: TableGuest[]
  seatedCount: number
  availableSeats: number
  isFull: boolean
}

interface Event {
  id: string
  title: string
}

export default function TablesPage() {
  const [tables, setTables] = useState<EventTable[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [selectedEventId, setSelectedEventId] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingTable, setEditingTable] = useState<EventTable | null>(null)

  // Form states
  const [newTableNumber, setNewTableNumber] = useState<number | ''>(1)
  const [newTableLabel, setNewTableLabel] = useState('')
  const [newTableCapacity, setNewTableCapacity] = useState<number | ''>(10)
  const [generateCount, setGenerateCount] = useState<number | ''>(10)
  const [generateCapacity, setGenerateCapacity] = useState<number | ''>(10)

  const fetchEvents = useCallback(async () => {
    try {
      const response = await fetch('/api/events')
      if (!response.ok) throw new Error('Failed to fetch events')
      const data = await response.json()
      setEvents(data.events || [])
      // Auto-select first event if available
      if (data.events?.length > 0 && !selectedEventId) {
        setSelectedEventId(data.events[0].id)
      }
    } catch (err) {
      console.error('Error fetching events:', err)
      toast.error('Failed to load events')
    }
  }, [selectedEventId])

  // Fetch events on mount
  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const fetchTables = useCallback(async () => {
    if (!selectedEventId) {
      setTables([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch(`/api/tables?eventId=${selectedEventId}`)
      if (!response.ok) throw new Error('Failed to fetch tables')
      const data = await response.json()
      setTables(data.tables || [])

      // Update next table number for create form
      if (data.tables?.length > 0) {
        const maxNumber = Math.max(
          ...data.tables.map((t: EventTable) => t.number)
        )
        setNewTableNumber(maxNumber + 1)
      } else {
        setNewTableNumber(1)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch tables'
      setError(msg)
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }, [selectedEventId])

  // Fetch tables when event changes
  useEffect(() => {
    fetchTables()
  }, [fetchTables])

  const handleCreateTable = async () => {
    try {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEventId,
          number: newTableNumber || 1,
          label: newTableLabel || null,
          capacity: newTableCapacity || 10,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to create table')

      toast.success(`Table ${newTableNumber} created successfully`)
      setIsCreateDialogOpen(false)
      setNewTableLabel('')
      fetchTables()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create table'
      toast.error(msg)
    }
  }

  const handleGenerateTables = async () => {
    try {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEventId,
          count: generateCount || 10,
          capacity: generateCapacity || 10,
        }),
      })

      const data = await response.json()
      if (!response.ok)
        throw new Error(data.error || 'Failed to generate tables')

      toast.success(data.message || `${generateCount} tables created`)
      setIsGenerateDialogOpen(false)
      fetchTables()
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to generate tables'
      toast.error(msg)
    }
  }

  const handleUpdateTable = async () => {
    if (!editingTable) return

    try {
      const response = await fetch(`/api/tables/${editingTable.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          number: editingTable.number,
          label: editingTable.label,
          capacity: editingTable.capacity,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to update table')

      toast.success(`Table ${editingTable.number} updated`)
      setIsEditDialogOpen(false)
      setEditingTable(null)
      fetchTables()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update table'
      toast.error(msg)
    }
  }

  const handleDeleteTable = async (tableId: string, tableNumber: number) => {
    try {
      const response = await fetch(`/api/tables/${tableId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete table')
      }

      toast.success(`Table ${tableNumber} deleted`)
      fetchTables()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete table'
      toast.error(msg)
    }
  }

  const handleAutoAssign = async () => {
    try {
      const response = await fetch('/api/tables/auto-assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEventId,
          onlyAttending: true,
        }),
      })

      const data = await response.json()
      if (!response.ok)
        throw new Error(data.error || 'Failed to auto-assign guests')

      if (data.warning) {
        toast.warning(data.message + '. ' + data.warning)
      } else {
        toast.success(data.message)
      }
      fetchTables()
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to auto-assign guests'
      toast.error(msg)
    }
  }

  const filteredTables = searchTerm
    ? tables.filter(
        table =>
          table.number.toString().includes(searchTerm) ||
          table.label?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          table.guests.some(g =>
            g.guestName.toLowerCase().includes(searchTerm.toLowerCase())
          )
      )
    : tables

  const totalCapacity = tables.reduce((sum, t) => sum + t.capacity, 0)
  const totalSeated = tables.reduce((sum, t) => sum + t.seatedCount, 0)

  if (error && !isLoading) {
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
            <Button onClick={fetchTables} className="wedding-button-primary">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="section-frame py-8 space-y-8 animate-fade-up-soft">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="accent-bar-gold">
            <h1 className="text-4xl font-bold text-brand font-playfair-display leading-tight">
              Table Seating
            </h1>
          </div>
          <p className="text-slate-gray font-inter text-base md:text-lg">
            Manage tables and assign guests to seats
          </p>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button
            variant="outline"
            onClick={handleAutoAssign}
            disabled={!selectedEventId || tables.length === 0}
            className="btn-outline-gold font-inter font-medium rounded-lg px-5 py-2.5"
          >
            <Wand2 className="w-4 h-4 mr-2" /> Auto-Assign
          </Button>

          {/* Generate Tables Dialog */}
          <Dialog
            open={isGenerateDialogOpen}
            onOpenChange={setIsGenerateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button
                variant="outline"
                disabled={!selectedEventId}
                className="btn-outline-gold font-inter font-medium rounded-lg px-5 py-2.5"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Generate Tables
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-white">
              <DialogHeader>
                <DialogTitle className="font-playfair-display text-brand">
                  Generate Tables
                </DialogTitle>
                <DialogDescription className="text-slate-gray">
                  Quickly create multiple tables with the same capacity.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="generate-count">Number of Tables</Label>
                  <Input
                    id="generate-count"
                    type="number"
                    min={1}
                    max={100}
                    value={generateCount}
                    onChange={e => {
                      const val = e.target.value
                      setGenerateCount(val === '' ? '' : parseInt(val) || '')
                    }}
                    className="input-elevated"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="generate-capacity">Seats per Table</Label>
                  <Input
                    id="generate-capacity"
                    type="number"
                    min={1}
                    max={50}
                    value={generateCapacity}
                    onChange={e => {
                      const val = e.target.value
                      setGenerateCapacity(val === '' ? '' : parseInt(val) || '')
                    }}
                    className="input-elevated"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsGenerateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleGenerateTables}
                  className="btn-gradient-primary"
                >
                  Generate
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Create Single Table Dialog */}
          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button
                disabled={!selectedEventId}
                className="btn-gradient-primary font-inter font-semibold tracking-wide rounded-lg px-6 py-2.5"
              >
                <Plus className="w-4 h-4 mr-2" />Add Table
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[calc(100%-2rem)] max-w-md mx-auto bg-white rounded-xl p-0 gap-0">
              <DialogHeader className="px-5 pt-5 pb-3 border-b border-brand/10">
                <DialogTitle className="font-playfair-display text-xl text-brand">
                  Add New Table
                </DialogTitle>
                <DialogDescription className="text-slate-gray text-sm">
                  Create a new table for your event
                </DialogDescription>
              </DialogHeader>
              <div className="px-5 py-5 space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="table-number" className="text-sm font-medium text-brand">
                    Table Number
                  </Label>
                  <Input
                    id="table-number"
                    type="number"
                    min={1}
                    value={newTableNumber}
                    onChange={e => {
                      const val = e.target.value
                      setNewTableNumber(val === '' ? '' : parseInt(val) || '')
                    }}
                    className="h-12 text-base border-brand/20 focus:border-brand focus:ring-brand/20"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="table-label" className="text-sm font-medium text-brand">
                    Label <span className="text-slate-gray font-normal">(Optional)</span>
                  </Label>
                  <Input
                    id="table-label"
                    placeholder="e.g., VIP, Family, Friends"
                    value={newTableLabel}
                    onChange={e => setNewTableLabel(e.target.value)}
                    className="h-12 text-base border-brand/20 focus:border-brand focus:ring-brand/20"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="table-capacity" className="text-sm font-medium text-brand">
                    Capacity
                  </Label>
                  <Input
                    id="table-capacity"
                    type="number"
                    min={1}
                    max={50}
                    value={newTableCapacity}
                    onChange={e => {
                      const val = e.target.value
                      setNewTableCapacity(val === '' ? '' : parseInt(val) || '')
                    }}
                    className="h-12 text-base border-brand/20 focus:border-brand focus:ring-brand/20"
                  />
                </div>
              </div>
              <DialogFooter className="px-5 pb-5 pt-3 border-t border-brand/10 flex-col-reverse sm:flex-row gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                  className="w-full sm:w-auto btn-outline-gold h-11"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateTable}
                  className="w-full sm:w-auto btn-gradient-primary h-11"
                >
                  Create Table
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Event Selector & Stats */}
      <Card className="wedding-elevated-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-medium text-brand">
            Event Selection
          </CardTitle>
          <CardDescription className="text-slate-gray">
            Select an event to manage its table seating
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="w-full sm:w-80">
              <Select
                value={selectedEventId}
                onValueChange={setSelectedEventId}
              >
                <SelectTrigger className="input-elevated h-12">
                  <SelectValue placeholder="Select an event" />
                </SelectTrigger>
                <SelectContent>
                  {events.map(event => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedEventId && (
              <div className="flex gap-4 text-sm text-slate-gray">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>
                    <strong className="text-brand">{tables.length}</strong>{' '}
                    tables
                  </span>
                </div>
                <div>
                  <span>
                    <strong className="text-brand">{totalSeated}</strong>/
                    {totalCapacity} seats filled
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tables List */}
      {selectedEventId && (
        <Card className="wedding-elevated-card">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-medium text-brand">
              Tables
            </CardTitle>
            <CardDescription className="text-slate-gray">
              View and manage tables for this event
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="relative max-w-sm w-full">
                <Search className="w-4 h-4 text-slate-gray absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Search tables or guests..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-10 input-elevated h-12 rounded-lg"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    className="h-16 bg-pearl-beige/40 animate-pulse rounded-lg"
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-pearl-beige/40">
                      <TableHead className="font-semibold text-brand">
                        Table
                      </TableHead>
                      <TableHead className="font-semibold text-brand hidden sm:table-cell">
                        Label
                      </TableHead>
                      <TableHead className="font-semibold text-brand hidden md:table-cell">
                        Capacity
                      </TableHead>
                      <TableHead className="font-semibold text-brand">
                        Status
                      </TableHead>
                      <TableHead className="font-semibold text-brand hidden lg:table-cell">
                        Guests
                      </TableHead>
                      <TableHead className="font-semibold text-brand">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTables.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="text-center py-8 text-slate-gray"
                        >
                          {tables.length === 0
                            ? 'No tables yet. Click "Add Table" or "Generate Tables" to get started.'
                            : 'No tables match your search.'}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTables.map(table => (
                        <TableRow
                          key={table.id}
                          className="transition-colors hover:bg-pearl-beige/50"
                        >
                          <TableCell className="font-semibold text-brand">
                            Table {table.number}
                          </TableCell>
                          <TableCell className="text-slate-gray hidden sm:table-cell">
                            {table.label || '-'}
                          </TableCell>
                          <TableCell className="text-slate-gray hidden md:table-cell">
                            {table.seatedCount}/{table.capacity}
                          </TableCell>
                          <TableCell>
                            {table.isFull ? (
                              <Badge className="badge-soft-success">Full</Badge>
                            ) : table.seatedCount > 0 ? (
                              <Badge className="badge-soft-pending">
                                Partial
                              </Badge>
                            ) : (
                              <Badge className="badge-soft-declined">
                                Empty
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {table.guests.slice(0, 3).map(guest => (
                                <span
                                  key={guest.id}
                                  className="text-xs bg-pearl-beige px-2 py-0.5 rounded-full text-brand"
                                >
                                  {guest.guestName}
                                </span>
                              ))}
                              {table.guests.length > 3 && (
                                <span className="text-xs text-slate-gray">
                                  +{table.guests.length - 3} more
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingTable(table)
                                  setIsEditDialogOpen(true)
                                }}
                                title="Edit Table"
                                className="hover:text-brand-accent"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    title="Delete Table"
                                    className="hover:text-destructive"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Delete Table {table.number}?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {table.seatedCount > 0
                                        ? `This table has ${table.seatedCount} guests assigned. They will become unassigned.`
                                        : 'This action cannot be undone.'}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleDeleteTable(
                                          table.id,
                                          table.number
                                        )
                                      }
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Edit Table Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="font-playfair-display text-brand">
              Edit Table {editingTable?.number}
            </DialogTitle>
            <DialogDescription className="text-slate-gray">
              Update table details.
            </DialogDescription>
          </DialogHeader>
          {editingTable && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-table-number">Table Number</Label>
                <Input
                  id="edit-table-number"
                  type="number"
                  min={1}
                  value={editingTable.number}
                  onChange={e => {
                    const val = e.target.value
                    setEditingTable({
                      ...editingTable,
                      number: val === '' ? ('' as unknown as number) : parseInt(val) || ('' as unknown as number),
                    })
                  }}
                  onBlur={e => {
                    if (!e.target.value || parseInt(e.target.value) < 1) {
                      setEditingTable({ ...editingTable, number: 1 })
                    }
                  }}
                  className="input-elevated"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-table-label">Label (Optional)</Label>
                <Input
                  id="edit-table-label"
                  placeholder="e.g., VIP, Family, Friends"
                  value={editingTable.label || ''}
                  onChange={e =>
                    setEditingTable({
                      ...editingTable,
                      label: e.target.value || null,
                    })
                  }
                  className="input-elevated"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-table-capacity">
                  Capacity (min: {editingTable.seatedCount})
                </Label>
                <Input
                  id="edit-table-capacity"
                  type="number"
                  min={editingTable.seatedCount || 1}
                  max={50}
                  value={editingTable.capacity}
                  onChange={e => {
                    const val = e.target.value
                    setEditingTable({
                      ...editingTable,
                      capacity: val === '' ? ('' as unknown as number) : parseInt(val) || ('' as unknown as number),
                    })
                  }}
                  onBlur={e => {
                    const minCapacity = editingTable.seatedCount || 1
                    if (!e.target.value || parseInt(e.target.value) < minCapacity) {
                      setEditingTable({ ...editingTable, capacity: minCapacity })
                    }
                  }}
                  className="input-elevated"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false)
                setEditingTable(null)
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateTable}
              className="btn-gradient-primary"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
