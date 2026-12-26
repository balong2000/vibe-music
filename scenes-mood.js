// The ten Mood views. Same rules as scenes.js: p is the place in the picture, s the same place in the words texture.
// shade() darkens the strip behind the small example words in the brightest views.
const AT = `vec2 at(vec2 p){ return p * M / R + .5; }
float shade(vec2 p){ float y = (p.y - mix(.018, .080, TALL)) / .042; return 1. - .42 * K * exp(-y * y) * smoothstep(.56, .30, abs(p.x)); }`;

export const MOOD = {
  // Someone sits in a small boat on a still lake. Typed words stand in the mist and lie on the water.
  lake: `${AT}
const float H = -.07;
vec3 air(vec2 p){ float y = p.y; vec3 mist = vec3(.56,.62,.72), c = mix(mist, vec3(.10,.15,.27), smoothstep(-.02, .50, y));
  float m = length(p - vec2(mix(-.40, -.17, TALL), mix(.31, .47, TALL))); c += vec3(.7,.78,.95) * .010 / (m + .05); c = mix(c, vec3(.86,.90,.97), smoothstep(.034, .030, m) * .75);
  for (int i = 0; i < 3; i++) { float k = float(i), x = p.x * (1.3 + k * 1.5) + k * 9. + 3., h = (.30 - k * .085) * fb(vec2(x, k)) - .045 + k * .012;
    h += step(1.5, k) * .022 * ns(vec2(p.x * 70., 1.)) * (.4 + ns(vec2(p.x * 9., 4.)));
    c = mix(c, mix(mix(vec3(.42,.49,.60), vec3(.10,.145,.22), k / 2.), mist, .62 * smoothstep(h, -.01, y) * (1. - k * .28)), cut(y - h, .002)); }
  return mix(c, mist, .75 * smoothstep(.45, .8, fb(vec2(p.x * 1.7 - T * .015, y * 9. + 3.))) * smoothstep(.16, .0, y)); }
float boat(vec2 b){ float x2 = b.x * b.x, d = max(max(b.y - .06 - .17 * x2, -b.y - .20 * (1. - x2 * x2)), abs(b.x) - 1.);
  vec2 q = b - vec2(-.14, .24); q.x -= q.y * .32; d = min(d, length(q * vec2(1.25, .62)) - .15); d = min(d, length(b - vec2(.045, .475)) - .088);
  q = b - vec2(.30, .12); q = q * mat2(.90, .43, -.43, .90); d = min(d, box(q, vec2(.52, .010), .01));
  return min(d, box(b - vec2(.80, .27), vec2(.012, .13), .01)); }
vec3 scene(vec2 p, vec2 s){
  float y = p.y - H, d = max(-y, 0.); vec2 bp = vec2(mix(.27, .10, TALL), mix(-.185, -.20, TALL) + .0016 * sin(T * .7)); float z = .105;
  float rr = length((p - bp) * vec2(1., 3.4)), ring = sin(rr * 95. - T * 1.3) * exp(-rr * 7.) * smoothstep(.05, .14, rr);
  float rip = (ns(vec2(p.x * 7. + T * .12, d * 120. / (.25 + d * 3.) - T * .25)) - .5) * smoothstep(0., .12, d) + ring * .5;
  vec3 c; if (y > 0.) c = air(vec2(p.x, y)); else { c = air(vec2(p.x + rip * .022, d * .92 + rip * .006)) * mix(.90, .52, smoothstep(0., .45, d)) * vec3(.92,.96,1.05); c += vec3(.55,.65,.82) * (ring * .10 + smoothstep(.36, .5, rip) * .05); }
  vec2 b = (p - bp) / z, f = vec2(b.x + rip * .22, -.30 - b.y);
  c = mix(c, vec3(.035,.055,.095), cut(boat(f), .05) * .72 * step(b.y, -.12)); vec2 l = b - vec2(.80, .22), lf = f - vec2(.80, .22);
  float bt = cut(boat(b), .018); c = mix(c, vec3(.030,.042,.075) + vec3(.55,.30,.12) * .16 / (1. + 9. * dot(l, l)), bt * step(-.17, b.y));
  float fl = .92 + .08 * sin(T * 5.) * sin(T * 3.1); c += vec3(1.,.66,.30) * fl * (.030 / (dot(l, l) + .016) + step(y, 0.) * .040 / (lf.x * lf.x * 5. + lf.y * lf.y * .30 + .05) * step(b.y, -.15));
  vec2 t = tx(s), m = tx(at(vec2(p.x + rip * .030, H + d * 1.0))); c += vec3(.62,.72,.90) * step(y, 0.) * (m.r * .20 + m.g * .16) * smoothstep(.42, .05, d);
  float haze = smoothstep(.30, .75, fb(vec2(p.x * 3. - T * .04, p.y * 7.))); c += vec3(.5,.6,.8) * t.g * .14;
  return mix(c, vec3(.93,.96,1.08), smoothstep(.2, .8, t.r) * (.97 - .30 * haze)); }`,

  // Hot-air balloons over a paper sunburst. Typed words are fat painted letters that bounce.
  balloons: `${AT}
vec3 hue(float n){ return n < .2 ? vec3(.98,.20,.32) : n < .4 ? vec3(.10,.62,.86) : n < .6 ? vec3(1.,.86,.20) : n < .8 ? vec3(.12,.72,.50) : vec3(.98,.98,.94); }
vec3 balloon(vec3 c, vec2 q, float n, vec3 a, vec3 b){
  float w = q.y > 0. ? sqrt(max(1. - q.y * q.y, 0.)) : .15 + .85 * smoothstep(-1.72, .0, q.y), on = cut(abs(q.x) - w, .02) * step(-1.30, q.y) * step(q.y, 1.);
  float u = clamp(q.x / w, -1., 1.), g = asin(u) * n / 3.1416, zig = abs(fract(g * 2.) - .5) * .22, st = mod(floor(g + 20.5), 2.);
  vec3 k = mix(a, b, st); if (abs(q.y + .12 + zig) < .13) k = mix(b, a, st);
  k *= .80 + .42 * clamp(-u * .7 + q.y * .55, -1., 1.) + .10 * abs(fract(g + .5) - .5); k += vec3(1.,.95,.8) * .35 * smoothstep(.34, .0, length(q - vec2(-.42, .48)));
  float ropes = cut(abs(abs(q.x) - .19 + (q.y + 1.3) * -.06) - .010, .012) * step(-1.78, q.y) * step(q.y, -1.28), bk = cut(box(q - vec2(0., -1.90), vec2(.19, .14), .05), .02);
  c = mix(c, vec3(.32,.12,.08), ropes); c = mix(c, vec3(.55,.27,.12) * (.8 + .4 * step(.5, fract(q.y * 12.))), bk); return mix(c, k, on); }
vec3 scene(vec2 p, vec2 s){
  vec2 o = p - vec2(0., -.30); float r = length(o), ray = step(.5, fract(atan(o.x, o.y) * 3.5 + T * .015));
  vec3 c = mix(vec3(1.,.74,.10), vec3(.96,.30,.13), smoothstep(-.18, .30, p.y)); c = mix(c, vec3(.74,.10,.27), smoothstep(.22, .62, p.y)); c *= 1. + .085 * (ray - .5) * smoothstep(.08, .2, r) * 2.;
  c = mix(c, vec3(1.,.93,.55), smoothstep(.142, .138, r)); c += vec3(1.,.7,.2) * .012 / (r + .10);
  float nar = mix(1., .50, TALL);
  for (int i = 0; i < 6; i++) { float k = float(i); vec3 b = k < 1. ? vec3(-.33,.37,.036) : k < 2. ? vec3(.31,.33,.043) : k < 3. ? vec3(-.17,-.13,.050) : k < 4. ? vec3(-.66,.07,.082) : k < 5. ? vec3(.68,.14,.098) : vec3(.33,-.12,.108);
    vec2 at0 = vec2(b.x * nar + .012 * sin(T * .23 + k * 2.), b.y + .016 * sin(T * .5 + k * 1.7)); float far = smoothstep(.09, .03, b.z);
    vec3 a1 = hue(fract(k * .37 + .05)), b1 = hue(fract(k * .37 + .48)); c = balloon(c, (p - at0) / b.z, 7., mix(a1, vec3(1.,.45,.2), far * .3), mix(b1, vec3(1.,.55,.3), far * .3)); }
  for (int i = 0; i < 2; i++) { float k = float(i), h = -.33 - k * .07 + .055 * abs(sin(p.x * (7. - k * 2.) + k * 2. + T * .05)) + .03 * abs(sin(p.x * 17. + k)); c = mix(c, mix(vec3(1.,.72,.42), vec3(1.,.96,.84), k * .6 + .4 * smoothstep(-.05, .0, p.y - h)), cut(p.y - h, .003)); }
  for (int i = 0; i < 3; i++) { float k = float(i), z = 9. + k * 4.; vec2 g = vec2(p.x + .02 * sin(T * .8 + p.y * 6. + k), p.y + T * (.055 - k * .010)) * z + k * 7., gi = floor(g); float n = h2(gi + k * 13.);
    vec2 q = fract(g) - .5 - (vec2(h2(gi + 1.), h2(gi + 2.)) - .5) * .55; float a = n * 40. + T * (1. + n); q = q * mat2(cos(a), -sin(a), sin(a), cos(a)); q.y /= .25 + .75 * abs(cos(T * 2.3 + n * 50.));
    c = mix(c, hue(fract(n * 17.)) * (.8 + .3 * cos(T * 2.3 + n * 50.)), step(.66, n) * cut(box(q, vec2(.050, .085), .01), .012)); }
  c *= shade(p); vec2 v = vec2(s.x, s.y + .008 * sin(p.x * 11. - T * 3.2)); float side = 0.; for (int i = 1; i < 11; i++) side = max(side, tx(v + vec2(-.55, 1.) * float(i) * .0019 * M / R).r);
  vec2 t = tx(v); c = mix(c, c * .62, tx(v + vec2(-.012, .022) * M / R).g * .8); c = mix(c, vec3(.42,.03,.24), smoothstep(.25, .7, side));
  float top = tx(v + vec2(.0, .012) * M / R).r; return mix(c, mix(vec3(1.35,1.32,1.22), vec3(1.30,1.02,.42), top * smoothstep(.0, .16, .20 - p.y) * .8), smoothstep(.3, .7, t.r)); }`,

  // A neon heart behind broken glass. Typed words break along the same cracks.
  shards: `${AT}
float dot2(vec2 v){ return dot(v, v); }
float heart(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return sqrt(dot2(p - vec2(.25, .75))) - .35355; return sqrt(min(dot2(p - vec2(0., 1.)), dot2(p - .5 * max(p.x + p.y, 0.)))) * sign(p.x - p.y); }
vec3 room(vec2 p, float buzz){ vec3 c = mix(vec3(.20,.018,.055), vec3(.030,.004,.018), smoothstep(.0, .75, length(p - vec2(0., .04))));
  for (int i = 0; i < 2; i++) { float k = float(i), z = 4.5 + k * 3.; vec2 g = p * z + k * 4.7, gi = floor(g); float n = h2(gi + k * 5.); vec2 q = fract(g) - .5 - (vec2(h2(gi + 1.), h2(gi + 2.)) - .5) * .5; float r = .16 + .12 * n;
    c += mix(vec3(.9,.12,.22), vec3(1.,.45,.28), step(.8, n)) * step(.55, n) * (smoothstep(r, r * .86, length(q)) * .10 + smoothstep(.03, .0, abs(length(q) - r * .9)) * .05); }
  float d = heart((p - vec2(0., -.235)) / .56) * .56; c += (vec3(1.,.62,.70) * cut(abs(d) - .0045, .0025) + vec3(1.,.07,.22) * (.0042 / (abs(d) + .009) + .10 * smoothstep(.16, -.1, d))) * buzz; return c; }
vec3 scene(vec2 p, vec2 s){
  p.y -= .06 * TALL; vec2 hitAt = vec2(.135, .055), v = p - hitAt; float r = length(v); vec2 q = v / pow(r + .035, .50) * 4.6 + 20., n = floor(q), f = fract(q), mg, mr; float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), e = g + .12 + .76 * vec2(h2(n + g + 3.1), h2(n + g + 9.7)) - f; float d = dot(e, e); if (d < md) { md = d; mr = e; mg = g; } }
  float edge = 8.; vec2 nor = vec2(1., 0.); for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(float(i), float(j)), e = g + .12 + .76 * vec2(h2(n + g + 3.1), h2(n + g + 9.7)) - f; if (dot2(mr - e) > .0001) { float d = dot(.5 * (mr + e), normalize(e - mr)); if (d < edge) { edge = d; nor = normalize(e - mr); } } }
  vec2 id = n + mg; float a = h2(id + 1.), b = h2(id + 5.), open = .85 + .15 * sin(T * .5 + a * 6.); vec2 cq = (id + .12 + .76 * vec2(h2(id + 3.1), h2(id + 9.7)) - 20.) / 4.6; float m2 = dot2(cq), cr = (m2 + sqrt(m2 * m2 + .14 * m2)) * .5; vec2 cen = hitAt + cq / max(sqrt(m2), .001) * cr; float calm = mix(.42, 1., smoothstep(.05, .15, abs(cen.y - .13))); vec2 off = ((vec2(a, b) - .5) * vec2(.050, .036) * open + (p - cen) * (b - .5) * .12) * calm; float w = pow(r + .035, .5) / 4.6;
  float buzz = .90 + .10 * sin(T * 37.) * step(.86, ns(vec2(T * 2.5, 3.))) - .55 * step(.965, ns(vec2(T * 1.7, 8.)));
  vec3 c = room(p + off, buzz) * (.72 + .55 * a); vec2 t = tx(at(p + off + vec2(0., .06 * TALL)));
  c += vec3(.75,.20,.28) * .10 * smoothstep(.35, 1., dot(normalize(vec2(a - .5, b - .5) + .001), vec2(.6, .8))) * (.6 + .4 * sin(p.x * 9. + p.y * 14. + a * 6.));
  c += vec3(1.,.10,.30) * t.g * .50 * buzz; c = mix(c, vec3(1.40,1.06,1.10), smoothstep(.25, .75, t.r) * mix(.75, 1., buzz));
  float gone = step(.74, h2(id + 21.)) * step(cen.y, -.10); c = mix(c, vec3(.018,.002,.010), gone);
  float e = edge * w, lit = max(dot(nor, vec2(-.6, .8)), 0.); c = mix(c, c * .25, cut(e - .0011, .0012)); c += vec3(1.,.68,.72) * smoothstep(.0052, .0014, e) * step(.0010, e) * (.10 + .55 * lit) * (1. - gone * .6);
  c += vec3(1.,.75,.78) * .00035 / (r * r + .0011) * (.5 + .5 * ns(v * 160.));
  for (int i = 0; i < 6; i++) { float k = float(i), h = h1(k + 3.), ph = fract(T * (.045 + .03 * h) + h * 7.), g = T * (1. + h) + k; vec2 u = p - vec2((h1(k + 8.) - .5) * mix(1.2, .6, TALL), .02 - ph * ph * .75); u = u * mat2(cos(g), -sin(g), sin(g), cos(g)); u.x /= .35 + .65 * abs(cos(T * 1.7 + k)); float tri = max(dot(u, vec2(.87, .5)), max(dot(u, vec2(-.87, .5)), -u.y)) - .007 - .006 * h; c = mix(c, vec3(.85,.28,.36) * (.5 + .8 * abs(sin(T * 1.7 + k))), cut(tri, .0015) * smoothstep(0., .1, ph)); }
  return c; }`,

  // First light over a valley while a dandelion lets go. Typed words throw their own rays.
  dawn: `${AT}
float seed(vec2 q){ float d = cut(abs(q.x) - .035, .04) * step(-1., q.y) * step(q.y, 0.), a = atan(q.x, q.y), r = length(q); d = max(d, cut(length((q + vec2(0., 1.05)) * vec2(2., 1.)) - .13, .05));
  return max(d, smoothstep(.16, .02, abs(fract(a * 2.1 + .5) - .5) * r) * step(abs(a), 1.65) * smoothstep(1., .75, r) * .85 + cut(abs(r - .92) - .02, .10) * step(abs(a), 1.65) * .35); }
vec3 scene(vec2 p, vec2 s){
  vec2 sun = vec2(mix(-.14, -.06, TALL), -.055), o = p - sun; float r = length(o), an = atan(o.x, o.y);
  vec3 c = mix(vec3(1.,.86,.52), vec3(.36,.60,.50), smoothstep(-.06, .22, p.y)); c = mix(c, vec3(.045,.16,.24), smoothstep(.12, .55, p.y));
  float cl = fb(vec2(p.x * 1.8 + T * .008, p.y * 8.)); c = mix(c, mix(vec3(1.,.74,.50), vec3(.60,.66,.58), smoothstep(.0, .35, p.y)), smoothstep(.50, .80, cl) * .60 * smoothstep(-.04, .12, p.y));
  float rays = ns(vec2(an * 5.5, T * .10)) * .6 + ns(vec2(an * 14. + 7., T * .16)) * .4; c += vec3(1.,.84,.46) * (rays * rays * .62 * exp(-r * 2.4) * smoothstep(-.05, .06, p.y) + .030 / (r + .07)); c = mix(c, vec3(1.35,1.22,.92), smoothstep(.052, .046, r));
  for (int i = 0; i < 5; i++) { float k = float(i) / 4., x = p.x * (1.2 + k * 1.6) + 5. + k * 13., h = -.035 - k * .235 + (.16 - k * .05) * (fb(vec2(x, 2.)) - .42) + .02 * k; h -= .035 * (1. - k) * exp(-o.x * o.x * 40.); float e = p.y - h;
    vec3 g = mix(vec3(.50,.66,.42), vec3(.045,.15,.075), pow(k, .7)); g *= .82 + .45 * fb(vec2(x * 7., e * 60.)); g = mix(g, vec3(1.,.86,.55), (1. - k) * .55 * smoothstep(-.09, .0, e)); g += vec3(1.,.80,.36) * exp(min(e, 0.) * 95.) * .55 * exp(-abs(o.x) * 1.7); g = mix(g, vec3(.95,.86,.62), smoothstep(.35, .8, fb(vec2(p.x * 2.4 - T * .02 + k * 5., e * 11.))) * smoothstep(-.02, -.10, e) * .42 * (1. - k * .8));
    c = mix(c, g, cut(e, .002)); }
  float lean = (.5 + .5 * sin(T * .8 + p.x * 5.)) * .10, gx = p.x + (p.y + .5) * lean; for (int i = 0; i < 2; i++) { float k = float(i), q = gx * (90. - k * 32.) + k * 5., b = floor(q), h = -.40 - k * .035 + .085 * h1(b + k * 31.) * (.5 + ns(vec2(gx * 6., k))); float w = (h - p.y) * 12.; c = mix(c, mix(vec3(.07,.24,.09), vec3(.95,.95,.38), smoothstep(.10, .0, h - p.y) * .75) * (1. - k * .35), smoothstep(.0, .15, w - abs(fract(q) - .5) * 1.6)); }
  vec2 D = vec2(mix(.43, .21, TALL) + .006 * sin(T * .8), mix(-.055, -.105, TALL)), d = p - D; float dr = length(d), da = atan(d.x, d.y), Q = .112;
  c = mix(c, vec3(.24,.34,.14), cut(abs(d.x + .10 * d.y * d.y * 2. + .012 * sin(d.y * 9.)) - .0024, .0012) * step(d.y, 0.));
  float left = smoothstep(.35, .9, sin(da + 1.0) * .5 + .5), fil = smoothstep(.0016, .0003, abs(fract(da * 5.73) - .5) * dr / 5.73) * step(dr, Q * .80), puff = 0.;
  for (int i = 0; i < 3; i++) { float k = float(i), rr = Q * (.94 - k * .24), num = 30. - k * 8., a = da / 6.2832 * num + k * .4, u = (fract(a) - .5) * 6.2832 / num * rr; vec2 g = vec2(u, dr - rr * .86); float l = length(g), up = atan(g.x, g.y); float lost = step(.55, h1(floor(a) + k * 50.)) * left; puff = max(puff, (1. - lost) * smoothstep(.0118, .0070, l) * (.45 + .55 * smoothstep(.34, .0, abs(fract(up * 1.9) - .5))) * step(abs(up), 1.7)); }
  c = mix(c, vec3(1.,.97,.86), clamp(fil * (1. - left * .5) * .75 + puff * 1.05, 0., 1.)); c += vec3(1.,.86,.55) * .0016 / (dr * dr + .012); c = mix(c, vec3(.40,.30,.16), cut(dr - .0085, .002));
  for (int i = 0; i < 9; i++) { float k = float(i), n = h1(k + 2.), ph = fract(T * .026 * (.7 + .6 * n) + k / 9.), z = .019 + .013 * h1(k + 7.); vec2 u = D + vec2(-ph * mix(1.35, .72, TALL), ph * (.10 + .42 * n) + .025 * sin(ph * 14. + k * 2.)) + vec2(-.05, .05); float g = .5 + .5 * sin(ph * 11. + k); vec2 q = (p - u) / z; if (abs(q.x) + abs(q.y) < 3.) { q = q * mat2(cos(g), -sin(g), sin(g), cos(g)); c = mix(c, vec3(1.1,1.04,.88), seed(q) * smoothstep(0., .06, ph) * smoothstep(1., .8, ph)); } }
  c *= shade(p); vec2 ss = at(sun), t = tx(s); float beam = 0.; for (int i = 1; i < 13; i++) beam += tx(mix(s, ss, float(i) * .026)).r * (1. - float(i) / 14.);
  c = mix(c, c * .60, t.g * .55); c += vec3(1.,.82,.42) * beam * .058 * (.65 + .7 * rays); return mix(c, vec3(1.45,1.38,1.12), smoothstep(.25, .75, t.r)); }`,

  // A red poster and a furious scribble, redrawn eight times a second. Typed words are slapped on out of register.
  scribble: `${AT}
float seg(vec2 p, vec2 a, vec2 b){ p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)); }
vec3 scene(vec2 p, vec2 s){
  float j = floor(T * 8.), mad = pow(max(0., sin(T * 1.1)), 6.); vec2 shake = (vec2(h1(j), h1(j + 40.)) - .5) * (.003 + .007 * mad); p += shake;
  float grain = fb(p * 42.), wear = smoothstep(.30, .42, fb(p * 9. + 5.) + .25 * ns(p * 150.));
  vec3 red = vec3(.80,.065,.045), ink = vec3(.045,.012,.018), c = red * (.90 + .20 * grain);
  vec2 g = p * mat2(.866, .5, -.5, .866) * 62.; float dots = length(fract(g) - .5), sh = .60 * smoothstep(.10, .85, length(p * vec2(.85, 1.1) - vec2(0., .05))); c = mix(c, ink, cut(dots - sh, .07) * wear * .93);
  vec2 m = p - vec2(0., mix(.125, .235, TALL)); m.x *= mix(.42, .56, TALL); float a = atan(m.y, m.x) / 6.2832 + .5, n = a * 17., k = floor(n + .5), spike = abs(fract(n + .5) - .5) * 2.;
  float star = .135 + (.075 + .085 * h1(mod(k, 17.) + j * .37)) * (1. - spike) * (1. + mad * .3), sd = (length(m) - star) * .8; c = mix(c, vec3(1.,.80,.10) * (.92 + .12 * grain), cut(sd - .016, .003) * wear); c = mix(c, ink, cut(sd, .003));
  vec2 o = vec2(mix(.47, .06, TALL), mix(-.185, -.150, TALL)), q = (p - o) / mix(1.18, .92, TALL); float d = 9.;
  for (int i = 0; i < 15; i++) { float f = float(i), h = h1(f + j * 1.7), h3 = h1(f * 3.1 + j), t = f * 1.13 + h * .7; vec2 u = q + (vec2(h, h3) - .5) * .058; u = u * mat2(cos(t), -sin(t), sin(t), cos(t)); u += (vec2(ns(u * 15. + f * 7. + j), ns(u * 15. + f * 3. + 9. + j)) - .5) * .060; float R0 = .062 + .0056 * f; d = min(d, abs(length(u * vec2(1., 1.25 + .7 * h3)) - R0) - .0022 - .0020 * h); }
  float blob = length(q + (vec2(ns(q * 17. + j), ns(q * 17. + 9. - j)) - .5) * .07) - .076; c = mix(c, ink, max(cut(d, .0016), cut(blob, .008)));
  for (int i = 0; i < 7; i++) { float f = float(i), t = 3.14 * (.04 + f / 6. * .92) + (h1(f + j) - .5) * .16, r0 = .175 + .015 * h1(f + j * 2.), r1 = r0 + .045 + .045 * h1(f + 5. + j) + mad * .03; vec2 dir = vec2(cos(t), sin(t)), si = vec2(-dir.y, dir.x) * .012, e0 = dir * r0, e1 = dir * mix(r0, r1, .5) + si, e2 = dir * mix(r0, r1, .45) - si, e3 = dir * r1; c = mix(c, ink, cut(min(seg(q, e0, e1), min(seg(q, e1, e2), seg(q, e2, e3))) - .0042, .0015)); }
  vec2 e = vec2(abs(q.x + .004) - .040, q.y - .018); float eye = max(max(length(e * vec2(1., 1.15)) - .029, e.y - e.x * .62 - .004), -e.y - .022); c = mix(c, vec3(1.,.95,.84), cut(eye, .0018)); vec2 pu = e - vec2(-.007 + .003 * h1(j + 3.), -.005); c = mix(c, ink, cut(length(pu) - .0068, .0015));
  float mx = q.x, my = q.y + .052 + abs(mx) * .20, z = abs(fract(mx * 44.) - .5) * .024 - .006; c = mix(c, vec3(1.,.95,.84), cut(max(abs(my) - .017, abs(mx) - .050), .0015)); c = mix(c, ink, max(cut(abs(my - z) - .0020, .0012) * step(abs(mx), .050), 0.));
  vec2 w = shake + (vec2(ns(p * 34. + j * 3.), ns(p * 34. + 9. + j * 3.)) - .5) * .0075, ls = at(p - shake + w - vec2(0., 0.)); float f1 = smoothstep(.35, .6, tx(ls).r), f2 = smoothstep(.35, .6, tx(ls + vec2(-.0075, .0095) * M / R).r);
  c = mix(c, vec3(.92,.075,.045), f2); return mix(c, vec3(1.12,1.06,.94) * (.95 + .08 * grain), f1 * mix(.90, 1., wear)); }`,

  // Jellyfish drift over the clouds at dusk. Typed words shimmer like soap film.
  jelly: `${AT}
vec3 film(float x){ return .62 + .38 * cos(6.2832 * (x + vec3(.0, .28, .58))); }
vec3 jelly(vec3 c, vec2 q, float n, float far){
  float beat = sin(T * 1.15 + n * 9.), w = 1. + .085 * beat, hgt = 1. - .07 * beat; vec2 u = q / vec2(w, hgt * .86); float r = length(u), rim = .10 * cos(u.x * 15.) * .35 - .03;
  float dome = cut(r - 1., .025) * smoothstep(rim - .03, rim + .03, u.y), nz = sqrt(max(1. - r * r, 0.)); vec3 tint = mix(vec3(1.,.55,.85), vec3(.55,.75,1.), fract(n * 3.3));
  float arms = 0.; for (int i = 0; i < 9; i++) { float k = float(i), x0 = (k - 4.) * .20 * w, len = 2.1 + 1.5 * h1(k + n * 20.), y = -q.y; float sway = (.05 + .11 * y) * sin(y * 2.3 - T * 1.15 + k * .55 + n * 5.) * smoothstep(0., .8, y); float thick = i == 2 || i == 4 || i == 6 ? .050 : .014; float ruff = thick > .03 ? .045 * sin(y * 17. + k) * smoothstep(0., .4, y) : 0.; arms += (thick > .03 ? .55 : .75) * smoothstep(thick + .022, thick * .3, abs(q.x - x0 * (1. - .10 * y) - sway) - abs(ruff) * .7) * smoothstep(-.02, .10, y) * smoothstep(len, len * .25, y); }
  c += tint * arms * .55 * (1. - far * .55); float rib = pow(abs(cos(asin(clamp(u.x / max(sqrt(1. - min(u.y * u.y, .98)), .15), -1., 1.)) * 6.)), 14.);
  vec3 body = tint * (.22 + .85 * pow(1. - nz, 1.7)) + film(nz * .9 + n + q.y * .3) * .22 + vec3(1.,.9,1.) * .16 * rib + vec3(1.,.8,.95) * .5 * smoothstep(.42, .0, length((u - vec2(0., .30)) * vec2(1., 1.7))); body += vec3(1.) * smoothstep(.20, .0, length((u - vec2(-.38, .62)) * vec2(1., 1.9))) * .7;
  c = mix(c, c * .50 + body, dome * (.92 - far * .35)); return c + tint * .085 * (1. - far * .6) / (dot(q, q) + .50); }
vec3 bank(vec3 c, vec2 p, float k){ float x = p.x * (1.5 + k * .5) + k * 7. + T * (.008 + k * .006), base = -.09 - k * .115, f = fb(vec2(x * 1.6, p.y * 3.2 + k)), f2 = fb(vec2(x * 1.6 - .10, p.y * 3.2 + k + .17)); float h = base + (f - .5) * .36 + .055 * sin(x * 2.1 + k), e = p.y - h, l = clamp((f - f2) * 4.5 + .5, 0., 1.);
  vec3 g = mix(mix(vec3(.50,.40,.76), vec3(.32,.24,.60), k / 3.), mix(vec3(1.,.80,.86), vec3(.93,.66,.88), k / 3.), l * smoothstep(-.26, .02, e)); return mix(c, g, smoothstep(.022, -.030, e)); }
vec3 scene(vec2 p, vec2 s){
  vec3 c = mix(vec3(1.,.70,.72), vec3(.56,.42,.80), smoothstep(-.14, .16, p.y)); c = mix(c, vec3(.13,.10,.36), smoothstep(.06, .52, p.y)); c += stars(p, 22., .30) * smoothstep(.10, .40, p.y) + stars(p + 5., 44., .25) * .6 * smoothstep(.16, .45, p.y);
  float nar = mix(1., .52, TALL); vec2 mo = p - vec2(mix(-.56, -.19, TALL), mix(.27, .43, TALL)); float m1 = length(mo) - .050, m2 = length(mo - vec2(.024, .012)) - .044; c += vec3(1.,.90,.95) * .0040 / (length(mo) + .05); c = mix(c, vec3(1.,.95,.90), cut(max(m1, -m2), .002));
  c = jelly(c, (p - vec2(-.62 * nar, -.02 + .015 * sin(T * .31))) / .046, .31, 1.); c = jelly(c, (p - vec2(.18 * nar, .345 + .17 * TALL + .012 * sin(T * .27 + 2.))) / .036, .77, 1.); c = bank(c, p, 0.);
  c = jelly(c, (p - vec2(.63 * nar, .165 + .020 * sin(T * .36 + 1.))) / .092, .12, .15); c = bank(c, p, 1.); c = jelly(c, (p - vec2(.27 * nar, -.075 + .018 * sin(T * .42 + 4.))) / .068, .55, 0.); c = bank(c, p, 2.); c = bank(c, p, 3.);
  for (int i = 0; i < 2; i++) { float k = float(i), z = 7. + k * 5.; vec2 g = vec2(p.x + .03 * sin(T * .3 + p.y * 4.), p.y - T * .012) * z + k * 3., gi = floor(g); float n = h2(gi + k * 4.); c += vec3(1.,.85,1.) * step(.72, n) * smoothstep(.05, .0, length(fract(g) - .5 - (vec2(h2(gi + 1.), h2(gi + 2.)) - .5) * .7)) * (.4 + .4 * sin(T + n * 30.)); }
  vec2 v = s + vec2(sin(p.y * 13. + T * .8), cos(p.x * 9. + T * .7)) * .0028, t = tx(v); float up = tx(v + vec2(-.004, .007) * M / R).g, dn = tx(v + vec2(.004, -.007) * M / R).g, swirl = fb(p * 5. + vec2(T * .05, -T * .04));
  c = mix(c, c * .52, t.g * .72); vec3 soap = mix(vec3(1.), film(swirl * 1.6 + p.x * .9 + T * .03), .42) * 1.22; soap += vec3(.55) * clamp((dn - up) * 5., 0., 1.); c += film(p.x * .8 + swirl) * t.g * .10; return mix(c, soap, smoothstep(.25, .75, t.r) * .96); }`,

  // An empty swing at sundown on a worn reel of film. Typed words are part of the projection.
  swing: `${AT}
vec3 scene(vec2 p0, vec2 s){
  float j = floor(T * 14.); vec2 weave = vec2(ns(vec2(j * .31, 1.)) - .5, (h1(j) - .5) * .7) * .0042, p = p0 + weave; float side = mix(1., .52, TALL);
  vec2 sun = vec2(-.33 * side, -.045); float d = length(p - sun); vec3 c = mix(vec3(1.,.66,.28), vec3(.88,.42,.24), smoothstep(-.06, .16, p.y)); c = mix(c, vec3(.33,.22,.27), smoothstep(.08, .56, p.y));
  c += vec3(1.,.60,.24) * .055 / (d + .12); c = mix(c, vec3(1.,.93,.70), smoothstep(.060, .054, d)); float cl = fb(vec2(p.x * 1.5 + T * .006, p.y * 9. + 2.)); c = mix(c, vec3(1.,.72,.46), smoothstep(.52, .78, cl) * smoothstep(-.02, .14, p.y) * .45);
  for (int i = 0; i < 3; i++) { float k = float(i), x = p.x * (1.4 + k) + k * 6. + 2., h = -.085 - k * .050 + .085 * (fb(vec2(x, k)) - .4) + .014 * step(.5, k) * ns(vec2(p.x * 46., k)); c = mix(c, mix(vec3(.90,.52,.28), vec3(.40,.21,.13), k / 2.) + vec3(.35,.20,.05) * exp(-abs(p.y - h) * 60.), cut(p.y - h, .003)); }
  vec2 hp = p - vec2(-.56 * side, -.085); float house = box(hp, vec2(.036, .024), .001), roof = max(hp.y - .056 + abs(hp.x) * .80, .020 - hp.y); c = mix(c, vec3(.26,.13,.10), cut(min(min(house, roof), box(hp - vec2(.020, .048), vec2(.005, .016), .001)), .0015)); c += vec3(1.,.75,.35) * cut(box(hp - vec2(-.012, .0), vec2(.006, .007), .001), .0015) * .9;
  float hill = -.265 + .055 * sin(p.x * 2.1 + 1.4) + .012 * ns(p.xx * 7.); vec3 tree = vec3(.105,.055,.050);
  vec2 q = p - vec2(mix(.655, .315, TALL), 0.); float bend = .030 * sin(q.y * 7. + 1.) - .02, trunk = abs(q.x - bend) - .021 - .030 * smoothstep(-.05, -.30, q.y) - .010 * ns(vec2(q.y * 30., 2.)) * .5; trunk = max(trunk, q.y - .30);
  float reach = mix(.50, .36, TALL), bx = clamp(-q.x / reach, 0., 1.), by = .052 + .050 * sin(bx * 2.6) - .012 * bx, br = max(abs(q.y - by) - mix(.0150, .0038, bx), max(q.x, -q.x - reach)); trunk = min(trunk, br);
  float leaf = 9.; for (int i = 0; i < 11; i++) { float k = float(i); vec2 cc = vec2(-.27 + .056 * k, .262 + .075 * sin(k * 2.3 + .5) + .035 * sin(k * .3)) * vec2(mix(1., .8, TALL), 1.); cc.x += .004 * sin(T * .8 + k); leaf = min(leaf, length((q - cc) * vec2(.9, 1.1)) - .078 - .030 * h1(k + 4.)); }
  float rag = fb(q * 26. + vec2(T * .10, 0.)); leaf += (rag - .45) * .105; vec3 lv = mix(tree * .9, vec3(.82,.40,.12), smoothstep(-.012, .012, leaf + .012) * .55 + .28 * smoothstep(.55, .75, fb(q * 40.)) * smoothstep(.2, -.3, q.x));
  c = mix(c, tree + vec3(.45,.20,.06) * smoothstep(.004, -.0, -trunk - .002) * step(q.x, bend) * .5, cut(trunk, .002)); c = mix(c, lv, cut(leaf, .004));
  float piv = mix(-.300, -.235, TALL), a = .20 * sin(T * 1.25) * (.75 + .25 * sin(T * .13)); vec2 w = q - vec2(piv, .098); w = w * mat2(cos(a), sin(a), -sin(a), cos(a)); float L = .245; float rope = max(abs(abs(w.x) - .029) - .0011, max(w.y, -w.y - L)), seat = box(w - vec2(0., -L), vec2(.037, .0042), .002);
  c = mix(c, vec3(.075,.038,.036), cut(min(rope, seat), .0012)); vec2 sh = p - vec2(q.x - q.x + mix(.655, .315, TALL) + piv + sin(a) * L * -1., hill - .012); c = mix(c, tree, cut(p.y - hill, .003));
  float x = p.x * 120. + sin(T * 1.1 + p.x * 9.) * 1.2 * smoothstep(.0, .05, p.y - hill), gh = hill + .045 * h1(floor(x)) * (.4 + ns(vec2(p.x * 9., 3.))); c = mix(c, mix(tree, vec3(.85,.46,.16), smoothstep(.0, .05, p.y - hill) * .7), smoothstep(.0, .2, (gh - p.y) * 26. - abs(fract(x) - .5) * 1.7) * step(hill - .01, p.y));
  c += vec3(1.,.55,.2) * .16 * step(p.y, hill) * exp(-abs(sh.y) * 26.) * exp(-abs(p.x - sun.x) * 2.2);
  for (int i = 0; i < 9; i++) { float k = float(i), n = h1(k + 5.); vec2 u = vec2((h1(k + 1.) - .5) * 1.5 * side + .05 * sin(T * .3 + k * 2.), -.20 + .30 * n + .03 * sin(T * .4 + k)); c += vec3(1.,.78,.40) * .000032 / (dot(p - u, p - u) + .00005) * (.5 + .5 * sin(T * .9 + k * 3.)); }
  vec2 g = weave * M / R; vec2 t = tx(s + g), t2 = tx(s + g + vec2(.0045, -.0020)); c = mix(c, c * .52, t.g * .75); c += vec3(1.,.36,.10) * t2.r * .55; c += vec3(1.,.70,.35) * t.g * .20; c = mix(c, vec3(1.36,1.24,.98), smoothstep(.2, .85, t.r) * (.93 + .07 * h1(j)));
  float l = dot(c, vec3(.3,.59,.11)); c = mix(c, l * vec3(1.16,.96,.70), .30) + vec3(.030,.014,.010); c *= .955 + .06 * h1(j + 9.);
  float leak = smoothstep(.55, .0, s.x + .16 * sin(T * .23) + .12 * fb(vec2(s.y * 3., T * .2))); c += vec3(1.,.32,.08) * leak * leak * .32 * (.7 + .3 * sin(T * .4));
  for (int i = 0; i < 2; i++) { float k = float(i), n = h1(floor(j / 5.) + k * 17.); c += .11 * step(.45, h1(floor(j / 5.) + k * 3.)) * smoothstep(.0011, .0, abs(s.x - n - .002 * sin(s.y * 9. + j))) * (.4 + .6 * ns(vec2(s.y * 40., j))); }
  vec2 dg = s * vec2(R.x / R.y, 1.) * 6. + h1(j) * 50., di = floor(dg); c = mix(c, vec3(.10,.05,.04), step(.972, h2(di + j)) * smoothstep(.07, .02, length((fract(dg) - .5) * vec2(1., 1. + 3. * h2(di)))) * .8);
  vec2 e = abs(s - .5) * R / M, hb = .5 * R / M; float fr = box(e, hb - .006, .055); return c * mix(1., .10, smoothstep(-.008, .004, fr)) * (1. - .40 * smoothstep(-.20, .02, fr)); }`,

  // A raked sand garden seen from above. Typed words are pressed into the sand.
  sand: `${AT}
float stone(vec2 p, vec2 c, vec2 r, float a){ p -= c; p = p * mat2(cos(a), -sin(a), sin(a), cos(a)); return (length(p / r) - 1.) * min(r.x, r.y); }
vec4 near(vec2 p){ float k = mix(1., .50, TALL); float a = stone(p, vec2(.50 * k, -.115), vec2(.115, .082), .4), b = stone(p, vec2(.335 * k + .02 * TALL, -.215), vec2(.050, .040), -.3), c = stone(p, vec2(-.64 * k, .245 + .15 * TALL), vec2(.078, .060), 1.1); return vec4(a, b, c, min(a, min(b, c))); }
float lines(vec2 p){ vec4 n = near(p); float d = min(min(n.x, n.y + .022), n.z), f = p.y + .020 * sin(p.x * 3.1 + 1.) , ph = d < .098 ? d : f; float edge = smoothstep(.0, .006, abs(d - .098)); float w = abs(fract(ph / .0165) - .5) * 2.; return smoothstep(.08, .92, w) * edge; }
float land(vec2 p){ vec2 t = tx(at(p)); float press = smoothstep(.12, .70, t.r), bank = smoothstep(.20, .60, t.g) * (1. - press); return lines(p) * .0042 * (1. - smoothstep(.10, .55, t.g)) - press * .0085 + bank * .0040 + .0011 * ns(p * 210.) + .010 * fb(p * 2.3); }
vec3 scene(vec2 p, vec2 s){
  vec2 e = vec2(.0016, 0.); float h = land(p); vec3 n = normalize(vec3(h - land(p + e), h - land(p + e.yx), e.x * .92)), L = normalize(vec3(-.62, .58, .62));
  float dif = max(dot(n, L), 0.); vec2 sway = vec2(.010 * sin(T * .5), .006 * sin(T * .37));
  vec3 c = mix(vec3(.085,.185,.200), vec3(.60,.735,.70), dif) * (.86 + .24 * fb(p * 3. + 7.)); c *= .94 + .10 * h2(floor(p * 620.));
  float shade = 0.; for (int i = 0; i < 16; i++) { float k = float(i), g = floor(k / 8.), t = mod(k, 8.) / 8.; vec2 a0 = vec2(mix(.34, .10, TALL) + g * .34 - t * .30, .50 + .30 * TALL - t * (.33 + g * .06)) + sway * (1. + t * 2.); float an = 2.35 + (mod(k, 2.) - .5) * .95 + .10 * sin(T * .6 + k) + g * .3; vec2 q = p - a0; q = q * mat2(cos(an), -sin(an), sin(an), cos(an)); q.x -= .070; float u = clamp((q.x + .070) / .140, 0., 1.), w = .030 * u * (1. - u) * (1.7 - 1.2 * u) + .001; shade = max(shade, smoothstep(.0060, -.0050, abs(q.y - .10 * u * u * .14) - w) * step(abs(q.x), .069)); shade = max(shade, .8 * smoothstep(.006, .001, abs(dot(p - a0, normalize(vec2(.36, -.32))))) * step(length(p - a0), .03)); }
  c *= 1. - .40 * shade;
  vec4 m = near(p), sh = near(p + vec2(-.030, .028)); c *= 1. - .62 * smoothstep(.022, -.012, sh.w); float moss = m.w - .012 * fb(p * 30.) - .003; c = mix(c, mix(vec3(.06,.14,.07), vec3(.30,.42,.17), fb(p * 70.)) * (.7 + .6 * dif), cut(moss, .003));
  if (m.w < .004) { float id = m.w == m.x ? 1. : m.w == m.y ? 2. : 3., sz = id < 1.5 ? .082 : id < 2.5 ? .040 : .060; vec2 g = vec2(near(p + e * 2.).w - near(p - e * 2.).w, near(p + e.yx * 2.).w - near(p - e.yx * 2.).w) / (e.x * 4.); float u = clamp(1. + m.w / sz, 0., 1.); vec3 sn = normalize(vec3(g * pow(u, 1.6) * 1.15 + (vec2(fb(p * 34. + id), fb(p * 34. + 9. + id)) - .5) * .55, .72)); float l = max(dot(sn, L), 0.);
    vec3 st = mix(vec3(.045,.075,.090), vec3(.50,.56,.56), l * l) * (.72 + .55 * fb(p * 60. + id * 5.)); st += vec3(.55,.65,.65) * pow(l, 14.) * .30; st *= 1. - .35 * shade; c = mix(c, st, cut(m.w, .0022)); }
  float ph = fract(T * .021 + .22), fall = smoothstep(.0, .72, ph); vec2 lp = mix(vec2(mix(.10, -.10, TALL), .60 + .3 * TALL), vec2(mix(.19, .04, TALL), -.150), fall) + vec2(.07 * sin(fall * 15.), 0.) * (1. - fall); float an = 1. + 3. * sin(fall * 9.) * (1. - fall), up = (1. - fall);
  for (int i = 0; i < 2; i++) { vec2 q = p - lp - (i == 0 ? vec2(.012, -.012) * (.35 + up * 5.) : vec2(0.)); q = q * mat2(cos(an), -sin(an), sin(an), cos(an)); float r = length(q), a = atan(q.x, q.y), lobes = .0135 + .0175 * pow(abs(cos(a * 2.5)), 2.2) * (.55 + .45 * cos(a)); float lf = cut(r - lobes, .0016) * smoothstep(.0, .03, ph) * smoothstep(1., .94, ph); float stem = cut(max(abs(q.x) - .0010, abs(q.y + .024) - .014), .001) * smoothstep(.0, .03, ph) * smoothstep(1., .94, ph); lf = max(lf, stem); c = i == 0 ? c * (1. - .35 * lf) : mix(c, mix(vec3(.62,.09,.05), vec3(.96,.32,.12), smoothstep(-.02, .02, q.x + q.y * .5) * .8 + .2 * step(.9, abs(cos(a * 2.5)))), lf); }
  vec2 t = tx(s); return mix(c, vec3(1.02,1.10,1.05) * (.70 + .42 * dif), smoothstep(.25, .75, t.r) * .90); }`,

  // Grey umbrellas stream past one yellow one that stands still. Typed words are worn road paint.
  umbrellas: `${AT}
vec4 brolly(vec2 q, float r, vec3 col, float spin){ float a = atan(q.y, q.x) + spin, w = .7854, k = floor(a / w), f = fract(a / w) - .5, d = length(q), edge = r * (.925 + .075 * cos(f * 6.2832 + 3.1416) * -1.) * (.93 + .07 * abs(f) * 2.); float lit = dot(vec2(cos((k + .5) * w - spin), sin((k + .5) * w - spin)), vec2(-.55, .83));
  vec3 c = col * (.80 + .34 * lit) * (.72 + .40 * smoothstep(.0, r, d)); c = mix(c, col * 1.45 + .03, smoothstep(.0026, .0006, (.5 - abs(f)) * w * d) * .45); c = mix(c, col * .45, cut(d - r * .055, .0012)); c += .10 * pow(max(dot(normalize(q + .0001), vec2(-.55, .83)), 0.), 6.) * smoothstep(r, r * .4, d); return vec4(c, cut(d - edge, .0016)); }
vec3 scene(vec2 p, vec2 s){
  vec2 me = vec2(mix(.27, .07, TALL), mix(-.125, -.165, TALL)); float gap = .155;
  float g = fb(p * 60.), big = fb(p * 2.6 + 3.), pud = smoothstep(.46, .66, fb(p * vec2(3.2, 4.4) + 8.)); vec3 c = vec3(.185,.185,.215) * (.62 + .60 * g) * (.75 + .5 * big);
  vec2 rg = p * 13., ri = floor(rg); float rn = h2(ri + floor(T * 1.4 + h2(ri) * 5.) * 7.), rt = fract(T * 1.4 + h2(ri) * 5.); vec2 rq = fract(rg) - .5 - (vec2(h2(ri + rn), h2(ri + rn + 2.)) - .5) * .5; float drop = smoothstep(.030, .0, abs(length(rq) - rt * .30)) * (1. - rt) * step(.35, rn);
  vec3 sky = mix(vec3(.36,.38,.46), vec3(.66,.63,.66), smoothstep(.3, .8, fb(p * 5. + drop * .3 + T * .02))); c = mix(c, sky * .62, pud * .72); c += vec3(.40,.42,.50) * drop * (.12 + .30 * pud);
  vec2 lm = p - me; c += vec3(1.,.72,.25) * (.0052 / (dot(lm, lm) + .024)) * (.5 + .7 * pud);
  vec2 t = tx(s); float worn = smoothstep(.20, .46, fb(p * 24.) + .28 * ns(p * 130.)); float paint = smoothstep(.25, .7, t.r); c = mix(c, vec3(.96,.95,.92) * (.86 + .20 * g), paint * mix(.72, 1., worn));
  float lane = .118; vec2 lp = p - me; float rr = length(lp); vec2 b = me + lp * sqrt(max(rr * rr - gap * gap, .0001)) / max(rr, .001); vec4 top = vec4(0.); float shadow = 0.;
  for (int j = -1; j <= 1; j++) { float row = floor(b.y / lane) + float(j), dir = mod(row, 2.) * 2. - 1., sp = dir * (.030 + .028 * h1(row + 5.)), x = b.x - T * sp + h1(row) * 9.;
    for (int i = -1; i <= 1; i++) { float cell = floor(x / .138) + float(i), n = h2(vec2(cell, row)); if (n < .10) continue; vec2 o = vec2((cell + .5 + (n - .5) * .32) * .138 + T * sp - h1(row) * 9., (row + .5 + (h2(vec2(row, cell)) - .5) * .30) * lane); o.y += .004 * sin(T * 3.2 + n * 30.);
      vec2 v = o - me; o = me + v * sqrt(1. + gap * gap / max(dot(v, v), .0004)); float r = .054 + .013 * h1(n * 90.); float word = 1. - .94 * smoothstep(.16, .115, abs(o.y - mix(.135, .235, TALL))) ; vec2 q = p - o; shadow = max(shadow, smoothstep(r * 1.10, r * .72, length(q - vec2(.016, -.022))) * word);
      vec3 col = mix(vec3(.130,.135,.165), vec3(.430,.430,.475), h1(n * 50.)); if (n > .92) col = vec3(.19,.24,.36); vec4 u = brolly(q, r, col, n * 6. + .10 * sin(T * 1.6 + n * 20.)); u.a *= step(.5, word); if (u.a > top.a) top = u; } }
  c *= 1. - .55 * shadow; c = mix(c, top.rgb, top.a); c *= 1. - .60 * smoothstep(.098, .060, length(lm - vec2(.018, -.026))); vec4 y = brolly(lm, .083, vec3(1.02,.70,.09), .25 + .03 * sin(T * .7)); c = mix(c, y.rgb * 1.12, y.a);
  for (int i = 0; i < 2; i++) { float k = float(i); vec2 q = vec2(p.x + p.y * .16, p.y * .16 + T * (1.1 + k * .4)) * (38. + k * 22.), qi = floor(q); c += vec3(.55,.60,.72) * step(.90, h2(qi + k * 9.)) * smoothstep(.10, .0, abs(fract(q.x) - .5)) * smoothstep(.5, .1, abs(fract(q.y) - .5)) * .11; }
  return c + vec3(.7,.75,.9) * t.g * .05; }`,

  // A ferris wheel by the sea at dusk. Typed words are spelled in fairy lights.
  wheel: `${AT}
float seg(vec2 p, vec2 a, vec2 b){ p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)); }
float heart(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355; vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
vec3 bulb(float k){ return k < 1. ? vec3(1.,.82,.48) : k < 2. ? vec3(1.,.42,.62) : vec3(.55,.85,1.); }
vec3 dusk(vec2 p){ vec3 c = mix(vec3(1.,.66,.46), vec3(.93,.36,.50), smoothstep(-.02, .16, p.y)); c = mix(c, vec3(.27,.10,.36), smoothstep(.10, .46, p.y)); c = mix(c, vec3(.10,.05,.20), smoothstep(.36, .75, p.y));
  float f = fb(vec2(p.x * 1.6 + T * .007, p.y * 7.)); c = mix(c, mix(vec3(1.,.62,.55), vec3(.55,.22,.45), smoothstep(.05, .35, p.y)), smoothstep(.50, .78, f) * .6); return c + stars(p, 24., .26) * smoothstep(.22, .46, p.y); }
vec3 scene(vec2 p, vec2 s){
  const float H = -.235; vec2 C = vec2(mix(.47, .10, TALL), mix(.045, -.02, TALL)); float Q = mix(.255, .195, TALL), w = T * .07; float y = p.y - H; vec3 c;
  float rip = 0.; vec2 v = p; if (y < 0.) { rip = (ns(vec2(p.x * 9., -y * 170. / (.3 - y * 3.) - T * .8)) - .5); v = vec2(p.x + rip * .045 * (.3 - y * 2.), H - y * 1.15); }
  c = dusk(v - vec2(0., H + .02)); vec2 q = v - C; float r = length(q), a = atan(q.y, q.x) - w;
  vec3 iron = vec3(.115,.045,.125); float px = .0014 + .003 * step(y, 0.), S1 = 6.2832 / 14., sa = (fract(a / S1) - .5) * S1, spokes = abs(sin(sa) * r) ;
  float fr = min(abs(r - Q) - .0022, abs(r - Q * .90) - .0014); fr = min(fr, max(spokes - .0011, r - Q)); float z = abs(fract(a / S1 * 2.) - .5) * 2.; fr = min(fr, max(abs(r - mix(Q * .90, Q, z)) * .75 - .0010, abs(r - Q * .95) - Q * .06)); fr = min(fr, abs(r - Q * .42) - .0011); fr = min(fr, r - .017);
  float legs = min(seg(q, vec2(0.), vec2(-.115, H - C.y)), seg(q, vec2(0.), vec2(.115, H - C.y))) - .0048; c = mix(c, iron, cut(min(fr, legs), px));
  float k14 = floor(a / S1 + .5); c += vec3(1.,.55,.60) * .0016 / (abs(r - Q) + .012);
  float n = floor(a / 6.2832 * 84.), ba = (n + .5) / 84. * 6.2832 + w; vec2 bq = q - vec2(cos(ba), sin(ba)) * Q; float tw = .35 + .65 * step(.5, fract((n - floor(T * 5.)) / 6.)); c += bulb(mod(floor(n / 6.), 3.)) * tw * (.0000135 / (dot(bq, bq) + .0000105));
  float m = floor(r / (Q / 9.)); float along = (fract(r / (Q / 9.)) - .5) * Q / 9.; float s2 = (fract(a / S1 + .5) - .5) * S1 * r; c += bulb(mod(k14, 2.)) * step(r, Q * .88) * step(.03, r) * (.3 + .7 * step(.5, fract((m - floor(T * 3.)) / 3.))) * (.0000065 / (along * along + s2 * s2 + .0000085));
  for (int i = 0; i < 14; i++) { float k = float(i), g = k * S1 + w; vec2 o = q - vec2(cos(g), sin(g)) * Q; o.x += o.y * .10 * sin(T * .9 + k * 2.); if (abs(o.x) < .03 && abs(o.y + .02) < .04) { vec3 cc = mod(k, 3.) < 1. ? vec3(.98,.32,.45) : mod(k, 3.) < 2. ? vec3(1.,.74,.36) : vec3(.42,.52,.92); float can = max(length((o - vec2(0., -.0105)) * vec2(.62, 1.)) - .0115, -o.y - .0085); c = mix(c, iron, cut(min(abs(abs(o.x) - .0135) - .0008, abs(o.x) - .0010) , .001) * step(-.020, o.y) * step(o.y, .0)); c = mix(c, cc * (.62 + 16. * (o.y + .038)), cut(max(length((o - vec2(0., -.021)) * vec2(1., 1.05)) - .0175, o.y + .022), .0014)); c = mix(c, cc * 1.1, cut(can, .0014)); c += vec3(1.,.72,.40) * .0000085 / (dot(o + vec2(0., .016), o + vec2(0., .016)) + .00002) * step(-.022, o.y); if (i == 4) c = mix(c, vec3(.10,.03,.10), max(cut(length(o - vec2(-.0048, -.0185)) - .0036, .001), cut(length(o - vec2(.0040, -.0190)) - .0033, .001))); } }
  c = mix(c, iron, cut(r - .015, .0015)); c = mix(c, vec3(1.,.55,.66), cut(heart((q + vec2(0., .0115)) / .021) * .021, .0014)); c += vec3(1.,.35,.5) * .0004 / (r * r + .002);
  float tx0 = v.x * 7.5, ti = floor(tx0), tf = abs(fract(tx0) - .5), th = H + .020 + .034 * h1(ti + 3.), tent = v.y - th - (tf < .40 ? (.40 - tf) * .085 : -.02); vec3 tc = mix(vec3(.24,.07,.20), vec3(.42,.12,.26), step(.5, fract((fract(tx0) - .5) * 5.))); c = mix(c, tc, cut(tent, .002) * step(H, v.y)); float sag = H + .098 - .020 * (1. - pow(abs(fract(v.x * 3.2) - .5) * 2., 2.)); float li = fract(v.x * 38.) - .5; c = mix(c, iron, cut(abs(v.y - sag) - .0006, .001) * .8); vec2 lq = vec2(li / 38., v.y - sag + .003); c += bulb(mod(floor(v.x * 38.), 3.)) * .000014 / (dot(lq, lq) + .000012) * (.7 + .3 * sin(T * 2. + floor(v.x * 38.)));
  if (y < 0.) { c *= mix(vec3(.80,.74,.90), vec3(.40,.34,.52), smoothstep(0., -.24, y)); c += vec3(1.,.62,.52) * smoothstep(.28, .48, rip) * .12 * exp(y * 7.); } c = mix(c, vec3(.06,.03,.09), cut(abs(y) - .0040, .0015) * .9);
  float up = mix(1., .52, TALL); vec2 bo = vec2(-.55 * up + .020 * sin(T * .4), -.02 + .020 * sin(T * .31)), kn = bo + vec2(.012, -.165); for (int i = 0; i < 2; i++) { float k = float(i); vec2 o = bo + vec2(k * .064, k * .040 + .006 * sin(T * .7 + k * 2.)); float sz = .072 - k * .010; vec2 st = o - vec2(0., .002); c = mix(c, vec3(.30,.10,.22), cut(seg(p, st, kn) - .0006, .001)); vec2 u = (p - o) / sz; u.x += .10 * u.y * (k - .5); float h = heart(u) * sz; vec3 hc = mix(vec3(.86,.07,.24), vec3(1.,.42,.56), k); hc *= .72 + .60 * smoothstep(-.4, 1.1, u.y - u.x * .5); hc += vec3(1.,.85,.88) * .75 * smoothstep(.17, .02, length((u - vec2(-.27, .86)) * vec2(1., 1.5))); c = mix(c, hc, cut(h, .0014)); }
  float gz = .0105; vec2 cell = (floor(p / gz) + .5) * gz, on = tx(at(cell)), t = tx(s), dq = p - cell; float id = h2(floor(p / gz)), glow = .72 + .28 * sin(T * 2.4 + id * 40.); c = mix(c, c * .50, t.g * .80); c += vec3(1.,.40,.50) * t.g * .30; c = mix(c, vec3(1.,.62,.62), smoothstep(.25, .7, t.r) * .80);
  return c + vec3(1.,.86,.62) * smoothstep(.35, .7, on.r) * glow * (.000011 / (dot(dq, dq) + .0000085)); }`,
};
