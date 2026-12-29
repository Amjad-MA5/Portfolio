// What everything on the globe looks like. Land, sea, clouds and air come from The Ruthless Conquest,
// the game set in this world. The creation, the hymn and the battle were made for this page.
import { ASPECT, H, R, RISE, SIZE, SLAB } from "./terrain.js";

const f = (x) => (Number.isInteger(x) ? `${x}.0` : String(x));

/** The holy land, where everything begins, and the plain in the north of the Nulian Empire. */
export const HOLY = [(0.5889 - 0.5) * SIZE, (0.1517 - ASPECT / 2) * SIZE];
export const PLAIN = [(0.751 - 0.5) * SIZE, (0.258 - ASPECT / 2) * SIZE];
/** The spur of the mountains to the left of Bilbiza's people, where the archers hid. */
export const SPUR = [(0.7 - 0.5) * SIZE, (0.312 - ASPECT / 2) * SIZE];

const PLACE = `
#define SIZE ${f(SIZE)}
#define MAPH ${f(H)}
#define PR ${f(R)}
const vec2 HOLY = vec2(${HOLY.map(f)});
const vec2 PLAIN = vec2(${PLAIN.map(f)});
vec3 up(vec3 p){ return normalize(p + vec3(0., PR, 0.)); }
vec3 place(vec2 q, float h){ float d = length(q), s = d < 1e-5 ? 1. / PR : sin(d / PR) / d; return vec3(q.x * s, cos(d / PR), q.y * s) * (PR + h) - vec3(0., PR, 0.); }
float sq(float x){ return x * x; }
float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
uniform float uBirth;
float born(vec2 q){ return uBirth * 13. - distance(q, HOLY) - nn(q * 2.6) * .7; }   // how long ago the word reached this place
`;

const LIGHT = `${PLACE}
uniform float uTime, uDark, uSunP, uSky, uAnthem; uniform vec3 uSun, uAir, uEye; uniform vec4 uShock;
uniform sampler2D tClouds;
const vec3 MOON = vec3(-.655, .555, -.512);
const vec3 GOLD = vec3(1., .62, .16);
vec2 chart(vec3 n){ float s = length(n.xz); return s < 1e-5 ? vec2(0.) : n.xz / s * atan(s, n.y) * PR; }
vec3 tilt(vec3 v, vec3 n){ vec3 w = vec3(n.z, 0., -n.x), c = cross(w, v); return v + c + cross(w, c) / (1. + n.y); }
float daylight(vec3 n){ return smoothstep(-.10, .22, dot(n, uSun)) * uSunP; }
vec3 air(vec3 c, vec3 p, vec3 n){
  float k = 1. - max(dot(n, normalize(uEye - p)), 0.);
  return mix(c, uAir * (.34 + 1.5 * daylight(n)), clamp(pow(k, 3.2) * .95, 0., 1.) * uSky);
}
float ring(vec2 p){ float d = distance(p, uShock.xy) - uShock.z; return uShock.w * (exp(-d * d * 60.) + exp(-abs(d) * 5.) * step(d, 0.) * .35); }
float anthem(vec2 p){ float d = distance(p, HOLY), k = fract(d * .46 - uTime * .20); return uAnthem * (exp(-sq(min(k, 1. - k) * 30.)) + exp(-(1. - k) * 5.) * .10) * exp(-d * .10); }
float cover(vec2 p){ float a = texture(tClouds, p * .13 + vec2(uTime * .0011, 0.)).r, b = texture(tClouds, p.yx * .31 + vec2(0., uTime * .0017)).r; return smoothstep(.40, .92, a * .72 + b * .42); }
`;

