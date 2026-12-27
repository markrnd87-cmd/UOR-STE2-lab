#![forbid(unsafe_code)]
use core::cmp::Ordering;

use core::sync::atomic::{AtomicU64, Ordering as Memory};

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Overflow;

pub type R<T> = Result<T, Overflow>;

static WORK: AtomicU64 = AtomicU64::new(0);

pub fn tick(units: u64) { WORK.fetch_add(units, Memory::Relaxed); }

pub fn work() -> u64 { WORK.load(Memory::Relaxed) }

pub trait Same {
    fn same(&self, other: &Self) -> bool;
}

pub trait Key {
    fn key(&self, other: &Self) -> Ordering;
}

impl Same for bool {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for bool {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for u8 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for u8 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for u16 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for u16 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for u32 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for u32 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for u64 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for u64 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for i8 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for i8 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for i16 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for i16 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for i32 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for i32 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for i64 {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl Key for i64 {
    fn key(&self, other: &Self) -> Ordering { self.cmp(other) }
}

impl Same for Ordering {
    fn same(&self, other: &Self) -> bool { self == other }
}

impl<A: Key, B: Key> Key for (A, B) {
    fn key(&self, other: &Self) -> Ordering { match self.0.key(&other.0) { Ordering::Equal => self.1.key(&other.1), decided => decided, } }
}

pub fn equal<T: Same>(a: T, b: T) -> bool { a.same(&b) }

pub fn compare<T: Key>(a: T, b: T) -> Ordering { a.key(&b) }

pub fn nat_add(p0: u64, p1: u64) -> R<u64> {
    match u64::checked_add(p0, p1) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<u64, Overflow>(Overflow)
        }
    }
}

pub fn nat_sub(p0: u64, p1: u64) -> u64 {
    u64::saturating_sub(p0, p1)
}

pub fn nat_mul(p0: u64, p1: u64) -> R<u64> {
    match u64::checked_mul(p0, p1) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<u64, Overflow>(Overflow)
        }
    }
}

pub fn nat_quot(p0: u64, p1: u64, p2: u64) -> u64 {
    u64::checked_div(p0, p1).unwrap_or(p2)
}

pub fn nat_rem(p0: u64, p1: u64, p2: u64) -> u64 {
    u64::checked_rem(p0, p1).unwrap_or(p2)
}

pub fn nat_eq(p0: u64, p1: u64) -> bool {
    core::cmp::PartialEq::eq(&p0, &p1)
}

pub fn nat_le(p0: u64, p1: u64) -> bool {
    core::cmp::PartialOrd::le(&p0, &p1)
}

pub fn nat_lt(p0: u64, p1: u64) -> bool {
    core::cmp::PartialOrd::lt(&p0, &p1)
}

pub fn nat_succ(p0: u64) -> R<u64> {
    match u64::checked_add(p0, 1u64) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<u64, Overflow>(Overflow)
        }
    }
}

pub fn int_add(p0: i64, p1: i64) -> R<i64> {
    match i64::checked_add(p0, p1) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<i64, Overflow>(Overflow)
        }
    }
}

pub fn int_sub(p0: i64, p1: i64) -> R<i64> {
    match i64::checked_sub(p0, p1) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<i64, Overflow>(Overflow)
        }
    }
}

pub fn int_mul(p0: i64, p1: i64) -> R<i64> {
    match i64::checked_mul(p0, p1) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<i64, Overflow>(Overflow)
        }
    }
}

pub fn int_neg(p0: i64) -> R<i64> {
    match i64::checked_neg(p0) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<i64, Overflow>(Overflow)
        }
    }
}

pub fn int_quot(p0: i64, p1: i64, p2: i64) -> R<i64> {
    { let value = { let (a, b, z): (i64, i64, i64) = (p0, p1, p2); if b == 0 { Some(z) } else { a.checked_div(b) } }; match value {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<i64, Overflow>(Overflow)
        }
    } }
}

pub fn int_rem(p0: i64, p1: i64, p2: i64) -> i64 {
    { let (a, b, z): (i64, i64, i64) = (p0, p1, p2); if b == 0 { z } else { a.wrapping_rem(b) } }
}

pub fn bool_not(p0: bool) -> bool {
    !p0
}

pub fn bool_and(p0: bool, p1: bool) -> bool {
    if p0 {
        p1
    } else {
        false
    }
}

pub fn bool_or(p0: bool, p1: bool) -> bool {
    if p0 {
        true
    } else {
        p1
    }
}

pub mod fixed_u8 {
    pub fn checked_add(p0: u8, p1: u8) -> Option<u8> {
        u8::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: u8, p1: u8) -> Option<u8> {
        u8::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: u8, p1: u8) -> Option<u8> {
        u8::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: u8, p1: u8) -> Option<u8> {
        u8::checked_div(p0, p1)
    }

    pub fn bit_and(p0: u8, p1: u8) -> u8 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: u8, p1: u8) -> u8 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: u8, p1: u8) -> u8 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: u8) -> u8 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: u8, p1: u32) -> Option<u8> {
        u8::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: u8, p1: u32) -> Option<u8> {
        u8::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<u8> {
        u8::try_from(p0).ok()
    }
}

pub mod fixed_u16 {
    pub fn checked_add(p0: u16, p1: u16) -> Option<u16> {
        u16::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: u16, p1: u16) -> Option<u16> {
        u16::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: u16, p1: u16) -> Option<u16> {
        u16::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: u16, p1: u16) -> Option<u16> {
        u16::checked_div(p0, p1)
    }

    pub fn bit_and(p0: u16, p1: u16) -> u16 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: u16, p1: u16) -> u16 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: u16, p1: u16) -> u16 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: u16) -> u16 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: u16, p1: u32) -> Option<u16> {
        u16::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: u16, p1: u32) -> Option<u16> {
        u16::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<u16> {
        u16::try_from(p0).ok()
    }
}

pub mod fixed_u32 {
    pub fn checked_add(p0: u32, p1: u32) -> Option<u32> {
        u32::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: u32, p1: u32) -> Option<u32> {
        u32::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: u32, p1: u32) -> Option<u32> {
        u32::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: u32, p1: u32) -> Option<u32> {
        u32::checked_div(p0, p1)
    }

