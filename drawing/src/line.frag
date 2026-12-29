#version 300 es
precision highp float;
in float vInk, vAlong;
flat in vec2 vStyle;
out vec4 o;
void main() {
  if (vStyle.y > 0. && fract(vAlong / vStyle.y) > .58) discard;
  vec3 pen = vStyle.x == 2. ? vec3(.62, .11, .05) : vec3(.12, .13, .15);
  o = vec4(mix(vec3(.93, .935, .935), pen, vInk), 1);
}