export const LAND = {
  vertex: `layout(location = 0) in vec4 aLand; uniform mat4 uCamera; uniform float uLift; out vec2 vQ; out vec3 vP, vL; out float vW; ${PLACE}
void main(){
  vW = aLand.w; vQ = aLand.xy;
  float grown = smoothstep(0., 1.7, born(vQ)), h = aLand.w > 1.5 ? aLand.z : mix(-.045, aLand.z + uLift, grown);
  vL = place(vQ, aLand.z); vP = place(vQ, h); gl_Position = uCamera * vec4(vP, 1.);
}`,
  fragment: `in vec2 vQ; in vec3 vP, vL; in float vW; out vec4 outColor;
uniform sampler2D tRelief, tInk, tLights, tEdge;
uniform vec3 uA, uB, uGlint; uniform vec2 uFrom, uHome;
uniform float uHeld, uWipe, uHot, uMist, uScorch, uFire, uHoly, uFocus, uLights, uDoubt, uClose; uniform int uKind;
${LIGHT}
void main(){
  vec2 q = vQ, t = vec2(q.x / SIZE + .5, .5 - q.y / MAPH);
  vec3 N = up(vL);
  float age = born(q), alive = smoothstep(0., 1.5, age);
  // who holds this ground: B spreads over A from the side its army came from
  float d = distance(q, uFrom) + nn(q * 3.4) * .35 + nn(q * 9.) * .16 - .2;
  float old = smoothstep(uWipe - .06, uWipe + .06, d), behind = max(0., uWipe - d);
  vec3 own = mix(uB, uA, old);
  if (vW > .5) {                                                     // the cliffs
    float k = vW - 1.;
    vec3 c = vec3(.010,.013,.018) + own * uHeld * exp(-k * 7.) * (.55 + uFocus * .8 + uHot * .5) + vec3(.25,.35,.5) * exp(-k * 12.) * .10;
    c += GOLD * (uHoly * exp(-k * 5.) * .7 + exp(-max(age, 0.) * 1.1) * step(0., age) * step(uBirth, .999) * 1.4 * exp(-k * 4.));
    outColor = vec4(air(c * alive * (1. - uMist * .7), vP, N), 1.); return;
  }
  float inner = texture(tEdge, t).r, ink = texture(tInk, t).r;
  vec2 g = vec2(texture(tRelief, vec2(t.x, .5 + t.y * .5)).r, texture(tRelief, vec2(t.x, t.y * .5)).r) * 2. - 1.;
  g = sign(g) * max(vec2(0.), abs(g) - .012);
  float grain = nn(q * 46.) - .5, steep = clamp(length(g) * 1.7, 0., 1.);
  float fine = (nn(q * 130.) + nn(q * 290. + 4.) * .7 - .85) * uClose;
  vec3 n = normalize(N + tilt(vec3(-g.x, 0., -g.y) * 1.9 + vec3(grain + fine * 1.5, 0., nn(q * 46. + 9.) - .5 + fine) * .10, N));
  float lit = max(dot(n, normalize(tilt(MOON, N) + MOON * .45)), 0.);
  vec3 rock = mix(vec3(.030,.037,.050), vec3(.075,.085,.105), steep * .8 + .2 * nn(q * 1.7)) * (1. + fine * .5);
  vec3 dye = mix(own, vec3(dot(own, vec3(.3,.5,.2))), .22);
  rock = mix(rock, dye * .088 + rock * .42, uHeld * (.80 - steep * .42));
  vec3 c = rock * (lit * 2.3 + .10);
  c += vec3(.35,.46,.62) * ink * .055 * smoothstep(.05, .2, inner);
  float line = 1. - smoothstep(.016, .046, inner), halo = exp(-inner * 6.5);
  c += own * uHeld * (halo * .20 + line * 1.15);
  c += vec3(.30,.36,.46) * (1. - uHeld) * (line * .16 + halo * .012);

  // cities, reached one after another by the light of the holy land
  float raw = min(texture(tLights, t).r, .985), city = -log(1. - raw) / 1.55, glow = texture(tLights, t, 4.5).r;
  float power = mix(.62, .9, uHeld) * smoothstep(0., 1.2, uLights * 13. - distance(q, HOLY));
  power *= mix(smoothstep(.55, 1.7, behind), 1., old) * (1. - uDark * .97) * (1. - uScorch) * (1. - uMist * .85);
  power *= 1. - uShock.w * smoothstep(-.2, .1, uShock.z - distance(q, uShock.xy)) * .96;
  // the silent hunt: in the east, one light after another goes out
  float east = smoothstep(1.0, 2.5, q.x + nn(q * 1.6) * .8);
  power *= 1. - smoothstep(0., .10, uDoubt * east * 1.1 - hh(floor(q * 7.)));
  power *= 1. - uDoubt * (1. - smoothstep(.55, .95, distance(q, PLAIN)));   // a deserted plain
  vec3 lamp = mix(vec3(1., .56, .20), own * 1.25 + .06, .26 * uHeld);
  lamp = mix(lamp, vec3(1., .78, .50), smoothstep(.6, 2.2, city) * .75);
  float flicker = .86 + .28 * hh(floor(q * 60.) + floor(uTime * 2.2));

  // every nation shows what it is known for
  float fo = uFocus, away = distance(q, uHome);
  if (fo > .004) {
    if (uKind == 0) {                                                // Gobsil: wall behind wall
      for (int i = 0; i < 4; i++) { float at = .10 + float(i) * .17, w = inner - at; c += vec3(.62,.80,1.) * exp(-w * w * 5200.) * fo * smoothstep(at, at + .2, fo * 1.1) * (1.15 - float(i) * .18); }
    } else if (uKind == 1) {                                         // Barakir: it never recovered
      float burn = nn(q * 13. + 3.) * .6 + nn(q * 37.) * .4;
      c = mix(c, c * .22, fo * .8); power *= 1. - fo * .8;
      c += vec3(2.6,.42,.04) * fo * smoothstep(.58, .80, burn + .06 * sin(uTime * 1.1 + q.x * 5.));
    } else if (uKind == 2) {                                         // Zirilom: an army that will not stop
      float k = fract(away * 1.7 - uTime * .42); c += vec3(1.3,.16,.07) * fo * (exp(-sq((1. - k) * 9.)) + exp(-k * 7.) * .35) * exp(-away * .55);
    } else if (uKind == 3) {                                         // Kuldrikal: mysticism and black magic
      float fog = nn(q * 3. + vec2(uTime * .13, -uTime * .09)) * .6 + nn(q * 7.5 - uTime * .17) * .4;
      lamp = mix(lamp, vec3(.62,.22,1.), fo * .9); c += vec3(.34,.07,.62) * fo * smoothstep(.45, .95, fog) * .95; c *= 1. - fo * .3 * smoothstep(.6, .3, fog);
    } else if (uKind == 4) {                                         // Lyelesya: it sees everything inside its borders
      vec2 at = q - uHome; float a = fract(atan(at.y, at.x) / 6.2832 - uTime * .11), sweep = pow(a, 9.);
      vec2 cell = abs(fract(q * 7.) - .5); float grid = smoothstep(.470, .495, max(cell.x, cell.y));
      lamp = mix(lamp, vec3(.25,.95,1.), fo * .9); c += vec3(.10,.75,.95) * fo * (grid * (.07 + sweep * .55) + sweep * .10); power *= 1. + sweep * 3. * fo;
    } else if (uKind == 5) {                                         // Nulia: its markets have never closed
      float road = smoothstep(.02, .10, raw) * (1. - smoothstep(.16, .5, raw)), cart = smoothstep(.70, 1., nn(q * 17. + vec2(uTime * 1.3, -uTime * .8)));
      power *= 1. + 1.5 * fo; c += vec3(1.,.70,.22) * fo * (road * cart * 1.6 + glow * .5);
    } else if (uKind == 7) {                                         // Gewalt: the forges
      vec2 cell = floor(q * 9.); float beat = fract(uTime * (.45 + hh(cell) * .5) + hh(cell + 7.)), hot = step(.55, hh(cell + 3.)) * smoothstep(.34, .0, length(fract(q * 9.) - .5));
      c += vec3(2.4,.62,.10) * fo * hot * (exp(-beat * 7.) * 1.5 + .12) * smoothstep(.1, .3, inner);
    } else if (uKind == 8) {                                         // Bilbiza: every battle as if it were the last
      float lick = nn(vec2(q.x * 12. + q.y * 9., uTime * 2.1)) * .7 + nn(q * 31. - uTime) * .5; c += vec3(2.2,.60,.10) * fo * (line * (.4 + lick * 1.4) + halo * lick * .32);
    }
  }
  c += lamp * power * (city * city * .85 + city * .62 + glow * .20) * flicker;

  // a front moving through it
  float moving = step(uWipe, 20.), front = exp(-abs(d - uWipe) * 9.) * moving, cellF = hh(floor(q * 8.) + floor(uTime * 9.)), shell = smoothstep(.40, .0, length(fract(q * 8.) - .5));
  c = mix(c, c * .22, smoothstep(0., .1, behind) * (1. - smoothstep(.5, 1.7, behind)) * moving);
  c += vec3(2.8,.72,.12) * front * (.45 + .75 * nn(q * 22. + uTime * 3.));
  c += vec3(4.,1.9,.7) * 2. * step(.93, cellF) * shell * exp(-abs(d - uWipe - .16) * 6.) * moving;
  c += vec3(1.5,.24,.02) * smoothstep(.58,.8, nn(q * 15. + uTime * .2)) * smoothstep(0.,.2,behind) * (1. - smoothstep(.2, 1.5, behind)) * moving;
  // ruin, and war everywhere at once
  c = mix(c, c * .10, uScorch);
  c += vec3(2.4,.38,.03) * uScorch * smoothstep(.62, .80, nn(q * 13. + 3.) * .6 + nn(q * 37.) * .4 + .05 * sin(uTime * .9 + q.x * 5.));
  if (uFire > .004) {
    float heat = nn(q * 3.1 + vec2(uTime * .16, -uTime * .11)) * .55 + nn(q * 9. - vec2(uTime * .35, uTime * .22)) * .30 + nn(q * 27. + uTime * .8) * .15;
    float edge = 1. - uFire * .46; c = mix(c, c * .30, uFire * .8);
    c += (vec3(1.20,.22,.022) * smoothstep(edge, edge + .15, heat) + vec3(.34,.030,.004) * smoothstep(edge - .17, edge, heat) + vec3(1.3,.72,.22) * smoothstep(edge + .18, edge + .28, heat)) * uFire;
  }
  // holy ground
  c = mix(c, c * .75 + GOLD * (.030 + lit * .10), uHoly); c += GOLD * uHoly * (line * 1.5 + halo * .30);
  // one small light: a voice in the east, or the treasure nobody has found
  float g1 = distance(q, uGlint.xy);
  c += vec3(3.4,1.5,.42) * uGlint.z * (exp(-g1 * g1 * 900.) * 3.4 + exp(-g1 * 11.) * .24 + exp(-sq((g1 - fract(uTime * .22) * 1.1) * 60.)) * .10 * (1. - fract(uTime * .22)));
  c += own * uHot * (.04 + halo * .35 + line * .9);

  float grey = dot(c, vec3(.3,.5,.2));
  c = mix(c, vec3(grey) * vec3(.55,.68,.85) * .55, uMist);
  float day = daylight(N);
  if (uSunP > .001) {
    float sl = max(dot(n, uSun), 0.);
    vec3 soil = mix(vec3(.10,.115,.06), vec3(.23,.19,.13), smoothstep(.3, .75, nn(q * 1.3) * .6 + nn(q * 5.) * .4)); soil = mix(soil, vec3(.34,.32,.30), steep);
    vec3 warm = mix(vec3(1.9,.72,.28), vec3(1.5,1.38,1.2), smoothstep(.0, .45, dot(N, uSun)));
    c = mix(c, soil * warm * (sl * .82 + .10) + own * uHeld * (line * .9 + halo * .12), day);
  }
  c += vec3(2.6,1.15,.5) * ring(q) + GOLD * anthem(q) * .85;
  c *= 1. - uDark * .5;
  // the word arrives: first a line of gold, then the land behind it
  float word = step(uBirth, .999) * smoothstep(-.05, .25, age), spark = distance(q, HOLY);
  c = c * alive + GOLD * word * (ink * 2.4 * exp(-max(age - .4, 0.) * .55) + (line * 1.6 + .30) * exp(-max(age, 0.) * 1.9)) + vec3(4.,2.3,.8) * exp(-spark * spark * 90.) * smoothstep(0., .02, uBirth) * pow(1. - uBirth, 6.);
  outColor = vec4(max(air(c, vP, N), 0.), 1.);
}`,
};

