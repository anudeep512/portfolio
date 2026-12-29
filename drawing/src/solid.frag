#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
in vec3 vPos, vNormal;
flat in ivec2 vKind;
uniform mat4 uSun;
uniform vec3 uToSun;
uniform float uHot[5];
uniform sampler2DShadow uShadow;
out vec4 o;
void main() {
  vec3 n = normalize(vNormal);
  float d = dot(n, uToSun);
  float sun = 1.;
  if (vKind.y < 4) {
    vec3 s = (uSun * vec4(vPos + n * .03, 1)).xyz * .5 + .5;
    s.z -= .0006;
    s.xy = (s.xy + vec2(vKind.y & 1, vKind.y >> 1)) * .5;
    vec2 e = vec2(.0004, 0);
    sun = (texture(uShadow, s + e.xyy) + texture(uShadow, s - e.xyy) + texture(uShadow, s + e.yxy) + texture(uShadow, s - e.yxy)) * .25;
  }
  float lit = smoothstep(-.05, .75, d) * mix(.25, 1., sun);
  vec3 ink = mix(vec3(.12, .13, .15), vec3(.835, .20, .11), uHot[vKind.y]);
  vec3 c = mix(vec3(.80, .815, .825), vec3(.995, .997, .995), lit);
  if (vKind.x == 1) c = ink;
  if (vKind.x == 2) c = mix(vec3(.66, .13, .06), vec3(.90, .27, .16), lit);
  if (vKind.x == 3) c *= vec3(.86, .87, .88);
  if (vKind.x == 4) c = mix(vec3(.17, .185, .205), vec3(.30, .32, .34), lit);
  o = vec4(c, 1);
}
