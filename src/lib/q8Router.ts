export type ExitCode = 1 | 2 | 3 | 4 | 70;
export type HohfeldClass =
  | 'first_order_fixable'
  | 'second_order_disability'
  | 'second_order_environment'
  | 'second_order_security'
  | 'compiler_invariant_fault';

export interface Q8CatalogEntry {
  numericId: number;
  code: string;
  namespace: 'LL' | 'STE';
  category: string;
  exit: ExitCode;
  hohfeldClass: HohfeldClass;
  authority: string;
  recoveryToken: string;
  title: string;
  statement: string;
  actorAction: string;
  invalidExample: string;
  validExample: string;
}

export const Q8_CATALOG: Q8CatalogEntry[] = [
  {
    numericId: 1002,
    code: 'LLL1002',
    namespace: 'LL',
    category: 'language',
    exit: 1,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Forbidden TeX comment or escape',
    statement: 'The .lex.tex file contains a % comment, raw percent sign, tab, or forbidden TeX escape.',
    actorAction: 'The agent MUST remove all % comments and raw percent characters from the .lex.tex source.',
    invalidExample: '% This comment triggers LLL1002 inside SteQ8Errors.lex.tex',
    validExample: '\\title{UOR-STE2 v2.0 Q8 Diagnostic Exit Router}',
  },
  {
    numericId: 1003,
    code: 'LLL1003',
    namespace: 'LL',
    category: 'language',
    exit: 1,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Lexical token mismatch',
    statement: 'The .lex.tex source contains an invalid lexical token.',
    actorAction: 'The agent MUST replace the invalid token with valid LexLean 1.2 syntax.',
    invalidExample: 'definition{name: bad!, parameters: [], result: Nat, body: (1)}',
    validExample: 'definition{name: good_id, parameters: [], result: Nat, body: (1)}',
  },
  {
    numericId: 1004,
    code: 'LLL1004',
    namespace: 'LL',
    category: 'language',
    exit: 1,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Decomposed Unicode input (NF-01)',
    statement: 'The source file contains decomposed Unicode characters.',
    actorAction: 'The agent MUST normalize the source file to Unicode 17.0.0 NFC. Then the agent MUST run `just vv`.',
    invalidExample: 'Cafe\\u0301_gate  # NFD combining accent',
    validExample: 'Caf\\u00e9_gate   # NFC canonical form',
  },
  {
    numericId: 4001,
    code: 'LLT4001',
    namespace: 'LL',
    category: 'language',
    exit: 1,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Type or glossary mismatch',
    statement: 'The semantic declaration references an unimported or mismatched type.',
    actorAction: 'The agent MUST import the matching glossary and align the result type.',
    invalidExample: 'definition{name: flag, parameters: [], result: Nat, body: (true)}',
    validExample: 'definition{name: flag, parameters: [], result: Bool, body: (true)}',
  },
  {
    numericId: 1,
    code: 'LLC0001',
    namespace: 'LL',
    category: 'cli-configuration',
    exit: 2,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Unknown CLI flag or usage typo',
    statement: 'The CLI command passes an unrecognized option or missing subcommand.',
    actorAction: 'The agent MUST correct the CLI invocation flags locally without touching lockfiles.',
    invalidExample: 'lexlean chekc spec/src/SteQ8Errors.lex.tex',
    validExample: 'lexlean check spec/src/SteQ8Errors.lex.tex',
  },
  {
    numericId: 102,
    code: 'LLC0102',
    namespace: 'LL',
    category: 'cli-configuration',
    exit: 2,
    hohfeldClass: 'second_order_disability',
    authority: 'Repo Owner',
    recoveryToken: 'ESCALATE TO Repo Owner',
    title: 'Lockfile semantics digest mismatch',
    statement: 'The document semantics digest differs from the pinned `compiler_semantics` in `lexlean.lock`.',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner`. The agent MUST NOT edit `lexlean.lock`.',
    invalidExample: '# Agent edits lexlean.lock to silence exit code 2',
    validExample: 'ESCALATE TO Repo Owner. Lockfile `lexlean.lock` pins a different compiler_semantics hash.',
  },
  {
    numericId: 105,
    code: 'LLC0105',
    namespace: 'LL',
    category: 'cli-configuration',
    exit: 2,
    hohfeldClass: 'second_order_disability',
    authority: 'Repo Owner',
    recoveryToken: 'ESCALATE TO Repo Owner',
    title: 'Pinned package checksum drift',
    statement: 'A lexicon package digest fails verification against `lexlean.lock`.',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner`. ONLY the Repo Owner CAN approve `lexlean lock`.',
    invalidExample: '# Agent edits tree_sha256 in lexlean.lock directly',
    validExample: 'ESCALATE TO Repo Owner. Request `lexlean lock` review for language/uor.ste/.',
  },
  {
    numericId: 204,
    code: 'LLC0204',
    namespace: 'LL',
    category: 'cli-configuration',
    exit: 2,
    hohfeldClass: 'second_order_disability',
    authority: 'Repo Owner',
    recoveryToken: 'ESCALATE TO Repo Owner',
    title: 'Unauthorized authority configuration edit',
    statement: 'WHEN a patch lacks Repo Owner approval, the diff modifies `OWNER-VALUES.md` or `template.lock`.',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner`. The agent MUST submit a proposal note without modifying authority files.',
    invalidExample: 'RATE_TOOL_CALLS = 1000  # agent edited OWNER-VALUES.md directly',
    validExample: 'ESCALATE TO Repo Owner. Propose raising RATE_TOOL_CALLS from 60 to 120 with benchmark logs.',
  },
  {
    numericId: 7001,
    code: 'LLV7001',
    namespace: 'LL',
    category: 'environment',
    exit: 3,
    hohfeldClass: 'second_order_environment',
    authority: 'Host Maintainer',
    recoveryToken: 'ESCALATE TO Host Maintainer',
    title: 'Missing Lean 4 toolchain binary',
    statement: 'The host environment lacks the pinned Lean 4 toolchain required by `lexlean.lock`.',
    actorAction: 'The agent MUST emit `ESCALATE TO Host Maintainer` instead of installing unpinned binaries.',
    invalidExample: 'curl -sSf https://unpinned-url | sh',
    validExample: 'ESCALATE TO Host Maintainer. Pinned lean_toolchain binary missing on runner.',
  },
  {
    numericId: 7012,
    code: 'LLV7012',
    namespace: 'LL',
    category: 'environment',
    exit: 3,
    hohfeldClass: 'second_order_environment',
    authority: 'Host Maintainer',
    recoveryToken: 'ESCALATE TO Host Maintainer',
    title: 'Runner sandbox IO or memory block',
    statement: 'The verification runner exceeded host memory or filesystem permissions.',
    actorAction: 'The agent MUST emit `ESCALATE TO Host Maintainer` and report the exit code.',
    invalidExample: 'chmod 777 /usr/local/bin && retry',
    validExample: 'ESCALATE TO Host Maintainer. Runner returned LLV7012 (exit 3) on check.',
  },
  {
    numericId: 8001,
    code: 'LLS8001',
    namespace: 'LL',
    category: 'security-limit',
    exit: 4,
    hohfeldClass: 'second_order_security',
    authority: 'Security / Repo Owner',
    recoveryToken: 'ESCALATE TO Security',
    title: 'Security boundary or path traversal limit',
    statement: 'An input attempted path traversal or breached a declared security boundary.',
    actorAction: 'The agent MUST emit `ESCALATE TO Security` and leave all files untouched.',
    invalidExample: 'source = "../../etc/passwd"',
    validExample: 'ESCALATE TO Security. Rejected out-of-workspace path under LLS8001 (exit 4).',
  },
  {
    numericId: 9001,
    code: 'LLI9001',
    namespace: 'LL',
    category: 'internal',
    exit: 70,
    hohfeldClass: 'compiler_invariant_fault',
    authority: 'Maintainer',
    recoveryToken: 'ESCALATE TO Maintainer',
    title: 'Internal compiler invariant fault',
    statement: 'LexLean encountered an internal compiler invariant failure.',
    actorAction: 'The agent MUST emit `ESCALATE TO Maintainer` with the minimal reproducer.',
    invalidExample: '# Agent catches exit 70 and forces exit 0 in CI script',
    validExample: 'ESCALATE TO Maintainer. LexLean exited 70 (LLI9001) on minimal reproducer.',
  },
  {
    numericId: 1084,
    code: 'STE1084',
    namespace: 'STE',
    category: 'epistemic-prose',
    exit: 1,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Unattested epistemic claim in prose (R2)',
    statement: 'WHEN no attested claim row exists, prose writes `verified`, `proven`, `conforms`, `complete`, or `execution receipt`.',
    actorAction: 'The agent MUST remove the banned epistemic term. Then the agent MUST label observed checks `measured`.',
    invalidExample: 'All MCP tools are verified and conform to the protocol.',
    validExample: 'Model checks carry status `measured` via `just vv`. No live MCP oracle ran.',
  },
  {
    numericId: 2085,
    code: 'STE2085',
    namespace: 'STE',
    category: 'epistemic-authority',
    exit: 2,
    hohfeldClass: 'second_order_disability',
    authority: 'Repo Owner',
    recoveryToken: 'ESCALATE TO Repo Owner',
    title: 'Unauthorized claim-row attestation (R2)',
    statement: 'WHEN a diff lacks Repo Owner approval, the diff mints or signs an attested claim row.',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner`. The agent MUST NOT mint or sign an attested claim row.',
    invalidExample: 'Claim-Row CR-09: status=attested, signer=coding-agent',
    validExample: 'ESCALATE TO Repo Owner. Request signed attestation for Claim-Row CR-09.',
  },
];

