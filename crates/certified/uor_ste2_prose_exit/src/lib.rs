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
    F16(Bytes, u64, Bytes, u64),
}

impl Fn0 {
    pub fn apply(&self, p0: (u64, bool)) -> R<Option<(u64, bool)>> {
        match self {
            Fn0::F16(k0, k1, k2, k3) => f16(k0.clone(), *k1, k2.clone(), *k3, p0),
        }
    }
}

#[derive(Clone)]
pub enum Fn1 {
    F22(Bytes, u64, u64, Bytes),
    F24(Bytes, u64),
    F29(Bytes, u64, Bytes, u64),
}

impl Fn1 {
    pub fn apply(&self, p0: u64) -> R<Option<u64>> {
        match self {
            Fn1::F22(k0, k1, k2, k3) => f22(k0.clone(), *k1, *k2, k3.clone(), p0),
            Fn1::F24(k0, k1) => f24(k0.clone(), *k1, p0),
            Fn1::F29(k0, k1, k2, k3) => f29(k0.clone(), *k1, k2.clone(), *k3, p0),
        }
    }
}

pub fn f0(v0: Bytes, v1: Adt0) -> R<u64> {
    Ok(f1(f2(v0, v1)?))
}

pub fn f1(v0: u64) -> u64 {
    let a1 = v0;
    let a2 = 0u64;
    if nat_eq(a1, a2) {
        0u64
    } else {
        f3(v0)
    }
}

pub fn f2(v0: Bytes, v1: Adt0) -> R<u64> {
    Ok(f4(f5(v0.clone())?, f6(v0)?, v1))
}

pub fn f3(v0: u64) -> u64 {
    if f7(v0) {
        2u64
    } else {
        if f8(v0) {
            1u64
        } else {
            if f9(v0) {
                3u64
            } else {
                if f10(v0) {
                    4u64
                } else {
                    if f11(v0) {
                        70u64
                    } else {
                        2u64
                    }
                }
            }
        }
    }
}