const SPHERE = `layout(location = 0) in vec3 aPosition; uniform mat4 uCamera; out vec3 vP; void main(){ vP = aPosition; gl_Position = uCamera * vec4(vP, 1.); }`;

export const SEA = {
  vertex: SPHERE,
  fragment: `in vec3 vP; out vec4 outColor; uniform sampler2D tCoast, tEdge; uniform float uLights; ${LIGHT}
void main(){
  vec3 N = up(vP); vec2 q = chart(N), t = vec2(q.x / SIZE + .5, .5 - q.y / MAPH); vec3 V = normalize(uEye - vP);
  vec2 w = vec2(q.x / (SIZE * 1.49708) + .5, .5 - q.y / (MAPH + SIZE * .49708));
  float in1 = step(0., w.x) * step(w.x, 1.) * step(0., w.y) * step(w.y, 1.), raw = in1 > .5 ? texture(tCoast, w).r : 1., d = pow(raw, 1.6667) * 2.2;
  float near = exp(-d * 3.2), fade = 1. - smoothstep(.35, 1.7, d), alive = smoothstep(0., 2.2, born(q));
  vec3 c = vec3(.0030,.0056,.0110) + vec3(.004,.020,.032) * near;
  float lines = smoothstep(.86, 1., abs(fract(d * 4.6) * 2. - 1.)) * fade * step(.03, d), pulse = exp(-sq((d - fract(uTime * .075) * 2.4) * 5.)) * fade;
  c += vec3(.05,.16,.24) * lines * (.10 + .95 * pulse) + vec3(.03,.10,.15) * pulse * .10;
  vec2 o = vec2(texture(tClouds, q * .9 + uTime * .006).r, texture(tClouds, q.yx * .9 - uTime * .005).r) - .42;
  vec2 o2 = vec2(texture(tClouds, q * 1.7 - uTime * .013).r, texture(tClouds, q.yx * 1.9 + uTime * .011).r) - .42;
  vec3 n = normalize(N + tilt(vec3(o.x, 0., o.y) * .05 + vec3(o2.x, 0., o2.y) * .13, N)), hv = normalize(V + normalize(vec3(-.42,.62,-.66)));
  float sp = max(dot(n, hv), 0.);
  c += vec3(.34,.50,.72) * (pow(sp, 70.) * .085 + pow(sp, 9.) * .010) * (1. - uDark * .7);
  float day = daylight(N);
  if (uSunP > .001) { vec3 hs = normalize(V + uSun); c = mix(c, vec3(.012,.055,.095) + vec3(1.6,1.0,.55) * pow(max(dot(n, hs), 0.), 90.) * .28, day); }
  if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) {                  // the broken isles, dark but for a few lamps
    float isle = texture(tEdge, t).g, far = smoothstep(.10, .22, d), ground = smoothstep(.35, .65, isle) * far, rim = smoothstep(.12, .5, isle) * (1. - smoothstep(.5, .95, isle)) * far;
    float bump = nn(q * 21.) * .6 + nn(q * 55.) * .4, lamp = step(.90, hh(floor(q * 26.))) * smoothstep(.42, .0, length(fract(q * 26.) - .5)) * step(.8, isle);
    vec3 soil = mix(vec3(.030,.038,.050) * (.6 + bump), vec3(.24,.23,.15) * (.5 + bump * .7) * (.3 + max(dot(N, uSun), 0.)), day);
    c = mix(c, soil, ground) + vec3(.16,.24,.33) * rim * .55 * (1. - day) + vec3(1., .60, .24) * lamp * 2.2 * (1. - uDark) * (1. - day) * ground * step(.8, uLights);
  }
  c += (vec3(2.2,.95,.42) * ring(q) + GOLD * anthem(q) * .7) * .55;
  float age = born(q), word = step(uBirth, .999) * smoothstep(-.05, .3, age);
  c = c * alive + GOLD * word * (lines * .5 + .045) * exp(-max(age, 0.) * 1.4);
  outColor = vec4(max(air(c, vP, N), 0.), 1.);
}`,
};