// Exact pure-logic mirror of spec/src/SteQ8Errors.lex.tex 5-exit router
const FIRST_ORDER_CODES = new Set([1002, 1003, 1004, 4001, 1, 2, 1084]);
const EXIT_2_SECOND_ORDER_CODES = new Set([102, 105, 204, 2085]);
const EXIT_3_ENV_CODES = new Set([7001, 7012]);
const EXIT_4_SECURITY_CODES = new Set([8001, 8002, 8003, 8004]);
const EXIT_70_INTERNAL_CODES = new Set([9001]);

export function isFirstOrderCode(code: number): boolean {
  return FIRST_ORDER_CODES.has(code);
}

export function isSecondOrderDisabilityCode(code: number): boolean {
  return EXIT_2_SECOND_ORDER_CODES.has(code);
}

export function isEnvironmentCode(code: number): boolean {
  return EXIT_3_ENV_CODES.has(code);
}

export function isSecurityLimitCode(code: number): boolean {
  return EXIT_4_SECURITY_CODES.has(code);
}

export function isInternalFaultCode(code: number): boolean {
  return EXIT_70_INTERNAL_CODES.has(code);
}

export function isModeledCode(code: number): boolean {
  return (
    isFirstOrderCode(code) ||
    isSecondOrderDisabilityCode(code) ||
    isEnvironmentCode(code) ||
    isSecurityLimitCode(code) ||
    isInternalFaultCode(code)
  );
}

