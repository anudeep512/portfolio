//! Furnishes the building. Metres, y up; each floor's own surface is at y = 0.
use crate::{math::{rnd, V3}, shapes::Shape};
use Shape::*;

/// Floors from the top down, in the order of the menu.
pub const ABOUT: usize = 0;
pub const PROJECTS: usize = 1;
pub const WORK: usize = 2;
pub const BLOG: usize = 3;
/// Things that belong to no floor and never move with one.
pub const FREE: usize = 4;

pub const HALF: (f32, f32) = (5.0, 3.5);
pub const WALL: f32 = 2.6;
pub const SLAB: f32 = 0.35;
const THICK: f32 = 0.25;

/// Floats per solid: three axes and a position, each with one spare number.
pub const STRIDE: usize = 16;

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Tone { Paper = 0, Ink = 1, Red = 2, Grey = 3, Dark = 4 }
use Tone::*;

#[derive(Clone, Copy)]
struct Frame { at: V3, turn: f32, scale: f32 }

pub struct Set {
    pub solids: Vec<(Shape, [f32; STRIDE])>,
    pub floor: usize,
    frame: Frame,
    pen: f32,
}

impl Set {
    pub fn new() -> Set { Set { solids: vec![], floor: FREE, frame: Frame { at: V3(0.0, 0.0, 0.0), turn: 0.0, scale: 1.0 }, pen: 1.0 } }

    /// Work in a smaller space placed inside the current one.
    fn within(&mut self, at: V3, turn: f32, scale: f32, build: impl FnOnce(&mut Set)) {
        let old = self.frame;
        self.frame = Frame { at: self.point(at), turn: old.turn + turn, scale: old.scale * scale };
        build(self);
        self.frame = old;
    }
    fn pen(&mut self, pen: f32, build: impl FnOnce(&mut Set)) {
        let old = std::mem::replace(&mut self.pen, pen);
        build(self);
        self.pen = old;
    }
    fn arrow(&self, v: V3) -> V3 {
        let (s, c) = self.frame.turn.sin_cos();
        V3(v.0 * c + v.2 * s, v.1, v.2 * c - v.0 * s) * self.frame.scale
    }
    fn point(&self, p: V3) -> V3 { self.arrow(p) + self.frame.at }

    fn put(&mut self, shape: Shape, [x, y, z]: [V3; 3], at: V3, tone: Tone, dash: f32) {
        let (x, y, z, p) = (self.arrow(x), self.arrow(y), self.arrow(z), self.point(at));
        self.solids.push((shape, [
            x.0, x.1, x.2, tone as i32 as f32, y.0, y.1, y.2, self.pen,
            z.0, z.1, z.2, self.floor as f32, p.0, p.1, p.2, dash * self.frame.scale,
        ]));
    }
    /// An upright solid. `at` is the middle of its base, `size` its width, height and depth.
    pub fn solid(&mut self, shape: Shape, at: V3, size: V3, tone: Tone) {
        self.put(shape, [V3(size.0, 0.0, 0.0), V3(0.0, size.1, 0.0), V3(0.0, 0.0, size.2)], at, tone, 0.0)
    }
    /// A box between two corners.
    fn span(&mut self, a: V3, b: V3, tone: Tone) {
        self.solid(Box, V3((a.0 + b.0) / 2.0, a.1, (a.2 + b.2) / 2.0), b - a, tone)
    }
    /// A round bar from `a` to `b`.
    fn bar(&mut self, a: V3, b: V3, wide: f32, tone: Tone) {
        let y = b - a;
        let x = if y.0.abs() + y.2.abs() < 1e-4 { V3(1.0, 0.0, 0.0) } else { V3(0.0, 1.0, 0.0).cross(y).norm() };
        self.put(Round, [x * wide, y, x.cross(y).norm() * wide], a, tone, 0.0)
    }
    pub fn line(&mut self, a: V3, b: V3, dash: f32) {
        let none = V3(0.0, 0.0, 0.0);
        self.put(Line, [b - a, none, none], a, Ink, dash)
    }
    fn path(&mut self, points: &[V3]) { for p in points.windows(2) { self.line(p[0], p[1], 0.0) } }

    /// A wall along x from 0 to `len`, `THICK` deep, cut through at its top. Openings are (left, right, sill, head).
    fn wall(&mut self, len: f32, high: f32, openings: &[(f32, f32, f32, f32)]) {
        let back = -THICK;
        self.pen(0.0, |s| {
            let mut x = 0.0;
            for &(a, b, sill, head) in openings {
                s.span(V3(x, 0.0, back), V3(a, high, 0.0), Paper);
                if sill > 0.0 { s.span(V3(a, 0.0, back), V3(b, sill, 0.0), Paper) }
                if head < high { s.span(V3(a, head, back), V3(b, high, 0.0), Paper) }
                x = b;
            }
            s.span(V3(x, 0.0, back), V3(len, high, 0.0), Paper);
            s.span(V3(0.0, high, back), V3(len, high + 0.03, 0.0), Ink);
        });
        self.pen(0.9, |s| {
            for z in [back, 0.0] {
                s.path(&[V3(0.0, high, z), V3(0.0, 0.0, z), V3(len, 0.0, z), V3(len, high, z)]);
                for &(a, b, sill, head) in openings {
                    s.path(&[V3(a, sill, z), V3(b, sill, z), V3(b, head, z), V3(a, head, z), V3(a, sill, z)]);
                }
            }
            for &(a, b, sill, head) in openings {
                for (x, y) in [(a, sill), (b, sill), (a, head), (b, head)] { s.line(V3(x, y, back), V3(x, y, 0.0), 0.0) }
            }
        });
        self.pen(0.6, |s| for &(a, b, sill, head) in openings {
            if sill <= 0.0 { continue }
            let panes = ((b - a) / 0.75).round().max(1.0);
            for k in 1..panes as i32 {
                let x = a + (b - a) * k as f32 / panes;
                s.span(V3(x - 0.02, sill, back * 0.6), V3(x + 0.02, head, back * 0.4), Paper);
            }
            s.span(V3(a - 0.05, sill - 0.05, -0.02), V3(b + 0.05, sill, 0.08), Paper);
        });
    }

