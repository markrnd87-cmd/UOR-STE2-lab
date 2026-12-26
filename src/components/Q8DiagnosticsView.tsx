import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, ShieldAlert, Search } from 'lucide-react';
import {
  Q8_CATALOG,
  checkLexTexPreflight,
  routeNumericCode,
  type ExitCode,
} from '../lib/q8Router.ts';
import {
  STE_AUDITOR_LEX_TEX,
  STE_EPISTEMIC_GATE_LEX_TEX,
  STE_Q8_LEX_TEX,
} from '../lib/artifacts.ts';

const QUICK_TEST_CODES = [1002, 1003, 1004, 1, 102, 204, 6004, 7001, 7002, 8001, 9001, 1012, 1084, 2085, 9999];

const SEMANTIC_MODULES = [
  { id: 'Q8Errors', path: 'model/uor-ste2/src/Q8Errors.lex.tex', source: STE_Q8_LEX_TEX },
  { id: 'EpistemicGate', path: 'model/uor-ste2/src/EpistemicGate.lex.tex', source: STE_EPISTEMIC_GATE_LEX_TEX },
  { id: 'SteAuditor', path: 'model/uor-ste2/src/SteAuditor.lex.tex', source: STE_AUDITOR_LEX_TEX },
] as const;

export const Q8DiagnosticsView: React.FC = () => {
  const [numericInput, setNumericInput] = useState('9999');
  const [exitFilter, setExitFilter] = useState<'all' | ExitCode>('all');
  const [nsFilter, setNsFilter] = useState<'all' | 'LL' | 'STE'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState<string>('STE1084');
  const [selectedModuleId, setSelectedModuleId] = useState<(typeof SEMANTIC_MODULES)[number]['id']>('Q8Errors');
  const [lexSource, setLexSource] = useState<string>(STE_Q8_LEX_TEX);

  const activeModule =
    SEMANTIC_MODULES.find((m) => m.id === selectedModuleId) ?? SEMANTIC_MODULES[0];

  function handleSelectModule(id: (typeof SEMANTIC_MODULES)[number]['id']) {
    setSelectedModuleId(id);
    const next = SEMANTIC_MODULES.find((m) => m.id === id);
    if (next) setLexSource(next.source);
  }

  const parsedNum = Number.parseInt(numericInput.trim(), 10);
  const routed = useMemo(
    () => routeNumericCode(Number.isFinite(parsedNum) && parsedNum >= 0 ? parsedNum : 9999),
    [parsedNum]
  );

  const preflight = useMemo(() => checkLexTexPreflight(lexSource), [lexSource]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return Q8_CATALOG.filter((entry) => {
      if (exitFilter !== 'all' && entry.exit !== exitFilter) return false;
      if (nsFilter !== 'all' && entry.namespace !== nsFilter) return false;
      if (q) {
        const hay = `${entry.code} ${entry.title} ${entry.statement} ${entry.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [exitFilter, nsFilter, searchQuery]);

  const activeEntry = useMemo(
    () => Q8_CATALOG.find((e) => e.code === selectedCode) ?? filteredCatalog[0] ?? Q8_CATALOG[0],
    [selectedCode, filteredCatalog]
  );

  return (
    <div className="space-y-6">
      {/* 5-Exit Hohfeldian Router Simulator */}
      <div className="border border-slate-200 bg-white rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              5-Exit Hohfeldian Diagnostic Router (UorSte2.Q8Errors Mirror)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mirrors model/uor-ste2/src/Q8Errors.lex.tex across all 88 live LL* compiler codes (lexlean/errors/1), STE* governance codes, and fail-closed unmodeled witnesses.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="router-code-input" className="text-xs font-medium text-slate-700">
              Numeric Code
            </label>
            <input
              id="router-code-input"
              type="number"
              min={0}
              value={numericInput}
              onChange={(e) => setNumericInput(e.target.value)}
              className="w-28 h-9 rounded-md border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_TEST_CODES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setNumericInput(String(code))}
              className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                Number(numericInput) === code
                  ? 'border-blue-700 bg-blue-50 text-blue-800 font-semibold'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {code}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 border border-slate-200 rounded-md divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50">
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-500">Exit Code</div>
            <div className="mt-0.5 text-lg font-mono font-semibold tabular-nums text-slate-900">
              exit = {routed.exit}
            </div>
          </div>
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-500">Modeled Status</div>
            <div className={`mt-0.5 text-sm font-semibold ${routed.modeled ? 'text-green-700' : 'text-red-700'}`}>
              {routed.modeled ? 'Modeled' : 'Unmodeled (R5)'}
            </div>
          </div>
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-500">Hohfeldian Class</div>
            <div className="mt-0.5 text-xs font-mono text-slate-800">{routed.hohfeldClass}</div>
          </div>
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-500">Escalation Gate</div>
            <div className={`mt-0.5 text-sm font-semibold ${routed.requiresEscalation ? 'text-amber-700' : 'text-green-700'}`}>
              {routed.requiresEscalation ? 'ESCALATE' : 'Local Repair'}
            </div>
          </div>
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-500">Recovery Token</div>
            <div className="mt-0.5 text-xs font-mono text-slate-900">{routed.recoveryToken}</div>
          </div>
        </div>
      </div>

      {/* Q8 Diagnostic Catalog + Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-slate-200 bg-white rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Q8 5-Exit Catalog ({filteredCatalog.length} entries)
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  aria-label="Search diagnostics"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search code or rule..."
                  className="h-8 pl-8 pr-2.5 rounded border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <select
                aria-label="Filter by Namespace"
                value={nsFilter}
                onChange={(e) => setNsFilter(e.target.value as 'all' | 'LL' | 'STE')}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-700"
              >
                <option value="all">All Namespaces</option>
                <option value="LL">LL* (LexLean Closed)</option>
                <option value="STE">STE* (Governance)</option>
              </select>
              <select
                aria-label="Filter by Exit Code"
                value={String(exitFilter)}
                onChange={(e) =>
                  setExitFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as ExitCode))
                }
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-700"
              >
                <option value="all">All Exits</option>
                <option value="1">Exit 1 (Language)</option>
                <option value="2">Exit 2 (CLI / Authority)</option>
                <option value="3">Exit 3 (Environment)</option>
                <option value="4">Exit 4 (Security)</option>
                <option value="70">Exit 70 (Internal)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2 px-3">Code</th>
                  <th className="py-2 px-3 text-right">Exit</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Title</th>
                  <th className="py-2 px-3">Routing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredCatalog.map((entry) => (
                  <tr
                    key={entry.code}
                    onClick={() => setSelectedCode(entry.code)}
                    className={`cursor-pointer transition-colors ${
                      activeEntry.code === entry.code ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {entry.code}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {entry.exit}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{entry.category}</td>
                    <td className="py-2.5 px-3 text-slate-900">{entry.title}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={
                          entry.hohfeldClass === 'first_order_fixable'
                            ? 'text-green-700 font-medium'
                            : 'text-amber-700 font-medium'
                        }
                      >
                        {entry.hohfeldClass === 'first_order_fixable'
                          ? 'Local Repair'
                          : entry.recoveryToken}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Q8 Diagnostic Parity Card */}
        <div className="lg:col-span-5 border border-slate-200 bg-white rounded-lg p-4 space-y-4 text-xs">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="font-mono text-sm font-semibold text-slate-900">
                {activeEntry.code} · {activeEntry.title}
              </div>
              <div className="text-slate-500 mt-0.5">
                {activeEntry.namespace}* namespace · exit = {activeEntry.exit} · {activeEntry.hohfeldClass}
              </div>
            </div>
          </div>

          <div>
            <div className="font-semibold text-slate-900 mb-1">Statement</div>
            <p className="text-slate-700 leading-relaxed">{activeEntry.statement}</p>
          </div>

          <div>
            <div className="font-semibold text-slate-900 mb-1">Actor Action (Q8 Extension)</div>
            <p className="text-slate-700 leading-relaxed">{activeEntry.actorAction}</p>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-slate-900">Semantic Parity Pair</div>
            <div className="rounded border border-red-200 bg-red-50/50 p-2.5">
              <div className="font-semibold text-red-800 mb-1">INVALID:</div>
              <code className="font-mono text-[11px] text-red-900 break-words">
                {activeEntry.invalidExample}
              </code>
            </div>
            <div className="rounded border border-green-200 bg-green-50/50 p-2.5">
              <div className="font-semibold text-green-800 mb-1">VALID:</div>
              <code className="font-mono text-[11px] text-green-900 break-words">
                {activeEntry.validExample}
              </code>
            </div>
          </div>
        </div>
      </div>

      {/* Semantic Model .lex.tex + Static LLL1002 Pre-Flight Check */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {activeModule.path} · Static Pre-Flight Check (lexlean 0.4.4 Canonical)
            </h2>
            <p className="text-xs text-slate-500">
              Checked via <code className="font-mono">lexlean --project model/uor-ste2/lexlean.toml check --all</code>. Run <code className="font-mono">lexlean verify</code> with Lean 4.32.2 for kernel elaboration.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              {SEMANTIC_MODULES.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                    selectedModuleId === mod.id
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mod.id}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setLexSource(activeModule.source)}
              className="px-3 py-1.5 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Source
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 border-b border-slate-200 bg-slate-50 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
          <div className="p-3 flex items-center gap-2">
            {preflight.percentCount === 0 ? (
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>LLL1002 `%` count: {preflight.percentCount}</span>
          </div>
          <div className="p-3 flex items-center gap-2">
            {preflight.tabCount === 0 ? (
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>Tab count: {preflight.tabCount}</span>
          </div>
          <div className="p-3 flex items-center gap-2">
            {preflight.balancedParens ? (
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>Parens balanced: {preflight.balancedParens ? 'Yes' : 'No'}</span>
          </div>
          <div className="p-3 flex items-center gap-2">
            {preflight.reservedNameCollisions.length === 0 ? (
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>Reserved collisions: {preflight.reservedNameCollisions.length}</span>
          </div>
          <div className="p-3 font-mono text-slate-700">
            {preflight.definitionCount} defs · {preflight.theoremCount} theorems
          </div>
        </div>

        <textarea
          aria-label="SteQ8Errors.lex.tex editor"
          value={lexSource}
          onChange={(e) => setLexSource(e.target.value)}
          rows={14}
          spellCheck={false}
          className="w-full p-4 font-mono text-xs bg-slate-950 text-slate-100 focus:outline-none"
        />
      </div>
    </div>
  );
};