    pub fn bit_and(p0: u32, p1: u32) -> u32 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: u32, p1: u32) -> u32 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: u32, p1: u32) -> u32 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: u32) -> u32 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: u32, p1: u32) -> Option<u32> {
        u32::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: u32, p1: u32) -> Option<u32> {
        u32::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<u32> {
        u32::try_from(p0).ok()
    }
}

pub mod fixed_u64 {
    pub fn checked_add(p0: u64, p1: u64) -> Option<u64> {
        u64::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: u64, p1: u64) -> Option<u64> {
        u64::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: u64, p1: u64) -> Option<u64> {
        u64::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: u64, p1: u64) -> Option<u64> {
        u64::checked_div(p0, p1)
    }

    pub fn bit_and(p0: u64, p1: u64) -> u64 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: u64, p1: u64) -> u64 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: u64, p1: u64) -> u64 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: u64) -> u64 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: u64, p1: u32) -> Option<u64> {
        u64::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: u64, p1: u32) -> Option<u64> {
        u64::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<u64> {
        u64::try_from(p0).ok()
    }
}

pub mod fixed_i8 {
    pub fn checked_add(p0: i8, p1: i8) -> Option<i8> {
        i8::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: i8, p1: i8) -> Option<i8> {
        i8::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: i8, p1: i8) -> Option<i8> {
        i8::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: i8, p1: i8) -> Option<i8> {
        i8::checked_div(p0, p1)
    }

    pub fn bit_and(p0: i8, p1: i8) -> i8 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: i8, p1: i8) -> i8 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: i8, p1: i8) -> i8 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: i8) -> i8 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: i8, p1: u32) -> Option<i8> {
        i8::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: i8, p1: u32) -> Option<i8> {
        i8::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<i8> {
        i8::try_from(p0).ok()
    }
}

pub fn checked_neg_i8(p0: i8) -> Option<i8> {
    i8::checked_neg(p0)
}

pub mod fixed_i16 {
    pub fn checked_add(p0: i16, p1: i16) -> Option<i16> {
        i16::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: i16, p1: i16) -> Option<i16> {
        i16::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: i16, p1: i16) -> Option<i16> {
        i16::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: i16, p1: i16) -> Option<i16> {
        i16::checked_div(p0, p1)
    }

    pub fn bit_and(p0: i16, p1: i16) -> i16 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: i16, p1: i16) -> i16 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: i16, p1: i16) -> i16 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: i16) -> i16 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: i16, p1: u32) -> Option<i16> {
        i16::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: i16, p1: u32) -> Option<i16> {
        i16::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<i16> {
        i16::try_from(p0).ok()
    }
}

pub fn checked_neg_i16(p0: i16) -> Option<i16> {
    i16::checked_neg(p0)
}

pub mod fixed_i32 {
    pub fn checked_add(p0: i32, p1: i32) -> Option<i32> {
        i32::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: i32, p1: i32) -> Option<i32> {
        i32::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: i32, p1: i32) -> Option<i32> {
        i32::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: i32, p1: i32) -> Option<i32> {
        i32::checked_div(p0, p1)
    }

    pub fn bit_and(p0: i32, p1: i32) -> i32 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: i32, p1: i32) -> i32 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: i32, p1: i32) -> i32 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: i32) -> i32 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: i32, p1: u32) -> Option<i32> {
        i32::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: i32, p1: u32) -> Option<i32> {
        i32::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<i32> {
        i32::try_from(p0).ok()
    }
}

pub fn checked_neg_i32(p0: i32) -> Option<i32> {
    i32::checked_neg(p0)
}

pub mod fixed_i64 {
    pub fn checked_add(p0: i64, p1: i64) -> Option<i64> {
        i64::checked_add(p0, p1)
    }

    pub fn checked_sub(p0: i64, p1: i64) -> Option<i64> {
        i64::checked_sub(p0, p1)
    }

    pub fn checked_mul(p0: i64, p1: i64) -> Option<i64> {
        i64::checked_mul(p0, p1)
    }

    pub fn checked_quot(p0: i64, p1: i64) -> Option<i64> {
        i64::checked_div(p0, p1)
    }

    pub fn bit_and(p0: i64, p1: i64) -> i64 {
        core::ops::BitAnd::bitand(p0, p1)
    }

    pub fn bit_or(p0: i64, p1: i64) -> i64 {
        core::ops::BitOr::bitor(p0, p1)
    }

    pub fn bit_xor(p0: i64, p1: i64) -> i64 {
        core::ops::BitXor::bitxor(p0, p1)
    }

    pub fn bit_not(p0: i64) -> i64 {
        core::ops::Not::not(p0)
    }

    pub fn shift_left(p0: i64, p1: u32) -> Option<i64> {
        i64::checked_shl(p0, p1)
    }

    pub fn shift_right(p0: i64, p1: u32) -> Option<i64> {
        i64::checked_shr(p0, p1)
    }

    pub fn convert(p0: i128) -> Option<i64> {
        i64::try_from(p0).ok()
    }
}

pub fn checked_neg_i64(p0: i64) -> Option<i64> {
    i64::checked_neg(p0)
}
use core::str;

use std::mem;

use std::rc::Rc;

#[derive(Clone)]
pub struct Str(Rc<str>);