    /// Slab, two standing walls, and the stubs of the two that are cut away.
    fn shell(&mut self, back: &[(f32, f32, f32, f32)], left: &[(f32, f32, f32, f32)], door: Option<(f32, f32)>) {
        let (w, d) = HALF;
        self.pen(1.2, |s| s.span(V3(-w, -SLAB, -d), V3(w, 0.0, d), Paper));
        self.within(V3(-w, 0.0, -d + THICK), 0.0, 1.0, |s| s.wall(2.0 * w, WALL, back));
        self.within(V3(-w + THICK, 0.0, d), std::f32::consts::FRAC_PI_2, 1.0, |s| s.wall(2.0 * d - THICK, WALL, left));
        let (a, b) = door.unwrap_or((w, w));
        self.pen(0.0, |s| {
            s.span(V3(-w + THICK, 0.0, d - THICK), V3(a, 0.1, d), Ink);
            if b < w { s.span(V3(b, 0.0, d - THICK), V3(w, 0.1, d), Ink) }
            s.span(V3(w - THICK, 0.0, -d + THICK), V3(w, 0.1, d - THICK), Ink);
        });
    }

    /// Stairs up to the next floor, against the left wall.
    fn stairs(&mut self) {
        const N: i32 = 13;
        let rise = (WALL + SLAB) / N as f32;
        self.pen(0.7, |s| for k in 0..N - 1 {
            let z = 2.95 - k as f32 * 0.3;
            s.span(V3(-4.75, 0.0, z - 0.3), V3(-3.85, rise * (k + 1) as f32, z), Paper);
        });
        self.pen(0.8, |s| {
            let at = |k: f32| V3(-3.88, rise * k, 2.95 - (k - 0.5) * 0.3);
            let up = V3(0.0, 0.85, 0.0);
            for k in [1.0, 4.0, 7.0, 10.0] { s.bar(at(k), at(k) + up, 0.03, Dark) }
            s.bar(at(1.0) + up, at(10.0) + up, 0.045, Dark);
        });
    }

    fn table(&mut self, at: V3, size: V3) {
        let (w, h, d) = (size.0 / 2.0 - 0.06, size.1, size.2 / 2.0 - 0.06);
        for (x, z) in [(-w, -d), (w, -d), (-w, d), (w, d)] { self.solid(Box, at + V3(x, 0.0, z), V3(0.06, h, 0.06), Paper) }
        self.solid(Box, at + V3(0.0, h, 0.0), V3(size.0, 0.06, size.2), Paper);
    }
    fn chair(&mut self, at: V3, turn: f32) {
        self.within(at, turn, 1.0, |s| {
            for (x, z) in [(-0.2, -0.2), (0.2, -0.2), (-0.2, 0.2), (0.2, 0.2)] { s.solid(Box, V3(x, 0.0, z), V3(0.04, 0.44, 0.04), Paper) }
            s.solid(Box, V3(0.0, 0.44, 0.0), V3(0.46, 0.05, 0.46), Paper);
            s.solid(Box, V3(0.0, 0.62, 0.21), V3(0.46, 0.34, 0.04), Paper);
            for x in [-0.2, 0.2] { s.solid(Box, V3(x, 0.49, 0.21), V3(0.04, 0.14, 0.04), Paper) }
        })
    }
    /// A screen on a stand, showing lines of text towards +z.
    fn screen(&mut self, at: V3, turn: f32, wide: f32, rows: u32) {
        self.within(at, turn, 1.0, |s| {
            let high = wide * 0.58;
            s.solid(Box, V3(0.0, 0.0, 0.0), V3(0.26, 0.02, 0.2), Paper);
            s.solid(Box, V3(0.0, 0.0, -0.03), V3(0.05, 0.25, 0.03), Paper);
            s.solid(Box, V3(0.0, 0.14, 0.0), V3(wide, high, 0.05), Paper);
            s.pen(0.0, |s| {
                s.solid(Box, V3(0.0, 0.17, 0.01), V3(wide - 0.06, high - 0.06, 0.045), Dark);
                for k in 0..rows {
                    let (step, from) = ((high - 0.14) / rows as f32, 0.04 * (k * 5 % 3) as f32);
                    let len = (wide - 0.3) * (0.3 + 0.7 * rnd(k + rows * 31));
                    let y = 0.14 + high - 0.1 - step * (k + 1) as f32;
                    s.solid(Box, V3(-wide / 2.0 + 0.09 + from + len / 2.0, y, 0.02), V3(len, step * 0.45, 0.032), if k == rows / 2 { Red } else { Paper });
                }
            });
        })
    }
    /// A shelf unit facing +z with its left end at the origin.
    fn shelves(&mut self, at: V3, turn: f32, size: V3, boards: u32) {
        self.within(at, turn, 1.0, |s| {
            let (w, h, d) = (size.0, size.1, size.2);
            s.span(V3(0.0, 0.0, 0.0), V3(w, h, 0.03), Paper);
            for x in [0.0, w - 0.04] { s.span(V3(x, 0.0, 0.03), V3(x + 0.04, h, d), Paper) }
            for k in 0..=boards {
                let y = (h - 0.04) * k as f32 / boards as f32;
                s.span(V3(0.04, y, 0.03), V3(w - 0.04, y + 0.04, d), Paper);
            }
        })
    }
    fn books(&mut self, at: V3, turn: f32, wide: f32, seed: u32) {
        self.within(at, turn, 1.0, |s| s.pen(0.5, |s| {
            let (mut x, mut k) = (0.0, seed);
            while x < wide {
                let w = 0.035 + 0.045 * rnd(k);
                s.span(V3(x, 0.0, 0.05), V3(x + w, 0.22 + 0.12 * rnd(k + 500), 0.24), if rnd(k + 900) > 0.78 { Dark } else { Paper });
                x += w;
                k += 1;
            }
        }))
    }
    fn lamp(&mut self, at: V3) {
        self.solid(Round, at, V3(0.16, 0.02, 0.16), Dark);
        self.bar(at, at + V3(-0.08, 0.36, 0.0), 0.018, Dark);
        self.bar(at + V3(-0.08, 0.36, 0.0), at + V3(0.14, 0.46, 0.0), 0.018, Dark);
        self.solid(Cone, at + V3(0.14, 0.38, 0.0), V3(0.18, 0.1, 0.18), Paper);
    }
    fn plant(&mut self, at: V3) {
        self.solid(Round, at, V3(0.34, 0.34, 0.34), Paper);
        for k in 0..7 {
            let (s, c) = (k as f32 * 2.4).sin_cos();
            let top = at + V3(c * 0.22, 0.75 + 0.08 * (k % 3) as f32, s * 0.22);
            self.bar(at + V3(0.0, 0.3, 0.0), top, 0.015, Dark);
            self.solid(Ball, top - V3(0.0, 0.08, 0.0), V3(0.2, 0.24, 0.2), Paper);
        }
    }
    fn tree(&mut self, at: V3, size: f32) {
        self.within(at, 0.0, size, |s| {
            s.bar(V3(0.0, 0.0, 0.0), V3(0.0, 1.2, 0.0), 0.07, Dark);
            s.solid(Ball, V3(0.0, 0.8, 0.0), V3(1.25, 1.35, 1.25), Paper);
            s.solid(Ball, V3(0.3, 0.75, 0.32), V3(0.75, 0.75, 0.75), Paper);
        })
    }
    /// The peg figure from an architect's model, for scale.
    fn person(&mut self, at: V3) {
        self.solid(Cone, at, V3(0.42, 1.36, 0.34), Paper);
        self.solid(Ball, at + V3(0.0, 1.38, 0.0), V3(0.25, 0.28, 0.25), Paper);
    }

