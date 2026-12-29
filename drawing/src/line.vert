#version 300 es
layout(location=0) in vec3 aFrom;
layout(location=1) in vec3 aTo;
layout(location=2) in vec4 iX;
layout(location=3) in vec4 iY;
layout(location=4) in vec4 iZ;
layout(location=5) in vec4 iAt;
layout(location=6) in vec3 aN;
layout(location=7) in vec3 aM;
layout(location=8) in vec3 aCorner; // side, end, kind
uniform mat4 uView;
uniform float uLift[5];
uniform vec3 uToEye;
uniform vec2 uScreen;
uniform float uPen;
out float vInk, vAlong;
flat out vec2 vStyle; // tone, dash
vec3 turn(vec3 n) { return cross(iY.xyz, iZ.xyz) * n.x + cross(iZ.xyz, iX.xyz) * n.y + cross(iX.xyz, iY.xyz) * n.z; }
void main() {
  float f = dot(turn(aN), uToEye), g = dot(turn(aM), uToEye);
  bool outline = (f > 0.) != (g > 0.), always = aCorner.z > 1.5;
  gl_Position = vec4(2, 2, 2, 1);
  if (!always && (f <= 0. && g <= 0. || aCorner.z > .5 && !outline)) return;
  vec3 up = vec3(0, uLift[int(iZ.w)], 0) + iAt.xyz;
  vec3 p = iX.xyz * aFrom.x + iY.xyz * aFrom.y + iZ.xyz * aFrom.z;
  vec3 q = iX.xyz * aTo.x + iY.xyz * aTo.y + iZ.xyz * aTo.z;
  vec4 a = uView * vec4(p + up, 1), b = uView * vec4(q + up, 1);
  vec2 along = (b.xy - a.xy) * uScreen;
  float len = length(along);
  if (len < .01) return;
  along /= len;
  // Outlines get the heavy pen and inner edges the light one, as in a hand-inked drawing.
  float wide = max(iY.w * uPen * (outline ? 1.25 : always ? 1. : .8), 1.);
  vInk = always ? min(iY.w, 1.) : outline ? .92 : .5;
  vec2 off = (vec2(-along.y, along.x) * aCorner.x + along * (aCorner.y * 2. - 1.) * (iAt.w > 0. ? 0. : 1.)) * wide * .5;
  gl_Position = mix(a, b, aCorner.y);
  gl_Position.xy += off * 2. / uScreen;
  gl_Position.z -= .0002;
  vAlong = length(q - p) * aCorner.y;
  vStyle = vec2(iX.w, iAt.w);
}
