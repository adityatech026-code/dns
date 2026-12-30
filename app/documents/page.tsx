'use client';

import React from 'react';
import { FolderCheck, Download, CheckCircle2, Clock, MinusCircle } from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import { Card, Badge, Button, PageHeader, ProgressBar } from '@/components/ui/primitives';
import type { DocumentStatus } from '@/types';

export default function DocumentsPage() {
  const { state, updateDocumentStatus } = useAppState();

  const requiredDocs = state.documents.filter((d) => d.required);
  const readyCount = requiredDocs.filter((d) => d.status === 'available').length;

  const downloadChecklist = () => {
    const header = 'Document,Category,Required,Status,Notes';
    const rows = state.documents.map((d) =>
      [
        `"${d.name.replace(/"/g, '""')}"`,
        d.category,
        d.required ? 'Yes' : 'Optional',
        d.status,
        `"${d.notes.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dns-document-checklist.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const categoryLabels: Record<string, string> = {
    academic: 'Academic Records',
    identity: 'Identity & KYC',
    medical: 'Medical Certificates',
    exam_sponsorship: 'Exam & Sponsorship',
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Documents Checklist"
        subtitle="Track every document needed for IMU CET counselling, Synergy DNS sponsorship & DG Shipping medical verification."
        actions={
          <Button variant="secondary" size="sm" onClick={downloadChecklist}>
            <Download className="h-4 w-4" />
            Export CSV Checklist
          </Button>
        }
      />

      <Card className="p-5 space-y-2.5">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <FolderCheck className="h-4 w-4 text-emerald-400" />
            Mandatory Documents Ready
          </span>
          <span className="font-mono text-emerald-400">
            {readyCount} / {requiredDocs.length}
          </span>
        </div>
        <ProgressBar value={readyCount} max={requiredDocs.length} colorClass="bg-emerald-400" />
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {state.documents.map((doc) => (
          <Card key={doc.id} className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline">{categoryLabels[doc.category]}</Badge>
                  {doc.required && <Badge variant="accent">Required</Badge>}
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {doc.name}
                </h3>
              </div>
              {doc.status === 'available' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              ) : doc.status === 'pending' ? (
                <Clock className="h-5 w-5 text-amber-400 shrink-0" />
              ) : (
                <MinusCircle className="h-5 w-5 text-[var(--text-muted)] shrink-0" />
              )}
            </div>

            <p className="text-xs text-[var(--text-secondary)]">{doc.notes}</p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {(['available', 'pending', 'not_applicable'] as DocumentStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => updateDocumentStatus(doc.id, st)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                    doc.status === st
                      ? st === 'available'
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : st === 'pending'
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-slate-500/50 bg-slate-500/15 text-slate-300'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
