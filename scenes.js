// Every view is painted live by a fragment shader. The words the visitor types arrive as a texture
// (red = sharp letters, green = soft glow), so each view can treat them as part of itself.
import { MOOD } from './scenes-mood.js';

const COMMON = `
precision highp float;
uniform vec2 R; uniform float T, K, S; uniform vec3 A; uniform sampler2D W;
#define M min(R.y, R.x * 1.35)
#define TALL step(R.x, R.y * .8)
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3. - 2.*f);
  return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ float a = .5, v = 0.; for (int i = 0; i < 5; i++) { v += a * ns(p); p = p * 2.03 + 17.; a *= .5; } return v; }
vec2 tx(vec2 s){ return texture2D(W, s).rg * K; }
float box(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float cut(float d, float e){ return smoothstep(e, -e, d); }
vec3 stars(vec2 p, float size, float amount){ vec2 q = p * size, i = floor(q), f = fract(q) - .5; float n = h2(i);
  vec2 o = (vec2(h2(i + 3.), h2(i + 9.)) - .5) * .7; float tw = .6 + .4 * sin(T * (1. + n * 3.) + n * 40.);
  return mix(vec3(.7,.85,1.), vec3(1.,.85,.7), h2(i + 5.)) * step(1. - amount, n) * smoothstep(.09, .0, length(f - o)) * tw; }
vec3 scene(vec2 p, vec2 s);
void main(){
  vec2 s = gl_FragCoord.xy / R, p = (gl_FragCoord.xy - .5 * R) / M;
  vec3 c = max(scene(p, s), 0.);
  c *= mix(mix(1., .3, K), 1., smoothstep(0., .46, s.y));
  c *= 1. - .55 * dot(s - .5, s - .5);
  c = c * (1. + c * .12) / (1. + c * .3);
  gl_FragColor = vec4(c + (h2(gl_FragCoord.xy + fract(T) * 61.) - .5) * .028, 1.);
}`;