export const CLOUDS = {
  vertex: SPHERE,
  fragment: `in vec3 vP; out vec4 outColor; uniform float uCloud, uClose; ${LIGHT}
void main(){
  vec3 N = up(vP); vec2 q = chart(N);
  float far = smoothstep(2.4, 6.4, length(q * vec2(.82, 1.35) + vec2(0., .5))), k = cover(q), k2 = cover(q + vec2(-.16, -.13));
  float a = k * mix(.10 * (1. - uClose), .50, far) * uCloud, lit = clamp(.42 + (k - k2) * 1.9, .06, 1.);
  vec3 c = mix(vec3(.030,.040,.058), vec3(.12,.15,.20), lit);
  c = mix(c, vec3(1.25,1.05,.88) * (.35 + lit * .8), daylight(N)) + vec3(1.8,.8,.35) * ring(q) * .5 + GOLD * anthem(q) * .35;
  outColor = vec4(air(c, vP, N), a);
}`,
};

const FULL = "out vec2 vUv; void main(){ vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(vUv * 2. - 1., 0., 1.); }";

export const SKY = {
  vertex: FULL,
  fragment: `in vec2 vUv; out vec4 outColor; uniform vec3 uEye, uSide, uUp, uAhead, uAir, uSun; uniform vec2 uLens, uShift; uniform float uSunP, uSky, uSpark, uStars;
void main(){
  vec2 s = (vUv * 2. - 1. - uShift) * uLens;
  vec3 dir = normalize(uAhead + uSide * s.x + uUp * s.y), o = uEye + vec3(0., ${f(R)}, 0.);
  float along = -dot(dir, o), b = length(cross(dir, o)) - ${f(R)};
  vec3 c = (vec3(.0014,.0020,.0042) + vec3(.0035,.0045,.0095) * pow(max(0., 1. - abs(dot(dir, normalize(vec3(.35,.55,-.76)))) * 1.5), 2.)) * uStars;
  if (along > 0.) {
    vec3 close = normalize(o + dir * along); float sun = smoothstep(-.35, .3, dot(close, uSun)) * uSunP, h = max(b, 0.);
    c += (uAir * (exp(-h * 1.9) * .15 + exp(-h * 9.) * .95) * (1. + sun * 3.2) + mix(vec3(.55,.75,1.), uAir * 3., .5) * exp(-h * 44.) * (.34 + sun * 2.) + vec3(1.6,.62,.22) * sun * exp(-h * 4.4) * .4) * uSky;
  }
  outColor = vec4(c, 1.);
}`,
};

