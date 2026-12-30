'use client';

import React, { useState } from 'react';
import { Eye, Scale, AlertTriangle, Download, CheckCircle2 } from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import { Card, Badge, Button, PageHeader } from '@/components/ui/primitives';

const ISHIHARA_PLATES = [
  { id: 1, answer: '12', bg: '#7aa66e', dot: '#d97654', desc: 'Control plate (usually visible to all)' },
  { id: 2, answer: '8', bg: '#6f9d63', dot: '#e07a5f', desc: 'Red-green contrast practice plate' },
  { id: 3, answer: '29', bg: '#84a973', dot: '#d96b4e', desc: 'Red-green screening practice plate' },
  { id: 4, answer: '5', bg: '#74a165', dot: '#dc7353', desc: 'Colour perception awareness plate' },
  { id: 5, answer: '74', bg: '#68985f', dot: '#e08261', desc: 'Multi-digit screening practice plate' },
  { id: 6, answer: '6', bg: '#86ab79', dot: '#cc6f52', desc: 'Single-digit practice plate' },
];

export default function MedicalPage() {
  const { state, updateMedical } = useAppState();
  const [plateIdx, setPlateIdx] = useState(0);
  const [guess, setGuess] = useState('');
  const [plateResults, setPlateResults] = useState<Record<number, boolean>>({});

  const heightM = state.medical.heightCm / 100;
  const bmi =
    heightM > 0 ? Number((state.medical.weightKg / (heightM * heightM)).toFixed(1)) : 0;

  const bmiCategory =
    bmi < 18.5
      ? { label: 'Underweight', variant: 'warning' as const }
      : bmi < 25
      ? { label: 'Normal Range', variant: 'success' as const }
      : bmi < 30
      ? { label: 'Overweight', variant: 'warning' as const }
      : { label: 'Obese Range', variant: 'danger' as const };

  const activePlate = ISHIHARA_PLATES[plateIdx];
  const scoreCount = Object.values(plateResults).filter(Boolean).length;

  const checkPlate = (e: React.FormEvent) => {
    e.preventDefault();
    const isCorrect = guess.trim() === activePlate.answer;
    const next = { ...plateResults, [activePlate.id]: isCorrect };
    setPlateResults(next);
    updateMedical({
      ishiharaPracticeScore: Object.values(next).filter(Boolean).length,
      ishiharaTotalPlates: ISHIHARA_PLATES.length,
    });
    setGuess('');
    setPlateIdx((i) => (i + 1) % ISHIHARA_PLATES.length);
  };

  const downloadMedicalChecklist = () => {
    const text = [
      'DNS COMMAND CENTRE - DG SHIPPING MEDICAL PRE-CHECK GUIDE',
      'NOTE: General preparation awareness only. Official fitness is issued strictly by a DG Shipping-approved medical examiner.',
      '',
      `Candidate: ${state.preferences.candidateName}`,
      `Height: ${state.medical.heightCm} cm | Weight: ${state.medical.weightKg} kg | BMI: ${bmi} (${bmiCategory.label})`,
      `Right Eye Vision (recorded): ${state.medical.rightEyeVision}`,
      `Left Eye Vision (recorded): ${state.medical.leftEyeVision}`,
      `Ishihara Educational Practice: ${scoreCount}/${ISHIHARA_PLATES.length}`,
      '',
      'Pre-Exam Preparation Checklist:',
      '[ ] Book appointment ONLY with a DG Shipping-approved medical examiner (verify on dgshipping.gov.in)',
      '[ ] Carry Passport, Aadhaar, Class 10/12 Marksheets & passport-size photos',
      '[ ] Get adequate sleep and avoid loud headphones before audiometry test',
      '[ ] Bring previous eye/ophthalmology reports if any',
      '[ ] Fast 8-10 hours if requested by clinic for blood glucose/lipid tests',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dns-medical-precheck.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="DG Shipping Medical & Eligibility Checklist"
        subtitle="Educational awareness for DNS vision standards, BMI tracking, Ishihara practice & pre-exam readiness."
        actions={
          <Button variant="secondary" size="sm" onClick={downloadMedicalChecklist}>
            <Download className="h-4 w-4" />
            Download Pre-Check Guide
          </Button>
        }
      />

      {/* Mandatory Medical Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
        <span>
          <strong>Important Medical Disclaimer:</strong> This module is strictly an educational
          preparation tool. It <strong>cannot</strong> certify colour vision, diagnose medical
          conditions, or declare you fit/unfit for DNS. Always verify current Merchant Shipping
          Medical Examination Rules and undergo assessment by an officially{' '}
          <strong>DG Shipping-approved medical examiner</strong> (check{' '}
          <a
            href="https://www.dgshipping.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-amber-300"
          >
            dgshipping.gov.in
          </a>
          ).
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* BMI Calculator */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-sky-400" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              BMI Awareness Calculator
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                min={120}
                max={220}
                value={state.medical.heightCm}
                onChange={(e) => updateMedical({ heightCm: Number(e.target.value) })}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                min={30}
                max={180}
                value={state.medical.weightKg}
                onChange={(e) => updateMedical({ weightKg: Number(e.target.value) })}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] p-4">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Calculated BMI</div>
              <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
                {bmi}
              </div>
            </div>
            <Badge variant={bmiCategory.variant} className="text-xs px-3 py-1">
              {bmiCategory.label}
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Note: Official medical fitness evaluates overall physical health, ECG, chest X-ray,
            audiometry, and approved guidelines — not BMI alone.
          </p>
        </Card>

        {/* Vision Recording */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Vision Awareness Log
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Deck officer DNS entries commonly require <strong>6/6 unaided vision</strong> in
            each eye and normal colour perception (confirm exact standard in your official IMU &amp;
            company sponsorship guidelines).
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Right Eye (Unaided)
              </label>
              <input
                value={state.medical.rightEyeVision}
                onChange={(e) => updateMedical({ rightEyeVision: e.target.value })}
                placeholder="e.g. 6/6"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Left Eye (Unaided)
              </label>
              <input
                value={state.medical.leftEyeVision}
                onChange={(e) => updateMedical({ leftEyeVision: e.target.value })}
                placeholder="e.g. 6/6"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>
          <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Colour vision is evaluated officially using printed Ishihara plates &amp; lantern tests where applicable.
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Get a private ophthalmologist pre-check months ahead of sponsorship applications.
            </div>
          </div>
        </Card>
      </div>

      {/* Educational Ishihara Practice */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Educational Ishihara-Inspired Practice Plates
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Practice plate {plateIdx + 1} of {ISHIHARA_PLATES.length} — Score: {scoreCount}/{ISHIHARA_PLATES.length} (Display calibration varies; NOT a medical test).
            </p>
          </div>
          <Badge variant="warning">Educational Only</Badge>
        </div>

        <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center sm:gap-10 py-2">
          {/* SVG dotted practice plate */}
          <svg
            width="190"
            height="190"
            viewBox="0 0 190 190"
            className="rounded-full border border-[var(--border-subtle)] shadow-inner"
            aria-label="Ishihara-inspired educational practice plate"
          >
            <circle cx="95" cy="95" r="95" fill="#1b2430" />
            <circle cx="95" cy="95" r="88" fill={activePlate.bg} opacity="0.88" />
            <circle cx="48" cy="60" r="14" fill="#8fb37f" opacity="0.65" />
            <circle cx="145" cy="58" r="12" fill="#5e8755" opacity="0.7" />
            <circle cx="62" cy="145" r="15" fill="#5e8755" opacity="0.65" />
            <circle cx="135" cy="138" r="16" fill="#92b682" opacity="0.6" />
            <circle cx="38" cy="108" r="11" fill="#779d6c" opacity="0.8" />
            <circle cx="152" cy="102" r="13" fill="#8bb07b" opacity="0.75" />
            <text
              x="95"
              y="113"
              textAnchor="middle"
              fill={activePlate.dot}
              fontSize="66"
              fontWeight="800"
              fontFamily="monospace"
              letterSpacing="2"
              opacity="0.92"
            >
              {activePlate.answer}
            </text>
          </svg>

          <form onSubmit={checkPlate} className="space-y-3 w-full max-w-xs">
            <div className="text-xs text-[var(--text-secondary)]">
              {activePlate.desc}
            </div>
            <input
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Enter number you see…"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 font-mono text-sm text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm" className="flex-1">
                Submit & Next Plate
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPlateIdx((i) => (i + 1) % ISHIHARA_PLATES.length)}
              >
                Skip
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