export const SCENES = {
  ...MOOD,

  // Fogged glass: drops run down and clear it, and typed words are wiped into it with a finger.
  rain: `
vec3 city(vec2 p, float b){
  vec3 c = mix(vec3(.62,.42,.36), vec3(.10,.15,.26), smoothstep(-.28, .42, p.y));
  for (int i = 0; i < 3; i++) { float k = float(i), w = .10 + k * .05, x = p.x / w + k * 7.3, id = floor(x);
    float e = b * .45 + .02, h = mix(h1(id + k * 40.), h1(id + 1. + k * 40.), smoothstep(1. - e, 1., fract(x)));
    float top = -.02 + h * .34 - k * .13;
    c = mix(c, mix(vec3(.24,.25,.36), vec3(.06,.075,.13), k / 2.), smoothstep(b * .05 + .003, -b * .05 - .003, p.y - top)); }
  for (int j = 0; j < 4; j++) { float k = float(j), sc = 5. + k * 3.5; vec2 q = p * sc + k * 7.3, i = floor(q), f = fract(q) - .5;
    float n = h2(i + k * 11.), d = length(f - (vec2(h2(i + 3.), h2(i + 9.)) - .5) * .5), rad = mix(.045, .25, b);
    vec3 l = n > .86 ? vec3(1.,.22,.18) : n > .78 ? vec3(.3,.9,.75) : n > .62 ? vec3(.75,.85,1.) : vec3(1.,.66,.28);
    float on = step(.44, n) * smoothstep(.20, .02, p.y - h2(i + 2.) * .2);
    c += l * on * smoothstep(rad, rad * .78, d) * (.35 + .65 * h2(i + 6.)) * mix(2.7, .46, b) * (.9 + .1 * sin(T * 2. + n * 50.)); }
  return c; }
vec2 slide(vec2 u, float t){
  float col = floor(u.x * 8.), v = u.y * 1.3 + h1(col) * 9. + t * .07 * (.6 + h1(col + 3.)), row = floor(v), n = h1(col * 31.7 + row * 7.1);
  if (n < .3) return vec2(0.);
  vec2 st = vec2(fract(u.x * 8.) - .5, fract(v)); float ti = fract(t * .11 + n * 5.);
  float y = clamp(.92 - .84 * (ti + .035 * sin(ti * 38.)), .05, .95), al = smoothstep(0., .06, ti) * smoothstep(1., .92, ti);
  float x0 = (n - .5) * .45, x = x0 + .07 * sin(y * 19. + n * 40.), xt = x0 + .07 * sin(st.y * 19. + n * 40.), r = .11 + .09 * h1(n * 90.);
  vec2 d = vec2(st.x - x, (st.y - y) * 6.); d.y *= d.y > 0. ? .62 : 1.;
  float drop = smoothstep(r, r * .1, length(d)) * al, tw = r * .62 * sqrt(clamp((1. - st.y) / (1. - y), 0., 1.));
  float tr = smoothstep(tw, tw * .4, abs(st.x - xt)) * smoothstep(y - .01, y + .03, st.y) * al;
  float bead = smoothstep(.11, .02, length(vec2(st.x - xt, (fract(st.y * 15.) - .5) * .42))) * tr * .55;
  return vec2(drop + bead, tr); }
float beads(vec2 u, float t){ u *= 25.; vec2 i = floor(u), f = fract(u) - .5; float n = h2(i), life = fract(t * .035 + n);
  return smoothstep(.09 + .24 * h2(i + 4.), 0., length(f - (vec2(h2(i + 1.), h2(i + 2.)) - .5) * .3)) * smoothstep(0., .08, life) * smoothstep(1., .5, life) * step(.35, n); }
vec2 wet(vec2 u){ vec2 a = slide(u, T), b = slide(u * 1.8 + 3.1, T * 1.25);
  return vec2(a.x + b.x * .7 + beads(u, T) * .6 + beads(u * 1.9 + 5., T) * .4, max(a.y, b.y * .85)); }
vec3 scene(vec2 p, vec2 s){
  vec2 w = wet(p), e = vec2(.0022, 0.), n = vec2(wet(p + e).x, wet(p + e.yx).x) - w.x, t = tx(s);
  float g = p.x * 64., lane = floor(g), len = .20 * pow(h1(lane), 3.), drip = 0.;
  for (int i = 1; i < 8; i++) drip = max(drip, tx(s + vec2(0., len * float(i) / 8.)).r * (1. - float(i) / 11.));
  drip *= smoothstep(.42, .16, abs(fract(g) - .5));
  float letters = max(t.r, drip), clear = clamp(max(max(w.y, smoothstep(.12, .5, w.x)), letters), 0., 1.);
  vec3 c = city(p + n * .55, mix(.95, .10, clear));
  vec3 mist = vec3(.60,.66,.74) * (.80 + .25 * fb(p * 3. + 4.));
  c = mix(mix(c, mist, .50 + .10 * t.g), c * mix(1.15, .62, letters), clear);
  c += .16 * smoothstep(.15, .75, t.g) * (1. - clear);
  return c + vec3(.9,.95,1.) * pow(clamp(n.y * 3.2, 0., 1.), 2.) * .6; }`,

  // A wet motorway at 2am. Typed words are a neon sign that also shines on the road.
  night: `
const float H = -.05;
vec3 sky(vec2 p){ float y = p.y - H;
  vec3 c = mix(vec3(1.,.36,.40), vec3(.24,.07,.36), smoothstep(-.02, .20, y)); c = mix(c, vec3(.018,.018,.075), smoothstep(.12, .58, y));
  c += stars(p, 26., .30) * smoothstep(.14, .4, y);
  float m = length(p - vec2(.47, .33)); c = mix(c, vec3(1.,.93,.80) * (.86 + .14 * fb(p * 30.)), smoothstep(.050, .047, m)); c += vec3(1.,.75,.6) * .0032 / (m * m + .012);
  for (int i = 0; i < 2; i++) { float k = float(i), w = .042 + k * .030, x = p.x / w + 20. + k * 9., id = floor(x), f = fract(x);
    float h = (.045 + .19 * pow(h1(id + k * 50.), 1.7)) * (.55 + min(abs(p.x) * 1.15, .8)) * (1. - k * .25);
    if (y < h) { c = mix(vec3(.27,.085,.31), vec3(.045,.026,.10), k) * (1. + .6 * smoothstep(h, 0., y));
      vec2 q = vec2(f * (5. + k * 2.), y / .0125), i2 = floor(q), g = fract(q); float n = h2(i2 + id * 3.7);
      float on = step(.60, n) * step(.22, g.x) * step(g.x, .80) * step(.25, g.y) * step(g.y, .78) * step(.08, f) * step(f, .92);
      c += (n > .92 ? vec3(.35,.85,1.) : n > .86 ? vec3(1.,.35,.65) : vec3(1.,.74,.38)) * on * (.35 + .5 * k) * (.8 + .2 * sin(T * .7 + n * 90.)); }
    if (h1(id + 2.) > .72 && y > h) { vec2 a = vec2((f - .5) * w, y - h - .030); c = mix(c, vec3(.05,.03,.10), cut(abs(a.x) - .0011, .0008) * step(a.y, 0.)); c += vec3(1.,.12,.12) * (.35 + .65 * step(0., sin(T * 2. + id))) * .000022 / (dot(a, a) + .000014); } }
  return c; }
vec3 scene(vec2 p, vec2 s){
  p.x += .012 * sin(T * .35); float y = p.y - H; vec3 c; vec2 t = tx(s); float buzz = .93 + .07 * sin(T * 31.) * step(.92, ns(vec2(T * 3., 1.)));
  if (y > 0.) c = sky(p);
  else { float d = -y, X = p.x / d, Z = 1.2 / d + T * 7.; vec2 g = vec2(X * 7., Z * 2.);
    float rough = ns(g) + .5 * ns(g * 2.3), puddle = smoothstep(.36, .82, fb(vec2(X * 1.1, Z * .22)));
    vec3 mirror = sky(vec2(p.x + (rough - .75) * .05 * (.4 + d), H + d * .62));
    c = vec3(.030,.028,.052) * (.7 + .5 * rough) + mirror * mix(.10, .62, puddle) * vec3(.9,.85,1.);
    float paint = step(fract(Z * .22), .45) * (smoothstep(.045, .03, abs(X - .62)) + smoothstep(.045, .03, abs(X + .62))) + smoothstep(.05, .035, abs(abs(X) - 1.9));
    c = mix(c, vec3(1.,.84,.70), paint * .55 * smoothstep(.0, .06, d));
    if (abs(X) > 2.15) c = mix(vec3(.02,.015,.04), vec3(.10,.05,.13), smoothstep(2.32, 2.15, abs(X)));
    c += vec3(1.,.30,.62) * tx(vec2(s.x + (rough - .75) * .035, s.y + 2. * d * M / R.y)).g * .42 * buzz;
    c = mix(c, vec3(.95,.33,.42), exp(-d * 34.) * .75); }
  for (int i = 0; i < 7; i++) { float z = mod(float(i) * 2.6 - T * 2.1, 18.2) + .85, near = smoothstep(18., 12., z);
    for (int j = 0; j < 2; j++) { float sd = float(j) * 2. - 1.; vec2 lamp = vec2(sd * 1.95, 1.62) / z + vec2(0., H), q = p - lamp;
      float px = sd * 2.35 / z, pole = smoothstep(.030 / z, .012 / z, abs(p.x - px)) * step(-1. / z, y) * step(y, 1.72 / z);
      float arm = smoothstep(.022 / z, .008 / z, abs(y - 1.70 / z)) * step(min(abs(px), abs(lamp.x)), abs(p.x)) * step(abs(p.x), max(abs(px), abs(lamp.x))) * step(0., p.x * sd);
      c = mix(c, vec3(.012,.010,.03), max(pole, arm) * near);
      float r = .10 / z; c += vec3(1.,.62,.27) * near * (r * r * .55 / (dot(q, q) + r * r * .05));
      vec2 m = vec2(q.x, (y + 1.62 / z) * .22); c += step(y, 0.) * vec3(1.,.55,.24) * near * r * r * .30 / (dot(m, m) + r * r * .5); } }
  vec2 car = p - vec2((.64 + .10 * sin(T * .4)) / 4.2, H - 1. / 4.2), b = car * 4.2;
  c = mix(c, vec3(.010,.008,.022), max(cut(box(b - vec2(0., .20), vec2(.36, .17), .07), .007), max(cut(box(b - vec2(0., .43), vec2(.27, .14), .09), .007), cut(box(vec2(abs(b.x) - .27, b.y - .03), vec2(.06, .05), .02), .007))));
  c = mix(c, vec3(.35,.12,.25), cut(box(b - vec2(0., .45), vec2(.21, .075), .04), .007) * .7); c += vec3(1.,.45,.55) * cut(abs(box(b - vec2(0., .43), vec2(.27, .14), .09)) - .003, .006) * step(.44, b.y) * .5;
  for (int j = 0; j < 2; j++) { vec2 q = b - vec2((float(j) - .5) * .54, .25); c += vec3(1.,.07,.05) * (cut(box(q, vec2(.075,.028), .02), .015) * 1.6 + .012 / (dot(q, q) + .012)); q.y = (b.y + .22) * .3; c += step(b.y, 0.) * vec3(1.,.05,.05) * .010 / (dot(q, q) + .02); }
  float oz = mod(-T * 7. , 46.) + 1.1; for (int j = 0; j < 2; j++) { vec2 q = (p - vec2((-1.25 + (float(j) - .5) * .5) / oz, H - .72 / oz)) * oz; c += vec3(1.,.95,.85) * .016 / (dot(q, q) + .010) * smoothstep(40., 25., oz); }
  c += vec3(1.,.20,.58) * (pow(t.g, 1.3) * 1.05) * buzz;
  return mix(c, vec3(1.,.90,.95) * 1.25, smoothstep(.25, .8, t.r) * buzz); }`,

  // Walking past houses as the sun comes up. Typed words are clouds.
  morning: `
vec3 roofs(vec3 c, vec2 p, float w, float base, float v, vec3 wall, vec3 roof, float seed, float glow){
  float x = (p.x + T * v) / w + seed, id = floor(x), f = fract(x) - .5, n = h1(id + seed), top = base + w * (.34 + .34 * n), e = .003;
  float slope = top + (.46 - abs(f)) * w * (.55 + .5 * h1(id + 9.));
  float body = step(abs(f), .39) * smoothstep(top + e, top - e, p.y), rf = step(abs(f), .46) * smoothstep(slope + e, slope - e, p.y) * step(top, p.y);
  float ch = step(abs(f - .2), .045) * smoothstep(top + w * .34 + e, top + w * .34 - e, p.y) * step(top, p.y);
  wall *= .88 + .24 * h1(id + 4.); roof *= .85 + .3 * h1(id + 5.);
  c = mix(c, roof * .75, ch); c = mix(c, roof * (f < 0. ? 1.18 : .86), rf); c = mix(c, wall * (f < -.33 ? 1.15 : 1.), body);
  vec2 q = vec2((f + .39) / .78 * 3., (p.y - base) / (w * .30)); vec2 g = fract(q) - .5;
  float win = body * step(abs(g.x), .24) * step(abs(g.y), .28) * step(p.y, top - w * .03);
  return mix(c, mix(roof * .55, vec3(1.,.90,.62) * 1.25, step(.45, h2(floor(q) + id))), win * glow); }
vec3 trees(vec3 c, vec2 p, float w, float base, float v, vec3 col, float seed){
  float x = (p.x + T * v) / w + seed, id = floor(x), n = h1(id + seed); vec2 q = vec2((fract(x) - .5 - (n - .5) * .2) * w, p.y - base); float r = w * (.24 + .10 * n);
  if (n < .3) return c;
  c = mix(c, vec3(.24,.15,.13), step(abs(q.x), .010 * w / .3) * step(q.y, r * 1.6));
  float d = length((q - vec2(0., r * 1.9)) * vec2(1., .84)) - r + (fb((q + id) * 17. / w * .3) - .5) * r * .75;
  float lit = smoothstep(-r, r, dot(q - vec2(0., r * 1.9), vec2(-.75, .66)) + (fb((q + id) * 30. / w * .3) - .5) * r * 1.4);
  return mix(c, mix(col * .55, col * 1.45 + vec3(.16,.10,0.), lit), cut(d, .004)); }
vec3 scene(vec2 p, vec2 s){
  vec2 sun = vec2(-.50, .055), t; float d = length(p - sun);
  vec3 c = mix(vec3(1.,.76,.50), vec3(.42,.72,.93), smoothstep(-.12, .24, p.y)); c = mix(c, vec3(.07,.34,.74), smoothstep(.14, .62, p.y));
  c += vec3(1.,.55,.22) * .060 / (d + .10) + vec3(1.,.9,.7) * smoothstep(.070, .062, d);
  vec2 q = vec2(p.x * 1.5 + T * .010, p.y * 3.6); float f = fb(q + fb(q * 1.7) * .8), f2 = fb(q + vec2(-.10, .02) + fb(q * 1.7) * .8);
  c = mix(c, mix(vec3(.80,.66,.76), vec3(1.,.95,.86), clamp((f - f2) * 4. + .62, 0., 1.)), smoothstep(.52, .80, f) * smoothstep(-.05, .22, p.y) * .85);
  float hill = -.075 + .05 * fb(vec2(p.x * 2.2 + T * .004, 3.)); c = mix(c, vec3(.66,.66,.76), cut(p.y - hill, .003) * .8);
  c = roofs(c, p, .115, -.16, .012, vec3(.83,.66,.62), vec3(.66,.44,.50), 3., .35); c = mix(c, vec3(1.,.80,.60), .22 * smoothstep(.06, -.14, p.y));
  c = trees(c, p, .17, -.19, .024, vec3(.38,.50,.36), 11.);
  c = roofs(c, p, .245, -.25, .040, vec3(.90,.72,.58), vec3(.62,.25,.22), 7., 1.);
  c = trees(c, p, .30, -.27, .055, vec3(.25,.42,.20), 5.);
  float X = p.x + T * .085, sp = 1.15, k = fract(X / sp), y = p.y;
  for (int i = 0; i < 3; i++) { float a = float(i), w = .355 - a * .032 - (.055 + a * .008) * 4. * k * (1. - k); c = mix(c, vec3(.13,.12,.19), smoothstep(.0024, .0010, abs(y - w)) * .85);
    vec2 bq = vec2(fract(X / .031) - .5, (y - w - .0065) / .031); float on = step(.80, h1(floor(X / .031) + a * 77.)) * step(.22, k) * step(k, .62); c = mix(c, vec3(.10,.09,.15), on * cut(length(bq * vec2(1.5, 1.)) - .26, .06)); }
  float px = min(k, 1. - k) * sp; c = mix(c, vec3(.17,.13,.17), cut(px - .0085, .0015) * step(y, .40)); c = mix(c, vec3(.17,.13,.17), max(cut(abs(y - .352) - .005, .001), cut(abs(y - .290) - .004, .001)) * step(px, .075));
  float path = smoothstep(-.262, -.268, y); c = mix(c, mix(vec3(.93,.74,.58), vec3(.58,.45,.47), smoothstep(-.27, -.42, y)) * (.93 + .1 * ns(vec2(X * 30., y * 160.))), path);
  c = mix(c, vec3(.42,.32,.42), path * smoothstep(.09, .0, abs(fract(X * .87 + (y + .27) * 1.8) - .5) - .07) * .45);
  float hedge = -.40 + .05 * fb(vec2((p.x + T * .16) * 11., 2.)); c = mix(c, mix(vec3(.05,.13,.09), vec3(.24,.33,.12), smoothstep(-.045, .0, y - hedge) * fb(vec2((p.x + T * .16) * 40., y * 40.)) * 1.6), cut(y - hedge, .004));
  vec2 g = vec2(p.x + T * .05 + sin(T + y * 9.) * .015, y + T * .035) * 6., gi = floor(g); float n = h2(gi); vec2 lf = fract(g) - .5 - (vec2(h2(gi + 1.), h2(gi + 2.)) - .5) * .6;
  c = mix(c, vec3(1.,.80,.84), step(.80, n) * cut(length(lf * vec2(1., 2.2 + sin(T * 2. + n * 30.))) - .055, .012) * .9);
  vec2 wob = (vec2(fb(p * 9. + T * .07), fb(p * 9. + 7. - T * .05)) - .5) * .011; t = tx(s + wob); vec2 sh = tx(s + wob + vec2(-.004, .012));
  c = mix(c, c * vec3(.55,.66,.85), sh.g * .55);
  float n1 = fb(p * 11. + T * .04), n2 = fb(p * 26. - T * .03), puff = smoothstep(.30, .60, t.r * (mix(.62, .90, TALL) + .5 * n2) + t.g * (n1 * 1.5 - .42));
  return mix(c, mix(vec3(.72,.76,.92), vec3(1.55,1.44,1.32), smoothstep(-.35, .55, (t.r - sh.r) * .8 + (n2 - .35) * 1.6)), puff); }`,

  // Something very large stands up behind the smoke. Typed words burn.
  boss: `
float beast(vec2 p){ p.y -= .008 * sin(T * 1.3) * smoothstep(-.4, .3, p.y); vec2 q = vec2(abs(p.x), p.y);
  float d = length((q - vec2(0., .392)) * vec2(1.10, .90)) - .066; d = min(d, box(q - vec2(0., .335), vec2(.040, .055), .025));
  float u = clamp((q.x - .045) / .29, 0., 1.), mid = .400 - .055 * sin(u * 3.1416) + .150 * u * u * u; d = min(d, max(abs(q.y - mid) - .034 * (1. - u), .03 - q.x) * .85);
  d = min(d, (length((q - vec2(0., -.42)) / vec2(.80, .66)) - 1.) * .55); d = min(d, max(q.y - .325 + q.x * .62, -q.y - .1) * .8);
  float pad = max(length((q - vec2(.40, .045)) / vec2(.215, .150)) - 1., -1.) * .15; d = min(d, pad);
  for (int i = 0; i < 5; i++) { float k = float(i), g = .13 + k * .118, hgt = .125 - abs(k - 2.) * .020; vec2 a = q - vec2(g, .225 - g * .16 - g * g * .30); float lean = (g - .16) * .9; a.x -= a.y * lean + a.y * a.y * 1.6; d = min(d, max(abs(a.x) - .023 * (1. - a.y / hgt), -a.y - .07) * .75); }
  return d; }
vec3 scene(vec2 p, vec2 s){
  p.y -= .12 * TALL; float hit = pow(max(0., sin(T * .8)), 24.); vec2 t0 = tx(s); p += vec2(sin(T * 47.), sin(T * 39.)) * .0028 * hit;
  float r = length(p - vec2(0., .30)), f = fb(p * 2.3 + vec2(T * .04, -T * .13) + fb(p * 3.1 - vec2(0., T * .10)) * 1.2);
  vec3 c = mix(vec3(.035,.003,.012), vec3(.80,.10,.025), smoothstep(.25, .85, f) * smoothstep(.95, .05, r)); c += vec3(1.,.30,.06) * .055 / (r * r * 5. + .16) * (.75 + .5 * f);
  float bolt = abs(p.x - .52 - (fb(vec2(p.y * 6., floor(T * 1.6))) - .5) * .34); c += vec3(1.,.55,.40) * .0016 / (bolt + .001) * step(.86, h1(floor(T * 1.6))) * smoothstep(1., .2, fract(T * 1.6)) * step(-.1, p.y);
  float d = beast(p), skin = fb(p * 15.), body = cut(d, .0025);
  vec3 b = vec3(.022,.006,.012) + vec3(.16,.035,.02) * skin * smoothstep(-.10, .0, d); b += vec3(1.,.33,.08) * exp(min(d, 0.) * 105.) * (.55 + .8 * smoothstep(0., .3, abs(p.x)));
  float crack = abs(ns(p * 11. + fb(p * 8.) * 1.3) - .5); b += vec3(1.,.26,.04) * smoothstep(.030, .0, crack) * smoothstep(.10, -.18, p.y) * (.45 + .4 * sin(T * 1.6)) * .8;
  c = mix(c, b, body);
  vec2 e = vec2(abs(p.x) - .029, p.y - .394 + .008 * sin(T * 1.3)); e.y -= e.x * .42; float eye = max(length(e * vec2(1., 2.7)) - .019, -(e.y + .0065)); c += vec3(1.,.72,.20) * cut(eye, .0025) * 2.6 + vec3(1.,.30,.05) * .00055 / (dot(e, e) + .0007);
  float seam = abs(p.x) - .012 - .05 * fb(vec2(p.y * 14., 2.)); c += vec3(1.,.34,.06) * body * smoothstep(.012, .0, abs(seam)) * smoothstep(.12, -.10, p.y) * (.5 + .3 * sin(T * 1.6));
  c = mix(c, vec3(.25,.03,.015) * (f + .3), smoothstep(.50, .85, fb(p * 3. + vec2(T * .09, -T * .05))) * smoothstep(.14, -.30, p.y) * .85);
  c += vec3(1.,.28,.04) * smoothstep(-.16, -.62, p.y + .12 * fb(vec2(p.x * 6., T * 1.1))) * .9;
  for (int i = 0; i < 3; i++) { float k = float(i), z = 7. + k * 5.; vec2 g = vec2(p.x + sin(T * .6 + p.y * 5. + k) * .035, p.y - T * (.10 + .05 * k)) * z, gi = floor(g); float n = h2(gi + k * 9.);
    vec2 q = fract(g) - .5 - (vec2(h2(gi + 1.), h2(gi + 2.)) - .5) * .7; c += vec3(1.,.42,.10) * step(.66, n) * smoothstep(.055, .0, length(q)) * (1.1 + sin(T * 7. + n * 60.)) * 1.2; }
  c *= 1. + hit * .5; float fire = 0.;
  for (int i = 1; i < 10; i++) { float k = float(i) - h2(gl_FragCoord.xy + float(i)) * .95; vec2 o = vec2((ns(vec2(p.x * 13. + k * .3, p.y * 9. - T * 2.6)) - .5) * .0042 * k, -.0105 * k); fire += tx(s + o).r * (1. - k / 10.); }
  fire = fire * .30 * (.55 + .9 * ns(vec2(p.x * 24., p.y * 15. - T * 4.))) + t0.g * .22;
  c = mix(c, vec3(.03,.0,.0), t0.g * .45); c += vec3(1.5,.42,.06) * smoothstep(.05, .75, fire) + vec3(1.,.75,.2) * smoothstep(.55, 1.3, fire);
  return mix(c, vec3(1.35,1.12,.62), smoothstep(.3, .75, t0.r)); }`,

  // The last robot, a ringed planet, and typed words as film credits.
  robot: `
vec3 scene(vec2 p, vec2 s){
  p.y -= .07 * TALL; vec3 c = mix(vec3(.07,.30,.33), vec3(.008,.028,.055), smoothstep(-.28, .42, p.y)); vec2 q = p * mat2(.86,.5,-.5,.86);
  float neb = fb(q * vec2(2.2, 4.4) + fb(q * 3.) + T * .006); c += vec3(.05,.33,.34) * smoothstep(.45, .95, neb) * exp(-q.y * q.y * 9.) + vec3(.42,.17,.24) * smoothstep(.52, .98, fb(q * 2.7 + 9.)) * exp(-(q.y - .12) * (q.y - .12) * 16.) * .7;
  c += stars(p, 15., .22) * 1.3 + stars(p + 3., 38., .26) * .8 + stars(p + 8., 75., .30) * .45 * (.5 + neb);
  vec2 g = p - vec2(mix(.43, .22, TALL), .235); float rad = .150, d = length(g); vec3 lit = normalize(vec3(-.72, .42, .50));
  vec2 rp = g * mat2(.94, -.34, .34, .94); float rr = length(rp * vec2(1., 4.4)), band = smoothstep(.205, .215, rr) * smoothstep(.335, .325, rr) * (.45 + .55 * ns(vec2(rr * 95., 1.))) * (1. - .8 * smoothstep(.006, .0, abs(rr - .272)));
  vec3 ring = vec3(1.,.80,.58) * band; if (rp.y > 0.) c = mix(c, ring, band * .8);
  if (d < rad + .004) { vec3 n = vec3(g, sqrt(max(rad * rad - d * d, 0.))) / rad; float l = max(dot(n, lit), 0.), str = fb(vec2(rp.y * 34. + fb(rp * 14.) * 1.6, rp.x * 3. + T * .01));
    vec3 pl = mix(vec3(.80,.42,.30), vec3(1.,.84,.62), str) * (l * 1.25 + .025); pl *= 1. - .55 * smoothstep(.015, .0, abs(rp.y - .020)); pl += vec3(1.,.55,.35) * pow(1. - n.z, 3.) * l * .9; c = mix(c, pl, cut(d - rad, .0018)); }
  c += vec3(1.,.55,.35) * .0010 / (abs(d - rad) + .012) * smoothstep(.5, -.5, dot(g, vec2(.72, -.42)) * 6.) * .7; if (rp.y <= 0.) c = mix(c, ring, band * .92);
  float st = fract(T * .09), go = step(st, .10); vec2 m = p - vec2(-.1 + h1(floor(T * .09)) * .5 - st * 5., .44 - st * 2.); m = m * mat2(.93, -.37, .37, .93); c += vec3(.9,1.,1.) * go * smoothstep(.0018, .0, abs(m.y)) * smoothstep(.18, .0, m.x) * step(0., m.x);
  float far = -.215 + .075 * fb(vec2(p.x * 2.6 + 4., 1.)); c = mix(c, vec3(.045,.17,.19), cut(p.y - far, .002)); c += vec3(.12,.36,.36) * exp(-abs(p.y - far) * 60.) * .35;
  float hill = -.352 + .060 * cos(p.x * 2.3 + .75) + .016 * fb(p.xx * 9.); float hd = p.y - hill; c = mix(c, vec3(.010,.040,.050) + vec3(.03,.07,.07) * fb(p * 40.), cut(hd, .002)); c += vec3(.95,.66,.45) * exp(-abs(hd) * 300.) * smoothstep(-.5, .6, p.x) * .55;
  vec2 b = (p - vec2(-.085, -.300)) / 1.10; float nod = .06 * sin(T * .5), e = .0016;
  vec2 hp = (b - vec2(.004, .150)) * mat2(cos(nod), -sin(nod), sin(nod), cos(nod)); hp.y -= .034;
  float bd = box(b - vec2(0., .078), vec2(.050,.058), .014), hd2 = box(hp, vec2(.050,.036), .014), nk = box(b - vec2(0., .143), vec2(.014,.014), .003);
  float lg = min(box(b - vec2(.058, .018), vec2(.052,.014), .010), box(b - vec2(.106, .030), vec2(.013,.024), .008)), ar = box((b - vec2(.030, .070)) * mat2(.86,.5,-.5,.86), vec2(.012,.044), .010), ear = length(hp - vec2(-.016, 0.)) - .012;
  float an = min(box(hp - vec2(-.016, .056), vec2(.0016,.022), .001), length(hp - vec2(-.016, .082)) - .0055);
  float all = min(min(min(bd, hd2), min(nk, lg)), an); vec2 lb = b + vec2(.012, .010);
  float lit2 = clamp(.5 + 60. * (box(lb - vec2(0., .078), vec2(.050,.058), .014) - bd) * .8, 0., 1.);
  vec3 metal = mix(vec3(.10,.22,.24), vec3(.44,.60,.58), smoothstep(-.06, .06, b.x + (b.y - .1) * .35)) * (1.25 + .45 * fb(b * 60.)); metal += vec3(1.,.70,.46) * exp(min(all, 0.) * 190.) * smoothstep(-.02, .05, b.x) * 1.1;
  c = mix(c, metal, cut(all, e)); c = mix(c, metal * .55, cut(abs(bd) - .0008, .0008) * .6); c = mix(c, metal * 1.12, cut(ar, e)); c = mix(c, vec3(.05,.12,.13), cut(abs(ar) - .0009, .0008) * .8); c = mix(c, vec3(.07,.16,.17), cut(ear, e));
  c = mix(c, vec3(.03,.08,.09), cut(box(b - vec2(-.012, .092), vec2(.020,.014), .003), e)); c += vec3(1.,.42,.25) * cut(length(b - vec2(-.022, .092)) - .0035, .001) * (.5 + .5 * sin(T * 1.7));
  vec2 ey = hp - vec2(.028, .004); float blink = step(.03, fract(T * .21)); c = mix(c, vec3(.02,.06,.07), cut(length(ey) - .0145, e)); c += vec3(1.,.86,.52) * (cut(length(ey * vec2(1., mix(7., 1., blink))) - .0092, .001) * 1.5 + .00010 / (dot(ey, ey) + .00016) * blink);
  vec2 tip = hp - vec2(-.016, .082); c += vec3(1.,.25,.18) * pow(.5 + .5 * sin(T * 2.2), 4.) * (.00009 / (dot(tip, tip) + .00006) + cut(length(tip) - .0055, .001));
  vec2 fl = b - vec2(.185, .012); float sw = fl.y * .10 * sin(T * .9); c = mix(c, vec3(.16,.42,.30), cut(abs(fl.x - sw) - .0014, .001) * step(-.03, fl.y) * step(fl.y, .046)); vec2 pt = fl - vec2(sw, .050); float a = atan(pt.y, pt.x); c = mix(c, vec3(1.,.72,.74), cut(length(pt) - .0085 - .0035 * cos(a * 5.), .001)); c = mix(c, vec3(1.,.86,.4), cut(length(pt) - .0036, .001));
  vec2 t = tx(s); float scan = .93 + .07 * sin(s.y * R.y * 1.2); c = mix(c, c * .55, t.g * .5); return c + vec3(.78,1.,.95) * (smoothstep(.2, .75, t.r) * 1.05 * scan + t.g * .22); }`,

  // Every other vibe until its own view is painted: mountains and mist in the vibe's own colour.
  land: `
vec3 scene(vec2 p, vec2 s){
  float lum = dot(A, vec3(.3,.59,.11)), night = smoothstep(.36, .20, lum), y = p.y;
  vec3 low = mix(mix(A, vec3(1.,.90,.74), .62), A * 1.5 + .10, night), top = mix(A * .62, A * .16 + vec3(.0,.005,.03), night), c = mix(low, mix(A, top, .45), smoothstep(-.14, .20, y)); c = mix(c, top, smoothstep(.10, .62, y));
  c += stars(p, 24., .34) * night * smoothstep(.0, .3, y);
  vec2 sun = vec2((h1(S) - .5) * .95, .10 + .16 * h1(S + 2.)); float d = length(p - sun), sz = mix(.075, .040, night); c += mix(vec3(1.,.72,.42), vec3(.8,.85,1.), night) * .020 / (d + .07); c = mix(c, vec3(1.,.96,.88), smoothstep(sz + .002, sz - .002, d));
  float cl = fb(vec2(p.x * 1.6 + T * .012 + S, y * 7.)); c = mix(c, mix(low * 1.12, vec3(1.), .25 * (1. - night)), smoothstep(.55, .85, cl) * smoothstep(-.02, .25, y) * .55);
  for (int i = 0; i < 6; i++) { float k = float(i) / 5., x = p.x * (1.3 + k * 2.2) + S * 3.7 + float(i) * 11. + T * .006 * (1. + k * 5.);
    float h = .10 - k * .42 + (.30 - k * .17) * (fb(vec2(x, S)) - .38) + .02 * k * ns(vec2(x * 24., 1.)) * step(3.5, float(i)), e = y - h;
    vec3 m = mix(mix(low, A, .35), A * mix(.13, .10, night), pow(k, .8)); m = mix(m, low, smoothstep(.0, -.20, e) * (1. - k) * .75); m += low * .22 * smoothstep(-.012, .0, e) * (1. - k * .6);
    c = mix(c, m, cut(e, .0022)); }
  vec2 b = (p - vec2(mod(T * .018 + h1(S + 5.), 1.7) - .85, .27 + .02 * sin(T * .3))); float fl = 0.; for (int i = 0; i < 5; i++) { float k = float(i); vec2 q = b - vec2(k * .032 - .06, abs(k - 2.) * -.015); q.x = abs(q.x); fl = max(fl, smoothstep(.0022, .0008, abs(q.y - q.x * (.42 + .30 * sin(T * 5. + k)))) * step(q.x, .010)); } c = mix(c, A * .15, fl * .8 * (1. - night));
  vec2 t = tx(s); c = mix(c, c * .40, t.g * .6); return mix(c, vec3(1.55,1.50,1.42), smoothstep(.2, .75, t.r)); }`,
};

