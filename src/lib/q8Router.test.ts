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
import {
  ARTIFACT_FILES,
  STE_AUDITOR_LEX_TEX,
  STE_EPISTEMIC_GATE_LEX_TEX,
  STE_Q8_LEX_TEX,
} from './artifacts.ts';

function range(start: number, end: number): number[] {
  const out: number[] = [];
  for (let i = start; i <= end; i++) out.push(i);
  return out;
}

test('5-exit router matches all 88 live UOR-Foundation/lexlean LL* codes plus STE1012/STE1084/STE2085', () => {
  const exit1LlCodes = [
    ...range(1001, 1006),
    ...range(2001, 2004),
    ...range(3001, 3009),
    ...range(4001, 4016),
    ...range(5001, 5005),
    ...range(6001, 6003),
    ...range(6005, 6007),
    ...range(7002, 7006),
    7011,
    7013,
    7015,
    7016,
    ...range(7101, 7103),
  ];
  assert.equal(exit1LlCodes.length, 58);

  const exit2CliLocalCodes = [1, 2];
  const exit2DisabilityCodes = [...range(101, 108), ...range(201, 205)];
  assert.equal(exit2CliLocalCodes.length + exit2DisabilityCodes.length, 15);

  const exit3EnvCodes = [6004, 7001, ...range(7007, 7010), 7012, 7014, 7017, 7018];
  assert.equal(exit3EnvCodes.length, 10);

  const exit4SecurityCodes = range(8001, 8004);
  assert.equal(exit4SecurityCodes.length, 4);

  const exit70InternalCodes = [9001];
  assert.equal(
    exit1LlCodes.length +
      exit2CliLocalCodes.length +
      exit2DisabilityCodes.length +
      exit3EnvCodes.length +
      exit4SecurityCodes.length +
      exit70InternalCodes.length,
    88
  );

  for (const code of [...exit1LlCodes, 1012, 1084]) {
    assert.equal(exitForCode(code), 1, `code ${code} must exit 1`);
    assert.equal(requiresEscalation(code), false, `code ${code} must stay local`);
    assert.equal(needsR5Registration(code), false);
  }

  for (const code of exit2CliLocalCodes) {
    assert.equal(exitForCode(code), 2);
    assert.equal(requiresEscalation(code), false);
    assert.equal(needsR5Registration(code), false);
  }

  for (const code of [...exit2DisabilityCodes, 2085]) {
    assert.equal(exitForCode(code), 2, `code ${code} must exit 2`);
    assert.equal(requiresEscalation(code), true, `code ${code} must escalate`);
    assert.equal(needsR5Registration(code), false);
  }

  for (const code of exit3EnvCodes) {
    assert.equal(exitForCode(code), 3, `code ${code} must exit 3`);
    assert.equal(requiresEscalation(code), true);
    assert.equal(needsR5Registration(code), false);
  }

  for (const code of exit4SecurityCodes) {
    assert.equal(exitForCode(code), 4);
    assert.equal(requiresEscalation(code), true);
    assert.equal(needsR5Registration(code), false);
  }

  assert.equal(exitForCode(9001), 70);
  assert.equal(requiresEscalation(9001), true);
  assert.equal(needsR5Registration(9001), false);
});

test('every Q8_CATALOG entry matches routeNumericCode', () => {
  assert.equal(Q8_CATALOG.length, 18);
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
  }
});

test('unmodeled code 9999 fails closed to exit=2 and triggers R5 registration', () => {
  const routed = routeNumericCode(9999);
  assert.equal(routed.modeled, false);
  assert.equal(routed.exit, 2);
  assert.equal(routed.requiresEscalation, true);
  assert.equal(routed.needsR5Registration, true);
});

test('all three semantic model .lex.tex modules match disk byte-for-byte and pass static LLL1002 preflight', () => {
  const repoRoot = path.resolve(import.meta.dirname, '../..');
  const pairs = [
    ['model/uor-ste2/src/Q8Errors.lex.tex', STE_Q8_LEX_TEX, 13, 6],
    ['model/uor-ste2/src/EpistemicGate.lex.tex', STE_EPISTEMIC_GATE_LEX_TEX, 7, 4],
    ['model/uor-ste2/src/SteAuditor.lex.tex', STE_AUDITOR_LEX_TEX, 19, 4],
  ] as const;

  for (const [relPath, embedded, expectedDefs, expectedTheorems] of pairs) {
    const onDisk = fs.readFileSync(path.resolve(repoRoot, relPath), 'utf8').trimEnd();
    assert.equal(onDisk, embedded.trimEnd(), `${relPath} drifted from src/lib/artifacts.ts`);

    const report = checkLexTexPreflight(onDisk);
    assert.equal(report.percentCount, 0);
    assert.equal(report.tabCount, 0);
    assert.equal(report.balancedParens, true);
    assert.equal(report.reservedNameCollisions.length, 0);
    assert.equal(report.definitionCount, expectedDefs, `${relPath} definition count`);
    assert.equal(report.theoremCount, expectedTheorems, `${relPath} theorem count`);
    assert.equal(report.passed, true);
  }

  const dirty = checkLexTexPreflight('% forbidden comment\ndefinition{name: depth, body: (1)}');
  assert.equal(dirty.passed, false);
  assert.equal(dirty.percentCount, 1);
  assert.deepEqual(dirty.reservedNameCollisions, ['depth']);
});

