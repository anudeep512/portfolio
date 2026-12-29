#version 300 es
// Sky, flame, glow and embers, all without vertex buffers.
uniform mat4 uView;
uniform vec3 uEye, uFire, uRight;
uniform float uTime, uPixel;
uniform int uKind;
out vec2 vAt;
out float vFade;
float h(float n) { return fract(sin(n * 91.7) * 4375.5); }
void main() {
  float i = float(gl_VertexID);
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vAt = q; vFade = 1.;
  if (uKind == 0) { q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.; vAt = q; gl_Position = vec4(q, .9999, 1); return; }
  if (uKind == 1) { vec3 p = uFire + uRight * q.x * .3 + vec3(0, q.y * .5 + .05, 0); gl_Position = uView * vec4(p, 1); return; }
  if (uKind == 2) {
    vec3 f = normalize(uFire - uEye), up = cross(f, uRight);
    gl_Position = uView * vec4(uFire + (uRight * q.x + up * q.y) * 2.6, 1); return;
  }
  float a = fract(uTime * (.09 + .1 * h(i + 2.)) + h(i));
  vec3 p = uFire + vec3((h(i + 7.) - .5) * .4 + a * 1.7 * (h(i + 4.) - .5) + .14 * sin(a * 9. + i), a * 3.2 - .3, (h(i + 9.) - .5) * (.4 + a));
  gl_Position = uView * vec4(p, 1);
  gl_PointSize = max(uPixel * .017 / gl_Position.w, 1.5);
  vFade = (1. - a) * smoothstep(0., .08, a);
}