const VERTEX = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';

// onBroken runs when a view cannot be painted, so the page can show plain text instead.
export function painter(canvas, onBroken = () => {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const programs = {}, later = gl.getExtension('KHR_parallel_shader_compile');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  function program(name) {
    if (programs[name]) return programs[name];
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, COMMON + SCENES[name]]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    return programs[name] = { p };
  }
  // Preparing a view takes the graphics card up to a second. Asking for anything else before it is done would freeze the page.
  function ready(name) {
    const u = program(name), { p } = u;
    if (u.at) return true;
    if (later && !gl.isContextLost() && !gl.getProgramParameter(p, later.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      console.error(name, gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)));
      onBroken();
    }
    u.at = Object.fromEntries([...'RTKSA'].map(n => [n, gl.getUniformLocation(p, n)]));
    return true;
  }
  return {
    words: source => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source),
    // Paints the view and returns true, or returns false while it is still being prepared.
    draw({ scene, seed, rgb }, time, withWords) {
      if (!ready(scene)) return false;
      const { p, at } = program(scene);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(p);
      gl.uniform2f(at.R, canvas.width, canvas.height);
      gl.uniform1f(at.T, time); gl.uniform1f(at.K, withWords ? 1 : 0); gl.uniform1f(at.S, seed);
      gl.uniform3f(at.A, ...rgb);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
  };
}

