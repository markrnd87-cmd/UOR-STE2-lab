import React from 'react';
import { LOCKED_DECISIONS, RESUME_PLAN_STEPS } from '../lib/artifacts.ts';

const SEVEN_RULES = [
  'Keep Tier 1 sentences at 20 words or fewer with active voice and zero semicolons.',
  'Keep noun clusters at 3 words or fewer, and ban soft modals (should, might, could).',
  'Put conditions first using EARS openers: WHEN, WHILE, IF... THEN, BEFORE.',
  'Ban standalone dangling pronouns (it, this, them) on rules and epistemic disclaimers.',
  'Express authority with four Hohfeldian templates: MUST/MUST NOT, MAY, ONLY <Authority> CAN, IS IMMUNE FROM.',
  'Block claim inflation: never write verified, proven, conforms, complete, or execution receipt without an attested row.',
  'Attach VALID: and INVALID: parity pairs plus [target: guidance] or [target: hook/ci] tags to high-stakes rules.',
];

export const BlueprintView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Resume Plan Steps 1-5 */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Workbook Rev 9 · Sequenced Resume Plan (Steps 1–5)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Synced December 16, 2026 · Track B locked, 4.5/5 Step 3 fences closed
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {RESUME_PLAN_STEPS.map((item) => (
            <div key={item.step} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-900">
                  {item.step} · {item.title}
                </div>
                <p className="text-xs text-slate-600">{item.detail}</p>
              </div>
              <div className="text-xs font-mono font-medium text-slate-700 whitespace-nowrap shrink-0">
                {item.status}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Track B + 7-Rule Core */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-slate-200 bg-white rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            7-Rule UOR-STE2 Human Core
          </h2>
          <ol className="space-y-2 text-xs text-slate-700 list-decimal list-inside">
            {SEVEN_RULES.map((rule, idx) => (
              <li key={idx} className="leading-relaxed">
                {rule}
              </li>
            ))}
          </ol>
        </div>

        <div className="border border-slate-200 bg-white rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Track B Maintainer Alignments (Locked)
          </h2>
          <div className="space-y-3 text-xs text-slate-700">
            <div className="border-b border-slate-100 pb-2.5">
              <div className="font-semibold text-slate-900">1. Dual Immune Lockfiles & snake_case Keys</div>
              <p className="mt-1">
                Both <code className="font-mono">lexlean.lock</code> (lexlean/lock/2) and{' '}
                <code className="font-mono">template.lock</code> remain immune. Standardize on{' '}
                <code className="font-mono">ste_semantics_id</code> across frontmatter and overlays.
              </p>
            </div>
            <div className="border-b border-slate-100 pb-2.5">
              <div className="font-semibold text-slate-900">2. R5 Negative Fixture + Failing Negative Oracle</div>
              <p className="mt-1">
                One R5 gate with two halves: the input artifact registered in{' '}
                <code className="font-mono">FIXTURES.md</code> paired with a test assertion proving it triggers the exact modeled error code.
              </p>
            </div>
            <div>
              <div className="font-semibold text-slate-900">3. Namespace Split (LL* Closed vs. STE* Governance)</div>
              <p className="mt-1">
                Keep LexLean&apos;s 88 <code className="font-mono">LL*</code> compiler codes closed under{' '}
                <code className="font-mono">validate-model</code>; place R2 prose inflation (<code className="font-mono">STE1084</code>, exit=1) and unapproved attestation minting (<code className="font-mono">STE2085</code>, exit=2) in <code className="font-mono">STE*</code>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DEC-01 to DEC-13 Table */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Locked Design Decisions (DEC-01 to DEC-13)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-2 px-4">ID</th>
                <th className="py-2 px-4">Topic</th>
                <th className="py-2 px-4">Locked v2.0 Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {LOCKED_DECISIONS.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                    {d.id}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {d.topic}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">{d.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
