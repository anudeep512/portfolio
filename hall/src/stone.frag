#version 300 es
precision highp float;
precision highp samplerCubeShadow;
in vec3 vPos, vNormal, vColour;
in vec2 vUv;
uniform vec3 uEye, uFire;
uniform float uGlow;
uniform sampler2D uNoise;
uniform samplerCubeShadow uShadow;
out vec4 o;

vec3 tone(vec3 c) { c = c / (c + .7) * 1.25; return pow(mix(c, c * c * (3. - 2. * c), .45), vec3(.4545)); }

float shadow(vec3 v, vec3 n) {
  v += n * .04;
  vec3 a = abs(v);
  float d = max(a.x, max(a.y, a.z));
  // Must match the near and far planes in lib.rs.
  float z = (24.1 - 4.8 / d) / 23.9 * .5 + .5 - .0006;
  vec3 s = normalize(cross(v, vec3(.3, 1, .2))) * d * .018, t = normalize(cross(v, s)) * d * .018;
  return (texture(uShadow, vec4(v + s, z)) + texture(uShadow, vec4(v - s, z))
        + texture(uShadow, vec4(v + t, z)) + texture(uShadow, vec4(v - t, z))) * .25;
}

void main() {
  vec3 toEye = uEye - vPos;
  float dist = length(toEye);
  vec4 fine = texture(uNoise, vUv * .9), broad = texture(uNoise, vUv * .17 + .3);

  // Roughen the surface with the slope stored in the noise texture.
  vec3 n = normalize(vNormal);
  vec3 px = dFdx(vPos), py = dFdy(vPos);
  vec2 ux = dFdx(vUv), uy = dFdy(vUv);
  vec3 t = cross(py, n) * ux.x + cross(n, px) * uy.x, b = cross(py, n) * ux.y + cross(n, px) * uy.y;
  float k = inversesqrt(max(max(dot(t, t), dot(b, b)), 1e-12));
  vec2 slope = (fine.gb - .5) * 1.1 + (broad.gb - .5) * .7;
  n = normalize(n - (t * slope.x + b * slope.y) * k);

  vec3 c = vColour * (.5 + .55 * fine.r + .5 * broad.r);
  c = mix(c, vec3(.075, .088, .05), smoothstep(.56, .74, broad.r) * .55 * step(vColour.r, .5));

  vec3 l = uFire - vPos;
  float d = length(l);
  l /= d;
  float lit = max(dot(n, l), 0.) * shadow(-l * d, normalize(vNormal));
  vec3 h = normalize(l + toEye / dist);
  float shine = pow(max(dot(n, h), 0.), 24.) * .10;
  float corner = mix(.55, 1., smoothstep(0., .6, vPos.y + max(vNormal.y, 0.) * smoothstep(0., .9, 3.4 - abs(vPos.x))));
  vec3 light = c * vec3(1, .47, .16) * 7.6 * uGlow * lit / (1. + d * d * 1.05);
  light += vec3(1, .5, .2) * shine * 6. * uGlow * lit / (1. + d * d);
  light += c * vec3(1, .42, .15) * .13 * uGlow * corner / (1. + d * d * .12);
  light += c * vec3(.32, .42, .46) * (.36 * max(dot(n, normalize(vec3(-.25, .7, .35))), 0.) + .16) * corner;

  float fog = exp(-dist * dist * .0042);
  o = vec4(mix(vec3(.026, .036, .041) * (.7 + 1.6 * smoothstep(8., 26., vPos.z)), light, fog), 1);
  o.rgb = tone(o.rgb);
}
