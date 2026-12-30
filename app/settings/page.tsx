'use client';

import React, { useState } from 'react';
import {
  Settings,
  Cloud,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { Card, Badge, Button, PageHeader } from '@/components/ui/primitives';

export default function SettingsPage() {
  const { state, updatePreferences, toggleTheme, syncWithSupabase, resetAllData } =
    useAppState();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    const res = await syncWithSupabase();
    setSyncMessage(res.message);
    setSyncing(false);
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Reset all local preparation progress, attempts, mock results, and AI questions?'
      )
    ) {
      resetAllData();
      setSyncMessage('All local data reset to clean starter state.');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Settings & Cloud Sync"
        subtitle="Configure your candidate profile, daily study capacity, theme, and Supabase persistence."
      />

      {/* Profile */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-sky-400" />
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Candidate Profile & Study Target
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">
              Candidate Name
            </label>
            <input
              value={state.preferences.candidateName}
              onChange={(e) => updatePreferences({ candidateName: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">
              Daily Study Hours Target ({state.preferences.dailyStudyHours}h)
            </label>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={state.preferences.dailyStudyHours}
              onChange={(e) =>
                updatePreferences({ dailyStudyHours: Number(e.target.value) })
              }
              className="w-full accent-sky-500 mt-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">
              Day 1 Start Date
            </label>
            <input
              type="date"
              value={state.preferences.startDate}
              onChange={(e) => updatePreferences({ startDate: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">
              Target IMU CET / DNS Date
            </label>
            <input
              type="date"
              value={state.preferences.targetExamDate}
              onChange={(e) => updatePreferences({ targetExamDate: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>
      </Card>

      {/* Appearance */}
      <Card className="p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Interface Theme
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Currently using <strong>{state.preferences.theme}</strong> maritime theme.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={toggleTheme}>
          {state.preferences.theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4" /> Switch to Light
            </>
          ) : (
            <>
              <Moon className="h-4 w-4" /> Switch to Dark
            </>
          )}
        </Button>
      </Card>

      {/* Cloud Sync & Env status */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Supabase Cloud Persistence
            </h2>
          </div>
          <Badge variant={isSupabaseConfigured() ? 'success' : 'warning'}>
            {isSupabaseConfigured() ? 'Configured' : 'Local Guest Mode'}
          </Badge>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          All progress is automatically saved in your browser so DNS Command Centre works
          immediately with zero setup. To enable multi-device sync, configure{' '}
          <code className="font-mono text-sky-400">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-sky-400">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and
          run <code className="font-mono text-sky-400">supabase/schema.sql</code>.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="sm" onClick={handleSync} disabled={syncing}>
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Sync Now
          </Button>
          {state.lastSyncedAt && (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Last synced: {new Date(state.lastSyncedAt).toLocaleString()}
            </span>
          )}
        </div>
        {syncMessage && (
          <p className="text-xs text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded-lg px-3 py-2">
            {syncMessage}
          </p>
        )}
      </Card>

      {/* Danger Zone */}
      <Card className="p-5 border-rose-500/25 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-rose-400">Reset Preparation Data</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Clears local attempts, mistakes, roadmap checks, and saved AI questions.
          </p>
        </div>
        <Button variant="danger" size="sm" onClick={handleReset}>
          <Trash2 className="h-4 w-4" />
          Reset All Data
        </Button>
      </Card>
    </div>
  );
}
