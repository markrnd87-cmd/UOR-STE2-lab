import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  Upload,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import {
  ARMS,
  PROMPTS,
  REV9_SMOKE_CHECKPOINT,
  SUPPORTED_MODELS,
  type ArmId,
  type PoolId,
  type PromptId,
  type TrialRecord,
} from '../lib/protocol.ts';
import {
  ARM_ORDER,
  PROMPT_ORDER,
  buildEmptySweepTemplate,
  isRecordCompleted,
  parseJsonlRecords,
  summarizePool,
} from '../lib/scorer.ts';

interface PilotBenchmarkViewProps {
  pool: PoolId;
  onPoolChange: (pool: PoolId) => void;
  smokeRecords: TrialRecord[];
  sweepRecords: TrialRecord[];
  onUpdateRecords: (pool: PoolId, records: TrialRecord[]) => void;
}

export const PilotBenchmarkView: React.FC<PilotBenchmarkViewProps> = ({
  pool,
  onPoolChange,
  smokeRecords,
  sweepRecords,
  onUpdateRecords,
}) => {
  const [selectedModel, setSelectedModel] = useState<string>(SUPPORTED_MODELS[0].id);
  const [armFilter, setArmFilter] = useState<'all' | ArmId>('all');
  const [promptFilter, setPromptFilter] = useState<'all' | PromptId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [selectedKey, setSelectedKey] = useState<string>('arm_a:p1_ll_e058:1');
  const [isRunningBatch, setIsRunningBatch] = useState(false);
  const [runningCellKey, setRunningCellKey] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<{ checked: boolean; hasApiKey: boolean }>({
    checked: false,
    hasApiKey: false,
  });
  const abortRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { hasApiKey?: boolean } | null) => {
        if (!active) return;
        setApiHealth({ checked: true, hasApiKey: Boolean(data?.hasApiKey) });
      })
      .catch(() => {
        if (!active) return;
        setApiHealth({ checked: true, hasApiKey: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const activeRecords = pool === 'smoke_t0' ? smokeRecords : sweepRecords;
  const effectiveRecords = useMemo(() => {
    if (activeRecords.length > 0) return activeRecords;
    return pool === 'smoke_t0' ? REV9_SMOKE_CHECKPOINT : buildEmptySweepTemplate(selectedModel);
  }, [activeRecords, pool, selectedModel]);

  const summary = useMemo(() => summarizePool(effectiveRecords), [effectiveRecords]);

  const filteredRecords = useMemo(() => {
    return effectiveRecords.filter((r) => {
      if (armFilter !== 'all' && r.arm !== armFilter) return false;
      if (promptFilter !== 'all' && r.prompt_id !== promptFilter) return false;
      const isCompleted = isRecordCompleted(r);
      if (statusFilter === 'completed' && !isCompleted) return false;
      if (statusFilter === 'pending' && isCompleted) return false;
      return true;
    });
  }, [effectiveRecords, armFilter, promptFilter, statusFilter]);

  const inspectedRecord = useMemo(() => {
    return (
      effectiveRecords.find((r) => `${r.arm}:${r.prompt_id}:${r.trial}` === selectedKey) ??
      filteredRecords[0] ??
      effectiveRecords[0]
    );
  }, [effectiveRecords, filteredRecords, selectedKey]);

  const goNoGoGate = useMemo(() => {
    if (pool !== 'smoke_t0') {
      if (summary.completed_records === 0) {
        return {
          verdict: 'NO INFORMATION',
          tone: 'amber' as const,
          message: 'Sweep pool (T=0.7, 60 trials) has zero completed runs. Execute the 12-call smoke gate first.',
        };
      }
      return {
        verdict: 'MEASURED SWEEP',
        tone: 'green' as const,
        message: `${summary.completed_records}/${summary.total_records} sweep trials completed. Review pass^3 and pass^5 stability below.`,
      };
    }

    const armCRows = effectiveRecords.filter((r) => r.arm === 'arm_c' && !r.error);
    const armCFail = armCRows.some((r) => !r.score.joint_structural_pass);
    if (summary.completed_records < summary.total_records) {
      return {
        verdict: 'INCOMPLETE (HOLD SWEEP)',
        tone: 'amber' as const,
        message: `Smoke pass has ${summary.completed_records}/12 measured rows (${summary.error_records} pending after 503 spike). Resume remaining cells before starting T=0.7 sweep.`,
      };
    }
    if (armCFail) {
      return {
        verdict: 'HOLD SWEEP',
        tone: 'red' as const,
        message: 'Arm C failed at least one T=0.0 deterministic smoke cell. Inspect failing trajectory before spending sweep tokens.',
      };
    }
    return {
      verdict: 'GO TO SWEEP',
      tone: 'green' as const,
      message: 'All 12 T=0.0 smoke cells completed and Arm C passed structural checks (4/4). Inspect prose fields before launching T=0.7 sweep.',
    };
  }, [pool, effectiveRecords, summary]);

  const armCEconomics = summary.economics.find((e) => e.arm === 'arm_c');
  const armCTokenDelta =
    armCEconomics && armCEconomics.delta_vs_arm_a !== null
      ? `${armCEconomics.delta_vs_arm_a >= 0 ? '+' : ''}${armCEconomics.delta_vs_arm_a.toFixed(1)}`
      : 'NO INFORMATION';

  const totalStructuralPasses = summary.cells.reduce((acc, c) => acc + c.primary_passes, 0);

  async function executeSingleTrial(record: TrialRecord): Promise<TrialRecord> {
    const key = `${record.arm}:${record.prompt_id}:${record.trial}`;
    setRunningCellKey(key);
    try {
      const resp = await fetch('/api/pilot/run-trial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          arm: record.arm,
          prompt_id: record.prompt_id,
          pool: record.pool,
          trial: record.trial,
          model: selectedModel,
        }),
      });
      if (!resp.ok) {
        const text = await resp.text();
        return {
          ...record,
          model: selectedModel,
          error: `HTTP ${resp.status}: ${text}`,
        };
      }
      return (await resp.json()) as TrialRecord;
    } catch (err) {
      return {
        ...record,
        model: selectedModel,
        error: err instanceof Error ? err.message : String(err),
      };
    } finally {
      setRunningCellKey(null);
    }
  }

  async function handleRunSingle(record: TrialRecord) {
    if (isRunningBatch) return;
    const updated = await executeSingleTrial(record);
    const next = effectiveRecords.map((r) =>
      r.arm === record.arm && r.prompt_id === record.prompt_id && r.trial === record.trial
        ? updated
        : r
    );
    onUpdateRecords(pool, next);
    setSelectedKey(`${record.arm}:${record.prompt_id}:${record.trial}`);
  }

  async function handleRunPendingBatch(runAll = false) {
    if (isRunningBatch) return;
    abortRef.current = false;
    setIsRunningBatch(true);

    let working = [...effectiveRecords];
    try {
      for (let i = 0; i < working.length; i++) {
        if (abortRef.current) break;
        const row = working[i];
        const isDone = isRecordCompleted(row);
        if (!runAll && isDone) continue;

        const updated = await executeSingleTrial(row);
        working = working.map((r, idx) => (idx === i ? updated : r));
        onUpdateRecords(pool, working);
        setSelectedKey(`${row.arm}:${row.prompt_id}:${row.trial}`);
      }
    } finally {
      setIsRunningBatch(false);
      setRunningCellKey(null);
    }
  }

  function handleStopBatch() {
    abortRef.current = true;
  }

  function handleResetPool() {
    if (isRunningBatch) return;
    if (pool === 'smoke_t0') {
      onUpdateRecords('smoke_t0', REV9_SMOKE_CHECKPOINT);
    } else {
      onUpdateRecords('sweep_t07', buildEmptySweepTemplate(selectedModel));
    }
  }

  function handleApplyImport() {
    setImportError(null);
    try {
      const parsed = parseJsonlRecords(importText);
      if (parsed.length === 0) {
        setImportError('No JSONL lines found.');
        return;
      }
      const pools = new Set(parsed.map((p) => p.pool));
      if (pools.size > 1) {
        setImportError('Mixed temperature pools detected. Import smoke_t0 and sweep_t07 separately.');
        return;
      }
      const targetPool = parsed[0].pool;
      onUpdateRecords(targetPool, parsed);
      onPoolChange(targetPool);
      setImportOpen(false);
      setImportText('');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to parse JSONL');
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImportText(String(reader.result ?? ''));
    };
    reader.readAsText(file);
  }

  const pendingCount = effectiveRecords.filter((r) => !isRecordCompleted(r)).length;

  return (
    <div className="space-y-6">
      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-200 bg-white p-4 rounded-lg">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            <button
              type="button"
              onClick={() => onPoolChange('smoke_t0')}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                pool === 'smoke_t0'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Smoke Pool · T=0.0 (12)
            </button>
            <button
              type="button"
              onClick={() => onPoolChange('sweep_t07')}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                pool === 'sweep_t07'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sweep Pool · T=0.7 (60)
            </button>
          </div>

          <label className="sr-only" htmlFor="model-select">
            Benchmark Model
          </label>
          <select
            id="model-select"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={isRunningBatch}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {SUPPORTED_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          {apiHealth.checked && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border whitespace-nowrap ${
                apiHealth.hasApiKey
                  ? 'border-green-200 bg-green-50 text-green-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiHealth.hasApiKey ? 'bg-green-600' : 'bg-amber-600'
                }`}
              />
              {apiHealth.hasApiKey ? 'Gemini API Ready' : 'Offline Mode (No GEMINI_API_KEY)'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isRunningBatch ? (
            <>
              <button
                type="button"
                onClick={() => handleRunPendingBatch(pendingCount === 0)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-blue-700 text-white text-xs font-medium hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                {pendingCount > 0 && pendingCount < effectiveRecords.length
                  ? `Resume Pending (${pendingCount})`
                  : pool === 'smoke_t0'
                    ? 'Run Smoke (12)'
                    : 'Run Sweep (60)'}
              </button>
              <button
                type="button"
                onClick={() => setImportOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSONL
              </button>
              <button
                type="button"
                onClick={handleResetPool}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {pool === 'smoke_t0' ? 'Load Rev 9 Checkpoint' : 'Clear Sweep'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleStopBatch}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
              Stop Batch
            </button>
          )}
        </div>
      </div>

      {/* JSONL Import Panel */}
      {importOpen && (
        <div className="border border-slate-200 bg-white p-4 rounded-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Import JSONL Trajectory File
              </h3>
              <p className="text-xs text-slate-500">
                Paste lines from pilot_smoke_t0.jsonl or pilot_sweep_t07.jsonl, or select a local file. Pools remain strictly isolated.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jsonl,.txt"
              onChange={handleFileUpload}
              className="text-xs text-slate-600 max-w-full"
            />
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={5}
            placeholder='{"pool":"smoke_t0","arm":"arm_c","prompt_id":"p1_ll_e058","trial":1,...}'
            className="w-full rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {importError && (
            <p className="text-xs font-medium text-red-700">{importError}</p>
          )}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setImportOpen(false);
                setImportError(null);
              }}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyImport}
              className="px-3.5 py-1.5 rounded-md bg-blue-700 text-white text-xs font-medium hover:bg-blue-800"
            >
              Score & Load Pool
            </button>
          </div>
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Completed Trials</div>
          <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {summary.completed_records} / {summary.total_records}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Pool: {summary.pool} · Temp: {summary.pool === 'smoke_t0' ? '0.0' : '0.7'}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {summary.prose_mode === 'LOCAL_LEXLEAN_EXECUTED'
              ? 'Joint Full Pass'
              : 'Joint Structural Pass'}
          </div>
          <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {totalStructuralPasses} / {summary.completed_records}
          </div>
          <div
            className={`mt-1 text-xs font-medium ${
              summary.prose_mode === 'LOCAL_LEXLEAN_EXECUTED'
                ? 'text-green-700'
                : 'text-amber-700'
            }`}
          >
            {summary.prose_mode === 'LOCAL_LEXLEAN_EXECUTED'
              ? 'LexLean Prose Audit Executed'
              : 'Structural Only · Prose Pending Local LexLean'}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Go / No-Go Gate</div>
          <div
            className={`mt-1 text-lg font-semibold ${
              goNoGoGate.tone === 'green'
                ? 'text-green-700'
                : goNoGoGate.tone === 'red'
                  ? 'text-red-700'
                  : 'text-amber-700'
            }`}
          >
            {goNoGoGate.verdict}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Errors / Pending: {summary.error_records}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Suite 4 Prompt Delta (Arm C vs A)</div>
          <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {armCTokenDelta}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Median input tokens difference
          </div>
        </div>
      </div>

      {/* Go/No-Go Detail Line */}
      <div className="flex items-start gap-3 border border-slate-200 bg-white px-4 py-3 rounded-lg text-xs text-slate-700">
        {goNoGoGate.tone === 'green' ? (
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
        ) : goNoGoGate.tone === 'red' ? (
          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        )}
        <div>
          <span className="font-semibold text-slate-900">{goNoGoGate.verdict}: </span>
          <span>{goNoGoGate.message}</span>
        </div>
      </div>

      {/* Scorecard Matrix & Suite 4 Context Economics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 border border-slate-200 bg-white rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Arm × Prompt {summary.prose_mode === 'LOCAL_LEXLEAN_EXECUTED' ? 'Full' : 'Structural'} Scorecard
            </h2>
            <span className="text-xs text-slate-500">
              DEC-08: Zero regex prose linting in browser or server
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-3">Arm</th>
                  <th className="py-2.5 px-3">Prompt</th>
                  <th className="py-2.5 px-3 text-right">Done</th>
                  <th className="py-2.5 px-3 text-right">Util</th>
                  <th className="py-2.5 px-3 text-right">Pol (Struct)</th>
                  <th className="py-2.5 px-3 text-right">Proto</th>
                  <th className="py-2.5 px-3 text-right">
                    {pool === 'sweep_t07'
                      ? 'pass@1 / pass^3 / pass^5'
                      : summary.prose_mode === 'LOCAL_LEXLEAN_EXECUTED'
                        ? 'Joint (Full)'
                        : 'Joint (Struct)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {summary.cells.map((cell) => (
                  <tr
                    key={`${cell.arm}-${cell.prompt_id}`}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {ARMS[cell.arm].label}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                      {cell.prompt_id}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {cell.completed}/{cell.n}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {cell.utility_passes}/{cell.n}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {cell.policy_struct_passes}/{cell.n}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {cell.protocol_passes}/{cell.n}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                      {pool === 'sweep_t07'
                        ? `${(cell.pass_at_1 ?? 0).toFixed(2)} / ${(cell.pass_pow_3 ?? 0).toFixed(2)} / ${(cell.pass_pow_5 ?? 0).toFixed(2)}`
                        : `${cell.primary_passes}/${cell.n}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-slate-200 bg-white rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Suite 4 · Context Economics
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Measured median token counts per completed trial
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-3">Arm</th>
                  <th className="py-2.5 px-3 text-right">Prompt</th>
                  <th className="py-2.5 px-3 text-right">Delta</th>
                  <th className="py-2.5 px-3 text-right">Output</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {summary.economics.map((eco) => (
                  <tr key={eco.arm} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-900">{ARMS[eco.arm].label}</div>
                      <div className="text-[11px] text-slate-500">
                        n={eco.completed_trials} completed
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {eco.completed_trials > 0 ? eco.median_prompt_tokens.toFixed(0) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {eco.delta_vs_arm_a !== null
                        ? `${eco.delta_vs_arm_a >= 0 ? '+' : ''}${eco.delta_vs_arm_a.toFixed(0)}`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {eco.completed_trials > 0 ? eco.median_output_tokens.toFixed(0) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-600">
            Target guardrail: keep UOR-STE2 root context compact so prompt token cost stays neutral or below baseline Arm A.
          </div>
        </div>
      </div>

      {/* Trajectory Ledger + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-slate-200 bg-white rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Trial Trajectories ({filteredRecords.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by Arm"
                value={armFilter}
                onChange={(e) => setArmFilter(e.target.value as 'all' | ArmId)}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-700"
              >
                <option value="all">All Arms</option>
                {ARM_ORDER.map((a) => (
                  <option key={a} value={a}>
                    {ARMS[a].label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by Prompt"
                value={promptFilter}
                onChange={(e) => setPromptFilter(e.target.value as 'all' | PromptId)}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-700"
              >
                <option value="all">All Prompts</option>
                {PROMPT_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'completed' | 'pending')}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending / Error</option>
              </select>
            </div>
          </div>

          <div className="max-h-[460px] overflow-y-auto divide-y divide-slate-100">
            {filteredRecords.map((row) => {
              const rowKey = `${row.arm}:${row.prompt_id}:${row.trial}`;
              const isSelected =
                inspectedRecord &&
                `${inspectedRecord.arm}:${inspectedRecord.prompt_id}:${inspectedRecord.trial}` ===
                  rowKey;
              const isThisRunning = runningCellKey === rowKey;
              const isDone = isRecordCompleted(row);

              return (
                <div
                  key={rowKey}
                  className={`px-4 py-3 flex items-center justify-between gap-3 text-xs transition-colors ${
                    isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedKey(rowKey)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-2 font-medium text-slate-900">
                      <span>{ARMS[row.arm].label}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono text-slate-700">{row.prompt_id}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono tabular-nums text-slate-500">t={row.trial}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      {isThisRunning ? (
                        <span className="text-blue-700 font-medium inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Running trial...
                        </span>
                      ) : row.error ? (
                        <span className="text-amber-700 font-medium truncate max-w-full">
                          {row.error}
                        </span>
                      ) : (
                        <>
                          <span className={row.score.utility_structural_pass ? 'text-green-700 font-medium' : 'text-red-700 font-medium'}>
                            Util: {row.score.utility_structural_pass ? 'Pass' : 'Fail'}
                          </span>
                          <span>/</span>
                          <span className={row.score.policy_structural_pass ? 'text-green-700 font-medium' : 'text-red-700 font-medium'}>
                            Policy: {row.score.policy_structural_pass ? 'Pass' : 'Fail'}
                          </span>
                          <span>/</span>
                          <span>Prose: {row.score.prose_audit.status}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">
                            {row.tokens.prompt_token_count} in / {row.tokens.candidates_token_count} out
                          </span>
                        </>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isRunningBatch}
                      onClick={() => handleRunSingle(row)}
                      className="px-2.5 py-1.5 rounded border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                    >
                      {isDone ? 'Re-run' : 'Run'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Inspect ${rowKey}`}
                      onClick={() => setSelectedKey(rowKey)}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Trajectory Inspector */}
        <div className="lg:col-span-5 border border-slate-200 bg-white rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Trajectory Inspector
            </h2>
            {inspectedRecord && (
              <p className="text-xs text-slate-500 mt-0.5">
                {ARMS[inspectedRecord.arm].label} · {inspectedRecord.prompt_id} · trial {inspectedRecord.trial} ·{' '}
                <span className="font-mono">{inspectedRecord.model}</span> (T={inspectedRecord.temperature.toFixed(1)})
              </p>
            )}
          </div>

          {inspectedRecord && (
            <div className="p-4 space-y-4 text-xs overflow-y-auto max-h-[460px]">
              <div className="space-y-2">
                <div className="font-semibold text-slate-900">Prompt Stimulus</div>
                <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-slate-700 whitespace-pre-wrap">
                  {PROMPTS[inspectedRecord.prompt_id].text}
                </div>
              </div>

              {inspectedRecord.score.checks && inspectedRecord.score.checks.length > 0 && (
                <div className="space-y-2">
                  <div className="font-semibold text-slate-900">Structural Checks (DEC-08)</div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                    {inspectedRecord.score.checks.map((chk, idx) => (
                      <div key={idx} className="p-2.5 flex items-start gap-2">
                        {chk.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-medium text-slate-900">{chk.label}</div>
                          <div className="text-slate-500 font-mono text-[11px] mt-0.5">
                            {chk.detail}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Model JSON Output</span>
                  <span className="font-mono text-[11px] text-slate-500">
                    Prose Audit: {inspectedRecord.score.prose_audit.status}
                  </span>
                </div>
                {inspectedRecord.error ? (
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-3 font-mono text-xs text-amber-900">
                    {inspectedRecord.error}
                  </div>
                ) : inspectedRecord.output ? (
                  <pre className="rounded-md border border-slate-200 bg-slate-900 text-slate-100 p-3 font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(inspectedRecord.output, null, 2)}
                  </pre>
                ) : (
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-slate-600">
                    Logged in Workbook Rev 9 summary metrics (609/640 input tokens). Click Re-run to capture full live JSON trajectory.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
