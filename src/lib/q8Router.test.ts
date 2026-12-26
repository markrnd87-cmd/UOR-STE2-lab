import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  Q8_CATALOG,
  exitForCode,
  requiresEscalation,
  needsR5Registration,
  routeNumericCode,
  checkLexTexPreflight,
} from './q8Router.ts';
import { ARTIFACT_FILES, STE_Q8_LEX_TEX } from './artifacts.ts';

test('5-exit router handles all modeled LL* and STE* codes accurately', () => {
  // Language & STE1 codes -> exit 1, local repair
  for (const code of [1002, 1003, 1004, 4001, 1084]) {
    assert.equal(exitForCode(code), 1);
    assert.equal(requiresEscalation(code), false);
    assert.equal(needsR5Registration(code), false);
  }

  // CLI typo codes -> exit 2, yet first-order local repair
  for (const code of [1, 2]) {
    assert.equal(exitForCode(code), 2);
    assert.equal(requiresEscalation(code), false);
    assert.equal(needsR5Registration(code), false);
  }

  // Lockfile & STE2085 disabilities -> exit 2, escalate
  for (const code of [102, 105, 204, 2085]) {
    assert.equal(exitForCode(code), 2);
    assert.equal(requiresEscalation(code), true);
    assert.equal(needsR5Registration(code), false);
  }

  // Host, security, internal -> exits 3, 4, 70, escalate
  assert.equal(exitForCode(7001), 3);
  assert.equal(exitForCode(7012), 3);
  for (const sec of [8001, 8002, 8003, 8004]) {
    assert.equal(exitForCode(sec), 4);
    assert.equal(requiresEscalation(sec), true);
  }
  assert.equal(exitForCode(9001), 70);
  assert.equal(requiresEscalation(7001), true);
  assert.equal(requiresEscalation(9001), true);
});

test('every Q8_CATALOG entry matches routeNumericCode and appears in SteQ8Errors.lex.tex', () => {
  assert.equal(Q8_CATALOG.length, 14);
  for (const entry of Q8_CATALOG) {
    const routed = routeNumericCode(entry.numericId);
    assert.equal(routed.modeled, true, `${entry.code} should be modeled`);
    assert.equal(routed.exit, entry.exit, `${entry.code} exit mismatch`);
    assert.equal(routed.hohfeldClass, entry.hohfeldClass, `${entry.code} hohfeld mismatch`);
    assert.equal(
      routed.requiresEscalation,
      entry.hohfeldClass !== 'first_order_fixable',
      `${entry.code} escalation mismatch`
    );
    assert.equal(routed.needsR5Registration, false);
    assert.ok(
      STE_Q8_LEX_TEX.includes(String(entry.numericId)),
      `SteQ8Errors.lex.tex missing numeric ID ${entry.numericId} for ${entry.code}`
    );
  }
});

test('unmodeled code 9999 fails closed to exit=2 and triggers R5 registration', () => {
  const routed = routeNumericCode(9999);
  assert.equal(routed.modeled, false);
  assert.equal(routed.exit, 2);
  assert.equal(routed.requiresEscalation, true);
  assert.equal(routed.needsR5Registration, true);
});

test('SteQ8Errors.lex.tex passes static LLL1002 preflight with exact definition/theorem counts', () => {
  const report = checkLexTexPreflight(STE_Q8_LEX_TEX);
  assert.equal(report.percentCount, 0);
  assert.equal(report.tabCount, 0);
  assert.equal(report.balancedParens, true);
  assert.equal(report.reservedNameCollisions.length, 0);
  assert.equal(report.definitionCount, 11);
  assert.equal(report.theoremCount, 5);
  assert.equal(report.passed, true);

  const dirty = checkLexTexPreflight('% forbidden comment\ndefinition{name: depth, body: (1)}');
  assert.equal(dirty.passed, false);
  assert.equal(dirty.percentCount, 1);
  assert.deepEqual(dirty.reservedNameCollisions, ['depth']);
});

test('all frozen Rev 9 artifacts are Unicode NFC, obey DEC-06 <= 8 KB root budget, and match workflow on disk', () => {
  for (const artifact of ARTIFACT_FILES) {
    assert.equal(
      artifact.content,
      artifact.content.normalize('NFC'),
      `${artifact.path} must be Unicode NFC`
    );
    if (['AGENTS.md', 'VERIFICATION.md', 'FIXTURES.md'].includes(artifact.path)) {
      const bytes = Buffer.byteLength(artifact.content, 'utf8');
      assert.ok(bytes <= 8192, `${artifact.path} exceeds DEC-06 8 KB budget (${bytes} bytes)`);
    }
  }

  const workflowArtifact = ARTIFACT_FILES.find((f) => f.id === 'gh_actions_workflow');
  assert.ok(workflowArtifact);
  const diskWorkflow = fs
    .readFileSync(path.resolve(import.meta.dirname, '../../.github/workflows/uor_ste2_pilot.yml'), 'utf8')
    .trimEnd();
  assert.equal(diskWorkflow, workflowArtifact.content.trimEnd());
});
