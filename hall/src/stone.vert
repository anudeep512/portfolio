#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aUv;
layout(location=3) in vec3 aColour;
uniform mat4 uView;
out vec3 vPos, vNormal, vColour;
out vec2 vUv;
void main() {
  vPos = aPos; vNormal = aNormal; vColour = aColour; vUv = aUv;
  gl_Position = uView * vec4(aPos, 1);
}