impl Str {
    pub fn lit(text: &str) -> Str { Str(Rc::from(text)) }
    pub fn text(&self) -> &str { &self.0 }
    pub fn length(&self) -> u64 { chars(&self.0) }
    pub fn utf8_encode(&self) -> Bytes { tick(self.0.len() as u64); Bytes::lit(self.0.as_bytes()) }
    pub fn split_exact(&self, delimiter: &Str, maximum: u32) -> Option<List<Str>> { if delimiter.0.is_empty() { return None; }; chars(&self.0); let mut fields: Vec<Str> = Vec::new(); for piece in self.0.split(&*delimiter.0) { fields.push(Str::lit(piece)); }; if fields.len() as u128 > u128::from(maximum) { return None; }; Some(List::onto(fields, List::nil())) }
    pub fn join(texts: List<Str>, delimiter: &Str) -> Str { let mut out = String::new(); let mut first = true; let mut cursor = &texts; while let Repr::Cell(cell) = &cursor.0 { tick(1); if !first { chars(&delimiter.0); out.push_str(&delimiter.0); }; first = false; chars(&cell.head.0); out.push_str(&cell.head.0); cursor = &cell.tail; }; match &cursor.0 { Repr::Run { buffer, len } => { for text in buffer[..*len].iter().rev() { tick(1); if !first { chars(&delimiter.0); out.push_str(&delimiter.0); }; first = false; chars(&text.0); out.push_str(&text.0); } }, _ => { }, }; Str::lit(&out) }
    pub fn parse_int(text: &Str) -> Option<Option<i64>> { match canonical_decimal(&text.0) { None => Some(None), Some(Some(n)) => match i64::try_from(n) { Ok(value) => Some(Some(value)), Err(_) => None, }, Some(None) => None, } }
    pub fn format_u8(a: u8) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_u8(text: &Str) -> Option<u8> { match canonical_decimal(&text.0) { Some(Some(n)) => u8::try_from(n).ok(), _ => None, } }
    pub fn format_u16(a: u16) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_u16(text: &Str) -> Option<u16> { match canonical_decimal(&text.0) { Some(Some(n)) => u16::try_from(n).ok(), _ => None, } }
    pub fn format_u32(a: u32) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_u32(text: &Str) -> Option<u32> { match canonical_decimal(&text.0) { Some(Some(n)) => u32::try_from(n).ok(), _ => None, } }
    pub fn format_u64(a: u64) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_u64(text: &Str) -> Option<u64> { match canonical_decimal(&text.0) { Some(Some(n)) => u64::try_from(n).ok(), _ => None, } }
    pub fn format_i8(a: i8) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_i8(text: &Str) -> Option<i8> { match canonical_decimal(&text.0) { Some(Some(n)) => i8::try_from(n).ok(), _ => None, } }
    pub fn format_i16(a: i16) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_i16(text: &Str) -> Option<i16> { match canonical_decimal(&text.0) { Some(Some(n)) => i16::try_from(n).ok(), _ => None, } }
    pub fn format_i32(a: i32) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_i32(text: &Str) -> Option<i32> { match canonical_decimal(&text.0) { Some(Some(n)) => i32::try_from(n).ok(), _ => None, } }
    pub fn format_i64(a: i64) -> Str { let text = a.to_string(); tick(text.len() as u64); Str::lit(&text) }
    pub fn parse_i64(text: &Str) -> Option<i64> { match canonical_decimal(&text.0) { Some(Some(n)) => i64::try_from(n).ok(), _ => None, } }
}

#[derive(Clone)]
pub struct Bytes(Rc<[u8]>);

impl Bytes {
    pub fn lit(octets: &[u8]) -> Bytes { Bytes(Rc::from(octets)) }
    pub fn octets(&self) -> &[u8] { &self.0 }
    pub fn append(a: Bytes, b: Bytes) -> Bytes { tick((a.0.len() + b.0.len()) as u64); let mut out = Vec::with_capacity(a.0.len() + b.0.len()); out.extend_from_slice(&a.0); out.extend_from_slice(&b.0); Bytes(Rc::from(out)) }
    pub fn length(&self) -> u64 { self.0.len() as u64 }
    pub fn index(&self, i: u64) -> Option<u8> { match usize::try_from(i) { Ok(at) => self.0.get(at).copied(), Err(_) => None, } }
    pub fn slice(&self, start: u64, count: u64) -> Option<Bytes> { let end = u128::from(start) + u128::from(count); if end > self.0.len() as u128 { return None; }; tick(count); Some(Bytes::lit(&self.0[start as usize..end as usize])) }
    pub fn utf8_decode(&self) -> Option<Str> { tick(self.0.len() as u64); match str::from_utf8(&self.0) { Ok(text) => Some(Str::lit(text)), Err(_) => None, } }
    pub fn compare(&self, other: &Bytes) -> Ordering { tick(1 + self.0.len().min(other.0.len()) as u64); self.0.cmp(&other.0) }
}

pub struct Node<T> { head: T, tail: List<T> }

pub enum Repr<T> { Nil, Run { buffer: Rc<Vec<T>>, len: usize }, Cell(Rc<Node<T>>) }

pub struct List<T>(Repr<T>);

impl<T> Clone for List<T> {
    fn clone(&self) -> Self { List(match &self.0 { Repr::Nil => Repr::Nil, Repr::Run { buffer, len } => Repr::Run { buffer: buffer.clone(), len: *len }, Repr::Cell(cell) => Repr::Cell(cell.clone()), }) }
}

impl<T> List<T> {
    fn take(&mut self) -> Repr<T> { mem::replace(&mut self.0, Repr::Nil) }
}

impl<T> Drop for Node<T> {
    fn drop(&mut self) { let mut next = match self.tail.take() { Repr::Cell(cell) => Some(cell), _ => None, }; while let Some(cell) = next { match Rc::try_unwrap(cell) { Ok(mut node) => next = match node.tail.take() { Repr::Cell(cell) => Some(cell), _ => None, }, Err(_) => break, } } }
}

