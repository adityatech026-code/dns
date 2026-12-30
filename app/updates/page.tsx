'use client';

import React, { useState } from 'react';
import {
  Newspaper,
  ExternalLink,
  RefreshCw,
  Bell,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { SEED_MARITIME_UPDATES } from '@/data/maritime/knowledge';
import { useAppState } from '@/hooks/useAppState';
import { Card, Badge, Button, PageHeader } from '@/components/ui/primitives';
import type { MaritimeUpdate } from '@/types';

export default function UpdatesPage() {
  const { state, updatePreferences } = useAppState();
  const [updates, setUpdates] = useState<MaritimeUpdate[]>(SEED_MARITIME_UPDATES);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('Seeded verified bookmarks');

  const refreshUpdates = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/updates');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.updates) && data.updates.length > 0) {
          setUpdates(data.updates);
          setLastUpdated(
            data.fetchedAt
              ? `Last verified: ${new Date(data.fetchedAt).toLocaleString()}`
              : 'Showing cached official bookmarks'
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (!state.preferences.notificationsEnabled) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        updatePreferences({ notificationsEnabled: true });
        new Notification('DNS Command Centre', {
          body: 'Maritime & IMU CET update alerts enabled.',
        });
      }
    } else {
      updatePreferences({ notificationsEnabled: false });
    }
  };

  const filtered =
    filter === 'all' ? updates : updates.filter((u) => u.label === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Maritime News & Exam Updates"
        subtitle="Verified monitoring bookmarks for imu.edu.in, dgshipping.gov.in, synergyship.com & IMO maritime developments."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={toggleNotifications}>
              <Bell className="h-4 w-4" />
              {state.preferences.notificationsEnabled ? 'Alerts On' : 'Enable Alerts'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={refreshUpdates}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh Feed
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['all', 'Action Required', 'Important', 'Informational'].map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? 'primary' : 'secondary'}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All Updates' : f}
            </Button>
          ))}
        </div>
        <span className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          {lastUpdated}
        </span>
      </div>

      {/* Zero Fabrication Notice */}
      <Card className="p-3.5 border-sky-500/20 bg-sky-500/5 text-xs text-[var(--text-secondary)]">
        <strong className="text-sky-400">Authenticity Policy:</strong> We never fabricate exam
        notifications or circulars. When automated RSS/API feeds are offline, official reference
        bookmarks remain accessible with their exact verification date.
      </Card>

      <div className="space-y-4">
        {filtered.map((u) => (
          <Card key={u.id} className="p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    u.label === 'Action Required'
                      ? 'danger'
                      : u.label === 'Important'
                      ? 'warning'
                      : 'default'
                  }
                >
                  {u.label}
                </Badge>
                <Badge variant="outline">{u.source}</Badge>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Published: {u.publishedAt}
              </span>
            </div>

            <h3 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-sky-400 shrink-0" />
              {u.headline}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {u.summary}
            </p>
            <div className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-primary)]">
              <strong className="text-sky-400">Why it matters:</strong> {u.whyItMatters}
            </div>
            <div className="pt-1">
              <a
                href={u.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:underline"
              >
                Open Official Source <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
