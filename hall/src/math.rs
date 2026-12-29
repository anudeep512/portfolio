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
    pub fn norm(self) -> V3 { self * (1.0 / self.dot(self).sqrt().max(1e-9)) }
    pub fn mix(self, o: V3, t: f32) -> V3 { self + (o - self) * t }
}

/// Column-major 4x4 matrix that views along `fwd` (scene is y-up, z into the hall, x to the right).
/// `shift` moves the picture's centre in screen units, so the subject can sit beside the text.
pub fn view_proj(eye: V3, fwd: V3, up: V3, focal: f32, aspect: f32, shift: (f32, f32), near: f32, far: f32) -> [f32; 16] {
    let f = fwd.norm();
    let r = up.cross(f).norm();
    let u = f.cross(r);
    let (a, b) = ((far + near) / (far - near), -2.0 * far * near / (far - near));
    let (sx, sy) = (focal / aspect, focal);
    let row = |v: V3, k: f32, s: f32| {
        let w = v * k + f * s;
        [w.0, w.1, w.2, -w.dot(eye)]
    };
    let x = row(r, sx, shift.0);
    let y = row(u, sy, shift.1);
    let z = [f.0 * a, f.1 * a, f.2 * a, -f.dot(eye) * a + b];
    let w = [f.0, f.1, f.2, -f.dot(eye)];
    let mut m = [0.0; 16];
    for c in 0..4 {
        m[c * 4] = x[c];
        m[c * 4 + 1] = y[c];
        m[c * 4 + 2] = z[c];
        m[c * 4 + 3] = w[c];
    }
    m
}

/// Repeatable random number in 0..1 for a given seed.
pub fn rnd(seed: f32) -> f32 {
    let mut n = (seed * 1000.0) as i32 as u32;
    n = (n ^ 61) ^ (n >> 16);
    n = n.wrapping_mul(9);
    n ^= n >> 4;
    n = n.wrapping_mul(0x27d4eb2d);
    n ^= n >> 15;
    (n & 0xffff) as f32 / 65535.0
}