impl<T: Clone> List<T> {
    pub fn nil() -> Self { List(Repr::Nil) }
    pub fn cons(head: T, mut tail: List<T>) -> Self { List(match tail.take() { Repr::Nil => { let mut buffer = Vec::with_capacity(16); buffer.push(head); Repr::Run { buffer: Rc::new(buffer), len: 1 } }, Repr::Run { mut buffer, len } => { match Rc::get_mut(&mut buffer) { Some(cells) => { cells.truncate(len); cells.push(head); Repr::Run { buffer, len: len + 1 } }, None => Repr::Cell(Rc::new(Node { head, tail: List(Repr::Run { buffer, len }) })), } }, rest => Repr::Cell(Rc::new(Node { head, tail: List(rest) })), }) }
    pub fn uncons(&self) -> Option<(T, List<T>)> { match &self.0 { Repr::Nil => None, Repr::Run { buffer, len } => { let head = buffer[len - 1].clone(); Some((head, List(if *len == 1 { Repr::Nil } else { Repr::Run { buffer: buffer.clone(), len: len - 1 } }))) }, Repr::Cell(cell) => Some((cell.head.clone(), cell.tail.clone())), } }
    pub fn length(&self) -> u64 { let mut count = 0; let mut cursor = self; while let Repr::Cell(cell) = &cursor.0 { tick(1); count += 1; cursor = &cell.tail; }; match &cursor.0 { Repr::Run { buffer, len } => { for _ in buffer[..*len].iter().rev() { tick(1); count += 1; } }, _ => { }, }; count }
    pub fn append(a: List<T>, b: List<T>) -> List<T> { List::onto(a.items(), b) }
    pub fn index(&self, i: u64) -> Option<T> { let mut position = 0; let mut cursor = self; while let Repr::Cell(cell) = &cursor.0 { tick(1); if position == i { return Some(cell.head.clone()); }; position += 1; cursor = &cell.tail; }; match &cursor.0 { Repr::Run { buffer, len } => { for item in buffer[..*len].iter().rev() { tick(1); if position == i { return Some(item.clone()); }; position += 1; } }, _ => { }, }; None }
    pub fn slice(&self, start: u64, count: u64) -> Option<List<T>> { let end = u128::from(start) + u128::from(count); let mut part = Vec::new(); let mut position: u128 = 0; let mut cursor = self; while let Repr::Cell(cell) = &cursor.0 { tick(1); if position >= end { return Some(List::onto(part, List::nil())); }; if position >= u128::from(start) { part.push(cell.head.clone()); }; position += 1; cursor = &cell.tail; }; match &cursor.0 { Repr::Run { buffer, len } => { for item in buffer[..*len].iter().rev() { tick(1); if position >= end { return Some(List::onto(part, List::nil())); }; if position >= u128::from(start) { part.push(item.clone()); }; position += 1; } }, _ => { }, }; if position < end { None } else { Some(List::onto(part, List::nil())) } }
    fn items(&self) -> Vec<T> { let mut out = Vec::new(); let mut cursor = self; while let Repr::Cell(cell) = &cursor.0 { tick(1); out.push(cell.head.clone()); cursor = &cell.tail; }; match &cursor.0 { Repr::Run { buffer, len } => { for item in buffer[..*len].iter().rev() { tick(1); out.push(item.clone()); } }, _ => { }, }; out }
    fn onto(mut items: Vec<T>, tail: List<T>) -> List<T> { let mut out = tail; while let Some(item) = items.pop() { tick(1); out = List::cons(item, out); }; out }
}

pub fn chars(text: &str) -> u64 { let mut count = 0; for _ in text.chars() { tick(1); count += 1; }; count }

impl Same for Str {
    fn same(&self, other: &Self) -> bool { let mut left = self.0.chars(); let mut right = other.0.chars(); loop { tick(1); match (left.next(), right.next()) { (None, None) => return true, (a, b) if a != b => return false, _ => { }, } } }
}

impl Same for Bytes {
    fn same(&self, other: &Self) -> bool { tick(1 + self.0.len().min(other.0.len()) as u64); self.0 == other.0 }
}

impl Key for Str {
    fn key(&self, other: &Self) -> Ordering { let mut left = self.0.chars(); let mut right = other.0.chars(); loop { tick(1); match (left.next(), right.next()) { (None, None) => return Ordering::Equal, (None, Some(_)) => return Ordering::Less, (Some(_), None) => return Ordering::Greater, (Some(a), Some(b)) => match a.cmp(&b) { Ordering::Equal => { }, decided => return decided, }, } } }
}

pub fn canonical_decimal(text: &str) -> Option<Option<i128>> { let digits = match text.strip_prefix('-') { Some(rest) => rest, None => text, }; let mut canonical = !digits.is_empty() && (digits == "0" || !digits.starts_with('0')) && text != "-0"; for c in digits.chars() { tick(1); canonical = canonical && c.is_ascii_digit(); }; if !canonical { return None; }; Some(text.parse::<i128>().ok()) }

pub fn append_list<T: Clone>(p0: List<T>, p1: List<T>) -> List<T> {
    List::append(p0, p1)
}

pub fn length_list<T: Clone>(p0: List<T>) -> u64 {
    List::length(&p0)
}

pub fn index_list<T: Clone>(p0: List<T>, p1: u64) -> Option<T> {
    List::index(&p0, p1)
}

pub fn slice_list<T: Clone>(p0: List<T>, p1: u64, p2: u64) -> Option<List<T>> {
    List::slice(&p0, p1, p2)
}

pub fn append_bytes(p0: Bytes, p1: Bytes) -> Bytes {
    Bytes::append(p0, p1)
}

pub fn length_bytes(p0: Bytes) -> u64 {
    Bytes::length(&p0)
}

pub fn length_string(p0: Str) -> u64 {
    Str::length(&p0)
}

pub fn index_bytes(p0: Bytes, p1: u64) -> Option<u8> {
    Bytes::index(&p0, p1)
}

pub fn slice_bytes(p0: Bytes, p1: u64, p2: u64) -> Option<Bytes> {
    Bytes::slice(&p0, p1, p2)
}

pub fn utf8_encode(p0: Str) -> Bytes {
    Str::utf8_encode(&p0)
}

pub fn utf8_decode(p0: Bytes) -> Option<Str> {
    Bytes::utf8_decode(&p0)
}

pub fn compare_bytes(p0: Bytes, p1: Bytes) -> Ordering {
    Bytes::compare(&p0, &p1)
}

pub fn split_exact(p0: Str, p1: Str, p2: u32) -> Option<List<Str>> {
    Str::split_exact(&p0, &p1, p2)
}

pub fn join(p0: List<Str>, p1: Str) -> Str {
    Str::join(p0, &p1)
}

