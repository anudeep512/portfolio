//! The drawing beside the pages: a building in parallel projection, pulled apart floor by floor.
mod building;
mod math;
mod shapes;

use building::{Set, HALF, SITE, STRIDE, WALL};
use math::{mix, Basis, V3};
use shapes::{Unit, EDGE, SHAPES};
use wasm_bindgen::{prelude::*, JsCast};
use web_sys::{HtmlCanvasElement, WebGl2RenderingContext as Gl, WebGlBuffer, WebGlContextAttributes, WebGlProgram, WebGlVertexArrayObject};

const SHADOW: i32 = 2048; // four floors, one quarter each
const SUN: V3 = V3(-0.38, 1.0, 0.72);
const REACH: f32 = 10.5; // half the width of one floor's shadow map
const GAP: f32 = 4.9; // between floors when pulled apart
const DEEP: f32 = 90.0;

/// Where the floors are and what the picture is centred on.
#[derive(Clone, Copy)]
struct Pose {
    lift: [f32; 5],
    aim: V3,
    room: (f32, f32), // metres that must fit across and up
    frame: [f32; 4],  // the part of the canvas to fit them in: left, top, width, height, from 0 to 1
}

fn stacked(gap: f32) -> [f32; 5] { [3.0 * gap, 2.0 * gap, gap, 0.0, 0.0] }

fn floor(section: &str) -> Option<usize> { ["about", "projects", "work", "blog"].iter().position(|s| *s == section) }

fn pose(section: &str, frame: [f32; 4]) -> Pose {
    let mut lift = stacked(GAP);
    let Some(f) = floor(section) else {
        return Pose { lift, aim: V3(0.4, 1.5 * GAP + 0.55, 0.4), room: (17.6, 24.4), frame };
    };
    let aim = V3(0.0, lift[f] + 0.8, 0.0);
    for (k, l) in lift.iter_mut().enumerate().take(4) {
        if k != f { *l += if k < f { 26.0 } else { -26.0 } }
    }
    let ground = f == building::BLOG;
    Pose { lift, aim: if ground { aim + V3(0.4, -0.3, 0.4) } else { aim }, room: if ground { (17.6, 12.0) } else { (12.6, 9.2) }, frame }
}

/// One shape and every place it is used.
struct Batch { faces: WebGlVertexArrayObject, edges: WebGlVertexArrayObject, sizes: (i32, i32), places: WebGlBuffer, count: i32, inked: i32 }

#[wasm_bindgen]
pub struct Drawing {
    gl: Gl,
    canvas: HtmlCanvasElement,
    solid: WebGlProgram,
    line: WebGlProgram,
    still: Vec<Batch>,
    live: Vec<Batch>,
    set: Set,
    sun: [f32; 16],
    from: Pose,
    to: Pose,
    move_time: f32,
    moved: f32, // 0 at the old pose, 1 at the new one
    last: f32,
    turn: (f32, f32), // now and wanted
    hot: [f32; 5],
    lit: Option<usize>,
}

#[wasm_bindgen]
impl Drawing {
    /// Starts with the building closed, unless `cut`. The four numbers are the frame to fit it in.
    #[wasm_bindgen(constructor)]
    pub fn new(canvas: HtmlCanvasElement, section: &str, x: f32, y: f32, w: f32, h: f32, cut: bool) -> Result<Drawing, JsValue> {
        let options = WebGlContextAttributes::new();
        options.set_antialias(true);
        options.set_alpha(false);
        let gl: Gl = canvas.get_context_with_context_options("webgl2", &options)?.ok_or("WebGL2 is not available")?.dyn_into()?;
        let solid = program(&gl, include_str!("solid.vert"), include_str!("solid.frag"))?;
        let line = program(&gl, include_str!("line.vert"), include_str!("line.frag"))?;
        let to = pose(section, [x, y, w, h]);
        let from = if cut { to } else { Pose { lift: stacked(WALL + building::SLAB + 0.03), ..to } };
        let sun = Basis::facing(SUN).parallel(V3(0.0, 1.0, 0.0), (0.0, 0.0), 1.0 / REACH, 1.0 / REACH, 14.0);
        let mut d = Drawing {
            still: batches(&gl)?, live: batches(&gl)?, set: Set::new(),
            gl, canvas, solid, line, sun, from, to, move_time: 1.6, moved: if cut { 1.0 } else { 0.0 }, last: 0.0,
            turn: (0.0, 0.0), hot: [0.0; 5], lit: None,
        };
        fill(&d.gl, &mut d.still, &building::building(), Gl::STATIC_DRAW);
        d.gl.enable(Gl::DEPTH_TEST);
        d.shadows()?;
        Ok(d)
    }

