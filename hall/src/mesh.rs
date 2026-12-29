//! Builds the hall out of individual stones.
use crate::math::{rnd, V3};

/// Floats per vertex: position, normal, texture coordinates, colour.
pub const STRIDE: usize = 11;
pub const FIRE: V3 = V3(-0.35, 1.15, 6.1);

const STONE: V3 = V3(0.27, 0.245, 0.215);
const DARK: V3 = V3(0.15, 0.13, 0.115);
const PAPER: V3 = V3(0.62, 0.56, 0.44);

const HALF: f32 = 1.75; // half the width of an arch opening
const SPRING: f32 = 2.52; // height where the arch starts to curve
const LEAN: f32 = HALF * 0.75; // how far each curve's centre sits past the middle
const RADIUS: f32 = HALF + LEAN;
const RING: f32 = 0.4;

/// Whether most of a stone from `a` to `b` has stones under it.
fn rests(held: &[(f32, f32)], a: f32, b: f32) -> bool {
    held.iter().map(|&(c, d)| (b.min(d) - a.max(c)).max(0.0)).sum::<f32>() > 0.7 * (b - a)
}

pub struct Mesh {
    pub verts: Vec<f32>,
    pub index: Vec<u32>,
    scale: f32,
    origin: V3,
    seed: f32,
}

impl Mesh {
    pub fn new() -> Self { Mesh { verts: vec![], index: vec![], scale: 1.0, origin: V3(0.0, 0.0, 0.0), seed: 1.0 } }

    fn next(&mut self) -> f32 { self.seed += 1.0; rnd(self.seed) }

    fn vert(&mut self, p: V3, n: V3, uv: (f32, f32), c: V3) -> u32 {
        let p = p * self.scale + self.origin;
        let i = (self.verts.len() / STRIDE) as u32;
        self.verts.extend([p.0, p.1, p.2, n.0, n.1, n.2, uv.0, uv.1, c.0, c.1, c.2]);
        i
    }

    /// A stone with softened edges. Corners are ordered by bit: x = 1, y = 2, z = 4.
    fn stone(&mut self, c: [V3; 8], bevel: f32, colour: V3) {
        let tint = 0.72 + 0.56 * self.next();
        let colour = colour * tint;
        let (ou, ov) = (self.next() * 7.0, self.next() * 7.0);
        let mid = c.iter().fold(V3(0.0, 0.0, 0.0), |a, &b| a + b) * 0.125;
        let mut id = [[0u32; 3]; 8];
        for axis in 0..3 {
            let (a, b) = (1 << ((axis + 1) % 3), 1 << ((axis + 2) % 3));
            for side in 0..2 {
                let k = side << axis;
                let q = [k, k | a, k | a | b, k | b];
                let mut n = (c[q[2]] - c[q[0]]).cross(c[q[3]] - c[q[1]]).norm();
                let fc = (c[q[0]] + c[q[1]] + c[q[2]] + c[q[3]]) * 0.25;
                if n.dot(fc - mid) < 0.0 { n = n * -1.0 }
                for i in q {
                    let (ea, eb) = (c[i ^ a] - c[i], c[i ^ b] - c[i]);
                    let step = |e: V3| e.norm() * bevel.min(0.3 * e.dot(e).sqrt());
                    let p = c[i] + step(ea) + step(eb);
                    let uv = match axis { 0 => (p.2, p.1), 1 => (p.0, p.2), _ => (p.0, p.1) };
                    id[i][axis] = self.vert(p, n, (uv.0 + ou, uv.1 + ov), colour);
                }
                self.quad([id[q[0]][axis], id[q[1]][axis], id[q[2]][axis], id[q[3]][axis]]);
            }
        }
        for axis in 0..3 {
            let (a, b) = ((axis + 1) % 3, (axis + 2) % 3);
            for i in 0..8usize {
                if i & (1 << axis) == 0 {
                    let j = i | (1 << axis);
                    self.quad([id[i][a], id[j][a], id[j][b], id[i][b]]);
                }
            }
        }
        for t in id { self.index.extend(t) }
    }