pub fn format_u8(p0: u8) -> Str {
    Str::format_u8(p0)
}

pub fn parse_u8(p0: Str) -> Option<u8> {
    Str::parse_u8(&p0)
}

pub fn format_u16(p0: u16) -> Str {
    Str::format_u16(p0)
}

pub fn parse_u16(p0: Str) -> Option<u16> {
    Str::parse_u16(&p0)
}

pub fn format_u32(p0: u32) -> Str {
    Str::format_u32(p0)
}

pub fn parse_u32(p0: Str) -> Option<u32> {
    Str::parse_u32(&p0)
}

pub fn format_u64(p0: u64) -> Str {
    Str::format_u64(p0)
}

pub fn parse_u64(p0: Str) -> Option<u64> {
    Str::parse_u64(&p0)
}

pub fn format_i8(p0: i8) -> Str {
    Str::format_i8(p0)
}

pub fn parse_i8(p0: Str) -> Option<i8> {
    Str::parse_i8(&p0)
}

pub fn format_i16(p0: i16) -> Str {
    Str::format_i16(p0)
}

pub fn parse_i16(p0: Str) -> Option<i16> {
    Str::parse_i16(&p0)
}

pub fn format_i32(p0: i32) -> Str {
    Str::format_i32(p0)
}

pub fn parse_i32(p0: Str) -> Option<i32> {
    Str::parse_i32(&p0)
}

pub fn format_i64(p0: i64) -> Str {
    Str::format_i64(p0)
}

pub fn parse_i64(p0: Str) -> Option<i64> {
    Str::parse_i64(&p0)
}

pub fn parse_int(p0: Str) -> R<Option<i64>> {
    match Str::parse_int(&p0) {
        Some(v0) => {
            Ok(v0)
        }
        None => {
            Err::<Option<i64>, Overflow>(Overflow)
        }
    }
}

pub fn format_int(p0: i64) -> Str {
    Str::format_i64(p0)
}

#[derive(Clone)]
pub enum Adt0 {
    C0,
    C1,
    C2,
    C3,
    C4,
}

#[derive(Clone)]
pub enum Fn0 {
    F7(Bytes, u64, Bytes, u64),
}

impl Fn0 {
    pub fn apply(&self, p0: (u64, bool)) -> R<Option<(u64, bool)>> {
        match self {
            Fn0::F7(k0, k1, k2, k3) => f7(k0.clone(), *k1, k2.clone(), *k3, p0),
        }
    }
}

#[derive(Clone)]
pub enum Fn1 {
    F13(Bytes, u64, u64, Bytes),
    F15(Bytes, u64),
    F20(Bytes, u64, Bytes, u64),
}

impl Fn1 {
    pub fn apply(&self, p0: u64) -> R<Option<u64>> {
        match self {
            Fn1::F13(k0, k1, k2, k3) => f13(k0.clone(), *k1, *k2, k3.clone(), p0),
            Fn1::F15(k0, k1) => f15(k0.clone(), *k1, p0),
            Fn1::F20(k0, k1, k2, k3) => f20(k0.clone(), *k1, k2.clone(), *k3, p0),
        }
    }
}

pub fn f0(v0: Bytes, v1: Adt0) -> R<u64> {
    Ok(f1(f2(v0.clone())?, f3(v0)?, v1))
}

pub fn f1(v0: bool, v1: bool, v2: Adt0) -> u64 {
    let v3: bool = if v0 {
        let a1 = f4(v2);
        bool_not(a1)
    } else {
        false
    };
    if v3 {
        1084u64
    } else {
        if v1 {
            1012u64
        } else {
            0u64
        }
    }
}

pub fn f2(v0: Bytes) -> R<bool> {
    if f5(v0.clone(), Bytes::lit(&[0x76, 0x65, 0x72, 0x69, 0x66, 0x69, 0x65, 0x64]))? {
        Ok(true)
    } else {
        if f5(v0.clone(), Bytes::lit(&[0x70, 0x72, 0x6f, 0x76, 0x65, 0x6e]))? {
            Ok(true)
        } else {
            if f5(v0.clone(), Bytes::lit(&[0x63, 0x6f, 0x6e, 0x66, 0x6f, 0x72, 0x6d, 0x73]))? {
                Ok(true)
            } else {
                if f5(v0.clone(), Bytes::lit(&[0x63, 0x6f, 0x6d, 0x70, 0x6c, 0x65, 0x74, 0x65]))? {
                    Ok(true)
                } else {
                    f5(v0, Bytes::lit(&[0x65, 0x78, 0x65, 0x63, 0x75, 0x74, 0x69, 0x6f, 0x6e, 0x20, 0x72, 0x65, 0x63, 0x65, 0x69, 0x70, 0x74]))
                }
            }
        }
    }
}

pub fn f3(v0: Bytes) -> R<bool> {
    if f5(v0.clone(), Bytes::lit(&[0x73, 0x68, 0x6f, 0x75, 0x6c, 0x64]))? {
        Ok(true)
    } else {
        if f5(v0.clone(), Bytes::lit(&[0x6d, 0x69, 0x67, 0x68, 0x74]))? {
            Ok(true)
        } else {
            f5(v0, Bytes::lit(&[0x63, 0x6f, 0x75, 0x6c, 0x64]))
        }
    }
}

pub fn f4(v0: Adt0) -> bool {
    let m2 = v0;
    match m2 {
        Adt0::C0 => {
            false
        }
        Adt0::C1 => {
            false
        }
        Adt0::C2 => {
            false
        }
        Adt0::C3 => {
            false
        }
        Adt0::C4 => {
            true
        }
    }
}

pub fn f5(v0: Bytes, v1: Bytes) -> R<bool> {
    let v2: u64 = {
        let a3 = v0.clone();
        length_bytes(a3)
    };
    let v3: u64 = {
        let a4 = v1.clone();
        length_bytes(a4)
    };
    let a5 = v2;
    let a6 = v3;
    if nat_lt(a5, a6) {
        Ok(false)
    } else {
        let v4: (u64, bool) = {
            let (h7, _) = f6(Fn0::F7(v1.clone(), v3, v0.clone(), v2), {
                let a8 = v2;
                let a9 = 1u64;
                nat_add(a8, a9)?
            }, (0u64, false))?;
            h7
        };
        let a11 = {
            let (_, h10) = v4;
            h10
        };
        if bool_not(a11) {
            f8(v0, v1, {
                let (h12, _) = v4;
                h12
            })
        } else {
            Ok(false)
        }
    }
}

