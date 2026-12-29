//! The 3D hall behind the pages: static stone, one live fire, a camera that walks between sections.
mod math;
mod mesh;

use math::{view_proj, V3};
use mesh::{FIRE, STRIDE};
use wasm_bindgen::{prelude::*, JsCast};
use web_sys::{HtmlCanvasElement, WebGl2RenderingContext as Gl, WebGlProgram, WebGlVertexArrayObject};

const SHADOW_SIZE: i32 = 1024;
const WALK_SECONDS: f32 = 0.9;

#[derive(Clone, Copy)]
struct Spot { eye: V3, look: V3, wide: (f32, f32), tall: (f32, f32) }

/// Where the camera stands for each section. `wide` and `tall` place the subject on landscape and portrait screens.
fn spot(section: &str) -> Spot {
    let side = (0.56, 0.0);
    let above = (0.0, 0.5);
    match section {
        "about" => Spot { eye: V3(0.75, 0.8, 3.0), look: V3(-0.35, 0.95, 6.1), wide: side, tall: above },
        "projects" => Spot { eye: V3(0.55, 1.5, 3.9), look: V3(2.35, 1.12, 5.6), wide: side, tall: above },
        "work" => Spot { eye: V3(-0.5, 1.45, 2.7), look: V3(-3.4, 1.25, 5.3), wide: side, tall: above },
        "blog" => Spot { eye: V3(0.55, 1.75, 6.7), look: V3(1.6, 1.1, 9.0), wide: side, tall: above },
        _ => Spot { eye: V3(0.5, 1.35, 0.0), look: V3(0.1, 1.75, 7.2), wide: (0.27, 0.0), tall: (0.05, 0.36) },
    }
}

#[wasm_bindgen]
pub struct Hall {
    gl: Gl,
    canvas: HtmlCanvasElement,
    stone: WebGlProgram,
    air: WebGlProgram,
    stones: WebGlVertexArrayObject,
    empty: WebGlVertexArrayObject,
    count: i32,
    from: Spot,
    to: Spot,
    walk: f32, // 0 at the old spot, 1 at the new one
    last: f32,
}

#[wasm_bindgen]
impl Hall {
    #[wasm_bindgen(constructor)]
    pub fn new(canvas: HtmlCanvasElement, section: &str) -> Result<Hall, JsValue> {
        let gl: Gl = canvas.get_context("webgl2")?.ok_or("WebGL2 is not available")?.dyn_into()?;
        let stone = program(&gl, include_str!("stone.vert"), include_str!("stone.frag"))?;
        let air = program(&gl, include_str!("air.vert"), include_str!("air.frag"))?;

        let mesh = mesh::hall();
        let stones = gl.create_vertex_array().ok_or("vertex array")?;
        gl.bind_vertex_array(Some(&stones));
        let bytes = |p: *const u8, n: usize| unsafe { std::slice::from_raw_parts(p, n) };
        for (kind, data) in [
            (Gl::ARRAY_BUFFER, bytes(mesh.verts.as_ptr().cast(), mesh.verts.len() * 4)),
            (Gl::ELEMENT_ARRAY_BUFFER, bytes(mesh.index.as_ptr().cast(), mesh.index.len() * 4)),
        ] {
            let b = gl.create_buffer();
            gl.bind_buffer(kind, b.as_ref());
            gl.buffer_data_with_u8_array(kind, data, Gl::STATIC_DRAW);
        }
        for (i, (size, at)) in [(3, 0), (3, 3), (2, 6), (3, 8)].into_iter().enumerate() {
            gl.enable_vertex_attrib_array(i as u32);
            gl.vertex_attrib_pointer_with_i32(i as u32, size, Gl::FLOAT, false, STRIDE as i32 * 4, at * 4);
        }

        let to = spot(section);
        let hall = Hall {
            empty: gl.create_vertex_array().ok_or("vertex array")?,
            count: mesh.index.len() as i32,
            gl, canvas, stone, air, stones, from: to, to, walk: 1.0, last: 0.0,
        };
        hall.gl.enable(Gl::DEPTH_TEST);
        hall.noise()?;
        hall.shadow()?;
        Ok(hall)
    }

    /// Start walking to a section. With `cut`, arrive at once.
    pub fn go(&mut self, section: &str, cut: bool) {
        self.from = self.here();
        self.to = spot(section);
        self.walk = if cut { 1.0 } else { 0.0 };
    }

    pub fn arrived(&self) -> bool { self.walk >= 1.0 }

