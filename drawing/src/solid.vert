#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
// The solid's own axes and position. The spare numbers hold tone, line weight, floor and dash.
layout(location=2) in vec4 iX;
layout(location=3) in vec4 iY;
layout(location=4) in vec4 iZ;
layout(location=5) in vec4 iAt;
uniform mat4 uView;
uniform float uLift[5];
out vec3 vPos, vNormal;
flat out ivec2 vKind;
void main() {
  vPos = iX.xyz * aPos.x + iY.xyz * aPos.y + iZ.xyz * aPos.z + iAt.xyz;
  vNormal = cross(iY.xyz, iZ.xyz) * aNormal.x + cross(iZ.xyz, iX.xyz) * aNormal.y + cross(iX.xyz, iY.xyz) * aNormal.z;
  vKind = ivec2(iX.w, iZ.w);
  gl_Position = uView * vec4(vPos + vec3(0, uLift[vKind.y], 0), 1);
}