    /// Move to a section. With `cut`, arrive at once.
    pub fn go(&mut self, section: &str, x: f32, y: f32, w: f32, h: f32, cut: bool) {
        self.from = self.here();
        self.to = pose(section, [x, y, w, h]);
        self.move_time = 1.1;
        self.moved = if cut { 1.0 } else { 0.0 };
    }

    /// Turn the building a little, from -1 to 1.
    pub fn turn(&mut self, to: f32) { self.turn.1 = to.clamp(-1.0, 1.0) }

    /// Mark one floor, or none for any other name.
    pub fn mark(&mut self, section: &str) { self.lit = floor(section) }

    pub fn settled(&self) -> bool {
        self.moved >= 1.0 && (self.turn.0 - self.turn.1).abs() < 0.004
            && self.hot.iter().enumerate().all(|(k, h)| (h - (self.lit == Some(k)) as i32 as f32).abs() < 0.01)
    }

    /// The section whose floor is at this point of the canvas (0 to 1 each way), or nothing.
    pub fn at(&self, x: f32, y: f32) -> String {
        let (b, s, centre, p) = self.view();
        let (w, h) = (self.canvas.width() as f32, self.canvas.height() as f32);
        let on = p.aim + b.right * ((x * 2.0 - 1.0 - centre.0) * w / 2.0 / s) + b.up * ((1.0 - y * 2.0 - centre.1) * h / 2.0 / s);
        for (k, name) in ["about", "projects", "work", "blog"].into_iter().enumerate() {
            let hit = |axis: fn(V3) -> f32, plane: f32| on - b.back * ((axis(on) - plane) / axis(b.back));
            let inside = |q: V3| q.0.abs() <= HALF.0 + 0.01 && q.2.abs() <= HALF.1 + 0.01 && (-0.4..WALL).contains(&(q.1 - p.lift[k]));
            if inside(hit(|v| v.1, p.lift[k])) || inside(hit(|v| v.0, -HALF.0)) || inside(hit(|v| v.2, -HALF.1)) { return name.into() }
        }
        String::new()
    }

    pub fn draw(&mut self, time: f32) {
        let step = (time - self.last).clamp(0.0, 0.05);
        self.last = time;
        self.moved = (self.moved + step / self.move_time).min(1.0);
        let ease = 1.0 - (-step * 7.0).exp();
        self.turn.0 += (self.turn.1 - self.turn.0) * ease;
        for (k, h) in self.hot.iter_mut().enumerate() { *h += ((self.lit == Some(k)) as i32 as f32 - *h) * (ease * 1.6).min(1.0) }

        let (b, s, centre, p) = self.view();
        building::moving(&mut self.set, time, &p.lift);
        fill(&self.gl, &mut self.live, &self.set, Gl::DYNAMIC_DRAW);

        let gl = &self.gl;
        let (w, h) = (self.canvas.width() as f32, self.canvas.height() as f32);
        let m = b.parallel(p.aim, centre, 2.0 * s / w, 2.0 * s / h, DEEP);
        gl.viewport(0, 0, w as i32, h as i32);
        gl.clear_color(0.953, 0.957, 0.953, 1.0);
        gl.clear(Gl::COLOR_BUFFER_BIT | Gl::DEPTH_BUFFER_BIT);

        // Push the faces back a touch so the lines on them are never broken.
        gl.enable(Gl::POLYGON_OFFSET_FILL);
        gl.polygon_offset(1.0, 1.0);
        gl.use_program(Some(&self.solid));
        self.view_uniforms(&self.solid, &m, &p.lift);
        gl.uniform_matrix4fv_with_f32_array(self.spot(&self.solid, "uSun").as_ref(), false, &self.sun);
        let to_sun = SUN.norm();
        gl.uniform3f(self.spot(&self.solid, "uToSun").as_ref(), to_sun.0, to_sun.1, to_sun.2);
        gl.uniform1fv_with_f32_array(self.spot(&self.solid, "uHot").as_ref(), &self.hot);
        for b in self.still.iter().chain(&self.live) {
            gl.bind_vertex_array(Some(&b.faces));
            gl.draw_arrays_instanced(Gl::TRIANGLES, 0, b.sizes.0, b.count);
        }
        gl.disable(Gl::POLYGON_OFFSET_FILL);

        gl.use_program(Some(&self.line));
        self.view_uniforms(&self.line, &m, &p.lift);
        gl.uniform3f(self.spot(&self.line, "uToEye").as_ref(), b.back.0, b.back.1, b.back.2);
        gl.uniform2f(self.spot(&self.line, "uScreen").as_ref(), w, h);
        // The pen is about 3 cm wide in the building, within limits, so small pictures stay clean.
        gl.uniform1f(self.spot(&self.line, "uPen").as_ref(), (s * 0.034).clamp(0.9, 3.2));
        for b in self.still.iter().chain(&self.live) {
            gl.bind_vertex_array(Some(&b.edges));
            gl.draw_arrays_instanced(Gl::TRIANGLES, 0, b.sizes.1, b.inked);
        }
    }
}

