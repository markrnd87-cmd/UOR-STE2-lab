import React, { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import { ARTIFACT_FILES, type ArtifactFile } from '../lib/artifacts.ts';

const SEAM_LABELS: Record<ArtifactFile['seam'], string> = {
  inside_s15: 'Inside §15 Seam (Compiler / Lexicon)',
  outside_s15: 'Outside §15 Seam (Hand Prose / Policy)',
  harness: 'Evaluation Harness',
  ci_runner: 'GitHub Actions Runner',
};

export const ArtifactSeamView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(ARTIFACT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selected = ARTIFACT_FILES.find((f) => f.id === selectedId) ?? ARTIFACT_FILES[0];

  async function handleCopy(file: ArtifactFile) {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedId(file.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  function handleDownload(file: ArtifactFile) {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.downloadName ?? file.path.split('/').pop() ?? `${file.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 border border-slate-200 bg-white rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Frozen Rev 9 Artifact Pack
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Separated at the LexLean Section 15 projection seam
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {ARTIFACT_FILES.map((file) => {
            const active = file.id === selected.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setSelectedId(file.id)}
                className={`w-full text-left px-4 py-3 transition-colors ${
                  active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="font-mono text-xs font-semibold text-slate-900">
                  {file.path}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                  <span>{file.tier}</span>
                  <span>·</span>
                  <span>{SEAM_LABELS[file.seam]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-8 border border-slate-200 bg-white rounded-lg overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-sm font-semibold text-slate-900">
              {selected.path}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{selected.summary}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(selected)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {copiedId === selected.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy File
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleDownload(selected)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-700 text-white text-xs font-medium hover:bg-blue-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        </div>
        <pre className="p-4 bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto max-h-[600px] leading-relaxed">
          {selected.content}
        </pre>
      </div>
    </div>
  );
};