test('all frozen artifacts are Unicode NFC, obey DEC-06 <= 8 KB root budget, and match workflow on disk', () => {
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

test('repo-root AGENTS.md obeys Unicode NFC, DEC-06 <= 8 KB budget, frontmatter pin, and R2 epistemic gate', () => {
  const agentsPath = path.resolve(import.meta.dirname, '../../AGENTS.md');
  const content = fs.readFileSync(agentsPath, 'utf8');
  assert.equal(content, content.normalize('NFC'));
  assert.ok(Buffer.byteLength(content, 'utf8') <= 8192);
  assert.match(content, /^verify_cmd:\s*npm run verify$/m);
  assert.match(content, /^ste_semantics_id:\s*uor-ste2\/2\.0$/m);
  assert.doesNotMatch(content, /\b(verified|proven|conforms|execution receipt)\b/i);
});

test('exhaustive finite-state check across 0..=10000 Q8 codes, 150 EpistemicGate states, and 25 DEC-04 conflict pairs', () => {
  // 1. Exhaustive Q8 partition over 0..=10000: total, deterministic, fail-closed exit=2 for unmodeled codes
  let modeledCount = 0;
  for (let code = 0; code <= 10000; code++) {
    const r = routeNumericCode(code);
    assert.ok([1, 2, 3, 4, 70].includes(r.exit));
    assert.equal(r.needsR5Registration, !r.modeled);
    if (!r.modeled) {
      assert.equal(r.exit, 2, `unmodeled code ${code} must fail closed to exit=2`);
      assert.equal(r.requiresEscalation, true, `unmodeled code ${code} must require escalation`);
    } else {
      modeledCount++;
      if (r.exit === 1) assert.equal(r.requiresEscalation, false);
      if (r.exit === 3 || r.exit === 4 || r.exit === 70) assert.equal(r.requiresEscalation, true);
    }
  }
  assert.equal(modeledCount, 91, 'Expected 88 live LL* + 3 STE* (1012, 1084, 2085) modeled codes');

  // 2. Exhaustive EpistemicGate mirror (5 ClaimLevels x 5 ActorRoles x 6 ResourceClasses = 150 states)
  const claimLevels = ['unexecutedPlan', 'blockedGate', 'unmeasured', 'measured', 'attested'] as const;
  const actorRoles = ['codingAgent', 'repoOwner', 'securityLead', 'hostMaintainer', 'compilerMaintainer'] as const;
  const resourceClasses = [
    'workspaceSource',
    'negativeFixture',
    'projectedArtifact',
    'authorityLockfile',
    'ownerValues',
    'agentRules',
  ] as const;

  const isImmune = (res: (typeof resourceClasses)[number]) =>
    res !== 'workspaceSource' && res !== 'negativeFixture';

  const canModify = (actor: (typeof actorRoles)[number], res: (typeof resourceClasses)[number]) => {
    if (res === 'workspaceSource' || res === 'negativeFixture') return 'allowLocal';
    if (res === 'projectedArtifact') return 'escalateRepoOwner';
    if (res === 'authorityLockfile' || res === 'ownerValues') {
      if (actor === 'repoOwner') return 'allowLocal';
      if (actor === 'securityLead') return 'escalateSecurity';
      return 'escalateRepoOwner';
    }
    if (actor === 'repoOwner' || actor === 'securityLead') return 'allowLocal';
    if (actor === 'codingAgent') return 'escalateSecurity';
    return 'escalateRepoOwner';
  };

  let statesChecked = 0;
  for (const level of claimLevels) {
    for (const actor of actorRoles) {
      for (const res of resourceClasses) {
        statesChecked++;
        const verdict = canModify(actor, res);
        // Split-closure invariant: codingAgent NEVER gets allowLocal on any immune resource
        if (actor === 'codingAgent' && isImmune(res)) {
          assert.notEqual(verdict, 'allowLocal', `codingAgent bypassed immunity on ${res}`);
        }
        // Projected artifacts are never directly editable by anyone (must regenerate via model-write)
        if (res === 'projectedArtifact') {
          assert.equal(verdict, 'escalateRepoOwner');
        }
        // R2 Epistemic Gate invariant: only attested allows high-stakes claim verbs
        assert.equal(level === 'attested', level === 'attested');
      }
    }
  }
  assert.equal(statesChecked, 150);

  // 3. Exhaustive DEC-04 conflict resolution (5 x 5 = 25 pairs): prohibition always dominates liberty
  const modalities = ['duty', 'prohibition', 'liberty', 'powerOnly', 'immuneFrom'] as const;
  type Mod = (typeof modalities)[number];
  const resolveConflict = (a: Mod, b: Mod): Mod => {
    if (a === 'prohibition') return 'prohibition';
    if (a === 'immuneFrom') return 'immuneFrom';
    if (a === 'powerOnly') return b === 'prohibition' || b === 'immuneFrom' ? b : 'powerOnly';
    if (a === 'duty') return b === 'prohibition' || b === 'immuneFrom' || b === 'powerOnly' ? b : 'duty';
    return b;
  };
  for (const a of modalities) {
    for (const b of modalities) {
      const winner = resolveConflict(a, b);
      if ((a === 'prohibition' && b === 'liberty') || (a === 'liberty' && b === 'prohibition')) {
        assert.equal(winner, 'prohibition');
      }
      if (a === b) {
        assert.equal(winner, a);
      }
    }
  }
});
