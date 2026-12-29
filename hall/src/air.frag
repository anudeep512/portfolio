#version 300 es
precision highp float;
precision highp int;
in vec2 vAt;
in float vFade;
uniform float uTime, uGlow;
uniform int uKind;
uniform vec2 uMoon;
uniform sampler2D uNoise;
out vec4 o;
vec3 tone(vec3 c) { c = c / (c + .7) * 1.25; return pow(mix(c, c * c * (3. - 2. * c), .45), vec3(.4545)); }
void main() {
  if (uKind == 0) {
    float m = exp(-3.2 * length((vAt - uMoon) * vec2(1.3, 1)));
    float mist = texture(uNoise, vAt * .18 + uTime * .002).r;
    vec3 c = vec3(.026, .036, .041) * (.8 + 1.5 * m + .5 * mist);
    c += (texture(uNoise, gl_FragCoord.xy / 97.).r - .5) * .0016; // hides banding
    o = vec4(tone(c), 1); return;
  }
  if (uKind == 1) {
    float y = vAt.y * .5 + .5;
    float n = texture(uNoise, vec2(vAt.x * .09, y * .16 - uTime * .33)).r * .65 + texture(uNoise, vec2(vAt.x * .2 + .4, y * .3 - uTime * .6)).r * .35;
    float x = vAt.x + (n - .5) * 2.2 * y;
    float w = .72 * pow(1. - y, .8) * smoothstep(-.12, .2, y) + .03;
    float a = smoothstep(1., .1, abs(x) / w) * smoothstep(1., .45, y + (n - .5) * .9);
    o = vec4(mix(vec3(1, .30, .06), vec3(1, .86, .56), a * a) * a * 1.15, 1); return;
  }
  if (uKind == 2) { float r = length(vAt); o = vec4(vec3(1, .42, .14) * .20 * uGlow * pow(max(1. - r, 0.), 2.4), 1); return; }
  float r = length(gl_PointCoord - .5) * 2.;
  o = vec4(vec3(1, .5, .18) * vFade * smoothstep(1., .1, r), 1);
}
