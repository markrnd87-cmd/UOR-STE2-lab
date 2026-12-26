use std::env;
use std::fs;
use std::io::{self, Read};
use std::process::ExitCode;

use uor_ste2_audit::{
    audit_lextex_preflight, audit_prose, diagnostic_label, route_q8_exit, ClaimLevel,
};

fn read_input(file_path: Option<&str>) -> io::Result<Vec<u8>> {
    match file_path {
        Some(path) => fs::read(path),
        None => {
            let mut buf = Vec::new();
            io::stdin().read_to_end(&mut buf)?;
            Ok(buf)
        }
    }
}

fn exit_u8(code: u64) -> ExitCode {
    ExitCode::from(u8::try_from(code).unwrap_or(2))
}

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    let mut level = ClaimLevel::Measured;
    let mut lextex_mode = false;
    let mut route_code: Option<u64> = None;
    let mut file_path: Option<String> = None;

    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--level" => {
                i += 1;
                let Some(val) = args.get(i).and_then(|s| ClaimLevel::parse(s)) else {
                    eprintln!("LLC0001: invalid --level (expected unexecuted_plan|blocked_gate|unmeasured|measured|attested)");
                    return ExitCode::from(2);
                };
                level = val;
            }
            "--lextex" => {
                lextex_mode = true;
            }
            "--route" => {
                i += 1;
                let Some(val) = args.get(i).and_then(|s| s.parse::<u64>().ok()) else {
                    eprintln!("LLC0001: --route requires a numeric diagnostic code");
                    return ExitCode::from(2);
                };
                route_code = Some(val);
            }
            "--help" | "-h" => {
                println!("Usage: uor-ste2-audit [--level <level>] [--lextex] [--route <code>] [file]");
                return ExitCode::SUCCESS;
            }
            other if other.starts_with('-') => {
                eprintln!("LLC0001: unknown flag {other}");
                return ExitCode::from(2);
            }
            path => {
                file_path = Some(path.to_string());
            }
        }
        i += 1;
    }

    if let Some(code) = route_code {
        let exit = route_q8_exit(code);
        println!("code={code} exit={exit}");
        return ExitCode::SUCCESS;
    }

    let bytes = match read_input(file_path.as_deref()) {
        Ok(b) => b,
        Err(err) => {
            eprintln!("LLV7010: failed to read input: {err}");
            return ExitCode::from(3);
        }
    };

    if lextex_mode {
        return match audit_lextex_preflight(&bytes) {
            Ok(0) => ExitCode::SUCCESS,
            Ok(code) => {
                eprintln!("{}", diagnostic_label(code));
                exit_u8(route_q8_exit(code))
            }
            Err(err) => {
                eprintln!("LLI9001: {err}");
                ExitCode::from(70)
            }
        };
    }

    match audit_prose(&bytes, level) {
        Ok(verdict) if verdict.code == 0 => ExitCode::SUCCESS,
        Ok(verdict) => {
            eprintln!("{}", diagnostic_label(verdict.code));
            exit_u8(verdict.exit_code)
        }
        Err(err) => {
            eprintln!("LLI9001: {err}");
            ExitCode::from(70)
        }
    }
}