    // ---- The four floors ----

    /// About: a studio with a desk, a game on the television, and a search graph on the board.
    fn studio(&mut self) {
        self.shell(&[(3.0, 6.0, 0.95, 2.15)], &[(3.9, 5.6, 0.95, 2.15)], None);
        // The stairs arrive here through an opening with a rail round it.
        self.pen(0.7, |s| {
            s.span(V3(-4.75, 0.004, -0.65), V3(-3.85, 0.006, 2.95), Dark);
            for k in 0..5 { s.span(V3(-4.75, 0.0, -0.65 + 0.3 * k as f32), V3(-3.85, 0.012 - 0.001 * k as f32, -0.4 + 0.3 * k as f32), Grey) }
            let rail = |s: &mut Set, a: V3, b: V3, n: i32| {
                let up = V3(0.0, 0.9, 0.0);
                for k in 0..=n { let p = a + (b - a) * (k as f32 / n as f32); s.bar(p, p + up, 0.03, Dark) }
                s.bar(a + up, b + up, 0.045, Dark);
            };
            rail(s, V3(-3.8, 0.0, -0.6), V3(-3.8, 0.0, 3.0), 6);
            rail(s, V3(-4.7, 0.0, 3.0), V3(-3.8, 0.0, 3.0), 2);
        });
        // Desk
        self.table(V3(0.0, 0.0, -2.65), V3(2.3, 0.72, 0.85));
        self.screen(V3(-0.42, 0.78, -2.8), 0.12, 0.82, 9);
        self.screen(V3(0.5, 0.78, -2.8), -0.12, 0.82, 6);
        self.solid(Box, V3(0.0, 0.78, -2.42), V3(0.5, 0.025, 0.17), Paper);
        self.solid(Box, V3(0.4, 0.78, -2.42), V3(0.07, 0.03, 0.1), Dark);
        self.solid(Round, V3(-0.85, 0.78, -2.45), V3(0.09, 0.11, 0.09), Paper);
        self.lamp(V3(1.0, 0.78, -2.75));
        self.solid(Box, V3(0.85, 0.02, -2.75), V3(0.24, 0.5, 0.5), Paper);
        self.chair(V3(0.05, 0.0, -1.75), 0.25);
        // A graph being searched, drawn on the board
        self.within(V3(-3.55, 0.8, -3.25), 0.0, 1.0, |s| {
            s.span(V3(-0.1, 0.0, 0.0), V3(1.35, 1.3, 0.05), Paper);
            let at = [(0.1, 0.2), (0.3, 0.75), (0.45, 0.35), (0.7, 1.05), (0.75, 0.6), (0.95, 0.22), (1.15, 0.8), (0.18, 1.08)];
            let p = |k: usize| V3(at[k].0, at[k].1, 0.06);
            for (a, b) in [(0, 1), (0, 2), (1, 2), (1, 3), (1, 7), (2, 5), (3, 7), (3, 4), (4, 5), (2, 4), (3, 6), (4, 6)] { s.line(p(a), p(b), 0.0) }
            for k in 0..8 { s.solid(Ball, p(k) - V3(0.0, 0.05, 0.0), V3(0.1, 0.1, 0.03), if [0, 2, 4, 6].contains(&k) { Red } else { Paper }) }
            for (a, b) in [(0, 2), (2, 4), (4, 6)] { s.pen(0.0, |s| s.bar(p(a), p(b), 0.028, Red)) }
        });
        // Bookshelf
        self.shelves(V3(2.75, 0.0, -3.24), 0.0, V3(1.8, 2.1, 0.32), 5);
        for (k, len) in [1.5, 1.1, 1.6, 0.8, 1.3].into_iter().enumerate() {
            self.books(V3(2.82, 0.04 + 0.412 * k as f32, -3.24), 0.0, len, 40 + 60 * k as u32);
        }
        // Television, console and sofa
        self.pen(0.6, |s| {
            s.span(V3(-2.2, 0.0, -0.3), V3(2.2, 0.015, 2.7), Grey);
            s.span(V3(-2.05, 0.0, -0.15), V3(2.05, 0.02, 2.55), Paper);
        });
        self.within(V3(-2.45, 0.0, 1.2), std::f32::consts::FRAC_PI_2, 1.0, |s| {
            s.solid(Box, V3(0.0, 0.06, 0.0), V3(1.9, 0.36, 0.42), Paper);
            s.pen(0.5, |s| for x in [-0.32, 0.32] { s.line(V3(x, 0.06, 0.212), V3(x, 0.42, 0.212), 0.0) });
            s.solid(Box, V3(0.0, 0.42, 0.0), V3(0.4, 0.04, 0.2), Paper);
            s.solid(Box, V3(0.0, 0.5, -0.02), V3(1.5, 0.86, 0.06), Paper);
            s.solid(Box, V3(0.72, 0.42, 0.05), V3(0.26, 0.07, 0.24), Dark);
            // A platform game
            s.pen(0.0, |s| {
                s.solid(Box, V3(0.0, 0.54, 0.0), V3(1.42, 0.78, 0.04), Dark);
                for (x, y, w) in [(-0.5, 0.6, 0.36), (-0.05, 0.72, 0.28), (0.38, 0.88, 0.3), (0.55, 0.62, 0.2)] { s.solid(Box, V3(x, y, 0.01), V3(w, 0.05, 0.04), Paper) }
            });
        });
        self.within(V3(1.55, 0.0, 1.2), -std::f32::consts::FRAC_PI_2, 1.0, |s| {
            s.solid(Box, V3(0.0, 0.08, 0.0), V3(2.0, 0.3, 0.85), Paper);
            s.solid(Box, V3(0.0, 0.38, -0.33), V3(2.0, 0.42, 0.2), Paper);
            for x in [-1.08, 1.08] { s.solid(Box, V3(x, 0.08, 0.0), V3(0.18, 0.5, 0.85), Paper) }
            for x in [-0.49, 0.49] { s.solid(Box, V3(x, 0.38, 0.08), V3(0.95, 0.13, 0.66), Paper) }
        });
        self.table(V3(-0.35, 0.0, 1.2), V3(0.6, 0.32, 1.1));
        self.within(V3(-0.3, 0.38, 1.0), 1.2, 1.0, |s| {
            s.solid(Box, V3(0.0, 0.0, 0.0), V3(0.22, 0.04, 0.09), Dark);
            for x in [-0.1, 0.1] { s.solid(Box, V3(x, 0.0, 0.05), V3(0.05, 0.04, 0.12), Dark) }
        });
        self.plant(V3(4.3, 0.0, 2.75));
        self.plant(V3(4.35, 0.0, -1.9));
    }