    fn quad(&mut self, q: [u32; 4]) { self.index.extend([q[0], q[1], q[2], q[0], q[2], q[3]]) }

    fn block(&mut self, lo: V3, hi: V3, bevel: f32, colour: V3) {
        self.stone(std::array::from_fn(|i| V3(
            if i & 1 == 0 { lo.0 } else { hi.0 },
            if i & 2 == 0 { lo.1 } else { hi.1 },
            if i & 4 == 0 { lo.2 } else { hi.2 },
        )), bevel, colour)
    }

    /// A turned shape: (radius, height) pairs spun round a vertical axis.
    fn lathe(&mut self, at: V3, profile: &[(f32, f32)], sides: usize, colour: V3) {
        let base = (self.verts.len() / STRIDE) as u32;
        for (k, &(r, y)) in profile.iter().enumerate() {
            let (p, q) = (profile[k.saturating_sub(1)], profile[(k + 1).min(profile.len() - 1)]);
            for s in 0..=sides {
                let a = s as f32 / sides as f32 * std::f32::consts::TAU;
                let (sn, cs) = a.sin_cos();
                let n = V3(cs * (q.1 - p.1), p.0 - q.0, sn * (q.1 - p.1)).norm();
                self.vert(at + V3(cs * r, y, sn * r), n, (a * 0.4, y + r), colour);
            }
        }
        let w = sides as u32 + 1;
        for k in 0..profile.len() as u32 - 1 {
            for s in 0..sides as u32 {
                let i = base + k * w + s;
                self.quad([i, i + 1, i + w + 1, i + w]);
            }
        }
    }

    /// The stones round an opening: straight sides, then two curves meeting in a point.
    fn ring(&mut self, z: f32, depth: f32, keep: &dyn Fn(f32, f32) -> bool) {
        for side in [-1.0f32, 1.0] {
            for k in 0..6 {
                let (y0, y1) = (k as f32 * 0.42, (k + 1) as f32 * 0.42);
                let out = if k % 2 == 0 { RING } else { RING * 0.8 };
                let (a, b) = (side * HALF, side * (HALF + out));
                self.block(V3(a.min(b), y0, z - depth), V3(a.max(b), y1, z + depth), 0.03, STONE);
            }
            let (n, top) = (9, (LEAN / RADIUS).acos());
            for k in 0..n {
                let (t0, t1) = (top * k as f32 / n as f32, top * (k + 1) as f32 / n as f32);
                let at = |r: f32, t: f32| V3(side * (r * t.cos() - LEAN), SPRING + r * t.sin(), 0.0);
                let mut p = [at(RADIUS, t0), at(RADIUS + RING, t0), at(RADIUS, t1), at(RADIUS + RING, t1)];
                if k == n - 1 { p[3] = V3(0.0, SPRING + ((RADIUS + RING).powi(2) - LEAN * LEAN).sqrt(), 0.0) }
                let m = (p[0] + p[3]) * 0.5;
                if !keep(m.0, m.1) { continue }
                let d = depth + 0.03 * self.next();
                self.stone(std::array::from_fn(|i| p[i & 3] + V3(0.0, 0.0, if i & 4 == 0 { z - d } else { z + d })), 0.03, STONE);
            }
        }
    }