// Each star has a home, and a place in the ring round the world for when the hymn calls it.
export const STARS = {
  vertex: `layout(location = 0) in vec4 aStar; layout(location = 1) in vec4 aTint; uniform mat4 uCamera; uniform vec3 uEye, uAhead, uUp; uniform float uTime, uStars, uHalo, uRing, uPixel; out vec3 vC;
void main(){
  vec3 pole = normalize(vec3(-.30, .30, -1.)), u = normalize(cross(pole, vec3(0.,1.,0.))), w = cross(u, pole);
  float a = aStar.y + uTime * .004;
  vec3 home = pole * cos(aStar.x) + (u * cos(a) + w * sin(a)) * sin(aStar.x);
  vec3 axis = normalize(vec3(0., ${f(-R)}, 0.) - uEye), su = normalize(cross(axis, uUp)), sv = cross(su, axis);
  float k = smoothstep(aTint.w * .45, aTint.w * .45 + .55, uHalo), b = aStar.y * 7. + uTime * (.03 + aStar.w * .02), r = uRing * (1.13 + aStar.w * aStar.w * .16);
  vec3 ringAt = axis * cos(r) + (su * cos(b) + sv * sin(b)) * sin(r);
  vec3 d = normalize(mix(home, ringAt, k) + vec3(0., .0001, 0.));
  float seen = smoothstep(aTint.w * .8, aTint.w * .8 + .2, uStars), twinkle = .75 + .25 * sin(uTime * 1.7 + aStar.y * 40.);
  vC = mix(aTint.rgb, vec3(1., .74, .34), k * .8) * (aStar.z * twinkle + k * .35) * seen;
  vec4 p = uCamera * vec4(uEye + d * 60., 1.); p.z = 0.; gl_Position = p;
  gl_PointSize = uPixel * (1.1 + min(aStar.z, 1.6) * .9);
}`,
  fragment: "in vec3 vC; out vec4 outColor; void main(){ float r = length(gl_PointCoord - .5) * 2.; outColor = vec4(vC * exp(-r * r * 2.6) * 1.5, 1.); }",
};