    /// Projects: a workshop with one exhibit for each of the main projects.
    fn workshop(&mut self) {
        self.shell(&[(6.8, 9.2, 0.95, 2.15)], &[], None);
        self.stairs();
        // LocalGlasses: a pair of glasses and the phone that runs the agent
        self.within(V3(-1.3, 0.0, 1.75), 0.35, 1.0, |s| {
            s.solid(Box, V3(0.15, 0.0, 0.0), V3(2.5, 0.75, 1.35), Paper);
            s.within(V3(-0.2, 1.02, 0.35), 0.0, 1.0, |s| {
                for side in [-1.0f32, 1.0] {
                    let p = |k: i32| { let (y, x) = (k as f32 / 16.0 * std::f32::consts::TAU).sin_cos(); V3(side * 0.36 + x.signum() * x.abs().powf(0.7) * 0.29, y.signum() * y.abs().powf(0.7) * 0.21, 0.0) };
                    s.pen(0.0, |s| for k in 0..16 { s.bar(p(k), p(k + 1), 0.07, Dark); s.solid(Ball, p(k) - V3(0.0, 0.035, 0.0), V3(0.07, 0.07, 0.07), Dark) });
                    s.bar(V3(side * 0.65, 0.12, 0.0), V3(side * 0.68, 0.12, -0.75), 0.05, Dark);
                    s.bar(V3(side * 0.68, 0.12, -0.75), V3(side * 0.67, -0.1, -0.98), 0.05, Dark);
                }
                s.bar(V3(-0.1, 0.07, 0.0), V3(0.1, 0.07, 0.0), 0.06, Dark);
                s.solid(Ball, V3(-0.62, 0.13, 0.03), V3(0.07, 0.07, 0.05), Red);
            });
            s.within(V3(1.0, 0.75, 0.0), -0.2, 1.0, |s| {
                s.solid(Box, V3(0.0, 0.0, -0.06), V3(0.3, 0.05, 0.3), Paper);
                s.solid(Box, V3(0.0, 0.05, 0.0), V3(0.44, 0.88, 0.05), Paper);
                s.pen(0.0, |s| {
                    s.solid(Box, V3(0.0, 0.09, 0.01), V3(0.39, 0.8, 0.045), Dark);
                    for (x, y, w) in [(-0.05, 0.72, 0.22), (0.05, 0.6, 0.2), (-0.04, 0.48, 0.24)] { s.solid(Box, V3(x, y, 0.015), V3(w, 0.07, 0.042), Paper) }
                    s.solid(Box, V3(0.0, 0.16, 0.015), V3(0.3, 0.1, 0.042), Red);
                });
            });
        });
        // Text style transfer: noise settling into a line of text in four steps
        self.within(V3(1.75, 0.0, -1.55), 0.0, 1.0, |s| {
            s.table(V3(0.0, 0.0, 0.0), V3(3.0, 0.7, 1.0));
            s.pen(0.6, |s| for step in 0..4u32 {
                let loose = (3 - step) as f32 / 3.0;
                for k in 0..12u32 {
                    let r = |n: u32| (rnd(step * 100 + k * 7 + n) - 0.5) * loose;
                    let (col, row) = ((k % 3) as f32, (k / 3) as f32);
                    let at = V3(-1.12 + step as f32 * 0.74 + (col - 1.0) * 0.17 + r(1) * 0.22, 0.76 + (r(2) + 0.5 * loose) * 0.5, (row - 1.5) * 0.2 + r(3) * 0.25);
                    s.within(at, r(4) * 3.0, 1.0, |s| s.solid(Box, V3(0.0, 0.0, 0.0), V3(0.13, 0.06, 0.14), if k == 7 { Red } else { Paper }));
                }
            });
        });
        // PhotoN: prints on the wall and an album table with one locked drawer
        self.pen(0.7, |s| {
            for (k, (x, y, w, h)) in [(-3.4, 1.35, 0.8, 0.6), (-3.4, 0.65, 0.5, 0.6), (-2.8, 0.65, 0.75, 0.6), (-2.5, 1.35, 0.5, 0.8), (-1.9, 1.35, 0.9, 0.55), (-1.95, 0.65, 0.6, 0.6), (-1.25, 0.65, 0.5, 0.6), (-0.9, 1.35, 0.55, 0.8), (-0.25, 1.35, 0.9, 0.6), (-0.65, 0.65, 0.8, 0.6)].into_iter().enumerate() {
                s.span(V3(x, y, -3.25), V3(x + w, y + h, -3.21), Paper);
                s.span(V3(x + 0.06, y + 0.06, -3.21), V3(x + w - 0.06, y + h - 0.06, -3.205), if k % 4 == 2 { Dark } else { Grey });
                if k % 4 != 2 { s.path(&[V3(x + 0.06, y + 0.12, -3.2), V3(x + w * 0.35, y + h * 0.6, -3.2), V3(x + w * 0.55, y + h * 0.35, -3.2), V3(x + w * 0.72, y + h * 0.5, -3.2), V3(x + w - 0.06, y + 0.15, -3.2)]) }
            }
        });
        // ConcurrX: one task split over four tracks, then joined
        self.within(V3(-1.75, 0.0, -1.2), 0.0, 1.0, |s| {
            s.solid(Box, V3(0.0, 0.0, 0.0), V3(3.0, 0.6, 1.3), Paper);
            s.pen(0.7, |s| {
                for k in 0..4 { s.solid(Box, V3(0.0, 0.6, TRACKS[k]), V3(1.9, 0.05, 0.2), Grey) }
                for x in [-1.1, 1.1] { s.solid(Box, V3(x, 0.6, 0.0), V3(0.3, 0.32, 1.1), Paper) }
                for x in [-1.4, 1.35] { s.solid(Box, V3(x, 0.6, 0.0), V3(0.25, 0.05, 0.2), Grey) }
            });
        });
        // This site: the building again, small
        self.within(V3(3.3, 0.0, 1.7), 0.0, 1.0, |s| {
            s.solid(Box, V3(0.0, 0.0, 0.0), V3(1.6, 0.7, 1.3), Paper);
            s.pen(0.5, |s| for k in 0..4 {
                s.within(V3(0.0, 0.74 + 0.36 * k as f32, 0.0), 0.0, 0.105, |s| {
                    let (w, d) = HALF;
                    s.span(V3(-w, -SLAB, -d), V3(w, 0.0, d), Paper);
                    s.span(V3(-w, 0.0, -d), V3(w, 2.0, -d + 0.4), Paper);
                    s.span(V3(-w, 0.0, -d + 0.4), V3(-w + 0.4, 2.0, d), Paper);
                    s.solid(Box, V3(0.5, 0.0, 0.0), V3(3.0, 1.0, 2.0), if k == 2 { Red } else { Paper });
                })
            });
        });
        self.person(V3(0.75, 0.0, 0.55));
    }