// What the neighbours keep in their windows: curtains or a blind in the vibe's colour, and something on the sill.
export function furnish(pen, w, h, seed, rgb, lit) {
  const rnd = n => { const x = Math.sin(seed * 91.7 + n * 37.3) * 43758.5; return x - Math.floor(x); };
  const tone = (k, a = 1) => `rgba(${rgb.map(c => Math.round(Math.min(1, c * k + .05 * k) * 255))},${a})`;
  const sill = h - 3;
  if (!lit && rnd(1) < .28) {
    const end = h * (.32 + rnd(2) * .3), slat = 11;
    for (let y = 0; y < end; y += slat) { const g = pen.createLinearGradient(0, y, 0, y + slat); g.addColorStop(0, tone(1.05)); g.addColorStop(.7, tone(.72)); g.addColorStop(1, tone(.3)); pen.fillStyle = g; pen.fillRect(0, y, w, slat); }
    pen.fillStyle = tone(.95); pen.fillRect(0, end, w, 7);
  } else if (!lit) {
    for (const side of [0, 1]) {
      const wide = w * (.17 + rnd(3 + side) * .15), tied = rnd(6) > .45;
      pen.save(); if (side) { pen.translate(w, 0); pen.scale(-1, 1); }
      const g = pen.createLinearGradient(0, 0, wide, 0);
      for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, tone(i % 2 ? .52 : 1.02));
      pen.fillStyle = g; pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(wide, 0);
      if (tied) { pen.bezierCurveTo(wide, h * .35, wide * .45, h * .5, wide * .36, h * .62); pen.bezierCurveTo(wide * .42, h * .75, wide * .62, h * .86, wide * .6, h); }
      else pen.bezierCurveTo(wide * .94, h * .4, wide * 1.06, h * .7, wide * .98, h);
      pen.lineTo(0, h); pen.fill();
      if (tied) { pen.fillStyle = tone(1.35); pen.fillRect(0, h * .60, wide * .38, 7); }
      pen.restore();
    }
  }
  const x = w * (rnd(8) < .5 ? .27 : .73), dark = '#120d12', thing = Math.floor(rnd(9) * 6);
  const oval = (cx, cy, rx, ry, turn = 0) => { pen.beginPath(); pen.ellipse(cx, cy, rx, ry, turn, 0, 7); pen.fill(); };
  if (lit) return;
  if (thing === 0) { // cat
    const fur = ['#d9924f', '#efe6da', '#8b8792'][Math.floor(rnd(10) * 3)];
    pen.fillStyle = fur; oval(x, sill - 21, 16, 23); oval(x, sill - 49, 12.5, 11);
    for (const d of [-1, 1]) { pen.beginPath(); pen.moveTo(x + d * 12, sill - 50); pen.lineTo(x + d * 10, sill - 68); pen.lineTo(x + d * 2, sill - 58); pen.fill(); }
    pen.strokeStyle = fur; pen.lineWidth = 6; pen.lineCap = 'round'; pen.beginPath(); pen.moveTo(x + 12, sill - 5); pen.bezierCurveTo(x + 40, sill - 2, x + 42, sill - 24, x + 32, sill - 32); pen.stroke();
  } else if (thing === 1) { // plant
    pen.fillStyle = '#2c5a37'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .33, l = 34 - Math.abs(i - 4) * 2; pen.fillStyle = i % 2 ? '#2c5a37' : '#407a48'; oval(x + Math.cos(a) * l * .7, sill - 26 + Math.sin(a) * l * .8, l * .62, 5.5, a); }
    pen.fillStyle = '#b2603c'; pen.beginPath(); pen.moveTo(x - 17, sill - 27); pen.lineTo(x + 17, sill - 27); pen.lineTo(x + 12, sill); pen.lineTo(x - 12, sill); pen.fill(); pen.fillStyle = '#cf7a50'; pen.fillRect(x - 19, sill - 31, 38, 8);
  } else if (thing === 2) { // books
    ['#a8433a', '#d9b45c', '#3f6f86', '#e6dac4', '#55744d'].forEach((c, i) => { const t = 34 + rnd(20 + i) * 20; pen.fillStyle = c; pen.fillRect(x - 28 + i * 11, sill - t, 10, t); pen.fillStyle = '#0003'; pen.fillRect(x - 20 + i * 11, sill - t, 2, t); });
  } else if (thing === 3) { // lamp
    const g = pen.createRadialGradient(x, sill - 46, 4, x, sill - 46, 95); g.addColorStop(0, '#ffc56fcc'); g.addColorStop(1, '#ffc56f00'); pen.fillStyle = g; pen.fillRect(x - 95, sill - 141, 190, 144);
    pen.fillStyle = '#ffe2ab'; pen.beginPath(); pen.moveTo(x - 13, sill - 62); pen.lineTo(x + 13, sill - 62); pen.lineTo(x + 24, sill - 32); pen.lineTo(x - 24, sill - 32); pen.fill(); pen.fillStyle = dark; pen.fillRect(x - 2, sill - 32, 4, 28); oval(x, sill - 2, 14, 4);
  } else if (thing === 4) { // bottle and a flower
    pen.fillStyle = '#8fb8b0cc'; pen.fillRect(x - 10, sill - 32, 20, 32); pen.fillRect(x - 4, sill - 43, 8, 13);
    pen.strokeStyle = '#4a7a4a'; pen.lineWidth = 2.5; pen.beginPath(); pen.moveTo(x, sill - 8); pen.quadraticCurveTo(x - 2, sill - 50, x + 7, sill - 72); pen.stroke();
    pen.fillStyle = '#f4d9d2'; for (let i = 0; i < 6; i++) oval(x + 7 + Math.cos(i * 1.05) * 8, sill - 74 + Math.sin(i * 1.05) * 8, 6, 4, i * 1.05); pen.fillStyle = '#e8a53a'; oval(x + 7, sill - 74, 4.5, 4.5);
  }
}