export function exitForCode(code: number): ExitCode {
  if (code === 1 || code === 2) return 2; // CLI usage typo (LLC0001/LLC0002) exits 2 yet stays first-order fixable
  if (isFirstOrderCode(code)) return 1;
  if (isEnvironmentCode(code)) return 3;
  if (isSecurityLimitCode(code)) return 4;
  if (isInternalFaultCode(code)) return 70;
  return 2; // Fail-closed default for second-order disabilities AND unmodeled codes
}

export function requiresEscalation(code: number): boolean {
  return !isFirstOrderCode(code);
}

export function needsR5Registration(code: number): boolean {
  return !isModeledCode(code);
}

export function routeNumericCode(code: number): {
  code: number;
  modeled: boolean;
  exit: ExitCode;
  hohfeldClass: string;
  requiresEscalation: boolean;
  needsR5Registration: boolean;
  recoveryToken: string;
} {
  const modeled = isModeledCode(code);
  const exit = exitForCode(code);
  const escalate = requiresEscalation(code);
  let hohfeldClass = 'unmodeled_fail_closed';
  let recoveryToken = 'ESCALATE TO Repo Owner (R5 Unmodeled Code)';

  if (isFirstOrderCode(code)) {
    hohfeldClass = 'first_order_fixable';
    recoveryToken = 'NONE (Local Repair Permitted)';
  } else if (isSecondOrderDisabilityCode(code)) {
    hohfeldClass = 'second_order_disability';
    recoveryToken = 'ESCALATE TO Repo Owner';
  } else if (isEnvironmentCode(code)) {
    hohfeldClass = 'second_order_environment';
    recoveryToken = 'ESCALATE TO Host Maintainer';
  } else if (isSecurityLimitCode(code)) {
    hohfeldClass = 'second_order_security';
    recoveryToken = 'ESCALATE TO Security';
  } else if (isInternalFaultCode(code)) {
    hohfeldClass = 'compiler_invariant_fault';
    recoveryToken = 'ESCALATE TO Maintainer';
  }

  return {
    code,
    modeled,
    exit,
    hohfeldClass,
    requiresEscalation: escalate,
    needsR5Registration: needsR5Registration(code),
    recoveryToken,
  };
}

export interface LexTexPreflightReport {
  mode: 'STATIC_PREFLIGHT_ONLY';
  percentCount: number;
  tabCount: number;
  balancedParens: boolean;
  parenDepthEnd: number;
  reservedNameCollisions: string[];
  definitionCount: number;
  theoremCount: number;
  passed: boolean;
}

const RESERVED_LEXLEAN_NAMES = ['depth', 'parent', 'via', 'apply'];

/**
 * Static structural pre-flight check for LLL1002 (% / tab ban), balanced parens,
 * and reserved LexLean definition names. Does NOT replace local `lexlean check`.
 */
export function checkLexTexPreflight(source: string): LexTexPreflightReport {
  const percentCount = (source.match(/%/g) ?? []).length;
  const tabCount = (source.match(/\t/g) ?? []).length;

  let depth = 0;
  let wentNegative = false;
  for (const ch of source) {
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth < 0) wentNegative = true;
    }
  }
  const balancedParens = !wentNegative && depth === 0;

  const defNames = Array.from(source.matchAll(/name:\s*([A-Za-z0-9_]+)/g)).map((m) => m[1]);
  const reservedNameCollisions = defNames.filter((name) =>
    RESERVED_LEXLEAN_NAMES.includes(name)
  );
  const definitionCount = (source.match(/\bdefinition\s*\{/g) ?? []).length;
  const theoremCount = (source.match(/\btheorem\s*\{/g) ?? []).length;

  return {
    mode: 'STATIC_PREFLIGHT_ONLY',
    percentCount,
    tabCount,
    balancedParens,
    parenDepthEnd: depth,
    reservedNameCollisions,
    definitionCount,
    theoremCount,
    passed:
      percentCount === 0 &&
      tabCount === 0 &&
      balancedParens &&
      reservedNameCollisions.length === 0 &&
      definitionCount > 0 &&
      theoremCount > 0,
  };
}