    /// Work: records come in on three lanes, pass two operators, and end up in the store.
    fn machine_hall(&mut self) {
        self.shell(&[(6.9, 9.3, 1.3, 2.15)], &[], None);
        self.stairs();
        for z in LANES {
            // Intake
            self.within(V3(-3.0, 0.0, z), 0.0, 1.0, |s| {
                s.solid(Box, V3(0.0, 0.0, 0.0), V3(0.7, 1.15, 0.62), Paper);
                s.pen(0.6, |s| {
                    s.solid(Box, V3(0.33, 0.56, 0.0), V3(0.06, 0.42, 0.44), Dark);
                    s.solid(Round, V3(0.0, 1.15, 0.0), V3(0.34, 0.12, 0.34), Paper);
                });
            });
            // Belt
            self.within(V3(0.0, 0.0, z), 0.0, 1.0, |s| {
                s.span(V3(-2.62, 0.42, -0.24), V3(1.55, 0.52, 0.24), Paper);
                s.pen(0.0, |s| s.span(V3(-2.62, 0.52, -0.18), V3(1.55, 0.53, 0.18), Grey));
                s.pen(0.5, |s| for k in 0..14 { let x = -2.5 + k as f32 * 0.3; s.line(V3(x, 0.535, -0.18), V3(x, 0.535, 0.18), 0.0) });
                for x in [-2.3, -0.75, 0.9] { for d in [-0.19, 0.19] { s.solid(Box, V3(x, 0.0, d), V3(0.05, 0.42, 0.05), Paper) } }
            });
        }
        // Two operators stand over all three lanes
        for (x, tall) in GATES.into_iter().zip([1.75, 1.45]) {
            let (a, b) = (LANES[0] - 0.42, LANES[2] + 0.42);
            for z in [a, b] {
                self.solid(Box, V3(x, 0.0, z), V3(0.3, 0.04, 0.24), Paper);
                self.solid(Box, V3(x, 0.04, z), V3(0.12, tall, 0.1), Paper);
            }
            self.span(V3(x - 0.17, tall - 0.12, a - 0.1), V3(x + 0.17, tall + 0.14, b + 0.1), Paper);
            for z in LANES {
                self.solid(Box, V3(x, 1.06, z), V3(0.42, tall - 1.02, 0.5), Paper);
                self.solid(Round, V3(x, 0.94, z), V3(0.2, 0.14, 0.2), Dark);
                self.pen(0.6, |s| s.solid(Round, V3(x, tall + 0.14, z), V3(0.24, 0.1, 0.24), Dark));
            }
        }
        // Collector
        self.pen(1.0, |s| {
            s.span(V3(1.55, 0.36, -1.05), V3(2.05, 0.46, 2.85), Paper);
            s.pen(0.0, |s| s.span(V3(1.61, 0.46, -1.05), V3(1.99, 0.47, 2.85), Grey));
            for z in [-0.6, 0.9, 2.6] { for x in [1.6, 2.0] { s.solid(Box, V3(x, 0.0, z), V3(0.05, 0.36, 0.05), Paper) } }
            s.solid(Box, V3(1.8, 0.0, -1.4), V3(0.8, 1.2, 0.75), Paper);
            s.pen(0.0, |s| s.solid(Box, V3(1.8, 0.46, -1.02), V3(0.4, 0.4, 0.05), Dark));
        });
        // Store
        for (k, z) in [-1.45, 0.75].into_iter().enumerate() {
            self.within(V3(3.65, 0.0, z), 0.0, 1.0, |s| {
                s.solid(Round, V3(0.0, 0.0, 0.0), V3(1.75, 0.1, 1.75), Paper);
                s.solid(Round, V3(0.0, 0.1, 0.0), V3(1.6, 1.75, 1.6), Paper);
                s.pen(0.6, |s| for y in [0.62, 1.22] { s.solid(Round, V3(0.0, y, 0.0), V3(1.63, 0.05, 1.63), Paper) });
                s.solid(Round, V3(0.0, 1.85, 0.0), V3(1.35, 0.1, 1.35), Paper);
                s.solid(Round, V3(0.0, 1.95, 0.0), V3(0.45, 0.1, 0.45), Paper);
                // Level gauge
                s.within(V3(0.0, 0.0, 0.0), 0.75, 1.0, |s| {
                    s.solid(Box, V3(0.0, 0.3, 0.82), V3(0.13, 1.35, 0.05), Dark);
                    s.pen(0.0, |s| s.solid(Box, V3(0.0, 0.34, 0.83), V3(0.07, [0.95, 0.6][k], 0.06), Red));
                });
                // Ladder
                s.within(V3(0.0, 0.0, 0.0), -0.5, 1.0, |s| s.pen(0.6, |s| {
                    for x in [-0.14, 0.14] { s.solid(Box, V3(x, 0.0, 0.92), V3(0.03, 2.2, 0.03), Paper) }
                    for r in 1..10 { s.solid(Box, V3(0.0, 0.2 * r as f32, 0.92), V3(0.25, 0.025, 0.025), Paper) }
                }));
            });
        }
        // Pipe from the collector into both tanks
        let p = [V3(1.8, 1.2, -1.45), V3(1.8, 2.35, -1.45), V3(3.65, 2.35, -1.45), V3(3.65, 2.35, 0.75)];
        for (a, b) in [(p[0], p[1]), (p[1], p[2]), (p[2], p[3]), (V3(3.65, 2.05, -1.45), p[2]), (V3(3.65, 2.05, 0.75), p[3])] { self.bar(a, b, 0.15, Paper) }
        for q in &p[1..] { self.solid(Ball, *q - V3(0.0, 0.1, 0.0), V3(0.2, 0.2, 0.2), Paper) }
        // Machines along the back wall
        for k in 0..5u32 {
            self.within(V3(-3.2 + 0.78 * k as f32, 0.0, -2.85), 0.0, 1.0, |s| {
                s.solid(Box, V3(0.0, 0.0, 0.0), V3(0.72, 2.0, 0.72), Paper);
                s.pen(0.5, |s| for r in 0..9u32 {
                    s.solid(Box, V3(0.0, 0.14 + 0.2 * r as f32, 0.36), V3(0.6, 0.15, 0.02), if rnd(k * 13 + r) > 0.72 { Dark } else { Paper });
                    let red = rnd(k * 17 + r + 300) > 0.7;
                    s.pen(0.0, |s| s.solid(Box, V3(0.23, 0.19 + 0.2 * r as f32, 0.375), V3(0.05, 0.05, 0.02), if red { Red } else { Grey }));
                });
            });
        }
        // The desk where it is all watched from
        self.table(V3(-1.2, 0.0, -1.35), V3(1.5, 0.74, 0.65));
        self.screen(V3(-1.2, 0.8, -1.5), 0.0, 0.95, 6);
        self.person(V3(0.35, 0.0, -1.25));
    }

