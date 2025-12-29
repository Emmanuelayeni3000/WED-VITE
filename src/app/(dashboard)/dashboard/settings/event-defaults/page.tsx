"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Calendar, Users } from "lucide-react";

interface EventDefaults {
  rsvpDeadlineDays: number;
  allowPlusOne: boolean;
  requireDietaryInfo: boolean;
  showGuestCount: boolean;
  defaultEventType: string;
}

const eventTypes = [
  { value: "wedding", label: "Wedding" },
  { value: "birthday", label: "Birthday Party" },
  { value: "corporate", label: "Corporate Event" },
  { value: "graduation", label: "Graduation" },
  { value: "anniversary", label: "Anniversary" },
  { value: "baby_shower", label: "Baby Shower" },
  { value: "funeral", label: "Funeral/Memorial" },
  { value: "other", label: "Other" },
];

export default function EventDefaultsSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [defaults, setDefaults] = useState<EventDefaults>({
    rsvpDeadlineDays: 7,
    allowPlusOne: true,
    requireDietaryInfo: false,
    showGuestCount: true,
    defaultEventType: "wedding",
  });

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const data = await response.json();
          if (data.eventDefaults) {
            setDefaults({
              rsvpDeadlineDays: data.eventDefaults.rsvpDeadlineDays ?? 7,
              allowPlusOne: data.eventDefaults.allowPlusOne ?? true,
              requireDietaryInfo: data.eventDefaults.requireDietaryInfo ?? false,
              showGuestCount: data.eventDefaults.showGuestCount ?? true,
              defaultEventType: data.eventDefaults.defaultEventType ?? "wedding",
            });
          }
        }
      } catch (error) {
        console.error("Failed to fetch settings:", error);
        toast.error("Failed to load event defaults");
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventDefaults: defaults,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      toast.success("Event defaults updated");
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Failed to save event defaults");
    } finally {
      setSaving(false);
    }
  };

  const toggleSetting = (key: keyof EventDefaults) => {
    if (typeof defaults[key] === "boolean") {
      setDefaults((prev) => ({ ...prev, [key]: !prev[key] }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-brand-accent/20">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand/10 to-brand-accent/10 shadow-sm">
          <Calendar className="h-6 w-6 text-brand" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand font-playfair-display">
            Event Defaults
          </h2>
          <p className="text-sm text-slate-gray">
            Set default options for new events
          </p>
        </div>
      </div>

      {/* Event Type Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand/10 rounded-lg">
              <Calendar className="h-5 w-5 text-brand" />
            </div>
            <CardTitle className="text-lg text-brand">Default Event Type</CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Choose the default event type for new events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="eventType" className="text-sm font-medium text-brand">Event Type</Label>
            <Select
              value={defaults.defaultEventType}
              onValueChange={(value) =>
                setDefaults((prev) => ({ ...prev, defaultEventType: value }))
              }
            >
              <SelectTrigger id="eventType" className="w-full sm:w-[300px] h-11 border-brand/20 focus:border-brand focus:ring-brand/20">
                <SelectValue placeholder="Select event type" />
              </SelectTrigger>
              <SelectContent>
                {eventTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* RSVP Settings Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-accent/10 rounded-lg">
              <Users className="h-5 w-5 text-brand-accent" />
            </div>
            <CardTitle className="text-lg text-brand">RSVP Settings</CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Configure default RSVP behavior for your events
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="rsvpDeadline" className="text-sm font-medium text-brand">Default RSVP Deadline</Label>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                id="rsvpDeadline"
                type="number"
                min={1}
                max={90}
                value={defaults.rsvpDeadlineDays}
                onChange={(e) =>
                  setDefaults((prev) => ({
                    ...prev,
                    rsvpDeadlineDays: parseInt(e.target.value) || 7,
                  }))
                }
                className="w-24 h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
              />
              <span className="text-sm text-slate-gray">
                days before event
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white/50 border border-brand/10">
            <div className="space-y-0.5 flex-1">
              <Label htmlFor="showGuestCount" className="text-sm sm:text-base font-medium text-brand">
                Show Guest Count
              </Label>
              <p className="text-xs sm:text-sm text-slate-gray">
                Display total confirmed guests on invitation
              </p>
            </div>
            <button
              id="showGuestCount"
              role="switch"
              aria-checked={defaults.showGuestCount}
              onClick={() => toggleSetting("showGuestCount")}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                defaults.showGuestCount ? "bg-brand" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                  defaults.showGuestCount ? "translate-x-5" : "translate-x-0"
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
            Save Defaults
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
