'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, User, Globe } from 'lucide-react'

const timezones = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (US & Canada)' },
  { value: 'America/Chicago', label: 'Central Time (US & Canada)' },
  { value: 'America/Denver', label: 'Mountain Time (US & Canada)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (US & Canada)' },
  { value: 'Europe/London', label: 'London' },
  { value: 'Europe/Paris', label: 'Paris' },
  { value: 'Europe/Berlin', label: 'Berlin' },
  { value: 'Asia/Tokyo', label: 'Tokyo' },
  { value: 'Asia/Shanghai', label: 'Shanghai' },
  { value: 'Asia/Dubai', label: 'Dubai' },
  { value: 'Australia/Sydney', label: 'Sydney' },
  { value: 'Africa/Lagos', label: 'Lagos' },
  { value: 'Africa/Johannesburg', label: 'Johannesburg' },
]

const locales = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'pt', label: 'Português' },
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日本語' },
  { value: 'ar', label: 'العربية' },
]

interface ProfileData {
  name: string
  email: string
  phone: string | null
  avatarUrl: string | null
  timezone: string | null
  locale: string | null
}

export default function ProfileSettingsPage() {
  const { data: _session, update: updateSession } = useSession()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    email: '',
    phone: '',
    avatarUrl: null,
    timezone: 'UTC',
    locale: 'en',
  })

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch('/api/settings/profile')
        if (response.ok) {
          const data = await response.json()
          const profileData = data.profile || data
          setProfile({
            name: profileData.name || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            avatarUrl: profileData.avatarUrl || null,
            timezone: profileData.timezone || 'UTC',
            locale: profileData.locale || 'en',
          })
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error)
        toast.error('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/settings/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone || null,
          timezone: profile.timezone || 'UTC',
          locale: profile.locale || 'en',
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save profile')
      }

      await updateSession({ name: profile.name })
      toast.success('Profile updated successfully')
    } catch (error) {
      console.error('Failed to save profile:', error)
      const message = error instanceof Error ? error.message : 'Failed to save profile'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-brand-accent/20">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand/10 to-brand-accent/10 shadow-sm">
          <User className="h-6 w-6 text-brand" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand font-playfair-display">
            Profile
          </h2>
          <p className="text-sm text-slate-gray">
            Manage your personal information
          </p>
        </div>
      </div>

      {/* Personal Information Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-accent/10 rounded-lg">
              <User className="h-5 w-5 text-brand-accent" />
            </div>
            <CardTitle className="text-lg text-brand">
              Personal Information
            </CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Update your personal details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium text-brand">
                Full Name
              </Label>
              <Input
                id="name"
                value={profile.name}
                onChange={e =>
                  setProfile(prev => ({ ...prev, name: e.target.value }))
                }
                placeholder="Your full name"
                className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-brand">
                Email Address
              </Label>
              <div className="h-11 flex items-center px-3 rounded-md border border-input bg-slate-100 text-sm text-black">
                {profile.email}
              </div>
              <p className="text-xs text-slate-gray">
                Email cannot be changed
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-medium text-brand">
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              value={profile.phone || ''}
              onChange={e =>
                setProfile(prev => ({ ...prev, phone: e.target.value }))
              }
              placeholder="+1 (555) 123-4567"
              className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
            />
          </div>
        </CardContent>
      </Card>

      {/* Regional Settings Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand/10 rounded-lg">
              <Globe className="h-5 w-5 text-brand" />
            </div>
            <CardTitle className="text-lg text-brand">
              Regional Settings
            </CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Configure your timezone and language preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="timezone" className="text-sm font-medium text-brand">
                Timezone
              </Label>
              <Select
                value={profile.timezone || 'UTC'}
                onValueChange={value =>
                  setProfile(prev => ({ ...prev, timezone: value }))
                }
              >
                <SelectTrigger id="timezone" className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map(tz => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="locale" className="text-sm font-medium text-brand">
                Language
              </Label>
              <Select
                value={profile.locale || 'en'}
                onValueChange={value =>
                  setProfile(prev => ({ ...prev, locale: value }))
                }
              >
                <SelectTrigger id="locale" className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {locales.map(loc => (
                    <SelectItem key={loc.value} value={loc.value}>
                      {loc.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t border-brand/10 pt-6 bg-gradient-to-r from-transparent to-brand/5">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full sm:w-auto btn-gradient-primary font-inter font-semibold px-8"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
