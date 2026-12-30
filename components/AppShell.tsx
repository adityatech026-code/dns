'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  ClipboardCheck,
  Database,
  Sparkles,
  Layers,
  Anchor,
  Mic,
  HeartPulse,
  Newspaper,
  BarChart3,
  RotateCcw,
  FolderCheck,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  Compass,
  Bot,
} from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import { cn, getDaysRemaining, getPreparationDay } from '@/lib/utils';
import { MentorDrawer } from '@/components/MentorDrawer';

const NAV_ITEMS = [
  { href: '/', label: 'Command Dashboard', icon: LayoutDashboard },
  { href: '/roadmap', label: '120-Day Roadmap', icon: CalendarDays },
  { href: '/study-arena', label: 'Study Arena', icon: BookOpen },
  { href: '/mock-tests', label: 'Mock Examinations', icon: ClipboardCheck },
  { href: '/pyq', label: 'Previous Year Questions', icon: Database },
  { href: '/ai-generator', label: 'AI Question Generator', icon: Sparkles },
  { href: '/flashcards', label: 'Flashcards', icon: Layers },
  { href: '/maritime', label: 'Maritime Knowledge', icon: Anchor },
  { href: '/interview', label: 'Interview Academy', icon: Mic },
  { href: '/medical', label: 'Medical Eligibility', icon: HeartPulse },
  { href: '/updates', label: 'Daily Maritime Updates', icon: Newspaper },
  { href: '/analytics', label: 'Performance Analytics', icon: BarChart3 },
  { href: '/revision', label: 'Revision Centre', icon: RotateCcw },
  { href: '/documents', label: 'My Documents', icon: FolderCheck },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, toggleTheme } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mentorOpen, setMentorOpen] = useState(false);

  const prepDay = getPreparationDay(state.preferences.startDate);
  const daysLeft = getDaysRemaining(state.preferences.targetExamDate);

  const SidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/25">
          <Compass className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold tracking-wide text-[var(--text-primary)]">
            DNS COMMAND
          </div>
          <div className="truncate text-[10px] font-medium uppercase tracking-widest text-sky-400">
            Day {prepDay} · {daysLeft}d Left
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                active
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/25'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] border border-transparent'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom tagline */}
      <div className="border-t border-[var(--border-subtle)] px-4 py-3">
        <button
          onClick={() => {
            setMobileOpen(false);
            setMentorOpen(true);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500/15 border border-sky-500/30 px-3 py-2 text-xs font-semibold text-sky-400 hover:bg-sky-500/25 transition-colors cursor-pointer"
        >
          <Bot className="h-4 w-4" />
          Ask AI Mentor
        </button>
        <p className="mt-2.5 text-center text-[10px] text-[var(--text-muted)] leading-snug">
          Prepare with Discipline. Sail with Purpose.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)]">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-68 flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)]">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-3.5 right-3 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/85 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] lg:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>
                Candidate: <strong className="text-[var(--text-primary)]">{state.preferences.candidateName}</strong>
              </span>
              <span className="text-[var(--border-subtle)]">|</span>
              <span>Target: {state.preferences.dailyStudyHours}h/day</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMentorOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-400 hover:bg-sky-500/20 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Mentor</span>
            </button>
            <button
              onClick={toggleTheme}
              title="Toggle Dark / Light theme"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {state.preferences.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Page body */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>

      <MentorDrawer open={mentorOpen} onClose={() => setMentorOpen(false)} />
    </div>
  );
}
