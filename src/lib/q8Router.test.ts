import test from 'node:test';
import assert from 'node:assert/strict';
import {
  exitForCode,
  requiresEscalation,
  needsR5Registration,
  routeNumericCode,
  checkLexTexPreflight,
} from './q8Router.ts';
import { STE_Q8_LEX_TEX } from './artifacts.ts';

test('5-exit router handles all modeled LL* and STE* codes accurately', () => {
  // Language & STE1 codes -> exit 1, local repair
  for (const code of [1002, 1003, 1004, 4001, 1084]) {
    assert.equal(exitForCode(code), 1);
    assert.equal(requiresEscalation(code), false);
    assert.equal(needsR5Registration(code), false);
  }

  // CLI typo codes -> exit 2, yet first-order local repair
  assert.equal(exitForCode(1), 2);
  assert.equal(requiresEscalation(1), false);
  assert.equal(needsR5Registration(1), false);

  // Lockfile & STE2085 disabilities -> exit 2, escalate
  for (const code of [102, 105, 204, 2085]) {
    assert.equal(exitForCode(code), 2);
    assert.equal(requiresEscalation(code), true);
    assert.equal(needsR5Registration(code), false);
  }

  // Host, security, internal -> exits 3, 4, 70, escalate
  assert.equal(exitForCode(7001), 3);
  assert.equal(exitForCode(8001), 4);
  assert.equal(exitForCode(9001), 70);
  assert.equal(requiresEscalation(7001), true);
  assert.equal(requiresEscalation(8001), true);
  assert.equal(requiresEscalation(9001), true);
});

test('unmodeled code 9999 fails closed to exit=2 and triggers R5 registration', () => {
  const routed = routeNumericCode(9999);
  assert.equal(routed.modeled, false);
  assert.equal(routed.exit, 2);
  assert.equal(routed.requiresEscalation, true);
  assert.equal(routed.needsR5Registration, true);
});

test('SteQ8Errors.lex.tex passes static LLL1002 preflight with zero % comments and balanced parens', () => {
  const report = checkLexTexPreflight(STE_Q8_LEX_TEX);
  assert.equal(report.percentCount, 0);
  assert.equal(report.tabCount, 0);
  assert.equal(report.balancedParens, true);
  assert.equal(report.reservedNameCollisions.length, 0);
  assert.equal(report.passed, true);

  const dirty = checkLexTexPreflight('% forbidden comment\ndefinition{name: depth, body: (1)}');
  assert.equal(dirty.passed, false);
  assert.equal(dirty.percentCount, 1);
  assert.deepEqual(dirty.reservedNameCollisions, ['depth']);
});