    pub fn draw(&mut self, time: f32) {
        let step = (time - self.last).clamp(0.0, 0.05);
        self.last = time;
        self.walk = (self.walk + step / WALK_SECONDS).min(1.0);

        let gl = &self.gl;
        let (w, h) = (self.canvas.width() as f32, self.canvas.height() as f32);
        let aspect = w / h;
        let s = self.here();
        let shift = if aspect > 1.0 { s.wide } else { s.tall };
        let sway = V3(0.02 * (time * 0.23).sin(), 0.012 * (time * 0.31).sin(), 0.0);
        let eye = s.eye + sway;
        let ahead = (s.look - eye).norm();
        let up = V3(0.0, 1.0, 0.0);
        // On narrow screens, widen the view so the arch still fits.
        let focal = if aspect > 1.0 { 1.75 } else { 1.25 };
        let m = view_proj(eye, ahead, up, focal, aspect, shift, 0.1, 60.0);
        let glow = 0.88 + 0.12 * (time * 9.0 + 3.0 * (time * 5.3).sin()).sin();

        gl.viewport(0, 0, w as i32, h as i32);
        gl.clear(Gl::DEPTH_BUFFER_BIT);
        gl.use_program(Some(&self.stone));
        self.common(&self.stone, &m, eye, glow, time);
        self.set_i(&self.stone, "uShadow", 1);
        gl.bind_vertex_array(Some(&self.stones));
        gl.draw_elements_with_i32(Gl::TRIANGLES, self.count, Gl::UNSIGNED_INT, 0);

        gl.use_program(Some(&self.air));
        gl.bind_vertex_array(Some(&self.empty));
        self.common(&self.air, &m, eye, glow, time);
        self.set_v3(&self.air, "uRight", up.cross((FIRE - eye).norm()).norm());
        gl.uniform1f(self.at(&self.air, "uPixel").as_ref(), h * focal);
        // The pale patch of sky sits at the far end of the hall.
        let far = V3(-0.1, 2.6, 40.0);
        let p = |r: usize| m[r] * far.0 + m[4 + r] * far.1 + m[8 + r] * far.2 + m[12 + r];
        gl.uniform2f(self.at(&self.air, "uMoon").as_ref(), p(0) / p(3).max(0.1), p(1) / p(3).max(0.1));
        let kind = |k| self.set_i(&self.air, "uKind", k);
        gl.depth_func(Gl::LEQUAL);
        kind(0);
        gl.draw_arrays(Gl::TRIANGLES, 0, 3);
        gl.enable(Gl::BLEND);
        gl.blend_func(Gl::ONE, Gl::ONE);
        gl.depth_mask(false);
        kind(1);
        gl.draw_arrays(Gl::TRIANGLE_STRIP, 0, 4);
        kind(3);
        gl.draw_arrays(Gl::POINTS, 0, 28);
        gl.disable(Gl::DEPTH_TEST);
        kind(2);
        gl.draw_arrays(Gl::TRIANGLE_STRIP, 0, 4);
        gl.enable(Gl::DEPTH_TEST);
        gl.depth_mask(true);
        gl.disable(Gl::BLEND);
    }
}

impl Hall {
    fn here(&self) -> Spot {
        let t = self.walk * self.walk * (3.0 - 2.0 * self.walk);
        let (a, b) = (self.from, self.to);
        let mix = |p: (f32, f32), q: (f32, f32)| (p.0 + (q.0 - p.0) * t, p.1 + (q.1 - p.1) * t);
        Spot { eye: a.eye.mix(b.eye, t), look: a.look.mix(b.look, t), wide: mix(a.wide, b.wide), tall: mix(a.tall, b.tall) }
    }

    fn at(&self, p: &WebGlProgram, name: &str) -> Option<web_sys::WebGlUniformLocation> { self.gl.get_uniform_location(p, name) }
    fn set_i(&self, p: &WebGlProgram, name: &str, v: i32) { self.gl.uniform1i(self.at(p, name).as_ref(), v) }
    fn set_v3(&self, p: &WebGlProgram, name: &str, v: V3) { self.gl.uniform3f(self.at(p, name).as_ref(), v.0, v.1, v.2) }

    fn common(&self, p: &WebGlProgram, m: &[f32; 16], eye: V3, glow: f32, time: f32) {
        self.gl.uniform_matrix4fv_with_f32_array(self.at(p, "uView").as_ref(), false, m);
        self.set_v3(p, "uEye", eye);
        self.set_v3(p, "uFire", FIRE);
        self.set_i(p, "uNoise", 0);
        self.gl.uniform1f(self.at(p, "uGlow").as_ref(), glow);
        self.gl.uniform1f(self.at(p, "uTime").as_ref(), time);
    }