export const LETTERS = {
  vertex: `layout(location = 0) in vec3 aPosition; layout(location = 1) in vec2 aUv; uniform mat4 uCamera; uniform float uLift; out vec2 vUv; void main(){ vUv = aUv; gl_Position = uCamera * vec4(aPosition + normalize(aPosition + vec3(0., ${f(R)}, 0.)) * uLift, 1.); }`,
  fragment: "in vec2 vUv; out vec4 outColor; uniform sampler2D tText; uniform vec4 uInk; void main(){ vec4 t = texture(tText, vUv); outColor = vec4(uInk.rgb * t.r, t.a * uInk.a); }",
};

// Every point is one person: 300 in the east, 2,000 in the west, and the crowd that came afterwards.
// Where somebody stands follows from how far the battle has got, so it plays in both directions.
export const PEOPLE = {
  vertex: `layout(location = 0) in vec4 aWho; layout(location = 1) in vec4 aLuck; uniform mat4 uCamera; uniform float uTime, uBattle, uArmy, uCrowd, uPixel; uniform sampler2D tHeight; out vec4 vC; out float vTall; ${PLACE}
float soil(vec2 q){ return ${f(SLAB)} + texture(tHeight, vec2(q.x / SIZE + .5, .5 - q.y / MAPH)).r * ${f(RISE)}; }
void main(){
  float kind = aWho.z, end = aWho.w, t = min(uBattle, end), fell = smoothstep(end, end + .03, uBattle), seen = uArmy, size = 1.; vec2 q = aWho.xy; vec3 c;
  if (kind < .5) {                                                    // Bilbiza's people
    float go = smoothstep(.13 + aLuck.x * .05, .38 + aLuck.x * .07, t), home = smoothstep(.74 + aLuck.w * .03, 1., t);
    vec2 melee = vec2(-.175 + (aLuck.y - .5) * .20, (aLuck.z - .5) * .46);
    q = mix(aWho.xy, melee, go) + vec2(nn(vec2(aLuck.x * 90., t * 42.)) - .5, nn(vec2(aLuck.y * 90., t * 42. + 9.)) - .5) * .075 * go * (1. - home);
    q = mix(q, vec2(.62, .02) + (aLuck.yz - .5) * .05, home);
    q += PLAIN; c = vec3(3.0, .98, .20);
    if (aLuck.w < 0.) { size = 2.0; c = vec3(5.4, 2.7, .8); }
    c = mix(c, vec3(1.05, .085, .03), fell);
  } else if (kind < 1.5) {                                            // the army of Franco the Eighteenth
    float rank = 1. - smoothstep(-.42, -.12, aWho.x), go = smoothstep(.30 + rank * .16, .62 + rank * .22, t);
    vec2 toward = vec2(-.165 + (aLuck.x - .5) * .24, aWho.y * .72 + (aLuck.y - .5) * .10), chase = vec2(.24 + aLuck.x * .22, (aLuck.z - .5) * .22);
    q = mix(aWho.xy, toward, go * (.35 + .65 * aLuck.z)) + vec2(nn(vec2(aLuck.y * 90., t * 38.)) - .5, nn(vec2(aLuck.z * 90., t * 38. + 5.)) - .5) * .05 * go;
    q = mix(q, chase, step(.955, aLuck.w) * smoothstep(.80, .97, t));
    q += PLAIN; c = vec3(.50, .68, .98) * (.75 + .5 * step(.94, hh(vec2(aLuck.x, floor(uTime * 3. + aLuck.y * 9.)))));
    c = mix(c, vec3(.16, .022, .030), fell);
  } else {                                                            // the crowd in the east
    seen = smoothstep(aLuck.x * .85, aLuck.x * .85 + .15, uCrowd); c = vec3(2.3, .82, .20) * (.6 + .6 * nn(vec2(aLuck.y * 50., uTime * 2.4))); size = .95; fell = 0.;
  }
  vec3 p = place(q, soil(q) + .006); vec4 at = uCamera * vec4(p, 1.);
  float px = uPixel * size * mix(5.6, 4.4, fell) * clamp(3.2 / at.w, .3, 1.5);
  vC = vec4(c * seen * (1. - fell * .35), 1.); vTall = 1. - fell; gl_Position = seen < .004 ? vec4(2., 2., 2., 1.) : at; gl_PointSize = max(px, uPixel * 1.5);
}`,
  fragment: "in vec4 vC; in float vTall; out vec4 outColor; void main(){ vec2 p = (gl_PointCoord - .5) * 2.; p.x *= 1. + vTall * .85; float r = dot(p, p); outColor = vec4(vC.rgb * exp(-r * 3.4), 1.); }",
};

