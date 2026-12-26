import fs from 'node:fs';
import path from 'node:path';
import { ARTIFACT_FILES, STE_Q8_LEX_TEX } from '../src/lib/artifacts.ts';
import { checkLexTexPreflight } from '../src/lib/q8Router.ts';

const ROOT_BUDGET_BYTES = 8 * 1024; // DEC-06 <= 8 KB root index budget

function splitLexiconEntries(combinedContent: string): Array<{ relPath: string; content: string }> {
  const entries: Array<{ relPath: string; content: string }> = [];
  const markerRegex = /^# --- (language\/uor\.ste\/[a-z0-9-]+\.toml) ---$/gm;
  const matches = Array.from(combinedContent.matchAll(markerRegex));

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const relPath = match[1];
    const startIdx = (match.index ?? 0) + match[0].length;
    const endIdx = i + 1 < matches.length ? (matches[i + 1].index ?? combinedContent.length) : combinedContent.length;
    const body = combinedContent.slice(startIdx, endIdx).trim() + '\n';
    entries.push({ relPath, content: body });
  }

  return entries;
}

export function exportSeamPack(outDir: string): { filesWritten: string[] } {
  const preflight = checkLexTexPreflight(STE_Q8_LEX_TEX);
  if (!preflight.passed) {
    throw new Error(`SteQ8Errors.lex.tex failed static LLL1002 preflight: ${JSON.stringify(preflight)}`);
  }

  const filesToWrite: Array<{ relPath: string; content: string }> = [];

  for (const artifact of ARTIFACT_FILES) {
    if (artifact.id === 'uor_ste_lexicon') {
      const splitEntries = splitLexiconEntries(artifact.content);
      if (splitEntries.length === 0) {
        throw new Error('Failed to extract individual lexlean/entry/1 files from uor_ste_lexicon.');
      }
      filesToWrite.push(...splitEntries);
    } else {
      filesToWrite.push({
        relPath: artifact.path,
        content: artifact.content.endsWith('\n') ? artifact.content : `${artifact.content}\n`,
      });
    }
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
  console.log(`Exported ${filesWritten.length} verified Rev 9 seam-pack files to ${targetDir}:`);
  for (const rel of filesWritten) {
    console.log(`  - ${rel}`);
  }
}