impl Drawing {
    fn here(&self) -> Pose {
        let u = 1.0 - self.moved;
        let t = 1.0 - u * u * u * u;
        let (a, b) = (&self.from, &self.to);
        Pose {
            lift: std::array::from_fn(|k| mix(a.lift[k], b.lift[k], t)),
            aim: a.aim + (b.aim - a.aim) * t,
            room: (mix(a.room.0, b.room.0, t), mix(a.room.1, b.room.1, t)),
            frame: std::array::from_fn(|k| mix(a.frame[k], b.frame[k], t)),
        }
    }

    /// The direction of view, pixels per metre, and where the aim lands on screen.
    fn view(&self) -> (Basis, f32, (f32, f32), Pose) {
        let p = self.here();
        let (turn, tilt) = (std::f32::consts::FRAC_PI_4 + self.turn.0 * 0.2, 0.52f32);
        let b = Basis::facing(V3(turn.sin() * tilt.cos(), tilt.sin(), turn.cos() * tilt.cos()));
        let (w, h) = (self.canvas.width() as f32, self.canvas.height() as f32);
        let [x, y, fw, fh] = p.frame;
        let s = (fw * w / p.room.0).min(fh * h / p.room.1).max(0.1);
        (b, s, ((x + fw / 2.0) * 2.0 - 1.0, 1.0 - (y + fh / 2.0) * 2.0), p)
    }

    fn spot(&self, p: &WebGlProgram, name: &str) -> Option<web_sys::WebGlUniformLocation> { self.gl.get_uniform_location(p, name) }

    fn view_uniforms(&self, p: &WebGlProgram, m: &[f32; 16], lift: &[f32; 5]) {
        self.gl.uniform_matrix4fv_with_f32_array(self.spot(p, "uView").as_ref(), false, m);
        self.gl.uniform1fv_with_f32_array(self.spot(p, "uLift").as_ref(), lift);
    }