pub fn f6(v0: Fn0, p17: u64, p18: (u64, bool)) -> R<((u64, bool), bool)> {
    let m16 = (p17, p18);
    {
        let mut m16 = m16;
        loop {
            let step = {
                let (v1, v2) = m16;
                let m13 = v1;
                if m13 == 0 {
                    Err::<(u64, (u64, bool)), R<((u64, bool), bool)>>(Ok((v2, false)))
                } else {
                    let v3 = m13 - 1;
                    let m15 = {
                        let c14: Fn0 = v0.clone();
                        c14.apply(v2)?
                    };
                    match m15 {
                        None => {
                            Err::<(u64, (u64, bool)), R<((u64, bool), bool)>>(Ok((v2, true)))
                        }
                        Some(v4) => {
                            Ok::<(u64, (u64, bool)), R<((u64, bool), bool)>>((v3, v4))
                        }
                    }
                }
            };
            match step {
                Ok(next) => { m16 = next; }
                Err(done) => break done,
            }
        }
    }
}

pub fn f7(v0: Bytes, v1: u64, v2: Bytes, v3: u64, v4: (u64, bool)) -> R<Option<(u64, bool)>> {
    let v5: u64 = {
        let (h19, _) = v4;
        h19
    };
    let v6: bool = {
        let (_, h20) = v4;
        h20
    };
    if v6 {
        if f9(v2, Bytes::lit(&[0x5d, 0x5d]), v5) {
            let a23 = {
                let a21 = v5;
                let a22 = 2u64;
                nat_add(a21, a22)?
            };
            let a24 = v3;
            if nat_lt(a23, a24) {
                Ok(Some(({
                    let a25 = v5;
                    let a26 = 2u64;
                    nat_add(a25, a26)?
                }, false)))
            } else {
                Ok(None::<(u64, bool)>)
            }
        } else {
            let a29 = {
                let a27 = v5;
                let a28 = 1u64;
                nat_add(a27, a28)?
            };
            let a30 = v3;
            if nat_lt(a29, a30) {
                Ok(Some(({
                    let a31 = v5;
                    let a32 = 1u64;
                    nat_add(a31, a32)?
                }, true)))
            } else {
                Ok(None::<(u64, bool)>)
            }
        }
    } else {
        if if f9(v2.clone(), Bytes::lit(&[0x5b, 0x5b]), v5) {
            f10(v2.clone(), {
                let a33 = v5;
                let a34 = 2u64;
                nat_add(a33, a34)?
            })?
        } else {
            false
        } {
            let a37 = {
                let a35 = v5;
                let a36 = 2u64;
                nat_add(a35, a36)?
            };
            let a38 = v3;
            if nat_lt(a37, a38) {
                Ok(Some(({
                    let a39 = v5;
                    let a40 = 2u64;
                    nat_add(a39, a40)?
                }, true)))
            } else {
                Ok(None::<(u64, bool)>)
            }
        } else {
            if f8(v2, v0, v5)? {
                Ok(None::<(u64, bool)>)
            } else {
                let a43 = {
                    let a41 = v5;
                    let a42 = v1;
                    nat_add(a41, a42)?
                };
                let a44 = v3;
                if nat_lt(a43, a44) {
                    Ok(Some(({
                        let a45 = v5;
                        let a46 = 1u64;
                        nat_add(a45, a46)?
                    }, false)))
                } else {
                    Ok(None::<(u64, bool)>)
                }
            }
        }
    }
}

pub fn f8(v0: Bytes, v1: Bytes, v2: u64) -> R<bool> {
    let v3: u64 = {
        let a47 = v0.clone();
        length_bytes(a47)
    };
    let v4: u64 = {
        let a48 = v1.clone();
        length_bytes(a48)
    };
    let a49 = v4;
    let a50 = 0u64;
    if nat_eq(a49, a50) {
        Ok(false)
    } else {
        let a53 = v3;
        let a54 = {
            let a51 = v2;
            let a52 = v4;
            nat_add(a51, a52)?
        };
        if nat_lt(a53, a54) {
            Ok(false)
        } else {
            let a55 = f11(v0.clone(), v2, v4)?;
            if bool_not(a55) {
                Ok(false)
            } else {
                let v5: u64 = {
                    let (h56, _) = f12(Fn1::F13(v1.clone(), v2, v4, v0.clone()), v4, 0u64)?;
                    h56
                };
                let a59 = {
                    let a57 = v5;
                    let a58 = 1u64;
                    nat_add(a57, a58)?
                };
                let a60 = v4;
                if nat_eq(a59, a60) {
                    f14(v0, v1, v2, v5)
                } else {
                    Ok(false)
                }
            }
        }
    }
}

pub fn f9(v0: Bytes, v1: Bytes, v2: u64) -> bool {
    let m65 = {
        let a62 = v0;
        let a63 = v2;
        let a64 = {
            let a61 = v1.clone();
            length_bytes(a61)
        };
        slice_bytes(a62, a63, a64)
    };
    match m65 {
        None => {
            false
        }
        Some(v3) => {
            let a66 = v3;
            let a67 = v1;
            equal(a66, a67)
        }
    }
}

pub fn f10(v0: Bytes, v1: u64) -> R<bool> {
    let v2: u64 = {
        let a68 = v0.clone();
        length_bytes(a68)
    };
    let a71 = v2;
    let a72 = {
        let a69 = v1;
        let a70 = 2u64;
        nat_add(a69, a70)?
    };
    if nat_lt(a71, a72) {
        Ok(false)
    } else {
        let v3: u64 = {
            let (h73, _) = f12(Fn1::F15(v0.clone(), v2), {
                let a74 = v2;
                let a75 = 1u64;
                nat_add(a74, a75)?
            }, v1)?;
            h73
        };
        Ok(f9(v0, Bytes::lit(&[0x5d, 0x5d]), v3))
    }
}

