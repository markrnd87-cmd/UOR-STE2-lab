import fs from 'node:fs';
import path from 'node:path';
import {
  ARTIFACT_FILES,
  STE_AUDITOR_LEX_TEX,
  STE_EPISTEMIC_GATE_LEX_TEX,
  STE_Q8_LEX_TEX,
} from '../src/lib/artifacts.ts';
import { checkLexTexPreflight } from '../src/lib/q8Router.ts';

const ROOT_BUDGET_BYTES = 8 * 1024; // DEC-06 <= 8 KB root index budget

function copyTreeRelative(srcDir: string, relBase: string): Array<{ relPath: string; content: string }> {
  const results: Array<{ relPath: string; content: string }> = [];
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name === '.lexlean' || entry.name === '.lake') continue;
    const abs = path.join(srcDir, entry.name);
    const rel = path.posix.join(relBase, entry.name);
    if (entry.isDirectory()) {
      results.push(...copyTreeRelative(abs, rel));
    } else {
      results.push({ relPath: rel, content: fs.readFileSync(abs, 'utf8') });
    }
  }
  return results;
}

export function exportSeamPack(outDir: string): { filesWritten: string[] } {
  for (const [label, src] of [
    ['Q8Errors.lex.tex', STE_Q8_LEX_TEX],
    ['EpistemicGate.lex.tex', STE_EPISTEMIC_GATE_LEX_TEX],
    ['SteAuditor.lex.tex', STE_AUDITOR_LEX_TEX],
  ] as const) {
    const preflight = checkLexTexPreflight(src);
    if (!preflight.passed) {
      throw new Error(`${label} failed static LLL1002 preflight: ${JSON.stringify(preflight)}`);
    }
  }

  const filesToWrite: Array<{ relPath: string; content: string }> = [];

  // Export the complete lexlean 0.4.4-checked semantic model project tree (model/uor-ste2/)
  const modelRoot = path.resolve(import.meta.dirname, '..', 'model', 'uor-ste2');
  filesToWrite.push(...copyTreeRelative(modelRoot, 'model/uor-ste2'));

  // Export outside-§15 governance, policy, fixtures, and CI runner artifacts
  for (const artifact of ARTIFACT_FILES) {
    if (artifact.seam === 'inside_s15') continue;
    filesToWrite.push({
      relPath: artifact.path,
      content: artifact.content.endsWith('\n') ? artifact.content : `${artifact.content}\n`,
    });
  }

  const filesWritten: string[] = [];
  for (const file of filesToWrite) {
    if (file.content !== file.content.normalize('NFC')) {
      throw new Error(`Artifact ${file.relPath} is not Unicode NFC normalized.`);
    }
    const byteLen = Buffer.byteLength(file.content, 'utf8');
    if (['AGENTS.md', 'VERIFICATION.md', 'FIXTURES.md'].includes(file.relPath) && byteLen > ROOT_BUDGET_BYTES) {
      throw new Error(`Artifact ${file.relPath} exceeds DEC-06 8 KB root budget (${byteLen} bytes).`);
    }

    const absTarget = path.resolve(outDir, file.relPath);
    fs.mkdirSync(path.dirname(absTarget), { recursive: true });
    fs.writeFileSync(absTarget, file.content, 'utf8');
    filesWritten.push(file.relPath);
  }

  return { filesWritten };
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isDirectExecution) {
  const targetDir = process.argv[2] ?? path.resolve(process.cwd(), 'dist', 'seam-pack');
  const { filesWritten } = exportSeamPack(targetDir);
  console.log(`Exported ${filesWritten.length} verified UOR-STE2 seam-pack files to ${targetDir}:`);
  for (const rel of filesWritten) {
    console.log(`  - ${rel}`);
  }
}