    /// Blog: a reading room, empty until there is something to read. The site it stands on is part of this floor.
    fn reading_room(&mut self) {
        self.shell(&[(0.9, 1.9, 0.0, 2.1)], &[], Some((2.6, 3.9)));
        self.stairs();
        for k in 0..3 { self.shelves(V3(-2.6 + 2.35 * k as f32, 0.0, -3.24), 0.0, V3(2.25, 2.3, 0.36), 5) }
        self.table(V3(0.3, 0.0, 0.5), V3(3.6, 0.74, 1.3));
        for x in [-0.7, 1.1] { self.chair(V3(x, 0.0, 1.45), 0.0); self.chair(V3(x + 0.1, 0.0, -0.45), std::f32::consts::PI) }
        for x in [-0.9, 1.4] { self.lamp(V3(x, 0.8, 0.2)) }
        // A blank sheet and a red pencil
        self.within(V3(0.35, 0.8, 0.65), 0.12, 1.0, |s| {
            s.solid(Box, V3(0.0, 0.0, 0.0), V3(0.85, 0.01, 0.6), Paper);
            s.pen(0.5, |s| s.bar(V3(0.1, 0.035, 0.1), V3(0.38, 0.035, -0.08), 0.04, Red));
        });
        self.within(V3(3.6, 0.0, -1.1), -0.9, 1.0, |s| {
            s.solid(Box, V3(0.0, 0.1, 0.0), V3(0.7, 0.32, 0.7), Paper);
            s.solid(Box, V3(0.0, 0.42, -0.28), V3(0.7, 0.45, 0.14), Paper);
            for x in [-0.4, 0.4] { s.solid(Box, V3(x, 0.1, 0.0), V3(0.12, 0.5, 0.7), Paper) }
        });
        // The site
        let (w, d) = SITE;
        self.pen(1.2, |s| s.span(V3(-w, -0.6, -d), V3(w, -SLAB, d), Paper));
        self.pen(0.6, |s| {
            s.span(V3(2.7, -SLAB, 3.5), V3(3.8, -0.18, 3.85), Paper);
            s.span(V3(2.7, -SLAB, 3.85), V3(3.8, -0.27, 4.2), Paper);
            for k in 0..3 { s.span(V3(2.75, -SLAB, 4.35 + 0.42 * k as f32), V3(3.75, -0.33, 4.65 + 0.42 * k as f32), Paper) }
        });
        for (x, z, size) in [(-3.6, 4.6, 0.95), (-1.9, 4.75, 0.75), (5.95, 2.9, 0.9), (6.0, -2.6, 1.1), (5.95, -0.6, 0.7)] { self.tree(V3(x, -SLAB, z), size) }
        // Grid lines and their marks
        self.pen(0.75, |s| {
            let y = -0.6;
            for (k, x) in [-5.0, 0.0, 5.0].into_iter().enumerate() {
                s.line(V3(x, y, d), V3(x, y, d + 0.75), 0.24);
                s.mark(V3(x, y, d + 1.15), &GLYPHS[k]);
            }
            for (k, z) in [-3.5, 0.0, 3.5].into_iter().enumerate() {
                s.line(V3(w, y, z), V3(w + 0.75, y, z), 0.24);
                s.mark(V3(w + 1.15, y, z), &GLYPHS[3 + k]);
            }
        });
    }