    /// A wall across the hall with one arch in it. Its top edge is broken off.
    fn arch_wall(&mut self, id: f32, z: f32) {
        let top = move |x: f32| 5.3 + 1.1 * (id * 2.3).sin() + 0.9 * rnd(id * 9.0 + (x * 1.1).floor()) - 0.12 * x.abs();
        let keep = move |x: f32, y: f32| y < top(x);
        self.ring(z, 0.44, &keep);
        let gap = |y: f32| {
            let r = RADIUS + 0.3;
            if y <= SPRING { HALF + 0.3 } else { ((r * r - (y - SPRING).powi(2)).max(0.0).sqrt() - LEAN).max(0.0) }
        };
        let mut below = [vec![], vec![]];
        for row in 0..17 {
            let (y0, y1) = (row as f32 * 0.42, (row + 1) as f32 * 0.42);
            for side in [-1.0f32, 1.0] {
                let (g0, g1) = (gap(y0), gap(y1));
                let mut x = g0.max(g1);
                let mut first = true;
                let held = &mut below[(side > 0.0) as usize];
                let mut laid = vec![];
                while x < 3.75 {
                    let mut end = x + 0.55 + 0.5 * self.next();
                    if end > 3.4 { end = 3.75 }
                    let (a0, a1) = if first { (g0, g1) } else { (x, x) };
                    // The arch itself carries the first stone of a row.
                    if keep(side * (x + end) * 0.5, y0 + 0.2) && (row == 0 || first && keep(side * x, y0) || rests(held, x, end)) {
                        laid.push((x, end));
                        let d = 0.33 + 0.035 * self.next();
                        self.stone(std::array::from_fn(|i| {
                            let inner = if i & 2 == 0 { a0 } else { a1 };
                            V3(
                                side * if i & 1 == 0 { inner } else { end },
                                if i & 2 == 0 { y0 } else { y1 },
                                if i & 4 == 0 { z - d } else { z + d },
                            )
                        }), 0.022, STONE);
                    }
                    first = false;
                    x = end;
                }
                *held = laid;
            }
        }
        for side in [-1.0, 1.0] {
            let at = V3(side * (HALF + 0.2), 0.0, z - 0.5);
            self.lathe(at, &[(0.3, 0.0), (0.3, 0.12), (0.24, 0.2), (0.2, 0.3), (0.15, 0.38), (0.15, 2.2), (0.2, 2.26), (0.17, 2.32), (0.27, 2.5), (0.29, 2.52), (0.29, 2.62), (0.0, 2.62)], 14, STONE);
        }
    }

    fn side_wall(&mut self, side: f32) {
        let mut held = vec![];
        for row in 0..14 {
            let mut laid = vec![];
            let (y0, y1) = (row as f32 * 0.42, (row + 1) as f32 * 0.42);
            let mut z = 1.6 - 0.4 * (row % 2) as f32;
            while z < 26.0 {
                let end = z + 0.6 + 0.6 * self.next();
                let zc = (z + end) * 0.5;
                let bay = (zc * 0.8).floor();
                let height = 1.7 + 1.5 * rnd(bay + side * 40.0 + 80.0) + ((zc - 3.0) * 0.6).clamp(-0.6, 1.1);
                if y0 + 0.2 < height && (row == 0 || rests(&held, z, end)) {
                    laid.push((z, end));
                    let d = 0.03 * self.next();
                    let (a, b) = (side * (3.42 - d), side * 3.95);
                    self.block(V3(a.min(b), y0, z), V3(a.max(b), y1, end), 0.022, STONE);
                }
                z = end;
            }
            held = laid;
        }
    }

    fn floor(&mut self) {
        for row in 0..24 {
            let (z0, z1) = (-1.2 + row as f32 * 1.2, -1.2 + (row + 1) as f32 * 1.2);
            let mut x = -5.6 - 0.7 * self.next();
            while x < 5.6 {
                let end = x + 0.95 + 0.7 * self.next();
                let mut tilt = [0.0f32; 4];
                let base = 0.03 * self.next();
                for t in &mut tilt { *t = 0.022 * self.next() - base }
                self.stone(std::array::from_fn(|i| V3(
                    if i & 1 == 0 { x } else { end },
                    if i & 2 == 0 { -0.3 } else { tilt[(i & 1) | (i >> 1 & 2)] },
                    if i & 4 == 0 { z0 } else { z1 },
                )), 0.03, STONE * 0.92);
                x = end;
            }
        }
    }

    /// A stone turned about the vertical axis, for rubble and furniture.
    fn turned(&mut self, at: V3, half: V3, yaw: f32, pitch: f32, bevel: f32, colour: V3) {
        let ((sy, cy), (sp, cp)) = (yaw.sin_cos(), pitch.sin_cos());
        self.stone(std::array::from_fn(|i| {
            let s = |b: usize, v: f32| if i & b == 0 { -v } else { v };
            let (x, y, z) = (s(1, half.0), s(2, half.1), s(4, half.2));
            let (y, z) = (y * cp - z * sp, y * sp + z * cp);
            at + V3(x * cy + z * sy, y, z * cy - x * sy)
        }), bevel, colour)
    }
}

