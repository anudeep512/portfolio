//! Four unit solids and a line. Everything in the building is one of these, stretched and placed.
use crate::math::V3;
use std::f32::consts::TAU;

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Shape { Box, Round, Cone, Ball, Line }
pub const SHAPES: [Shape; 5] = [Shape::Box, Shape::Round, Shape::Cone, Shape::Ball, Shape::Line];

/// Floats per edge vertex: both ends, both neighbouring normals, side, end, kind.
pub const EDGE: usize = 15;
const HARD: f32 = 0.0; // drawn whenever one of its faces is seen
const SOFT: f32 = 1.0; // drawn only where the solid turns away, as on a cylinder
const ALWAYS: f32 = 2.0;

#[derive(Default)]
pub struct Unit { pub faces: Vec<f32>, pub edges: Vec<f32> }

impl Unit {
    fn face(&mut self, p: &[V3], n: &[V3]) {
        for i in 1..p.len() - 1 {
            for k in [0, i, i + 1] { let (p, n) = (p[k], n[k]); self.faces.extend([p.0, p.1, p.2, n.0, n.1, n.2]) }
        }
    }
    fn edge(&mut self, a: V3, b: V3, n: V3, m: V3, kind: f32) {
        for (side, end) in [(-1.0, 0.0), (1.0, 0.0), (1.0, 1.0), (-1.0, 0.0), (1.0, 1.0), (-1.0, 1.0)] {
            self.edges.extend([a.0, a.1, a.2, b.0, b.1, b.2, n.0, n.1, n.2, m.0, m.1, m.2, side, end, kind]);
        }
    }

    /// Solids are 1 wide and 1 deep round the vertical axis, and stand from 0 to 1.
    pub fn new(shape: Shape) -> Unit {
        let mut u = Unit::default();
        let none = V3(0.0, 0.0, 0.0);
        match shape {
            Shape::Line => u.edge(none, V3(1.0, 0.0, 0.0), none, none, ALWAYS),
            Shape::Box => {
                let corner = |i: usize| V3((i & 1) as f32 - 0.5, (i >> 1 & 1) as f32, (i >> 2 & 1) as f32 - 0.5);
                let normal = |axis: usize, far: bool| {
                    let s = if far { 1.0 } else { -1.0 };
                    [V3(s, 0.0, 0.0), V3(0.0, s, 0.0), V3(0.0, 0.0, s)][axis]
                };
                for axis in 0..3 {
                    let (a, b) = (1 << ((axis + 1) % 3), 1 << ((axis + 2) % 3));
                    for far in [false, true] {
                        let k = (far as usize) << axis;
                        u.face(&[corner(k), corner(k | a), corner(k | a | b), corner(k | b)], &[normal(axis, far); 4]);
                    }
                    for i in [0, a, b, a | b] {
                        u.edge(corner(i), corner(i | 1 << axis), normal((axis + 1) % 3, i & a != 0), normal((axis + 2) % 3, i & b != 0), HARD);
                    }
                }
            }
            Shape::Round | Shape::Cone => {
                const N: usize = 28;
                let top = if shape == Shape::Cone { 0.3 } else { 0.5 };
                let dir = |i: f32| { let (s, c) = (i / N as f32 * TAU).sin_cos(); V3(c, 0.0, s) };
                let (down, up) = (V3(0.0, -1.0, 0.0), V3(0.0, 1.0, 0.0));
                let at = |i: usize, y: f32| dir(i as f32) * if y > 0.0 { top } else { 0.5 } + up * y;
                let slope = |i: f32| (dir(i) + up * (0.5 - top)).norm();
                for i in 0..N {
                    let (n, m) = (slope(i as f32), slope(i as f32 + 1.0));
                    u.face(&[at(i, 0.0), at(i + 1, 0.0), at(i + 1, 1.0), at(i, 1.0)], &[n, m, m, n]);
                    for (y, cap) in [(0.0, down), (1.0, up)] {
                        u.face(&[up * y, at(i, y), at(i + 1, y)], &[cap; 3]);
                        u.edge(at(i, y), at(i + 1, y), cap, slope(i as f32 + 0.5), HARD);
                    }
                    u.edge(at(i, 0.0), at(i, 1.0), slope(i as f32 - 0.5), slope(i as f32 + 0.5), SOFT);
                }
            }
            Shape::Ball => {
                const N: usize = 20;
                const M: usize = 10;
                let dir = |i: f32, j: f32| {
                    let ((s, c), (sj, cj)) = ((i / N as f32 * TAU).sin_cos(), (j / M as f32 * TAU / 2.0).sin_cos());
                    V3(c * sj, -cj, s * sj)
                };
                let mid = V3(0.0, 0.5, 0.0);
                for i in 0..N {
                    for j in 0..M {
                        let (x, y) = (i as f32, j as f32);
                        let q = [dir(x, y), dir(x + 1.0, y), dir(x + 1.0, y + 1.0), dir(x, y + 1.0)];
                        u.face(&q.map(|n| mid + n * 0.5), &q);
                        let here = dir(x + 0.5, y + 0.5);
                        u.edge(mid + q[0] * 0.5, mid + q[1] * 0.5, dir(x + 0.5, y - 0.5), here, SOFT);
                        u.edge(mid + q[0] * 0.5, mid + q[3] * 0.5, dir(x - 0.5, y + 0.5), here, SOFT);
                    }
                }
            }
        }
        u
    }
}
