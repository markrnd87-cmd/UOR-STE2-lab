import fs from 'node:fs';
import path from 'node:path';

const MODEL_SRC_DIR = path.resolve(import.meta.dirname, '../../model/uor-ste2/src');

function readModelFile(filename: string): string {
  return fs.readFileSync(path.join(MODEL_SRC_DIR, filename), 'utf8').trimEnd();
}

// Single source of truth: read directly from model/uor-ste2/src/*.lex.tex in Node,
// and inlined from those exact files at bundle time by Vite (vite.config.ts).
export const STE_Q8_LEX_TEX: string = readModelFile('Q8Errors.lex.tex');
export const STE_EPISTEMIC_GATE_LEX_TEX: string = readModelFile('EpistemicGate.lex.tex');
export const STE_AUDITOR_LEX_TEX: string = readModelFile('SteAuditor.lex.tex');
