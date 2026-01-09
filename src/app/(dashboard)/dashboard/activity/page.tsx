'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Activity, 
  Bell, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Mail, 
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

interface ActivityItem {
  id: string;
  type: 'rsvp' | 'invitation_sent' | 'reminder_sent' | 'event_created';
  title: string;
  description: string;
  eventTitle: string;
  guestName?: string;
  status?: string;
  createdAt: string;
}

const activityTypeConfig = {
  rsvp: {
    icon: CheckCircle,
    bgColor: 'bg-green-50',
    iconColor: 'text-green-600',
    badgeClass: 'bg-green-100 text-green-700',
  },
  invitation_sent: {
    icon: Mail,
    bgColor: 'bg-blue-50',
    iconColor: 'text-blue-600',
    badgeClass: 'bg-blue-100 text-blue-700',
  },
  reminder_sent: {
    icon: Bell,
    bgColor: 'bg-amber-50',
    iconColor: 'text-amber-600',
    badgeClass: 'bg-amber-100 text-amber-700',
  },
  event_created: {
    icon: Calendar,
    bgColor: 'bg-purple-50',
    iconColor: 'text-purple-600',
    badgeClass: 'bg-purple-100 text-purple-700',
  },
};

export default function ActivityPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
        ...(filterType !== 'all' && { type: filterType }),
      });
      
      const response = await fetch(`/api/activity?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch activities');
      
      const data = await response.json();
      setActivities(data.activities || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  }, [page, filterType]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleFilterChange = (value: string) => {
    setFilterType(value);
    setPage(1);
  };

  const getActivityIcon = (type: ActivityItem['type'], status?: string) => {
    if (type === 'rsvp' && status === 'declined') {
      return { icon: XCircle, bgColor: 'bg-red-50', iconColor: 'text-red-600' };
    }
    return activityTypeConfig[type] || activityTypeConfig.event_created;
  };

  return (
    <div className="section-frame space-y-6 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="p-2 hover:bg-brand/5 rounded-lg transition-colors">
              <ChevronLeft className="h-5 w-5 text-brand" />
            </Link>
            <div className="accent-bar-gold">
              <h1 className="text-3xl sm:text-4xl font-bold text-brand font-playfair-display">
                Activity
              </h1>
            </div>
          </div>
          <p className="text-slate-gray font-inter text-base md:text-lg ml-12">
            View all your recent activities and notifications
          </p>
        </div>
        
        <div className="flex items-center gap-3 ml-12 md:ml-0">
          <Select value={filterType} onValueChange={handleFilterChange}>
            <SelectTrigger className="w-48 h-11 border-brand/20">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Activities</SelectItem>
              <SelectItem value="rsvp">RSVPs</SelectItem>
              <SelectItem value="invitation_sent">Invitations Sent</SelectItem>
              <SelectItem value="reminder_sent">Reminders</SelectItem>
              <SelectItem value="event_created">Events Created</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Activity List */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="border-b border-brand/10 bg-gradient-to-r from-brand/5 to-brand-accent/5 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand/10 rounded-lg">
              <Activity className="h-5 w-5 text-brand" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-brand font-playfair-display">
                Recent Activity
              </CardTitle>
              <CardDescription className="text-slate-gray">
                {activities.length} activities found
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-brand" />
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-16">
              <Activity className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-lg font-medium text-brand mb-2">No activities yet</p>
              <p className="text-slate-gray">Your recent activities will appear here</p>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="divide-y divide-brand/5">
                {activities.map((activity) => {
                  const config = getActivityIcon(activity.type, activity.status);
                  const IconComponent = config.icon;
                  
                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 sm:gap-4 p-3 sm:p-5 hover:bg-brand/5 transition-colors"
                    >
                      <div className={`p-2.5 rounded-xl ${config.bgColor} shrink-0`}>
                        <IconComponent className={`h-5 w-5 ${config.iconColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
                          <div className="space-y-1">
                            <p className="font-semibold text-brand text-sm sm:text-base">{activity.title}</p>
                            <p className="text-sm text-slate-gray leading-relaxed">{activity.description}</p>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <Badge variant="secondary" className="text-xs bg-brand/5 text-brand border-brand/10 whitespace-nowrap">
                                {activity.eventTitle}
                              </Badge>
                              {activity.status && (
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs whitespace-nowrap ${
                                    activity.status === 'accepted' 
                                      ? 'bg-green-100 text-green-700' 
                                      : activity.status === 'declined' 
                                        ? 'bg-red-100 text-red-700' 
                                        : 'bg-amber-100 text-amber-700'
                                  }`}
                                >
                                  {activity.status}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-gray shrink-0 mt-1 sm:mt-0">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{format(new Date(activity.createdAt), 'MMM d, h:mm a')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
        
        {/* Pagination */}
        {!loading && activities.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-brand/10 bg-gradient-to-r from-transparent to-brand/5">
            <p className="text-sm text-slate-gray">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="btn-outline-gold"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className="btn-outline-gold"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