    /// A grid mark: a ring with a letter or number lying in it.
    fn mark(&mut self, at: V3, strokes: &[&[(f32, f32)]]) {
        let p = |k: i32| { let (s, c) = (k as f32 / 24.0 * std::f32::consts::TAU).sin_cos(); at + V3(c, 0.0, s) * 0.4 };
        for k in 0..24 { self.line(p(k), p(k + 1), 0.0) }
        for s in strokes {
            let q: Vec<V3> = s.iter().map(|&(x, y)| at + V3(x * 0.2, 0.0, -y * 0.22)).collect();
            self.path(&q);
        }
    }
}

pub const SITE: (f32, f32) = (6.8, 5.6);
const LANES: [f32; 3] = [0.3, 1.25, 2.2];
const GATES: [f32; 2] = [-1.55, 0.25];
const TRACKS: [f32; 4] = [-0.42, -0.14, 0.14, 0.42];

type Glyph = &'static [&'static [(f32, f32)]];
const GLYPHS: [Glyph; 6] = [
    &[&[(-0.8, -1.0), (0.0, 1.0), (0.8, -1.0)], &[(-0.5, -0.25), (0.5, -0.25)]],
    &[&[(-0.7, 0.0), (0.4, 0.0), (0.7, 0.3), (0.7, 0.7), (0.4, 1.0), (-0.7, 1.0), (-0.7, -1.0), (0.4, -1.0), (0.8, -0.7), (0.8, -0.3), (0.4, 0.0)]],
    &[&[(0.8, 0.6), (0.4, 1.0), (-0.3, 1.0), (-0.8, 0.5), (-0.8, -0.5), (-0.3, -1.0), (0.4, -1.0), (0.8, -0.6)]],
    &[&[(-0.4, 0.6), (0.1, 1.0), (0.1, -1.0)]],
    &[&[(-0.7, 0.6), (-0.3, 1.0), (0.3, 1.0), (0.7, 0.6), (0.7, 0.2), (-0.7, -1.0), (0.7, -1.0)]],
    &[&[(-0.7, 1.0), (0.7, 1.0), (0.0, 0.2), (0.5, 0.1), (0.7, -0.3), (0.6, -0.8), (0.2, -1.0), (-0.3, -1.0), (-0.7, -0.7)]],
];