    /// Floors move but the things on them don't, so each floor's shadows are drawn once and kept.
    fn shadows(&self) -> Result<(), JsValue> {
        let gl = &self.gl;
        let tex = gl.create_texture();
        gl.bind_texture(Gl::TEXTURE_2D, tex.as_ref());
        gl.tex_storage_2d(Gl::TEXTURE_2D, 1, Gl::DEPTH_COMPONENT24, SHADOW, SHADOW);
        for (k, v) in [
            (Gl::TEXTURE_MIN_FILTER, Gl::LINEAR), (Gl::TEXTURE_MAG_FILTER, Gl::LINEAR),
            (Gl::TEXTURE_COMPARE_MODE, Gl::COMPARE_REF_TO_TEXTURE), (Gl::TEXTURE_COMPARE_FUNC, Gl::LEQUAL),
        ] { gl.tex_parameteri(Gl::TEXTURE_2D, k, v as i32) }
        let depth = program(gl, include_str!("solid.vert"), "#version 300 es
precision highp float;precision highp int;flat in ivec2 vKind;uniform int uFloor;void main(){if(vKind.y!=uFloor)discard;}")?;
        let fb = gl.create_framebuffer();
        gl.bind_framebuffer(Gl::FRAMEBUFFER, fb.as_ref());
        gl.framebuffer_texture_2d(Gl::FRAMEBUFFER, Gl::DEPTH_ATTACHMENT, Gl::TEXTURE_2D, tex.as_ref(), 0);
        gl.clear(Gl::DEPTH_BUFFER_BIT);
        gl.use_program(Some(&depth));
        self.view_uniforms(&depth, &self.sun, &[0.0; 5]);
        for f in 0..4 {
            gl.viewport((f & 1) * SHADOW / 2, (f >> 1) * SHADOW / 2, SHADOW / 2, SHADOW / 2);
            gl.uniform1i(self.spot(&depth, "uFloor").as_ref(), f);
            for b in &self.still {
                gl.bind_vertex_array(Some(&b.faces));
                gl.draw_arrays_instanced(Gl::TRIANGLES, 0, b.sizes.0, b.count);
            }
        }
        gl.bind_framebuffer(Gl::FRAMEBUFFER, None);
        debug_assert!(REACH > SITE.0);
        Ok(())
    }
}

fn floats(v: &[f32]) -> &[u8] { unsafe { std::slice::from_raw_parts(v.as_ptr().cast(), v.len() * 4) } }

fn batches(gl: &Gl) -> Result<Vec<Batch>, JsValue> {
    SHAPES.iter().map(|&shape| {
        let unit = Unit::new(shape);
        let places = gl.create_buffer().ok_or("buffer")?;
        let bind = |data: &[f32], stride: i32, parts: &[(u32, i32, i32)]| -> Result<WebGlVertexArrayObject, JsValue> {
            let vao = gl.create_vertex_array().ok_or("vertex array")?;
            gl.bind_vertex_array(Some(&vao));
            gl.bind_buffer(Gl::ARRAY_BUFFER, gl.create_buffer().as_ref());
            gl.buffer_data_with_u8_array(Gl::ARRAY_BUFFER, floats(data), Gl::STATIC_DRAW);
            for &(slot, size, at) in parts {
                gl.enable_vertex_attrib_array(slot);
                gl.vertex_attrib_pointer_with_i32(slot, size, Gl::FLOAT, false, stride * 4, at * 4);
            }
            gl.bind_buffer(Gl::ARRAY_BUFFER, Some(&places));
            for k in 0..4 {
                gl.enable_vertex_attrib_array(2 + k);
                gl.vertex_attrib_pointer_with_i32(2 + k, 4, Gl::FLOAT, false, STRIDE as i32 * 4, k as i32 * 16);
                gl.vertex_attrib_divisor(2 + k, 1);
            }
            Ok(vao)
        };
        Ok(Batch {
            faces: bind(&unit.faces, 6, &[(0, 3, 0), (1, 3, 3)])?,
            edges: bind(&unit.edges, EDGE as i32, &[(0, 3, 0), (1, 3, 3), (6, 3, 6), (7, 3, 9), (8, 3, 12)])?,
            sizes: ((unit.faces.len() / 6) as i32, (unit.edges.len() / EDGE) as i32),
            places, count: 0, inked: 0,
        })
    }).collect()
}

fn fill(gl: &Gl, batches: &mut [Batch], set: &Set, usage: u32) {
    for (shape, b) in SHAPES.iter().zip(batches) {
        // Solids drawn with a pen come first, so the rest can be left out when the lines are drawn.
        let with = |inked: bool| set.solids.iter().filter(move |s| s.0 == *shape && (s.1[7] > 0.0) == inked).flat_map(|s| s.1);
        let mut data: Vec<f32> = with(true).collect();
        b.inked = (data.len() / STRIDE) as i32;
        data.extend(with(false));
        b.count = (data.len() / STRIDE) as i32;
        gl.bind_buffer(Gl::ARRAY_BUFFER, Some(&b.places));
        gl.buffer_data_with_u8_array(Gl::ARRAY_BUFFER, floats(&data), usage);
    }
}

fn program(gl: &Gl, vert: &str, frag: &str) -> Result<WebGlProgram, JsValue> {
    let p = gl.create_program().ok_or("program")?;
    for (kind, src) in [(Gl::VERTEX_SHADER, vert), (Gl::FRAGMENT_SHADER, frag)] {
        let s = gl.create_shader(kind).ok_or("shader")?;
        gl.shader_source(&s, src);
        gl.compile_shader(&s);
        gl.attach_shader(&p, &s);
        if !gl.get_shader_parameter(&s, Gl::COMPILE_STATUS).is_truthy() {
            return Err(gl.get_shader_info_log(&s).unwrap_or_default().into());
        }
    }
    gl.link_program(&p);
    if !gl.get_program_parameter(&p, Gl::LINK_STATUS).is_truthy() {
        return Err(gl.get_program_info_log(&p).unwrap_or_default().into());
    }
    Ok(p)
}
