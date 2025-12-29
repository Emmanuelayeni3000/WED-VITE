"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface TimePickerInputProps {
  value?: string | null
  onChange?: (value: string | null) => void
  disabled?: boolean
  className?: string
}

function TimePickerInput({
  value,
  onChange,
  disabled = false,
  className,
}: TimePickerInputProps) {
  // Local state for each part
  const [hour, setHour] = useState<string>('');
  const [minute, setMinute] = useState<string>('00');
  const [period, setPeriod] = useState<string>('AM');

  // Parse incoming value
  useEffect(() => {
    if (!value) {
      setHour('');
      setMinute('00');
      setPeriod('AM');
      return;
    }
    const [hourStr, minuteStr] = value.split(':');
    const hour24 = parseInt(hourStr ?? '0') || 0;
    const min = minuteStr?.padStart(2, '0') || '00';
    const per = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    setHour(hour12.toString());
    setMinute(min);
    setPeriod(per);
  }, [value]);

  const buildTimeString = (h: string, m: string, p: string) => {
    if (!h) return null;
    
    const hour12 = parseInt(h);
    let hour24 = hour12;
    if (p === 'PM' && hour12 !== 12) {
      hour24 = hour12 + 12;
    } else if (p === 'AM' && hour12 === 12) {
      hour24 = 0;
    }
    return `${hour24.toString().padStart(2, '0')}:${m || '00'}`;
  };

  const handleHourChange = (val: string) => {
    setHour(val);
    const newTime = buildTimeString(val, minute, period);
    onChange?.(newTime);
  };

  const handleMinuteChange = (val: string) => {
    setMinute(val);
    const newTime = buildTimeString(hour, val, period);
    onChange?.(newTime);
  };

  const handlePeriodChange = (val: string) => {
    setPeriod(val);
    const newTime = buildTimeString(hour, minute, val);
    onChange?.(newTime);
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center gap-1 px-3 py-2 rounded-lg border-2 border-[rgba(29,53,87,0.15)] bg-white flex-1 h-11 sm:h-12 shadow-[0_2px_6px_-2px_rgba(29,53,87,0.08)] focus-within:border-[#C9A368] focus-within:shadow-[0_0_0_4px_rgba(201,163,104,0.15),0_4px_16px_-4px_rgba(29,53,87,0.25)] transition-all">
        <Clock className="h-4 w-4 text-muted-foreground mr-1 shrink-0" />
        
        {/* Hour Select */}
        <Select
          value={hour}
          onValueChange={handleHourChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-12 h-8 border-0 bg-transparent p-0 text-center focus:ring-0 shadow-none [&>svg]:hidden justify-center">
            <SelectValue placeholder="--" />
          </SelectTrigger>
          <SelectContent 
            className="bg-white max-h-48 z-[100]" 
            position="popper" 
            sideOffset={4}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
              <SelectItem key={h} value={h.toString()} className="cursor-pointer">
                {h.toString().padStart(2, '0')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="text-muted-foreground font-medium">:</span>

        {/* Minute Select */}
        <Select
          value={minute}
          onValueChange={handleMinuteChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-12 h-8 border-0 bg-transparent p-0 text-center focus:ring-0 shadow-none [&>svg]:hidden justify-center">
            <SelectValue placeholder="00" />
          </SelectTrigger>
          <SelectContent 
            className="bg-white max-h-48 z-[100]" 
            position="popper" 
            sideOffset={4}
          >
            {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => (
              <SelectItem key={m} value={m.toString().padStart(2, '0')} className="cursor-pointer">
                {m.toString().padStart(2, '0')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* AM/PM Select */}
        <Select
          value={period}
          onValueChange={handlePeriodChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-14 h-8 border-0 bg-transparent p-0 text-center focus:ring-0 shadow-none [&>svg]:hidden justify-center">
            <SelectValue placeholder="AM" />
          </SelectTrigger>
          <SelectContent 
            className="bg-white z-[100]" 
            position="popper" 
            sideOffset={4}
          >
            <SelectItem value="AM" className="cursor-pointer">AM</SelectItem>
            <SelectItem value="PM" className="cursor-pointer">PM</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

export { TimePickerInput }
