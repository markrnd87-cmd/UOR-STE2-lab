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

// Curated Q8 companion catalog synced verbatim to UOR-Foundation/lexlean/model/errors.toml (spec = "lexlean/errors/1")
// plus the separate STE* governance/prose auditor namespace (DEC-05).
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
    title: 'Forbidden comment, raw percent, tab, or TeX escape',
    statement: 'The .lex.tex file contains a % comment, raw percent sign, tab, or forbidden TeX escape.',
    actorAction: 'The agent MUST remove all % comments, tabs, and raw percent characters from the .lex.tex source.',
    invalidExample: '% This comment triggers LLL1002 inside Q8Errors.lex.tex',
    validExample: '\\title{Diagnostic router}',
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
    title: 'Non-NFC or noncanonical source requiring formatting',
    statement: 'The source file contains non-NFC decomposed Unicode characters or noncanonical formatting.',
    actorAction: 'The agent MUST normalize the source file to Unicode NFC and run `lexlean fmt`.',
    invalidExample: 'Cafe\\u0301_gate  # NFD combining accent',
    validExample: 'Caf\\u00e9_gate   # NFC canonical form',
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
    title: 'Unknown non-whitespace primitive atom',
    statement: 'A non-whitespace primitive atom (such as an unimported \\title word) has no covering lexical or scoped declaration.',
    actorAction: 'The agent MUST import the matching glossary via \\useglossary{...} or register a label-word entry under entries/*.toml.',
    invalidExample: '\\title{Unregistered heading}  # missing label-word entry',
    validExample: '\\useglossary{uor.ste@1.0.0}\\n\\title{Diagnostic router}',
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
    title: 'Arity, binder, category, or conservative type mismatch',
    statement: 'The semantic declaration has an arity, binder, category, or conservative type mismatch (native repairs: sort, quote).',
    actorAction: 'The agent MUST align the declaration signature/body types or apply the machine-applicable sort/quote repair.',
    invalidExample: 'definition{name: flag, parameters: [], result: Nat, body: true}',
    validExample: 'definition{name: flag, parameters: [], result: Bool, body: true}',
  },
  {
    numericId: 7002,
    code: 'LLV7002',
    namespace: 'LL',
    category: 'language',
    exit: 1,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Generated Lean elaboration or compilation failure',
    statement: 'Lean 4 rejected a generated declaration or proof script (native repair: unfold).',
    actorAction: 'The agent MUST inspect the theorem proof or apply the unfold repair locally and re-run `lexlean verify`.',
    invalidExample: 'proof: linear_arithmetic{definitions: [answerAdded]} # missing replyAdd',
    validExample: 'proof: linear_arithmetic{definitions: [answerAdded, replyAdd]}',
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
    title: 'Invalid command-line usage',
    statement: 'The CLI command passes an unrecognized option or invalid subcommand syntax.',
    actorAction: 'The agent MUST correct the CLI invocation flags locally without touching lockfiles.',
    invalidExample: 'lexlean chekc src/Q8Errors.lex.tex',
    validExample: 'lexlean check src/Q8Errors.lex.tex',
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
    title: 'Missing, stale, or noncanonical lock file',
    statement: 'The project lexlean.lock (spec = lexlean/lock/4) is missing, stale, or differs from pinned BLAKE3 kappa digests.',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner`. The agent MUST NOT edit `lexlean.lock` directly.',
    invalidExample: '# Agent edits compiler_semantics or tree_kappa in lexlean.lock directly',
    validExample: 'ESCALATE TO Repo Owner. Request `lexlean lock` refresh for lexlean.lock.',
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
    title: 'Source package is not the package the lock pins',
    statement: 'A declared source package tree_kappa or manifest_kappa fails verification against `lexlean.lock`.',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner`. ONLY the Repo Owner CAN approve `lexlean lock`.',
    invalidExample: '# Agent edits tree_kappa in lexlean.lock directly',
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
    title: 'Stale production expectation',
    statement: 'Committed production export expectations differ from the current build output (SPEC.md §24.7).',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner` before refreshing committed production expectations.',
    invalidExample: '# Agent forces production-export-write without owner review',
    validExample: 'ESCALATE TO Repo Owner. Request approval for `just production-export-write`.',
  },
  {
    numericId: 6004,
    code: 'LLB6004',
    namespace: 'LL',
    category: 'environment',
    exit: 3,
    hohfeldClass: 'second_order_environment',
    authority: 'Host Maintainer',
    recoveryToken: 'ESCALATE TO Host Maintainer',
    title: 'PDF-provider protocol failure',
    statement: 'The external PDF provider executable failed or violated the pinned provider contract (exit 3 despite LLB prefix).',
    actorAction: 'The agent MUST emit `ESCALATE TO Host Maintainer` and report exit code 3.',
    invalidExample: '# Agent swaps pdf.program in lexlean.toml to an unpinned binary',
    validExample: 'ESCALATE TO Host Maintainer. External PDF provider failed under LLB6004 (exit 3).',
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
    title: 'Lean/Lake/leanchecker version or executable mismatch',
    statement: 'The host environment lacks the pinned Lean 4.32.2 toolchain required by `lexlean.lock`.',
    actorAction: 'The agent MUST emit `ESCALATE TO Host Maintainer` instead of installing unpinned binaries.',
    invalidExample: 'curl -sSf https://unpinned-url | sh',
    validExample: 'ESCALATE TO Host Maintainer. Pinned leanprover/lean4:v4.32.2 missing on runner.',
  },
  {
    numericId: 7010,
    code: 'LLV7010',
    namespace: 'LL',
    category: 'environment',
    exit: 3,
    hohfeldClass: 'second_order_environment',
    authority: 'Host Maintainer',
    recoveryToken: 'ESCALATE TO Host Maintainer',
    title: 'Host filesystem or platform failure',
    statement: 'The host filesystem or platform I/O operation failed outside source semantics.',
    actorAction: 'The agent MUST emit `ESCALATE TO Host Maintainer` and report exit code 3.',
    invalidExample: 'chmod 777 /usr/local/bin && retry',
    validExample: 'ESCALATE TO Host Maintainer. Runner returned LLV7010 (exit 3) on check.',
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
    title: 'Lean compiler-front-end authority drift',
    statement: 'The host Lean compiler front-end authority drifted from the locked preservation baseline (SPEC.md §22.10).',
    actorAction: 'The agent MUST emit `ESCALATE TO Host Maintainer` with the toolchain version report.',
    invalidExample: '# Agent edits lean-toolchain locally to bypass authority check',
    validExample: 'ESCALATE TO Host Maintainer. Host Lean front-end drifted under LLV7012 (exit 3).',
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
    title: 'Path escape, symlink, special file, or filesystem identity conflict',
    statement: 'An input attempted path traversal, symlink indirection, or breached a declared security boundary.',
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
    title: 'Internal invariant failure',
    statement: 'LexLean encountered an internal compiler invariant failure.',
    actorAction: 'The agent MUST emit `ESCALATE TO Maintainer` with the minimal reproducer.',
    invalidExample: '# Agent catches exit 70 and forces exit 0 in CI script',
    validExample: 'ESCALATE TO Maintainer. LexLean exited 70 (LLI9001) on minimal reproducer.',
  },
  {
    numericId: 1012,
    code: 'STE1012',
    namespace: 'STE',
    category: 'governance-prose',
    exit: 1,
    hohfeldClass: 'first_order_fixable',
    authority: 'NONE',
    recoveryToken: 'NONE',
    title: 'Banned soft modal or unshielded term in Tier 1 prose',
    statement: 'Tier 1 prose uses a banned soft modal (`should`, `might`, `could`) or an unshielded provisional term.',
    actorAction: 'The agent MUST replace the soft modal with `MUST` / `MUST NOT` or shield provisional terms with `[[...]]`.',
    invalidExample: 'The agent should run just vv before opening a PR.',
    validExample: 'BEFORE opening a pull request, the agent MUST run `just vv` [target: hook/ci].',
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
    title: 'Unauthorized claim-row attestation or authority edit (R2)',
    statement: 'WHEN a diff lacks Repo Owner approval, the diff mints an attested claim row or modifies an immune authority file.',
    actorAction: 'The agent MUST emit `ESCALATE TO Repo Owner`. The agent MUST NOT mint attestations or edit immune files.',
    invalidExample: 'Claim-Row CR-09: status=attested, signer=coding-agent',
    validExample: 'ESCALATE TO Repo Owner. Request signed attestation for Claim-Row CR-09.',
  },
];

function inRange(code: number, low: number, high: number): boolean {
  return code >= low && code <= high;
}

// Exact pure-logic mirror of model/uor-ste2/src/Q8Errors.lex.tex covering ALL 88 live LL* codes
// in UOR-Foundation/lexlean/model/errors.toml + STE1012 / STE1084 / STE2085.
export function isFirstOrderLanguageCode(code: number): boolean {
  return (
    inRange(code, 1001, 1006) ||
    inRange(code, 2001, 2004) ||
    inRange(code, 3001, 3009) ||
    inRange(code, 4001, 4016) ||
    inRange(code, 5001, 5005) ||
    inRange(code, 6001, 6003) ||
    inRange(code, 6005, 6007) ||
    inRange(code, 7002, 7006) ||
    code === 7011 ||
    code === 7013 ||
    code === 7015 ||
    code === 7016 ||
    inRange(code, 7101, 7103) ||
    code === 1012 ||
    code === 1084
  );
}

export function isCliTypoCode(code: number): boolean {
  return inRange(code, 1, 2);
}

export function isFirstOrderCode(code: number): boolean {
  return isFirstOrderLanguageCode(code) || isCliTypoCode(code);
}

export function isSecondOrderDisabilityCode(code: number): boolean {
  return inRange(code, 101, 108) || inRange(code, 201, 205) || code === 2085;
}

export function isEnvironmentCode(code: number): boolean {
  return (
    code === 6004 ||
    code === 7001 ||
    inRange(code, 7007, 7010) ||
    code === 7012 ||
    code === 7014 ||
    inRange(code, 7017, 7018)
  );
}

export function isSecurityLimitCode(code: number): boolean {
  return inRange(code, 8001, 8004);
}

export function isInternalFaultCode(code: number): boolean {
  return code === 9001;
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
  if (isCliTypoCode(code)) return 2; // LLC0001/LLC0002 exit 2 yet stay first-order fixable
  if (isFirstOrderLanguageCode(code)) return 1;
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
