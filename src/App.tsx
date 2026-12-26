import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { PilotBenchmarkView } from './components/PilotBenchmarkView.tsx';
import { Q8DiagnosticsView } from './components/Q8DiagnosticsView.tsx';
import { ArtifactSeamView } from './components/ArtifactSeamView.tsx';
import { BlueprintView } from './components/BlueprintView.tsx';
import {
  REV9_SMOKE_CHECKPOINT,
  SUPPORTED_MODELS,
  type PoolId,
  type TrialRecord,
} from './lib/protocol.ts';
import {
  buildEmptySweepTemplate,
  parseJsonlRecords,
  serializeJsonl,
} from './lib/scorer.ts';

type TabId = 'pilot' | 'q8' | 'artifacts' | 'blueprint';

const STORAGE_KEYS = {
  smoke: 'uor_ste2_smoke_t0_jsonl_v1',
  sweep: 'uor_ste2_sweep_t07_jsonl_v1',
};

function loadSavedPool(key: string, fallback: TrialRecord[]): TrialRecord[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = parseJsonlRecords(raw);
    return parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('pilot');
  const [activePool, setActivePool] = useState<PoolId>('smoke_t0');
  const [smokeRecords, setSmokeRecords] = useState<TrialRecord[]>(() =>
    loadSavedPool(STORAGE_KEYS.smoke, REV9_SMOKE_CHECKPOINT)
  );
  const [sweepRecords, setSweepRecords] = useState<TrialRecord[]>(() =>
    loadSavedPool(STORAGE_KEYS.sweep, buildEmptySweepTemplate(SUPPORTED_MODELS[0].id))
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.smoke, serializeJsonl(smokeRecords));
    } catch {
      // Ignore storage quota errors
    }
  }, [smokeRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sweep, serializeJsonl(sweepRecords));
    } catch {
      // Ignore storage quota errors
    }
  }, [sweepRecords]);

  function handleUpdateRecords(pool: PoolId, records: TrialRecord[]) {
    if (pool === 'smoke_t0') {
      setSmokeRecords(records);
    } else {
      setSweepRecords(records);
    }
  }

  function handleExportActiveJsonl() {
    const records = activePool === 'smoke_t0' ? smokeRecords : sweepRecords;
    const content = serializeJsonl(records);
    const blob = new Blob([content], { type: 'application/x-ndjson;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      activePool === 'smoke_t0' ? 'pilot_smoke_t0.jsonl' : 'pilot_sweep_t07.jsonl';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const navItems: Array<{ id: TabId; label: string }> = [
    { id: 'pilot', label: 'Pilot Benchmark' },
    { id: 'q8', label: 'Q8 Diagnostics' },
    { id: 'artifacts', label: 'Artifact Seam' },
    { id: 'blueprint', label: 'Blueprint' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#pilot"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('pilot');
            }}
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            UOR-STE2 Lab
          </a>

          <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'border-blue-700 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportActiveJsonl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSONL
            </button>
          </div>
        </div>

        {/* Mobile navigation strip */}
        <nav
          aria-label="Mobile sections"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`text-xs font-medium whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  active
                    ? 'border-blue-700 text-slate-900'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
              {activeTab === 'pilot' && 'A/B/C Empirical Pilot & DEC-08 Structural Scorer'}
              {activeTab === 'q8' && 'Q8 5-Exit Diagnostic Registry & Hohfeldian Router'}
              {activeTab === 'artifacts' && 'Section 15 Seam Artifacts & CI Export'}
              {activeTab === 'blueprint' && 'UOR-STE2 v2.0 Blueprint & Rev 9 Resume Plan'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Baseline uor-ste2/2.0 (Rev 9) · Track B Locked · Prose auditing delegated to local LexLean (DEC-08)
            </p>
          </div>
        </div>

        {activeTab === 'pilot' && (
          <PilotBenchmarkView
            pool={activePool}
            onPoolChange={setActivePool}
            smokeRecords={smokeRecords}
            sweepRecords={sweepRecords}
            onUpdateRecords={handleUpdateRecords}
          />
        )}
        {activeTab === 'q8' && <Q8DiagnosticsView />}
        {activeTab === 'artifacts' && <ArtifactSeamView />}
        {activeTab === 'blueprint' && <BlueprintView />}
      </main>
    </div>
  );
}