pub fn f11(v0: Bytes, v1: u64, v2: u64) -> R<bool> {
    let v3: bool = {
        let a76 = v1;
        let a77 = 0u64;
        if nat_eq(a76, a77) {
            true
        } else {
            let a80 = f16(v0.clone(), {
                let a78 = v1;
                let a79 = 1u64;
                nat_sub(a78, a79)
            })?;
            bool_not(a80)
        }
    };
    let v4: bool = {
        let a83 = f16(v0, {
            let a81 = v1;
            let a82 = v2;
            nat_add(a81, a82)?
        })?;
        bool_not(a83)
    };
    if v3 {
        Ok(v4)
    } else {
        Ok(false)
    }
}

pub fn f12(v0: Fn1, p88: u64, p89: u64) -> R<(u64, bool)> {
    let m87 = (p88, p89);
    {
        let mut m87 = m87;
        loop {
            let step = {
                let (v1, v2) = m87;
                let m84 = v1;
                if m84 == 0 {
                    Err::<(u64, u64), R<(u64, bool)>>(Ok((v2, false)))
                } else {
                    let v3 = m84 - 1;
                    let m86 = {
                        let c85: Fn1 = v0.clone();
                        c85.apply(v2)?
                    };
                    match m86 {
                        None => {
                            Err::<(u64, u64), R<(u64, bool)>>(Ok((v2, true)))
                        }
                        Some(v4) => {
                            Ok::<(u64, u64), R<(u64, bool)>>((v3, v4))
                        }
                    }
                }
            };
            match step {
                Ok(next) => { m87 = next; }
                Err(done) => break done,
            }
        }
    }
}

pub fn f13(v0: Bytes, v1: u64, v2: u64, v3: Bytes, v4: u64) -> R<Option<u64>> {
    if f14(v3, v0, v1, v4)? {
        let a92 = {
            let a90 = v4;
            let a91 = 1u64;
            nat_add(a90, a91)?
        };
        let a93 = v2;
        if nat_lt(a92, a93) {
            Ok(Some({
                let a94 = v4;
                let a95 = 1u64;
                nat_add(a94, a95)?
            }))
        } else {
            Ok(None::<u64>)
        }
    } else {
        Ok(None::<u64>)
    }
}

pub fn f14(v0: Bytes, v1: Bytes, v2: u64, v3: u64) -> R<bool> {
    let m101 = {
        let a98 = v0;
        let a99 = {
            let a96 = v2;
            let a97 = v3;
            nat_add(a96, a97)?
        };
        let a100 = 1u64;
        slice_bytes(a98, a99, a100)
    };
    match m101 {
        None => {
            Ok(false)
        }
        Some(v4) => {
            let m105 = {
                let a102 = v1;
                let a103 = v3;
                let a104 = 1u64;
                slice_bytes(a102, a103, a104)
            };
            match m105 {
                None => {
                    Ok(false)
                }
                Some(v5) => {
                    let a106 = f17(v4)?;
                    let a107 = v5;
                    Ok(equal(a106, a107))
                }
            }
        }
    }
}

pub fn f15(v0: Bytes, v1: u64, v2: u64) -> R<Option<u64>> {
    if f9(v0, Bytes::lit(&[0x5d, 0x5d]), v2) {
        Ok(None::<u64>)
    } else {
        let a110 = {
            let a108 = v2;
            let a109 = 2u64;
            nat_add(a108, a109)?
        };
        let a111 = v1;
        if nat_lt(a110, a111) {
            Ok(Some({
                let a112 = v2;
                let a113 = 1u64;
                nat_add(a112, a113)?
            }))
        } else {
            Ok(None::<u64>)
        }
    }
}

pub fn f16(v0: Bytes, v1: u64) -> R<bool> {
    let m117 = {
        let a114 = v0;
        let a115 = v1;
        let a116 = 1u64;
        slice_bytes(a114, a115, a116)
    };
    match m117 {
        None => {
            Ok(false)
        }
        Some(v2) => {
            f18(v2)
        }
    }
}