pub fn f4(v0: bool, v1: bool, v2: Adt0) -> u64 {
    let v3: bool = if v0 {
        let a3 = f12(v2);
        bool_not(a3)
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

pub fn f5(v0: Bytes) -> R<bool> {
    if f13(v0.clone(), Bytes::lit(&[0x76, 0x65, 0x72, 0x69, 0x66, 0x69, 0x65, 0x64]))? {
        Ok(true)
    } else {
        if f13(v0.clone(), Bytes::lit(&[0x70, 0x72, 0x6f, 0x76, 0x65, 0x6e]))? {
            Ok(true)
        } else {
            if f13(v0.clone(), Bytes::lit(&[0x63, 0x6f, 0x6e, 0x66, 0x6f, 0x72, 0x6d, 0x73]))? {
                Ok(true)
            } else {
                if f13(v0.clone(), Bytes::lit(&[0x63, 0x6f, 0x6d, 0x70, 0x6c, 0x65, 0x74, 0x65]))? {
                    Ok(true)
                } else {
                    f13(v0, Bytes::lit(&[0x65, 0x78, 0x65, 0x63, 0x75, 0x74, 0x69, 0x6f, 0x6e, 0x20, 0x72, 0x65, 0x63, 0x65, 0x69, 0x70, 0x74]))
                }
            }
        }
    }
}

pub fn f6(v0: Bytes) -> R<bool> {
    if f13(v0.clone(), Bytes::lit(&[0x73, 0x68, 0x6f, 0x75, 0x6c, 0x64]))? {
        Ok(true)
    } else {
        if f13(v0.clone(), Bytes::lit(&[0x6d, 0x69, 0x67, 0x68, 0x74]))? {
            Ok(true)
        } else {
            f13(v0, Bytes::lit(&[0x63, 0x6f, 0x75, 0x6c, 0x64]))
        }
    }
}

pub fn f7(v0: u64) -> bool {
    f14(v0, 1u64, 2u64)
}

pub fn f8(v0: u64) -> bool {
    if f14(v0, 1001u64, 1006u64) {
        true
    } else {
        if f14(v0, 2001u64, 2004u64) {
            true
        } else {
            if f14(v0, 3001u64, 3009u64) {
                true
            } else {
                if f14(v0, 4001u64, 4016u64) {
                    true
                } else {
                    if f14(v0, 5001u64, 5005u64) {
                        true
                    } else {
                        if f14(v0, 6001u64, 6003u64) {
                            true
                        } else {
                            if f14(v0, 6005u64, 6007u64) {
                                true
                            } else {
                                if f14(v0, 7002u64, 7006u64) {
                                    true
                                } else {
                                    let a4 = v0;
                                    let a5 = 7011u64;
                                    if nat_eq(a4, a5) {
                                        true
                                    } else {
                                        let a6 = v0;
                                        let a7 = 7013u64;
                                        if nat_eq(a6, a7) {
                                            true
                                        } else {
                                            let a8 = v0;
                                            let a9 = 7015u64;
                                            if nat_eq(a8, a9) {
                                                true
                                            } else {
                                                let a10 = v0;
                                                let a11 = 7016u64;
                                                if nat_eq(a10, a11) {
                                                    true
                                                } else {
                                                    if f14(v0, 7101u64, 7103u64) {
                                                        true
                                                    } else {
                                                        let a12 = v0;
                                                        let a13 = 1012u64;
                                                        if nat_eq(a12, a13) {
                                                            true
                                                        } else {
                                                            let a14 = v0;
                                                            let a15 = 1084u64;
                                                            nat_eq(a14, a15)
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

pub fn f9(v0: u64) -> bool {
    let a16 = v0;
    let a17 = 6004u64;
    if nat_eq(a16, a17) {
        true
    } else {
        let a18 = v0;
        let a19 = 7001u64;
        if nat_eq(a18, a19) {
            true
        } else {
            if f14(v0, 7007u64, 7010u64) {
                true
            } else {
                let a20 = v0;
                let a21 = 7012u64;
                if nat_eq(a20, a21) {
                    true
                } else {
                    let a22 = v0;
                    let a23 = 7014u64;
                    if nat_eq(a22, a23) {
                        true
                    } else {
                        f14(v0, 7017u64, 7018u64)
                    }
                }
            }
        }
    }
}

pub fn f10(v0: u64) -> bool {
    f14(v0, 8001u64, 8004u64)
}

pub fn f11(v0: u64) -> bool {
    let a24 = v0;
    let a25 = 9001u64;
    nat_eq(a24, a25)
}

pub fn f12(v0: Adt0) -> bool {
    let m26 = v0;
    match m26 {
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

pub fn f13(v0: Bytes, v1: Bytes) -> R<bool> {
    let v2: u64 = {
        let a27 = v0.clone();
        length_bytes(a27)
    };
    let v3: u64 = {
        let a28 = v1.clone();
        length_bytes(a28)
    };
    let a29 = v2;
    let a30 = v3;
    if nat_lt(a29, a30) {
        Ok(false)
    } else {
        let v4: (u64, bool) = {
            let (h31, _) = f15(Fn0::F16(v1.clone(), v3, v0.clone(), v2), {
                let a32 = v2;
                let a33 = 1u64;
                nat_add(a32, a33)?
            }, (0u64, false))?;
            h31
        };
        let a35 = {
            let (_, h34) = v4;
            h34
        };
        if bool_not(a35) {
            f17(v0, v1, {
                let (h36, _) = v4;
                h36
            })
        } else {
            Ok(false)
        }
    }
}

pub fn f14(v0: u64, v1: u64, v2: u64) -> bool {
    let a37 = v1;
    let a38 = v0;
    if nat_le(a37, a38) {
        let a39 = v0;
        let a40 = v2;
        nat_le(a39, a40)
    } else {
        false
    }
}

pub fn f15(v0: Fn0, p45: u64, p46: (u64, bool)) -> R<((u64, bool), bool)> {
    let m44 = (p45, p46);
    {
        let mut m44 = m44;
        loop {
            let step = {
                let (v1, v2) = m44;
                let m41 = v1;
                if m41 == 0 {
                    Err::<(u64, (u64, bool)), R<((u64, bool), bool)>>(Ok((v2, false)))
                } else {
                    let v3 = m41 - 1;
                    let m43 = {
                        let c42: Fn0 = v0.clone();
                        c42.apply(v2)?
                    };
                    match m43 {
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
                Ok(next) => { m44 = next; }
                Err(done) => break done,
            }
        }
    }
}

pub fn f16(v0: Bytes, v1: u64, v2: Bytes, v3: u64, v4: (u64, bool)) -> R<Option<(u64, bool)>> {
    let v5: u64 = {
        let (h47, _) = v4;
        h47
    };
    let v6: bool = {
        let (_, h48) = v4;
        h48
    };
    if v6 {
        if f18(v2, Bytes::lit(&[0x5d, 0x5d]), v5) {
            let a51 = {
                let a49 = v5;
                let a50 = 2u64;
                nat_add(a49, a50)?
            };
            let a52 = v3;
            if nat_lt(a51, a52) {
                Ok(Some(({
                    let a53 = v5;
                    let a54 = 2u64;
                    nat_add(a53, a54)?
                }, false)))
            } else {
                Ok(None::<(u64, bool)>)
            }
        } else {
            let a57 = {
                let a55 = v5;
                let a56 = 1u64;
                nat_add(a55, a56)?
            };
            let a58 = v3;
            if nat_lt(a57, a58) {
                Ok(Some(({
                    let a59 = v5;
                    let a60 = 1u64;
                    nat_add(a59, a60)?
                }, true)))
            } else {
                Ok(None::<(u64, bool)>)
            }
        }
    } else {
        if if f18(v2.clone(), Bytes::lit(&[0x5b, 0x5b]), v5) {
            f19(v2.clone(), {
                let a61 = v5;
                let a62 = 2u64;
                nat_add(a61, a62)?
            })?
        } else {
            false
        } {
            let a65 = {
                let a63 = v5;
                let a64 = 2u64;
                nat_add(a63, a64)?
            };
            let a66 = v3;
            if nat_lt(a65, a66) {
                Ok(Some(({
                    let a67 = v5;
                    let a68 = 2u64;
                    nat_add(a67, a68)?
                }, true)))
            } else {
                Ok(None::<(u64, bool)>)
            }
        } else {
            if f17(v2, v0, v5)? {
                Ok(None::<(u64, bool)>)
            } else {
                let a71 = {
                    let a69 = v5;
                    let a70 = v1;
                    nat_add(a69, a70)?
                };
                let a72 = v3;
                if nat_lt(a71, a72) {
                    Ok(Some(({
                        let a73 = v5;
                        let a74 = 1u64;
                        nat_add(a73, a74)?
                    }, false)))
                } else {
                    Ok(None::<(u64, bool)>)
                }
            }
        }
    }
}

pub fn f17(v0: Bytes, v1: Bytes, v2: u64) -> R<bool> {
    let v3: u64 = {
        let a75 = v0.clone();
        length_bytes(a75)
    };
    let v4: u64 = {
        let a76 = v1.clone();
        length_bytes(a76)
    };
    let a77 = v4;
    let a78 = 0u64;
    if nat_eq(a77, a78) {
        Ok(false)
    } else {
        let a81 = v3;
        let a82 = {
            let a79 = v2;
            let a80 = v4;
            nat_add(a79, a80)?
        };
        if nat_lt(a81, a82) {
            Ok(false)
        } else {
            let a83 = f20(v0.clone(), v2, v4)?;
            if bool_not(a83) {
                Ok(false)
            } else {
                let v5: u64 = {
                    let (h84, _) = f21(Fn1::F22(v1.clone(), v2, v4, v0.clone()), v4, 0u64)?;
                    h84
                };
                let a87 = {
                    let a85 = v5;
                    let a86 = 1u64;
                    nat_add(a85, a86)?
                };
                let a88 = v4;
                if nat_eq(a87, a88) {
                    f23(v0, v1, v2, v5)
                } else {
                    Ok(false)
                }
            }
        }
    }
}

pub fn f18(v0: Bytes, v1: Bytes, v2: u64) -> bool {
    let m93 = {
        let a90 = v0;
        let a91 = v2;
        let a92 = {
            let a89 = v1.clone();
            length_bytes(a89)
        };
        slice_bytes(a90, a91, a92)
    };
    match m93 {
        None => {
            false
        }
        Some(v3) => {
            let a94 = v3;
            let a95 = v1;
            equal(a94, a95)
        }
    }
}

pub fn f19(v0: Bytes, v1: u64) -> R<bool> {
    let v2: u64 = {
        let a96 = v0.clone();
        length_bytes(a96)
    };
    let a99 = v2;
    let a100 = {
        let a97 = v1;
        let a98 = 2u64;
        nat_add(a97, a98)?
    };
    if nat_lt(a99, a100) {
        Ok(false)
    } else {
        let v3: u64 = {
            let (h101, _) = f21(Fn1::F24(v0.clone(), v2), {
                let a102 = v2;
                let a103 = 1u64;
                nat_add(a102, a103)?
            }, v1)?;
            h101
        };
        Ok(f18(v0, Bytes::lit(&[0x5d, 0x5d]), v3))
    }
}

pub fn f20(v0: Bytes, v1: u64, v2: u64) -> R<bool> {
    let v3: bool = {
        let a104 = v1;
        let a105 = 0u64;
        if nat_eq(a104, a105) {
            true
        } else {
            let a108 = f25(v0.clone(), {
                let a106 = v1;
                let a107 = 1u64;
                nat_sub(a106, a107)
            })?;
            bool_not(a108)
        }
    };
    let v4: bool = {
        let a111 = f25(v0, {
            let a109 = v1;
            let a110 = v2;
            nat_add(a109, a110)?
        })?;
        bool_not(a111)
    };
    if v3 {
        Ok(v4)
    } else {
        Ok(false)
    }
}

pub fn f21(v0: Fn1, p116: u64, p117: u64) -> R<(u64, bool)> {
    let m115 = (p116, p117);
    {
        let mut m115 = m115;
        loop {
            let step = {
                let (v1, v2) = m115;
                let m112 = v1;
                if m112 == 0 {
                    Err::<(u64, u64), R<(u64, bool)>>(Ok((v2, false)))
                } else {
                    let v3 = m112 - 1;
                    let m114 = {
                        let c113: Fn1 = v0.clone();
                        c113.apply(v2)?
                    };
                    match m114 {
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
                Ok(next) => { m115 = next; }
                Err(done) => break done,
            }
        }
    }
}

pub fn f22(v0: Bytes, v1: u64, v2: u64, v3: Bytes, v4: u64) -> R<Option<u64>> {
    if f23(v3, v0, v1, v4)? {
        let a120 = {
            let a118 = v4;
            let a119 = 1u64;
            nat_add(a118, a119)?
        };
        let a121 = v2;
        if nat_lt(a120, a121) {
            Ok(Some({
                let a122 = v4;
                let a123 = 1u64;
                nat_add(a122, a123)?
            }))
        } else {
            Ok(None::<u64>)
        }
    } else {
        Ok(None::<u64>)
    }
}

pub fn f23(v0: Bytes, v1: Bytes, v2: u64, v3: u64) -> R<bool> {
    let m129 = {
        let a126 = v0;
        let a127 = {
            let a124 = v2;
            let a125 = v3;
            nat_add(a124, a125)?
        };
        let a128 = 1u64;
        slice_bytes(a126, a127, a128)
    };
    match m129 {
        None => {
            Ok(false)
        }
        Some(v4) => {
            let m133 = {
                let a130 = v1;
                let a131 = v3;
                let a132 = 1u64;
                slice_bytes(a130, a131, a132)
            };
            match m133 {
                None => {
                    Ok(false)
                }
                Some(v5) => {
                    let a134 = f26(v4)?;
                    let a135 = v5;
                    Ok(equal(a134, a135))
                }
            }
        }
    }
}

pub fn f24(v0: Bytes, v1: u64, v2: u64) -> R<Option<u64>> {
    if f18(v0, Bytes::lit(&[0x5d, 0x5d]), v2) {
        Ok(None::<u64>)
    } else {
        let a138 = {
            let a136 = v2;
            let a137 = 2u64;
            nat_add(a136, a137)?
        };
        let a139 = v1;
        if nat_lt(a138, a139) {
            Ok(Some({
                let a140 = v2;
                let a141 = 1u64;
                nat_add(a140, a141)?
            }))
        } else {
            Ok(None::<u64>)
        }
    }
}

pub fn f25(v0: Bytes, v1: u64) -> R<bool> {
    let m145 = {
        let a142 = v0;
        let a143 = v1;
        let a144 = 1u64;
        slice_bytes(a142, a143, a144)
    };
    match m145 {
        None => {
            Ok(false)
        }
        Some(v2) => {
            f27(v2)
        }
    }
}

pub fn f26(v0: Bytes) -> R<Bytes> {
    if f28(Bytes::lit(&[0x41, 0x42, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x4b, 0x4c, 0x4d, 0x4e, 0x4f, 0x50, 0x51, 0x52, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a]), v0.clone())? {
        let a146 = v0.clone();
        let a147 = Bytes::lit(&[0x41]);
        if equal(a146, a147) {
            Ok(Bytes::lit(&[0x61]))
        } else {
            let a148 = v0.clone();
            let a149 = Bytes::lit(&[0x42]);
            if equal(a148, a149) {
                Ok(Bytes::lit(&[0x62]))
            } else {
                let a150 = v0.clone();
                let a151 = Bytes::lit(&[0x43]);
                if equal(a150, a151) {
                    Ok(Bytes::lit(&[0x63]))
                } else {
                    let a152 = v0.clone();
                    let a153 = Bytes::lit(&[0x44]);
                    if equal(a152, a153) {
                        Ok(Bytes::lit(&[0x64]))
                    } else {
                        let a154 = v0.clone();
                        let a155 = Bytes::lit(&[0x45]);
                        if equal(a154, a155) {
                            Ok(Bytes::lit(&[0x65]))
                        } else {
                            let a156 = v0.clone();
                            let a157 = Bytes::lit(&[0x46]);
                            if equal(a156, a157) {
                                Ok(Bytes::lit(&[0x66]))
                            } else {
                                let a158 = v0.clone();
                                let a159 = Bytes::lit(&[0x47]);
                                if equal(a158, a159) {
                                    Ok(Bytes::lit(&[0x67]))
                                } else {
                                    let a160 = v0.clone();
                                    let a161 = Bytes::lit(&[0x48]);
                                    if equal(a160, a161) {
                                        Ok(Bytes::lit(&[0x68]))
                                    } else {
                                        let a162 = v0.clone();
                                        let a163 = Bytes::lit(&[0x49]);
                                        if equal(a162, a163) {
                                            Ok(Bytes::lit(&[0x69]))
                                        } else {
                                            let a164 = v0.clone();
                                            let a165 = Bytes::lit(&[0x4a]);
                                            if equal(a164, a165) {
                                                Ok(Bytes::lit(&[0x6a]))
                                            } else {
                                                let a166 = v0.clone();
                                                let a167 = Bytes::lit(&[0x4b]);
                                                if equal(a166, a167) {
                                                    Ok(Bytes::lit(&[0x6b]))
                                                } else {
                                                    let a168 = v0.clone();
                                                    let a169 = Bytes::lit(&[0x4c]);
                                                    if equal(a168, a169) {
                                                        Ok(Bytes::lit(&[0x6c]))
                                                    } else {
                                                        let a170 = v0.clone();
                                                        let a171 = Bytes::lit(&[0x4d]);
                                                        if equal(a170, a171) {
                                                            Ok(Bytes::lit(&[0x6d]))
                                                        } else {
                                                            let a172 = v0.clone();
                                                            let a173 = Bytes::lit(&[0x4e]);
                                                            if equal(a172, a173) {
                                                                Ok(Bytes::lit(&[0x6e]))
                                                            } else {
                                                                let a174 = v0.clone();
                                                                let a175 = Bytes::lit(&[0x4f]);
                                                                if equal(a174, a175) {
                                                                    Ok(Bytes::lit(&[0x6f]))
                                                                } else {
                                                                    let a176 = v0.clone();
                                                                    let a177 = Bytes::lit(&[0x50]);
                                                                    if equal(a176, a177) {
                                                                        Ok(Bytes::lit(&[0x70]))
                                                                    } else {
                                                                        let a178 = v0.clone();
                                                                        let a179 = Bytes::lit(&[0x51]);
                                                                        if equal(a178, a179) {
                                                                            Ok(Bytes::lit(&[0x71]))
                                                                        } else {
                                                                            let a180 = v0.clone();
                                                                            let a181 = Bytes::lit(&[0x52]);
                                                                            if equal(a180, a181) {
                                                                                Ok(Bytes::lit(&[0x72]))
                                                                            } else {
                                                                                let a182 = v0.clone();
                                                                                let a183 = Bytes::lit(&[0x53]);
                                                                                if equal(a182, a183) {
                                                                                    Ok(Bytes::lit(&[0x73]))
                                                                                } else {
                                                                                    let a184 = v0.clone();
                                                                                    let a185 = Bytes::lit(&[0x54]);
                                                                                    if equal(a184, a185) {
                                                                                        Ok(Bytes::lit(&[0x74]))
                                                                                    } else {
                                                                                        let a186 = v0.clone();
                                                                                        let a187 = Bytes::lit(&[0x55]);
                                                                                        if equal(a186, a187) {
                                                                                            Ok(Bytes::lit(&[0x75]))
                                                                                        } else {
                                                                                            let a188 = v0.clone();
                                                                                            let a189 = Bytes::lit(&[0x56]);
                                                                                            if equal(a188, a189) {
                                                                                                Ok(Bytes::lit(&[0x76]))
                                                                                            } else {
                                                                                                let a190 = v0.clone();
                                                                                                let a191 = Bytes::lit(&[0x57]);
                                                                                                if equal(a190, a191) {
                                                                                                    Ok(Bytes::lit(&[0x77]))
                                                                                                } else {
                                                                                                    let a192 = v0.clone();
                                                                                                    let a193 = Bytes::lit(&[0x58]);
                                                                                                    if equal(a192, a193) {
                                                                                                        Ok(Bytes::lit(&[0x78]))
                                                                                                    } else {
                                                                                                        let a194 = v0;
                                                                                                        let a195 = Bytes::lit(&[0x59]);
                                                                                                        if equal(a194, a195) {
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

pub fn f27(v0: Bytes) -> R<bool> {
    f28(Bytes::lit(&[0x30, 0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x41, 0x42, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x4b, 0x4c, 0x4d, 0x4e, 0x4f, 0x50, 0x51, 0x52, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x6b, 0x6c, 0x6d, 0x6e, 0x6f, 0x70, 0x71, 0x72, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x5f]), v0)
}

pub fn f28(v0: Bytes, v1: Bytes) -> R<bool> {
    let v2: u64 = {
        let a196 = v0.clone();
        length_bytes(a196)
    };
    let v3: u64 = {
        let a197 = v1.clone();
        length_bytes(a197)
    };
    let a198 = v2;
    let a199 = v3;
    if nat_lt(a198, a199) {
        Ok(false)
    } else {
        let v4: u64 = {
            let (h200, _) = f21(Fn1::F29(v1.clone(), v3, v0.clone(), v2), {
                let a201 = v2;
                let a202 = 1u64;
                nat_add(a201, a202)?
            }, 0u64)?;
            h200
        };
        Ok(f18(v0, v1, v4))
    }
}

pub fn f29(v0: Bytes, v1: u64, v2: Bytes, v3: u64, v4: u64) -> R<Option<u64>> {
    if f18(v2, v0, v4) {
        Ok(None::<u64>)
    } else {
        let a205 = {
            let a203 = v4;
            let a204 = v1;
            nat_add(a203, a204)?
        };
        let a206 = v3;
        if nat_lt(a205, a206) {
            Ok(Some({
                let a207 = v4;
                let a208 = 1u64;
                nat_add(a207, a208)?
            }))
        } else {
            Ok(None::<u64>)
        }
    }
}

pub fn run(p0: Bytes, p1: Adt0) -> R<u64> {
    f0(p0, p1)
}
