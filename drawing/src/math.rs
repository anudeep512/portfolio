use std::ops::{Add, Mul, Sub};

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct V3(pub f32, pub f32, pub f32);

impl Add for V3 { type Output = V3; fn add(self, o: V3) -> V3 { V3(self.0 + o.0, self.1 + o.1, self.2 + o.2) } }
impl Sub for V3 { type Output = V3; fn sub(self, o: V3) -> V3 { V3(self.0 - o.0, self.1 - o.1, self.2 - o.2) } }
impl Mul<f32> for V3 { type Output = V3; fn mul(self, k: f32) -> V3 { V3(self.0 * k, self.1 * k, self.2 * k) } }

impl V3 {
    pub fn dot(self, o: V3) -> f32 { self.0 * o.0 + self.1 * o.1 + self.2 * o.2 }
    pub fn cross(self, o: V3) -> V3 {
        V3(self.1 * o.2 - self.2 * o.1, self.2 * o.0 - self.0 * o.2, self.0 * o.1 - self.1 * o.0)
    }
    pub fn len(self) -> f32 { self.dot(self).sqrt() }
    pub fn norm(self) -> V3 { self * (1.0 / self.len().max(1e-9)) }
}

pub fn mix(a: f32, b: f32, t: f32) -> f32 { a + (b - a) * t }

/// A direction to look from: right, up and towards the viewer.
#[derive(Clone, Copy)]
pub struct Basis { pub right: V3, pub up: V3, pub back: V3 }

impl Basis {
    pub fn facing(back: V3) -> Basis {
        let back = back.norm();
        let right = V3(0.0, 1.0, 0.0).cross(back).norm();
        Basis { right, up: back.cross(right), back }
    }

    /// Column-major parallel projection, as in an axonometric drawing: nothing shrinks with distance.
    /// `target` lands on `centre`; `sx` and `sy` are screen units per metre; `deep` is half the depth range.
    pub fn parallel(self, target: V3, centre: (f32, f32), sx: f32, sy: f32, deep: f32) -> [f32; 16] {
        let row = |v: V3, k: f32, c: f32| [v.0 * k, v.1 * k, v.2 * k, c - v.dot(target) * k];
        let rows = [row(self.right, sx, centre.0), row(self.up, sy, centre.1), row(self.back, -1.0 / deep, 0.0), [0.0, 0.0, 0.0, 1.0]];
        std::array::from_fn(|i| rows[i % 4][i / 4])
    }
}

/// Repeatable random number in 0..1 for a given seed.
pub fn rnd(seed: u32) -> f32 {
    let mut n = seed.wrapping_mul(7919);
    n = (n ^ 61) ^ (n >> 16);
    n = n.wrapping_mul(9);
    n ^= n >> 4;
    n = n.wrapping_mul(0x27d4eb2d);
    n ^= n >> 15;
    (n & 0xffff) as f32 / 65535.0
}