    /// A repeating noise texture: height in red, slope in green and blue.
    fn noise(&self) -> Result<(), JsValue> {
        const N: usize = 256;
        let mut height = vec![0.0f32; N * N];
        let (mut cells, mut weight) = (4usize, 0.5f32);
        while cells <= 128 {
            let v = |x: usize, y: usize| math::rnd(((y % cells) * cells + x % cells) as f32 + cells as f32 * 1000.0);
            for y in 0..N {
                for x in 0..N {
                    let (fx, fy) = (x as f32 * cells as f32 / N as f32, y as f32 * cells as f32 / N as f32);
                    let (ix, iy) = (fx as usize, fy as usize);
                    let s = |t: f32| t * t * (3.0 - 2.0 * t);
                    let (tx, ty) = (s(fx - ix as f32), s(fy - iy as f32));
                    let a = v(ix, iy) * (1.0 - tx) + v(ix + 1, iy) * tx;
                    let b = v(ix, iy + 1) * (1.0 - tx) + v(ix + 1, iy + 1) * tx;
                    height[y * N + x] += weight * (a * (1.0 - ty) + b * ty);
                }
            }
            cells *= 2;
            weight *= 0.58;
        }
        let (lo, hi) = height.iter().fold((9.0f32, 0.0f32), |(l, h), &v| (l.min(v), h.max(v)));
        let at = |x: usize, y: usize| (height[(y % N) * N + x % N] - lo) / (hi - lo);
        let mut px = Vec::with_capacity(N * N * 4);
        for y in 0..N {
            for x in 0..N {
                let slope = |d: f32| ((d * 4.0 + 0.5).clamp(0.0, 1.0) * 255.0) as u8;
                px.extend([
                    (at(x, y) * 255.0) as u8,
                    slope(at(x + 1, y) - at(x + N - 1, y)),
                    slope(at(x, y + 1) - at(x, y + N - 1)),
                    255,
                ]);
            }
        }
        let gl = &self.gl;
        gl.active_texture(Gl::TEXTURE0);
        gl.bind_texture(Gl::TEXTURE_2D, gl.create_texture().as_ref());
        gl.tex_image_2d_with_i32_and_i32_and_i32_and_format_and_type_and_opt_u8_array(
            Gl::TEXTURE_2D, 0, Gl::RGBA8 as i32, N as i32, N as i32, 0, Gl::RGBA, Gl::UNSIGNED_BYTE, Some(&px))?;
        gl.generate_mipmap(Gl::TEXTURE_2D);
        gl.tex_parameteri(Gl::TEXTURE_2D, Gl::TEXTURE_MIN_FILTER, Gl::LINEAR_MIPMAP_LINEAR as i32);
        Ok(())
    }

    /// The fire never moves, so its shadows are drawn once into a cube map and reused every frame.
    fn shadow(&self) -> Result<(), JsValue> {
        let gl = &self.gl;
        let cube = Gl::TEXTURE_CUBE_MAP;
        gl.active_texture(Gl::TEXTURE1);
        let tex = gl.create_texture();
        gl.bind_texture(cube, tex.as_ref());
        gl.tex_storage_2d(cube, 1, Gl::DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE);
        for (k, v) in [
            (Gl::TEXTURE_MIN_FILTER, Gl::LINEAR), (Gl::TEXTURE_MAG_FILTER, Gl::LINEAR),
            (Gl::TEXTURE_COMPARE_MODE, Gl::COMPARE_REF_TO_TEXTURE), (Gl::TEXTURE_COMPARE_FUNC, Gl::LEQUAL),
        ] { gl.tex_parameteri(cube, k, v as i32) }

        let depth = program(gl, include_str!("stone.vert"), "#version 300 es\nprecision lowp float;void main(){}")?;
        let fb = gl.create_framebuffer();
        gl.bind_framebuffer(Gl::FRAMEBUFFER, fb.as_ref());
        gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
        gl.use_program(Some(&depth));
        gl.bind_vertex_array(Some(&self.stones));
        // Cube map faces with the orientation WebGL expects.
        let faces = [
            (V3(1.0, 0.0, 0.0), V3(0.0, -1.0, 0.0)), (V3(-1.0, 0.0, 0.0), V3(0.0, -1.0, 0.0)),
            (V3(0.0, 1.0, 0.0), V3(0.0, 0.0, 1.0)), (V3(0.0, -1.0, 0.0), V3(0.0, 0.0, -1.0)),
            (V3(0.0, 0.0, 1.0), V3(0.0, -1.0, 0.0)), (V3(0.0, 0.0, -1.0), V3(0.0, -1.0, 0.0)),
        ];
        for (i, (dir, up)) in faces.into_iter().enumerate() {
            gl.framebuffer_texture_2d(Gl::FRAMEBUFFER, Gl::DEPTH_ATTACHMENT, Gl::TEXTURE_CUBE_MAP_POSITIVE_X + i as u32, tex.as_ref(), 0);
            gl.clear(Gl::DEPTH_BUFFER_BIT);
            let mut m = view_proj(FIRE, dir, up, 1.0, 1.0, (0.0, 0.0), 0.1, 24.0);
            // view_proj is left-handed on screen; cube faces are mirrored.
            for c in 0..4 { m[c * 4] = -m[c * 4] }
            gl.uniform_matrix4fv_with_f32_array(self.at(&depth, "uView").as_ref(), false, &m);
            gl.draw_elements_with_i32(Gl::TRIANGLES, self.count, Gl::UNSIGNED_INT, 0);
        }
        gl.bind_framebuffer(Gl::FRAMEBUFFER, None);
        Ok(())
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