pub fn hall() -> Mesh {
    let mut m = Mesh::new();
    m.floor();
    for id in 2..8 { m.arch_wall(id as f32, id as f32 * 3.6) }
    m.side_wall(-1.0);
    m.side_wall(1.0);

    // The fire bowl.
    m.lathe(V3(FIRE.0, 0.0, FIRE.2), &[
        (0.25, 0.0), (0.24, 0.06), (0.15, 0.16), (0.11, 0.28), (0.13, 0.36), (0.25, 0.42), (0.35, 0.53), (0.41, 0.7),
        (0.42, 0.74), (0.38, 0.75), (0.35, 0.7), (0.28, 0.6), (0.0, 0.56),
    ], 40, DARK);

    // Fallen stones, kept off the path and away from the furniture.
    for k in 0..16 {
        let f = k as f32;
        let side = if k % 2 == 0 { -1.0 } else { 1.0 };
        let s = 0.12 + 0.16 * rnd(f + 300.0);
        let at = V3(side * (2.35 + 0.75 * rnd(f + 320.0)), s * 0.7, 3.2 + 1.25 * f + 0.5 * rnd(f + 340.0));
        if (at - V3(2.35, 0.2, 5.6)).dot(at - V3(2.35, 0.2, 5.6)) < 0.8 || (at.2 - at.2.div_euclid(3.6) * 3.6 - 0.0).abs() < 0.2 { continue }
        m.turned(at, V3(s * 1.3, s * 0.8, s), rnd(f + 360.0) * 3.0, 0.12 * rnd(f + 380.0), 0.03, STONE);
    }

    // Projects: a plinth holding a small carving of this hall's own arch.
    let p = V3(2.35, 0.0, 5.6);
    m.block(p + V3(-0.42, 0.0, -0.36), p + V3(0.42, 0.16, 0.36), 0.03, STONE);
    m.block(p + V3(-0.33, 0.16, -0.27), p + V3(0.33, 0.86, 0.27), 0.025, STONE);
    m.block(p + V3(-0.4, 0.86, -0.34), p + V3(0.4, 1.0, 0.34), 0.03, STONE);
    m.scale = 0.125;
    m.origin = p + V3(0.0, 1.0, 0.0);
    m.block(V3(-2.5, 0.0, -0.9), V3(2.5, 0.35, 0.9), 0.06, STONE * 1.25);
    m.origin = p + V3(0.0, 1.0 + 0.35 * 0.125, 0.0);
    m.ring(0.0, 0.5, &|_, _| true);
    m.scale = 1.0;
    m.origin = V3(0.0, 0.0, 0.0);

    // Blog: a reading desk with an open book.
    let d = V3(1.6, 0.0, 9.0);
    m.lathe(d, &[(0.3, 0.0), (0.3, 0.08), (0.2, 0.16), (0.09, 0.26), (0.08, 0.9), (0.12, 0.98), (0.0, 1.0)], 20, DARK);
    m.turned(d + V3(0.0, 1.06, 0.0), V3(0.44, 0.035, 0.32), 0.35, -0.5, 0.012, DARK);
    for s in [-1.0f32, 1.0] {
        let (sn, cs) = 0.35f32.sin_cos();
        m.turned(d + V3(s * 0.17 * cs, 1.125, -0.03 - s * 0.17 * sn), V3(0.165, 0.022, 0.23), 0.35, -0.5, 0.012, PAPER);
    }
    m
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hall_is_sound() {
        let m = hall();
        let n = m.verts.len() / STRIDE;
        assert!(m.verts.iter().all(|v| v.is_finite()));
        assert!(m.index.iter().all(|&i| (i as usize) < n));
        for v in m.verts.chunks(STRIDE) {
            let l = V3(v[3], v[4], v[5]);
            assert!((l.dot(l) - 1.0).abs() < 0.01, "normal not unit length: {l:?}");
        }
        // Small enough for a phone to build on arrival.
        assert!(n < 120_000, "{n} vertices");
        println!("{n} vertices, {} triangles", m.index.len() / 3);
    }
}