export const ARROWS = {
  vertex: `layout(location = 0) in vec4 aPath; layout(location = 1) in vec3 aShot; uniform mat4 uCamera; uniform float uTime, uVolley; uniform sampler2D tHeight; out float vA; ${PLACE}
void main(){
  float s = fract(uTime / 1.5 + aShot.x) * 1.35 - aShot.y * .055; vec2 q = mix(aPath.xy, aPath.zw, clamp(s, 0., 1.));
  float from = texture(tHeight, vec2(aPath.x / SIZE + .5, .5 - aPath.y / MAPH)).r * ${f(RISE)};
  vA = uVolley * (1. - aShot.y) * step(0., s) * step(s, 1.); gl_Position = uCamera * vec4(place(q, ${f(SLAB)} + mix(from, 0., clamp(s, 0., 1.)) + .01 + .14 * 4. * s * (1. - s)), 1.);
}`,
  fragment: "in float vA; out vec4 outColor; void main(){ outColor = vec4(vec3(1.5, 1.75, 2.2) * vA, 1.); }",
};

// Light that stands on the ground: the pillar over the holy land, and one for each of the eighteen Francos.
export const BEAMS = {
  vertex: `layout(location = 0) in vec3 aFoot; layout(location = 1) in vec4 aBeam; uniform mat4 uCamera; uniform vec3 uEye; uniform float uHoly, uHeirs; out vec2 vUv; out float vA; flat out float vId; ${PLACE}
void main(){
  float id = aBeam.z, on = id < .5 ? uHoly : smoothstep((id - 1.) / 18., (id - 1.) / 18. + .09, uHeirs); vec3 n = up(aFoot), side = normalize(cross(n, uEye - aFoot));
  vUv = aBeam.xy; vA = on; vId = id; float tall = id < .5 ? 3.4 : .95, wide = id < .5 ? .17 : .030;
  gl_Position = uCamera * vec4(aFoot + n * aBeam.y * tall * on + side * aBeam.x * wide, 1.);
}`,
  fragment: `in vec2 vUv; in float vA; flat in float vId; out vec4 outColor; uniform float uTime;
void main(){
  float x = abs(vUv.x), core = exp(-x * x * 16.), fade = pow(clamp(1. - vUv.y, 0., 1.), vId < .5 ? 1.5 : .9);
  vec3 c = vec3(1., .66, .22) * (core * 1.25 + (1. - x) * .20);
  if (vId > 17.5) c = mix(c, vec3(1., .16, .06) * (core * 1.7 + .1), .75) * (.72 + .28 * sin(uTime * 9.) * sin(uTime * 5.3));   // the Eighteenth
  outColor = vec4(c * fade * vA * (vId < .5 ? .85 : 1.35), 1.);
}`,
};

