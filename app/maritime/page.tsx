'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Ship,
  Globe,
  ShieldCheck,
  Building2,
  ExternalLink,
  Layers,
  ArrowRight,
} from 'lucide-react';
import {
  SHIP_TYPES,
  MARITIME_CONVENTIONS,
  COMPANY_PROFILES,
} from '@/data/maritime/knowledge';
import { SEED_FLASHCARDS } from '@/data/maritime/flashcards';
import { Card, Badge, Button, PageHeader } from '@/components/ui/primitives';

export default function MaritimePage() {
  const [tab, setTab] = useState<'ships' | 'geography' | 'conventions' | 'companies'>('ships');

  const geoItems = SEED_FLASHCARDS.filter((c) => c.deck === 'maritime_geography');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maritime Knowledge Academy"
        subtitle="Merchant Navy fundamentals, ship types, global chokepoints, IMO conventions & sponsoring company dossiers."
        actions={
          <Link href="/flashcards">
            <Button variant="primary" size="sm">
              <Layers className="h-4 w-4" />
              Practice 100 Flashcards
            </Button>
          </Link>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={tab === 'ships' ? 'primary' : 'secondary'}
          onClick={() => setTab('ships')}
        >
          <Ship className="h-3.5 w-3.5" /> Ship Types & Depts
        </Button>
        <Button
          size="sm"
          variant={tab === 'geography' ? 'primary' : 'secondary'}
          onClick={() => setTab('geography')}
        >
          <Globe className="h-3.5 w-3.5" /> Maritime Geography
        </Button>
        <Button
          size="sm"
          variant={tab === 'conventions' ? 'primary' : 'secondary'}
          onClick={() => setTab('conventions')}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> IMO & Regulations
        </Button>
        <Button
          size="sm"
          variant={tab === 'companies' ? 'primary' : 'secondary'}
          onClick={() => setTab('companies')}
        >
          <Building2 className="h-3.5 w-3.5" /> Sponsor Companies
        </Button>
      </div>

      {tab === 'ships' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SHIP_TYPES.map((s) => (
              <Card key={s.name} className="p-5 flex flex-col justify-between space-y-3">
                <div>
                  <Badge variant="accent" className="mb-2">Merchant Vessel</Badge>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {s.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Cargo:</strong> {s.cargo}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{s.keyFact}</p>
                </div>
                <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5 text-[11px] text-cyan-300">
                  <strong>Officer Note:</strong> {s.deptNote}
                </div>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card className="p-5 space-y-2">
              <h3 className="text-sm font-semibold text-sky-400">Deck Department (Navigation & Cargo)</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Master (Captain) → Chief Officer → Second Officer (Navigation) → Third Officer (Safety/LSA/FFA) → Deck Cadet.
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Support ratings: Bosun, Able Seaman (AB), Ordinary Seaman (OS).
              </p>
            </Card>
            <Card className="p-5 space-y-2">
              <h3 className="text-sm font-semibold text-indigo-400">Engine Department (Propulsion & Machinery)</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Chief Engineer → Second Engineer → Third Engineer → Fourth Engineer → Engine Cadet / TME.
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Maintains main engine, generators, boilers, pumps, and electrical systems (ETO).
              </p>
            </Card>
          </div>
        </div>
      )}

      {tab === 'geography' && (
        <div className="space-y-4">
          <Card className="p-4 flex items-center justify-between flex-wrap gap-3 border-cyan-500/25 bg-cyan-500/5">
            <div className="text-xs text-[var(--text-secondary)]">
              Mastering <strong>50 strategic straits, canals, oceans & Indian/global ports</strong> is high-yield for DNS sponsorship panels.
            </div>
            <Link href="/flashcards" className="text-xs font-semibold text-cyan-400 inline-flex items-center gap-1 hover:underline">
              Launch Interactive Deck <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {geoItems.map((g) => (
              <Card key={g.id} className="p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <Badge variant="outline">{g.category}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {g.front}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {g.back}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'conventions' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {MARITIME_CONVENTIONS.map((c) => (
            <Card key={c.code} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="accent" className="font-mono font-bold">
                  {c.code}
                </Badge>
                <span className="text-[11px] text-[var(--text-muted)]">{c.hq}</span>
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {c.fullName}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {c.summary}
              </p>
              <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3 text-xs space-y-1">
                <div className="font-semibold text-sky-400">Interview Q: {c.interviewQ}</div>
                <div className="text-[var(--text-secondary)]">{c.interviewTip}</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'companies' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {COMPANY_PROFILES.map((co) => (
            <Card key={co.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    {co.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    HQ: {co.headquarters} · Est. {co.founded}
                  </p>
                </div>
                <a
                  href={co.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-sky-400 hover:border-sky-500/40"
                >
                  Official <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {co.operations}
              </p>
              <div className="text-xs">
                <strong className="text-[var(--text-primary)]">Fleet:</strong>{' '}
                <span className="text-[var(--text-secondary)]">{co.fleetSize}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {co.vesselTypes.map((v) => (
                  <Badge key={v} variant="outline">{v}</Badge>
                ))}
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3 text-xs space-y-1">
                <div className="font-semibold text-amber-400">Selection Process</div>
                <div className="text-[var(--text-secondary)]">{co.sponsorshipProcess}</div>
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc pl-4">
                {co.interviewTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