pub fn f17(v0: Bytes) -> R<Bytes> {
    if f19(Bytes::lit(&[0x41, 0x42, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x4b, 0x4c, 0x4d, 0x4e, 0x4f, 0x50, 0x51, 0x52, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a]), v0.clone())? {
        let a118 = v0.clone();
        let a119 = Bytes::lit(&[0x41]);
        if equal(a118, a119) {
            Ok(Bytes::lit(&[0x61]))
        } else {
            let a120 = v0.clone();
            let a121 = Bytes::lit(&[0x42]);
            if equal(a120, a121) {
                Ok(Bytes::lit(&[0x62]))
            } else {
                let a122 = v0.clone();
                let a123 = Bytes::lit(&[0x43]);
                if equal(a122, a123) {
                    Ok(Bytes::lit(&[0x63]))
                } else {
                    let a124 = v0.clone();
                    let a125 = Bytes::lit(&[0x44]);
                    if equal(a124, a125) {
                        Ok(Bytes::lit(&[0x64]))
                    } else {
                        let a126 = v0.clone();
                        let a127 = Bytes::lit(&[0x45]);
                        if equal(a126, a127) {
                            Ok(Bytes::lit(&[0x65]))
                        } else {
                            let a128 = v0.clone();
                            let a129 = Bytes::lit(&[0x46]);
                            if equal(a128, a129) {
                                Ok(Bytes::lit(&[0x66]))
                            } else {
                                let a130 = v0.clone();
                                let a131 = Bytes::lit(&[0x47]);
                                if equal(a130, a131) {
                                    Ok(Bytes::lit(&[0x67]))
                                } else {
                                    let a132 = v0.clone();
                                    let a133 = Bytes::lit(&[0x48]);
                                    if equal(a132, a133) {
                                        Ok(Bytes::lit(&[0x68]))
                                    } else {
                                        let a134 = v0.clone();
                                        let a135 = Bytes::lit(&[0x49]);
                                        if equal(a134, a135) {
                                            Ok(Bytes::lit(&[0x69]))
                                        } else {
                                            let a136 = v0.clone();
                                            let a137 = Bytes::lit(&[0x4a]);
                                            if equal(a136, a137) {
                                                Ok(Bytes::lit(&[0x6a]))
                                            } else {
                                                let a138 = v0.clone();
                                                let a139 = Bytes::lit(&[0x4b]);
                                                if equal(a138, a139) {
                                                    Ok(Bytes::lit(&[0x6b]))
                                                } else {
                                                    let a140 = v0.clone();
                                                    let a141 = Bytes::lit(&[0x4c]);
                                                    if equal(a140, a141) {
                                                        Ok(Bytes::lit(&[0x6c]))
                                                    } else {
                                                        let a142 = v0.clone();
                                                        let a143 = Bytes::lit(&[0x4d]);
                                                        if equal(a142, a143) {
                                                            Ok(Bytes::lit(&[0x6d]))
                                                        } else {
                                                            let a144 = v0.clone();
                                                            let a145 = Bytes::lit(&[0x4e]);
                                                            if equal(a144, a145) {
                                                                Ok(Bytes::lit(&[0x6e]))
                                                            } else {
                                                                let a146 = v0.clone();
                                                                let a147 = Bytes::lit(&[0x4f]);
                                                                if equal(a146, a147) {
                                                                    Ok(Bytes::lit(&[0x6f]))
                                                                } else {
                                                                    let a148 = v0.clone();
                                                                    let a149 = Bytes::lit(&[0x50]);
                                                                    if equal(a148, a149) {
                                                                        Ok(Bytes::lit(&[0x70]))
                                                                    } else {
                                                                        let a150 = v0.clone();
                                                                        let a151 = Bytes::lit(&[0x51]);
                                                                        if equal(a150, a151) {
                                                                            Ok(Bytes::lit(&[0x71]))
                                                                        } else {
                                                                            let a152 = v0.clone();
                                                                            let a153 = Bytes::lit(&[0x52]);
                                                                            if equal(a152, a153) {
                                                                                Ok(Bytes::lit(&[0x72]))
                                                                            } else {
                                                                                let a154 = v0.clone();
                                                                                let a155 = Bytes::lit(&[0x53]);
                                                                                if equal(a154, a155) {
                                                                                    Ok(Bytes::lit(&[0x73]))
                                                                                } else {
                                                                                    let a156 = v0.clone();
                                                                                    let a157 = Bytes::lit(&[0x54]);
                                                                                    if equal(a156, a157) {
                                                                                        Ok(Bytes::lit(&[0x74]))
                                                                                    } else {
                                                                                        let a158 = v0.clone();
                                                                                        let a159 = Bytes::lit(&[0x55]);
                                                                                        if equal(a158, a159) {
                                                                                            Ok(Bytes::lit(&[0x75]))
                                                                                        } else {
                                                                                            let a160 = v0.clone();
                                                                                            let a161 = Bytes::lit(&[0x56]);
                                                                                            if equal(a160, a161) {
                                                                                                Ok(Bytes::lit(&[0x76]))
                                                                                            } else {
                                                                                                let a162 = v0.clone();
                                                                                                let a163 = Bytes::lit(&[0x57]);
                                                                                                if equal(a162, a163) {
                                                                                                    Ok(Bytes::lit(&[0x77]))
                                                                                                } else {
                                                                                                    let a164 = v0.clone();
                                                                                                    let a165 = Bytes::lit(&[0x58]);
                                                                                                    if equal(a164, a165) {
                                                                                                        Ok(Bytes::lit(&[0x78]))
                                                                                                    } else {
                                                                                                        let a166 = v0;
                                                                                                        let a167 = Bytes::lit(&[0x59]);
                                                                                                        if equal(a166, a167) {
                                                                                                            Ok(Bytes::lit(&[0x79]))
                                                                                                        } else {
                                                                                                            Ok(Bytes::lit(&[0x7a]))
                                                                                                        }
                                                                                                    }
                                                                                                }
                                                                                            }
                                                                                        }
                                                                                    }
                                                                                }
                                                                            }
                                                                        }
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    } else {
        Ok(v0)
    }
}

pub fn f18(v0: Bytes) -> R<bool> {
    f19(Bytes::lit(&[0x30, 0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x41, 0x42, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x4b, 0x4c, 0x4d, 0x4e, 0x4f, 0x50, 0x51, 0x52, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x6b, 0x6c, 0x6d, 0x6e, 0x6f, 0x70, 0x71, 0x72, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x5f]), v0)
}

pub fn f19(v0: Bytes, v1: Bytes) -> R<bool> {
    let v2: u64 = {
        let a168 = v0.clone();
        length_bytes(a168)
    };
    let v3: u64 = {
        let a169 = v1.clone();
        length_bytes(a169)
    };
    let a170 = v2;
    let a171 = v3;
    if nat_lt(a170, a171) {
        Ok(false)
    } else {
        let v4: u64 = {
            let (h172, _) = f12(Fn1::F20(v1.clone(), v3, v0.clone(), v2), {
                let a173 = v2;
                let a174 = 1u64;
                nat_add(a173, a174)?
            }, 0u64)?;
            h172
        };
        Ok(f9(v0, v1, v4))
    }
}

pub fn f20(v0: Bytes, v1: u64, v2: Bytes, v3: u64, v4: u64) -> R<Option<u64>> {
    if f9(v2, v0, v4) {
        Ok(None::<u64>)
    } else {
        let a177 = {
            let a175 = v4;
            let a176 = v1;
            nat_add(a175, a176)?
        };
        let a178 = v3;
        if nat_lt(a177, a178) {
            Ok(Some({
                let a179 = v4;
                let a180 = 1u64;
                nat_add(a179, a180)?
            }))
        } else {
            Ok(None::<u64>)
        }
    }
}

pub fn run(p0: Bytes, p1: Adt0) -> R<u64> {
    f0(p0, p1)
}