export const SIGN = {
  vertex: "uniform mat4 uCamera; uniform vec3 uAt, uAcross, uDown; out vec2 vUv; void main(){ vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 p = vUv * 2. - 1.; gl_Position = uCamera * vec4(uAt + uAcross * p.x + uDown * p.y, 1.); }",
  fragment: "in vec2 vUv; out vec4 outColor; uniform sampler2D tText; uniform vec3 uTint; void main(){ outColor = vec4(uTint * texture(tText, vUv).a, 1.); }",
};

// ---------- The picture: bright things glow, then it is graded like film.
export const DOWN = {
  vertex: FULL,
  fragment: `in vec2 vUv; out vec4 outColor; uniform sampler2D tFrom; uniform vec2 uTexel; uniform float uFirst;
vec3 s(float x, float y){ vec3 c = min(texture(tFrom, vUv + vec2(x, y) * uTexel).rgb, vec3(14.)); if (uFirst > .5) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(.28, 1.15, m) / (1. + m * .22); } return c; }
void main(){
  vec3 c = (s(-1.,-1.) + s(1.,-1.) + s(-1.,1.) + s(1.,1.)) * .125;
  c += s(0.,0.) * .125 + (s(-2.,-2.) + s(2.,-2.) + s(-2.,2.) + s(2.,2.)) * .03125 + (s(-2.,0.) + s(2.,0.) + s(0.,-2.) + s(0.,2.)) * .0625;
  outColor = vec4(c, 1.);
}`,
};
export const UP = {
  vertex: FULL,
  fragment: `in vec2 vUv; out vec4 outColor; uniform sampler2D tFrom; uniform vec2 uTexel;
vec3 s(float x, float y){ return texture(tFrom, vUv + vec2(x, y) * uTexel).rgb; }
void main(){ outColor = vec4(((s(-1.,-1.) + s(1.,-1.) + s(-1.,1.) + s(1.,1.)) + 2. * (s(-1.,0.) + s(1.,0.) + s(0.,-1.) + s(0.,1.)) + 4. * s(0.,0.)) / 16. * .92, 1.); }`,
};
export const FILM = {
  vertex: FULL,
  fragment: `in vec2 vUv; out vec4 outColor; uniform sampler2D tFrom, tGlow; uniform float uTime, uGlow, uAspect, uFade;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime) * 43758.5453); }
vec3 film(vec3 x){ x *= 1.08; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec2 c = vUv - .5; c.x *= min(uAspect, 1.7) / 1.3; float r = dot(c, c);
  vec3 col = (texture(tFrom, vUv).rgb + texture(tGlow, vUv).rgb * uGlow) * (1. - smoothstep(.12, .85, r) * .62) * uFade;
  col = film(col); col = mix(col * 12.92, 1.055 * pow(max(col, vec3(.0031308)), vec3(1. / 2.4)) - .055, step(.0031308, col));
  outColor = vec4(col + (h(gl_FragCoord.xy) - .5) * .022, 1.);
}`,
};
