//! DEC-08 pure wrapper around the LexLean 0.4.4-exported certified Rust crates.
//!
//! Zero regex or hand-coded prose rules live here; every verdict is computed
//! strictly by the Lean 4.32.2-verified, preservation-certified `run(...)`
//! entrypoints generated from `model/uor-ste2/src/*.lex.tex`.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ClaimLevel {
    UnexecutedPlan,
    BlockedGate,
    Unmeasured,
    Measured,
    Attested,
}

impl ClaimLevel {
    pub fn parse(raw: &str) -> Option<Self> {
        match raw {
            "unexecuted_plan" => Some(Self::UnexecutedPlan),
            "blocked_gate" => Some(Self::BlockedGate),
            "unmeasured" => Some(Self::Unmeasured),
            "measured" => Some(Self::Measured),
            "attested" => Some(Self::Attested),
            _ => None,
        }
    }

    fn to_auditor_adt(self) -> uor_ste2_prose_auditor::Adt0 {
        match self {
            Self::UnexecutedPlan => uor_ste2_prose_auditor::Adt0::C0,
            Self::BlockedGate => uor_ste2_prose_auditor::Adt0::C1,
            Self::Unmeasured => uor_ste2_prose_auditor::Adt0::C2,
            Self::Measured => uor_ste2_prose_auditor::Adt0::C3,
            Self::Attested => uor_ste2_prose_auditor::Adt0::C4,
        }
    }

    fn to_exit_adt(self) -> uor_ste2_prose_exit::Adt0 {
        match self {
            Self::UnexecutedPlan => uor_ste2_prose_exit::Adt0::C0,
            Self::BlockedGate => uor_ste2_prose_exit::Adt0::C1,
            Self::Unmeasured => uor_ste2_prose_exit::Adt0::C2,
            Self::Measured => uor_ste2_prose_exit::Adt0::C3,
            Self::Attested => uor_ste2_prose_exit::Adt0::C4,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AuditVerdict {
    pub code: u64,
    pub exit_code: u64,
}

pub fn audit_prose(prose: &[u8], level: ClaimLevel) -> Result<AuditVerdict, &'static str> {
    let code = uor_ste2_prose_auditor::run(
        uor_ste2_prose_auditor::Bytes::lit(prose),
        level.to_auditor_adt(),
    )
    .map_err(|_| "certified auditor overflow")?;
    let exit_code = uor_ste2_prose_exit::run(
        uor_ste2_prose_exit::Bytes::lit(prose),
        level.to_exit_adt(),
    )
    .map_err(|_| "certified exit router overflow")?;
    Ok(AuditVerdict { code, exit_code })
}

pub fn audit_lextex_preflight(source: &[u8]) -> Result<u64, &'static str> {
    uor_ste2_lextex_preflight::run(uor_ste2_lextex_preflight::Bytes::lit(source))
        .map_err(|_| "certified preflight overflow")
}

pub fn route_q8_exit(code: u64) -> u64 {
    uor_ste2_q8_exit::run(code)
}

pub fn diagnostic_label(code: u64) -> &'static str {
    match code {
        0 => "PASS",
        1002 => "LLL1002: forbidden % comment or tab in .lex.tex",
        1012 => "STE1012: banned soft modal (should/might/could) in Tier 1 prose",
        1084 => "STE1084: unattested epistemic claim verb (R2)",
        2085 => "STE2085: unauthorized attestation or authority edit (R2)",
        _ => "UOR-STE2 diagnostic failure",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn certified_prose_auditor_enforces_r2_and_soft_modals() {
        let clean = audit_prose(b"Commit a1b2c3 carries status measured.", ClaimLevel::Measured)
            .expect("clean audit");
        assert_eq!(clean, AuditVerdict { code: 0, exit_code: 0 });

        for term in [
            b"The crate is verified.".as_slice(),
            b"The crate is Verified.".as_slice(),
            b"The invariant is PROVEN.".as_slice(),
            b"Gateway Conforms to MCP.".as_slice(),
            b"Migration is COMPLETE.".as_slice(),
            b"Attach Execution Receipt.".as_slice(),
            b"[[ unclosed bracket still blocks verified".as_slice(),
            b"[[verified]] outside Verified still blocks".as_slice(),
        ] {
            let blocked = audit_prose(term, ClaimLevel::Measured).expect("r2 block");
            assert_eq!(blocked, AuditVerdict { code: 1084, exit_code: 1 }, "expected STE1084 for {:?}", String::from_utf8_lossy(term));

            let allowed = audit_prose(term, ClaimLevel::Attested).expect("attested pass");
            assert_eq!(allowed, AuditVerdict { code: 0, exit_code: 0 }, "expected PASS at attested for {:?}", String::from_utf8_lossy(term));
        }

        // Substring false-positive immunity and [[...]] CTE bracket shielding
        for safe in [
            b"The audit is incomplete and needs provenance.".as_slice(),
            b"Completed checks remain unproven until signed.".as_slice(),
            b"The pipeline is completely deterministic.".as_slice(),
            b"Inspect [[verified]] and [[should_retry]] and [[execution receipt]] in policy.".as_slice(),
            b"Check [[PROVEN]] or [[Could]] inside CTE brackets.".as_slice(),
        ] {
            let ok = audit_prose(safe, ClaimLevel::Measured).expect("false-positive safe");
            assert_eq!(ok, AuditVerdict { code: 0, exit_code: 0 }, "unexpected failure for {:?}", String::from_utf8_lossy(safe));
        }

        for modal in [
            b"The agent should run just vv.".as_slice(),
            b"The agent SHOULD run just vv.".as_slice(),
            b"This Might fail.".as_slice(),
            b"It Could drift.".as_slice(),
        ] {
            let v = audit_prose(modal, ClaimLevel::Measured).expect("soft modal");
            assert_eq!(v, AuditVerdict { code: 1012, exit_code: 1 }, "expected STE1012 for {:?}", String::from_utf8_lossy(modal));
        }

        let both = audit_prose(b"It should be verified.", ClaimLevel::Measured).expect("precedence");
        assert_eq!(both, AuditVerdict { code: 1084, exit_code: 1 });
    }

    #[test]
    fn certified_lextex_preflight_catches_percent_and_tab() {
        assert_eq!(audit_lextex_preflight(b"% comment"), Ok(1002));
        assert_eq!(audit_lextex_preflight(b"indented\tline"), Ok(1002));
        assert_eq!(audit_lextex_preflight(b"\\title{Diagnostic router}"), Ok(0));
    }

    #[test]
    fn certified_q8_exit_router_matches_all_five_exit_classes() {
        assert_eq!(route_q8_exit(1002), 1);
        assert_eq!(route_q8_exit(1003), 1);
        assert_eq!(route_q8_exit(1012), 1);
        assert_eq!(route_q8_exit(1084), 1);
        assert_eq!(route_q8_exit(1), 2);
        assert_eq!(route_q8_exit(102), 2);
        assert_eq!(route_q8_exit(2085), 2);
        assert_eq!(route_q8_exit(6004), 3);
        assert_eq!(route_q8_exit(7001), 3);
        assert_eq!(route_q8_exit(8001), 4);
        assert_eq!(route_q8_exit(9001), 70);
        assert_eq!(route_q8_exit(9999), 2);

        // Exhaustive check across 0..=10000: certified Rust crate always outputs a valid 5-exit code
        for code in 0..=10_000u64 {
            let exit = route_q8_exit(code);
            assert!(matches!(exit, 1 | 2 | 3 | 4 | 70));
        }
    }
}
