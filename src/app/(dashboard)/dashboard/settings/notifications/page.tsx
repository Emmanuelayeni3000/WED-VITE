'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, Mail, Bell, Smartphone } from 'lucide-react'

interface NotificationSettings {
  emailRsvp: boolean
  emailReminders: boolean
  emailMarketing: boolean
  pushEnabled: boolean
}

export default function NotificationsSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<NotificationSettings>({
    emailRsvp: true,
    emailReminders: true,
    emailMarketing: false,
    pushEnabled: true,
  })

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch('/api/settings')
        if (response.ok) {
          const data = await response.json()
          if (data.notifications) {
            setSettings({
              emailRsvp: data.notifications.emailRsvp ?? true,
              emailReminders: data.notifications.emailReminders ?? true,
              emailMarketing: data.notifications.emailMarketing ?? false,
              pushEnabled: data.notifications.pushEnabled ?? true,
            })
          }
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error)
        toast.error('Failed to load notification settings')
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notifications: settings,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save settings')
      }

      toast.success('Notification settings updated')
    } catch (error) {
      console.error('Failed to save settings:', error)
      toast.error('Failed to save notification settings')
    } finally {
      setSaving(false)
    }
  }

  const toggleSetting = (key: keyof NotificationSettings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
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
          <Bell className="h-6 w-6 text-brand" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand font-playfair-display">
            Notifications
          </h2>
          <p className="text-sm text-slate-gray">
            Configure how you receive notifications
          </p>
        </div>
      </div>

      {/* Email Notifications Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand/10 rounded-lg">
              <Mail className="h-5 w-5 text-brand" />
            </div>
            <CardTitle className="text-lg text-brand">
              Email Notifications
            </CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Choose which emails you want to receive
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white/50 border border-brand/10">
            <div className="space-y-0.5 flex-1">
              <Label
                htmlFor="emailRsvp"
                className="text-sm sm:text-base font-medium text-brand"
              >
                RSVP Notifications
              </Label>
              <p className="text-xs sm:text-sm text-slate-gray">
                Receive emails when guests respond
              </p>
            </div>
            <button
              id="emailRsvp"
              role="switch"
              aria-checked={settings.emailRsvp}
              onClick={() => toggleSetting('emailRsvp')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                settings.emailRsvp ? 'bg-brand' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                  settings.emailRsvp ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white/50 border border-brand/10">
            <div className="space-y-0.5 flex-1">
              <Label
                htmlFor="emailReminders"
                className="text-sm sm:text-base font-medium text-brand"
              >
                Event Reminders
              </Label>
              <p className="text-xs sm:text-sm text-slate-gray">
                Get reminded about upcoming events
              </p>
            </div>
            <button
              id="emailReminders"
              role="switch"
              aria-checked={settings.emailReminders}
              onClick={() => toggleSetting('emailReminders')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                settings.emailReminders ? 'bg-brand' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                  settings.emailReminders ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white/50 border border-brand/10">
            <div className="space-y-0.5 flex-1">
              <Label
                htmlFor="emailMarketing"
                className="text-sm sm:text-base font-medium text-brand"
              >
                Marketing & Updates
              </Label>
              <p className="text-xs sm:text-sm text-slate-gray">
                News, tips, and special offers
              </p>
            </div>
            <button
              id="emailMarketing"
              role="switch"
              aria-checked={settings.emailMarketing}
              onClick={() => toggleSetting('emailMarketing')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                settings.emailMarketing ? 'bg-brand' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                  settings.emailMarketing ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Push Notifications Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-accent/10 rounded-lg">
              <Smartphone className="h-5 w-5 text-brand-accent" />
            </div>
            <CardTitle className="text-lg text-brand">
              Push Notifications
            </CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Configure browser push notifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white/50 border border-brand/10">
            <div className="space-y-0.5 flex-1">
              <Label
                htmlFor="pushEnabled"
                className="text-sm sm:text-base font-medium text-brand"
              >
                Enable Push Notifications
              </Label>
              <p className="text-xs sm:text-sm text-slate-gray">
                Real-time notifications in your browser
              </p>
            </div>
            <button
              id="pushEnabled"
              role="switch"
              aria-checked={settings.pushEnabled}
              onClick={() => toggleSetting('pushEnabled')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                settings.pushEnabled ? 'bg-brand' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                  settings.pushEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </CardContent>
        <CardFooter className="border-t border-brand/10 pt-6 bg-gradient-to-r from-transparent to-brand/5">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full sm:w-auto btn-gradient-primary font-inter font-semibold px-8"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Preferences
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