/// Everything that stands still.
pub fn building() -> Set {
    let mut s = Set::new();
    for (floor, build) in [(ABOUT, Set::studio as fn(&mut Set)), (PROJECTS, Set::workshop), (WORK, Set::machine_hall), (BLOG, Set::reading_room)] {
        s.floor = floor;
        build(&mut s);
    }
    s
}

/// Everything that moves, `t` seconds in, with the floors lifted by `lift`.
pub fn moving(s: &mut Set, t: f32, lift: &[f32; 5]) {
    s.solids.clear();

    // Records on the lanes. The first operator adds a field to each one, the second lets most of them through.
    s.floor = WORK;
    for (lane, z) in LANES.into_iter().enumerate() {
        const GAP: f32 = 0.62;
        let speed = [0.55, 0.7, 0.62][lane];
        let gone = (t * speed / GAP).floor();
        for k in 0..8 {
            let id = gone as i64 - k;
            let x = -2.6 + (t * speed / GAP - gone + k as f32) * GAP;
            let seed = (id.rem_euclid(4096) * 3 + lane as i64) as u32;
            let x = x + (rnd(seed + 9) - 0.5) * 0.2;
            if !(-2.62..1.8).contains(&x) || rnd(seed) < 0.12 || x > GATES[1] && rnd(seed + 5) < 0.3 { continue }
            let long = 0.2 + 0.14 * rnd(seed + 77);
            s.solid(Box, V3(x, 0.53, z), V3(long, 0.14, 0.22), Red);
            if x > GATES[0] { s.solid(Box, V3(x, 0.67, z), V3(long, 0.09, 0.22), Paper) }
        }
    }
    for k in 0..9 {
        let run = t * 0.8 / 0.5;
        let id = (run.floor() as i64 - k).rem_euclid(4096) as u32;
        let z = 2.6 - (run.fract() + k as f32) * 0.5;
        if z < -1.0 || rnd(id + 7000) < 0.25 { continue }
        s.solid(Box, V3(1.8, 0.47, z), V3(0.22, 0.14, 0.26), Red);
        s.solid(Box, V3(1.8, 0.61, z), V3(0.22, 0.09, 0.26), Paper);
    }

    // Four tasks start together and run at their own pace; the next round waits for the last.
    s.floor = PROJECTS;
    let round = (t / 4.0).floor();
    for (k, z) in TRACKS.into_iter().enumerate() {
        let need = 1.8 + 1.7 * rnd(round as i64 as u32 % 4096 * 4 + k as u32 + 40);
        let done = ((t - round * 4.0) / need).min(1.0);
        s.solid(Box, V3(-1.75 - 0.84 + 1.68 * done, 0.65, -1.2 + z), V3(0.22, 0.14, 0.16), Red);
    }

    // The player in the platform game, hopping from ledge to ledge.
    s.floor = ABOUT;
    s.pen = 0.0;
    let ledge = [(-0.5, 0.65), (-0.05, 0.77), (0.38, 0.93), (0.55, 0.67)];
    let at = (t * 0.8).rem_euclid(4.0);
    let (a, b) = (ledge[at as usize], ledge[(at as usize + 1) % 4]);
    let u = ((at.fract() - 0.35) / 0.65).max(0.0);
    let (x, y) = (a.0 + (b.0 - a.0) * u, a.1 + (b.1 - a.1) * u + 0.55 * u * (1.0 - u));
    s.solid(Box, V3(-2.45 + 0.015, y.min(1.22), 1.2 - x), V3(0.05, 0.08, 0.06), Red);

    // The dashed lines that show where each floor lifts off the one below.
    s.floor = FREE;
    s.pen = 0.8;
    let (w, d) = HALF;
    for f in 0..3 {
        for (x, z, walled) in [(-w, d, true), (w, d, false), (w, -d, true)] {
            let (hi, lo) = (lift[f] - SLAB, lift[f + 1] + if walled { WALL + 0.03 } else { 0.0 });
            let gap = hi - lo;
            // Once the floors are far apart, only a short end is left at each.
            let end = (12.0 - gap).max(1.4);
            if gap < 0.05 { continue }
            if end * 2.0 >= gap { s.line(V3(x, lo, z), V3(x, hi, z), 0.26); continue }
            if walled { s.line(V3(x, lo, z), V3(x, lo + end, z), 0.26) }
            s.line(V3(x, hi, z), V3(x, hi - end, z), 0.26);
        }
    }
    s.pen = 1.0;
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn solids_are_sound_and_stay_on_the_site() {
        let mut all = building().solids;
        let mut live = Set::new();
        for t in [0.0, 7.3, 5000.1] {
            moving(&mut live, t, &[14.7, 9.8, 4.9, 0.0, 0.0]);
            assert!(live.solids.len() > 20);
            all.extend(live.solids.iter());
        }
        for (shape, n) in &all {
            assert!(n.iter().all(|v| v.is_finite()));
            let v = |k: usize| V3(n[k], n[k + 1], n[k + 2]);
            if *shape != Line { assert!(v(0).cross(v(4)).dot(v(8)) > 0.0, "flat or inside out: {shape:?} {n:?}") }
            assert!(n[12].abs() < 8.5 && n[14].abs() < 7.5, "off the site: {n:?}");
        }
    }
}
