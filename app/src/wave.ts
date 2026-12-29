import * as T from 'three';

// The page background: a field of particles moving as a wave, with an electron riding it.
// At each .scene section the particles leave the wave and gather into that section's object.
// "plate" draws ink dots, "silk" draws short stitches.

type Look = 'plate' | 'silk';
type Part = [geometry: T.BufferGeometry, matrix: T.Matrix4, density?: number, tag?: number];

// One row per section: background, text, particle, highlight, electron and accent, text on the accent.
const palettes: Record<Look, string[][]> = {
  plate: [
    ['#f1eff6', '#1a1029', '#24143d', '#5b2be0', '#5b2be0', '#fff'],
    ['#e8e7ec', '#17141c', '#17141c', '#5b2be0', '#5b2be0', '#fff'],
    ['#f8eef2', '#2a0f22', '#3a1230', '#c2256f', '#c2256f', '#fff'],
    ['#eceef7', '#0f1433', '#141a44', '#4b2ee0', '#4b2ee0', '#fff'],
    ['#f1eff6', '#1a1029', '#24143d', '#5b2be0', '#5b2be0', '#fff'],
    ['#ffffff', '#1a1029', '#1a1029', '#5b2be0', '#5b2be0', '#fff'],
  ],
  silk: [
    ['#e5401f', '#fff4ea', '#ffd9c2', '#ffffff', '#ffffff', '#e5401f'],
    ['#1d2a78', '#f3f0ff', '#aeb9ff', '#ffffff', '#ff6a45', '#1d2a78'],
    ['#f3b7c8', '#4a0a22', '#7d1238', '#d1123f', '#d1123f', '#fff'],
    ['#f2bb2e', '#2a1600', '#4a2400', '#c22f10', '#c22f10', '#fff'],
    ['#5424c9', '#ffffff', '#cdb8ff', '#ffffff', '#ffc23d', '#2a1600'],
    ['#e5401f', '#fff4ea', '#ffe1cf', '#ffffff', '#ffffff', '#e5401f'],
  ],
};

// ---- Geometry helpers

const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
const cylinder = (r: number, h: number, bottom = r, open = false) => new T.CylinderGeometry(r, bottom, h, 48, 6, open);
const tube = (points: number[][], r: number) =>
  new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))), 80, r, 8);
const extrude = (shape: T.Shape, depth: number) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 40 });

function roundedRect<P extends T.Path>(path: P, w: number, h: number, r: number): P {
  const x = -w / 2, y = -h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r);
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h);
  path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  return path;
}

const light = new T.Vector3(-0.45, 0.75, 0.6).normalize();

// Scatters count points over the parts' surfaces. Each is x, y, z and tag * 2 + brightness (0 to 1).
function scatter(count: number, parts: Part[]) {
  const triangles: number[][] = [], cumulative: number[] = [];
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3();
  let total = 0;
  for (const [geometry, matrix, density = 1, tag = 0] of parts) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    const p = flat.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i).applyMatrix4(matrix);
      b.fromBufferAttribute(p, i + 1).applyMatrix4(matrix);
      c.fromBufferAttribute(p, i + 2).applyMatrix4(matrix);
      u.subVectors(b, a).cross(v.subVectors(c, a));
      const area = u.length() / 2;
      if (!area) continue;
      u.normalize();
      const back = u.z < -0.15; // surfaces facing away get few, faint points
      total += area * density * (back ? 0.12 : 1);
      cumulative.push(total);
      const tone = Math.min(0.98, Math.max(0.03, 0.5 + 0.5 * u.dot(light))) * (back ? 0.35 : 1);
      triangles.push([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, tag * 2 + tone]);
    }
  }
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const target = Math.random() * total;
    let lo = 0, hi = cumulative.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const t = triangles[lo];
    let s = Math.random(), w = Math.random();
    if (s + w > 1) { s = 1 - s; w = 1 - w; }
    for (let k = 0; k < 3; k++) out[i * 4 + k] = t[k] + s * (t[k + 3] - t[k]) + w * (t[k + 6] - t[k]);
    out[i * 4 + 3] = t[9];
  }
  return out;
}

// ---- The objects. Tags pick out the parts that the shader moves.

const reelA = [-0.62, 1.62], reelB = [0.95, 1.42];

function filmCamera(): Part[] {
  const quarter = Math.PI / 2;
  const reel = (r: number, hole: number, spread: number) => {
    const shape = new T.Shape();
    shape.absarc(0, 0, r, 0, Math.PI * 2);
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2, path = new T.Path();
      path.absarc(Math.cos(angle) * spread, Math.sin(angle) * spread, hole, 0, Math.PI * 2, true);
      shape.holes.push(path);
    }
    const hub = new T.Path();
    hub.absarc(0, 0, r * 0.09, 0, Math.PI * 2, true);
    shape.holes.push(hub);
    return extrude(shape, 0.3);
  };
  return [
    [new T.BoxGeometry(2.7, 1.5, 1, 20, 12, 8), at(0.15, -0.1)],
    [reel(1, 0.27, 0.6), at(reelA[0], reelA[1], -0.15), 2, 1],
    [new T.TorusGeometry(1, 0.06, 8, 80), at(reelA[0], reelA[1], 0.15), 2, 1],
    [reel(0.78, 0.2, 0.46), at(reelB[0], reelB[1], -0.15), 2, 2],
    [new T.TorusGeometry(0.78, 0.05, 8, 80), at(reelB[0], reelB[1], 0.15), 2, 2],
    // lens and hood
    [cylinder(0.42, 0.7), at(-1.5, 0, 0, 0, 0, quarter), 1.8],
    [cylinder(0.52, 0.22), at(-1.9, 0, 0, 0, 0, quarter), 2],
    [new T.CylinderGeometry(0.95, 0.5, 0.6, 4, 8, true), at(-2.25, 0, 0, quarter / 2, 0, quarter), 1.3],
    // viewfinder, side plate, tripod
    [cylinder(0.13, 1), at(1.7, 0.42, 0.35, 0, 0, quarter), 1.6],
    [cylinder(0.3, 0.2), at(2.25, 0.42, 0.35, 0, 0, quarter), 1.6],
    [new T.TorusGeometry(0.3, 0.04, 8, 40), at(0.7, -0.15, 0.52), 3],
    [cylinder(0.42, 0.25), at(0.15, -0.97), 1.4],
    [cylinder(0.05, 2.6), at(-0.6, -2.25, 0.25, 0.1, 0, -0.55), 2.4],
    [cylinder(0.05, 2.6), at(0.9, -2.25, 0.25, 0.1, 0, 0.55), 2.4],
    [cylinder(0.05, 2.5), at(0.15, -2.25, -0.3, -0.3), 2.2],
    // light beam
    [new T.CylinderGeometry(2.1, 0.35, 3.6, 48, 20, true), at(-4.3, 0, 0, 0, 0, quarter), 0.07, 3],
  ];
}

function dress(): Part[] {
  const outline = [[-2.75, 1.95], [-1.8, 1.5], [-0.8, 0.98], [0, 0.58], [0.25, 0.44], [0.5, 0.47], [0.95, 0.62], [1.3, 0.63], [1.55, 0.5]];
  const radius = (y: number) => {
    const i = Math.max(1, outline.findIndex(([top]) => y <= top));
    const [y0, r0] = outline[i - 1], [y1, r1] = outline[i];
    const t = (y - y0) / (y1 - y0);
    return r0 + (r1 - r0) * (t * t * (3 - 2 * t) + t) / 2;
  };
  const profile = Array.from({ length: 91 }, (_, i) => {
    const y = -2.75 + (4.3 * i) / 91;
    return new T.Vector2(radius(y), y);
  });
  const cloth = new T.LatheGeometry(profile, 160), p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const angle = Math.atan2(z, x), drop = Math.max(0, (0.2 - y) / 3);
    const pleat = 1 + 0.17 * Math.pow(drop, 0.7) * Math.sin(angle * 13 + Math.sin(y * 1.4) * 0.8);
    const neckline = y > 1.1 ? (y - 1.1) * 0.55 * (1 - Math.min(1, Math.abs(x) / 0.5)) : 0;
    const hem = y < -2.6 ? 0.12 * Math.sin(angle * 13) : 0;
    p.setXYZ(i, x * pleat, y - neckline + hem, z * pleat * 0.62);
  }
  return [
    [cloth, at()],
    [new T.TorusGeometry(0.45, 0.05, 8, 60), at(0, 0.27, 0, Math.PI / 2, 0, 0, 1, 0.64, 1), 5],
    [tube([[-0.44, 1.45, 0.05], [-0.42, 1.8, 0], [-0.36, 2.06, 0]], 0.035), at(), 4],
    [tube([[0.44, 1.45, 0.05], [0.42, 1.8, 0], [0.36, 2.06, 0]], 0.035), at(), 4],
    [tube([[-1, 1.86, 0], [-0.45, 2.04, 0], [0, 2.24, 0], [0.45, 2.04, 0], [1, 1.86, 0]], 0.055), at(), 3.5],
    [tube([[0, 2.24, 0], [0, 2.42, 0], [0.17, 2.55, 0], [0.14, 2.76, 0], [-0.06, 2.8, 0], [-0.16, 2.68, 0]], 0.03), at(), 4],
  ];
}

function microphone(): Part[] {
  const parts: Part[] = [[new T.CapsuleGeometry(0.98, 1.15, 16, 60), at(0, 0.75, 0, 0, 0, 0, 1, 1, 0.72), 0.35]];
  for (let i = -4; i <= 4; i++) { // grille ribs
    const x = i * 0.2, c = Math.sqrt(1 - Math.min(0.96, (x / 1.02) ** 2)), h = 0.575 + 0.98 * c, z = 0.74 * c;
    parts.push([tube([[x, 0.75 + h * 0.98, 0.02], [x * 1.02, 0.75 + h * 0.72, z * 0.72 + 0.06], [x * 1.03, 0.75, z + 0.05],
      [x * 1.02, 0.75 - h * 0.72, z * 0.72 + 0.06], [x, 0.75 - h * 0.98, 0.02]], 0.05), at(), 2.2]);
  }
  parts.push(
    [new T.CylinderGeometry(1.04, 1.04, 0.3, 60, 3, true), at(0, 0.72, 0, 0, 0, 0, 1, 1, 0.78), 2.6],
    [new T.BoxGeometry(0.5, 0.24, 0.08), at(0, 0.72, 0.84), 4],
    [new T.TorusGeometry(1.32, 0.07, 10, 80, Math.PI), at(0, 0.35, 0, 0, 0, Math.PI), 2.4],
    [cylinder(0.1, 1.7), at(0, -1.75), 2.4],
    [cylinder(0.2, 0.24), at(0, -1.05), 2.4],
    [cylinder(0.85, 0.16, 1.05), at(0, -2.65), 1.8],
  );
  for (const r of [2, 2.5, 3]) for (const side of [0, Math.PI]) // sound
    parts.push([new T.TorusGeometry(r, 0.022, 6, 60, 1.15), at(0, 0.75, 0, 0, 0, side - 0.575), 1.7, 1]);
  return parts;
}

// x, y, width, height, corner radius
const devices = [[-1.95, 1.35, 0.72, 1.4, 0.14], [1.95, 1.3, 2, 1.3, 0.1], [2.25, -1.35, 0.82, 0.92, 0.24],
  [-2.05, -1.35, 1.35, 1.75, 0.12], [0.1, 2.35, 1, 0.62, 0.3], [0.15, -2.35, 1.7, 0.5, 0.24]];

function connectedDevices(): Part[] {
  const parts: Part[] = [
    [new T.SphereGeometry(0.82, 40, 30), at(), 1.6],
    [new T.TorusGeometry(1.25, 0.018, 6, 120), at(0, 0, 0, 1.25, 0.3), 4],
    [new T.TorusGeometry(1.25, 0.018, 6, 120), at(0, 0, 0, 1.25, -0.9, 0.6), 4],
    [new T.BoxGeometry(2.4, 0.08, 0.4), at(1.95, 0.6, 0.1), 2], // laptop base
  ];
  for (const [x, y, w, h, r] of devices) {
    const frame = roundedRect(new T.Shape(), w, h, r);
    frame.holes.push(roundedRect(new T.Path(), w - 0.12, h - 0.12, r - 0.06));
    const start = 0.8 / Math.hypot(x, y), end = 1 - Math.min(w / 2 / Math.abs(x), h / 2 / Math.abs(y)), mid = (start + end) / 2;
    parts.push(
      [extrude(frame, 0.1), at(x, y), 2.6],
      [extrude(roundedRect(new T.Shape(), w - 0.2, h - 0.2, Math.max(0.03, r - 0.08)), 0.02), at(x, y), 0.75],
      [tube([[x * start, y * start, 0], [x * mid, y * mid, 0.18], [x * end, y * end, 0.05]], 0.024), at(), 5],
    );
  }
  return parts;
}

function psiMark(): Part[] {
  const cap = new T.SphereGeometry(0.2, 16, 12);
  return [
    [new T.TorusGeometry(1.5, 0.2, 20, 100, Math.PI), at(0, 0.35, 0, 0, 0, Math.PI)],
    [cylinder(0.2, 1.15, 0.2, true), at(-1.5, 0.92)], [cap, at(-1.5, 1.5)],
    [cylinder(0.2, 1.15, 0.2, true), at(1.5, 0.92)], [cap, at(1.5, 1.5)],
    [cylinder(0.2, 3.5, 0.2, true), at(0, -1.05)], [cap, at(0, 0.7)], [cap, at(0, -2.8)],
  ];
}

// How each object is placed, in section order. x is a side: -1 left, 1 right.
const objects = [
  { parts: filmCamera, side: 1, y: -0.1, scale: 1, sway: 0.22, phoneX: 0.35, phoneY: 1.85, phoneScale: 0.54 },
  { parts: dress, side: -1, y: 0, scale: 1.12, sway: 0.5, phoneX: 0, phoneY: 2.15, phoneScale: 0.46 },
  { parts: microphone, side: 1, y: 0.1, scale: 1.08, sway: 0.35, phoneX: 0, phoneY: 2.15, phoneScale: 0.42 },
  { parts: connectedDevices, side: -1, y: 0, scale: 1.02, sway: 0.22, phoneX: 0, phoneY: 2.05, phoneScale: 0.46 },
  { parts: psiMark, side: 1, y: 0.1, scale: 1.15, sway: 0.3, phoneX: 0, phoneY: 1.6, phoneScale: 0.6 },
];

// Where the electron sits on each object at time t.
function electronSpot(object: number, t: number): [number, number, number] {
  if (object === 0) return [-2.6, 0, 0]; // in the lens
  if (object === 1) return [Math.cos(t * 1.3) * 0.95, 0.25 + 0.5 * Math.sin(t * 0.65), Math.sin(t * 1.3) * 0.8]; // around the waist
  if (object === 2) return [0, 0.75 + 0.06 * Math.sin(t * 3), 1.05]; // at the grille
  if (object === 4) return [0, 1.75 + 0.05 * Math.sin(t * 2), 0]; // the dot above the mark
  // Out to each device in turn, and back to the hub.
  const leg = t * 0.45, device = devices[Math.floor(leg) % devices.length], along = 1 - Math.abs(1 - 2 * (leg % 1));
  const ease = along * along * (3 - 2 * along);
  return [device[0] * ease, device[1] * ease, 0.9 * (1 - ease) + 0.2];
}

// ---- The wave: a sum of plane waves [kx, ky, amplitude, frequency], used by the shader and the electron.

const planeWaves = [[1.15, 0.25, 0.5], [-0.75, 0.95, 0.42], [-0.35, -1.2, 0.4], [0.2, 0.62, 0.34], [-0.9, -0.35, 0.3]]
  .map(([x, y, a]) => [x, y, a, (x * x + y * y) * 0.75]);

// The wave's height at x, y, and the velocity it gives the electron there: Im(grad psi / psi).
function guide(x: number, y: number, t: number) {
  let re = 0, im = 0, reX = 0, reY = 0, imX = 0, imY = 0;
  for (const [kx, ky, a, w] of planeWaves) {
    const phase = kx * x + ky * y - w * t, c = a * Math.cos(phase), s = a * Math.sin(phase);
    re += c; im += s;
    reX -= kx * s; reY -= ky * s;
    imX += kx * c; imY += ky * c;
  }
  const density = re * re + im * im + 0.03;
  return { height: re, vx: (re * imX - im * reX) / density, vy: (re * imY - im * reY) / density };
}

const tilt = 0.42; // the wave leans toward the viewer
const glsl = (n: number) => n.toFixed(4);

const vertexShader = `
attribute vec2 field; attribute vec4 rnd; attribute vec4 s0, s1, s2, s3, s4; attribute float end;
uniform float time, form, object, dot_, silk, scale, turn, phone;
uniform vec2 offset, electron; uniform vec3 pointer, place, anchor;
varying float vAlpha; varying float vMix;
vec2 psi(vec2 p) {
  vec2 sum = vec2(0.); float a;
  ${planeWaves.map(([x, y, a, w]) => `a = ${glsl(x)}*p.x + ${glsl(y)}*p.y - ${glsl(w)}*time; sum += ${glsl(a)}*vec2(cos(a), sin(a));`).join('\n  ')}
  return sum;
}
void main() {
  // Position in the wave. Each stitch has two ends, at -1 and 1.
  vec2 q = field; q.x += end*.09;
  vec2 wave = psi(q + offset);
  float d = distance(q, electron), dp = distance(q, pointer.xy);
  float ring = cos(d*3.4 - time*3.6);
  float h = wave.x*.52 + .55*ring*exp(-d*.6) + pointer.z*.4*cos(dp*3. - time*4.)*exp(-dp*.7) - .9;
  float ct = ${glsl(Math.cos(tilt))}, st = ${glsl(Math.sin(tilt))};
  vec3 inWave = vec3(q.x, h*ct - q.y*st, h*st + q.y*ct);

  // Position in the object.
  vec4 s = object < .5 ? s0 : object < 1.5 ? s1 : object < 2.5 ? s2 : object < 3.5 ? s3 : s4;
  float tag = floor(s.w*.5), tone = s.w - tag*2., fade = 1.;
  vec3 o = s.xyz;
  if (object < .5) {
    if (tag > .5 && tag < 2.5) { // reels turn
      vec2 c = tag < 1.5 ? vec2(${reelA.map(glsl)}) : vec2(${reelB.map(glsl)});
      float a = time*(tag < 1.5 ? .5 : .65); vec2 e = o.xy - c;
      o.xy = c + vec2(e.x*cos(a) - e.y*sin(a), e.x*sin(a) + e.y*cos(a));
    }
    if (tag > 2.5) { fade = .55*smoothstep(-6.2, -2.4, o.x)*(.7 + .3*sin(time*9. + o.x*2.)); tone = .95; } // beam flickers
  } else if (object < 1.5) { // skirt sways
    float k = max(0., .1 - o.y)/3.;
    o.x += k*k*.28*sin(time*1.1 + o.y*1.3); o.z += k*.14*sin(time*1.5 + o.x*3.);
  } else if (object < 2.5 && tag > .5) { // sound pulses
    vec2 away = o.xy - vec2(0., .75); float b = .5 + .5*sin(length(away)*5. - time*4.);
    o.xy += away*.05*b; fade = .45 + .55*b;
  }
  o += vec3(end*.05, end*.032, 0.);
  o = vec3(o.x*cos(turn) + o.z*sin(turn), o.y, o.z*cos(turn) - o.x*sin(turn))*scale + place;

  // Particles nearest the electron go first, and one in five stays in the wave.
  float far = clamp(distance(o, anchor)/6., 0., 1.);
  float f = smoothstep(0., 1., clamp(form*1.8 - rnd.x*.45 - far*.35, 0., 1.))*step(.2, rnd.w);
  vec3 drift = vec3(sin(rnd.y*6.28 + time*.7), .6*cos(rnd.z*6.28), sin(rnd.x*6.28))*.75;
  vec4 view = modelViewMatrix*vec4(mix(inWave, o, f) + sin(f*3.14159)*drift, 1.);
  gl_Position = projectionMatrix*view;

  float density = clamp(dot(wave, wave)*.6, 0., 1.);
  float edge = smoothstep(12.5, 7., abs(field.x))*smoothstep(-11., -6., field.y);
  float waveAlpha = edge*(.16 + .62*density + .3*exp(-d*.9))*mix(1., .42, form);
  float objectAlpha = (silk > .5 ? .22 + .78*tone : object < .5 && tag > 2.5 ? .35 : .25 + .75*(1. - tone))*fade;
  vAlpha = mix(waveAlpha, objectAlpha, f);
  float crest = smoothstep(.1, 1.3, wave.x + .6*exp(-d*.8)*ring);
  vMix = mix(crest, silk > .5 ? tone*tone : smoothstep(.55, .98, tone)*.75, f);
  gl_PointSize = dot_*mix(.55 + .9*density + rnd.z*.5, .5 + 1.05*(1. - tone), f)*mix(1., .86, phone)/-view.z;
}`;

const fragmentShader = `
uniform vec3 base, highlight; uniform float silk; varying float vAlpha; varying float vMix;
void main() {
  float a = vAlpha;
  if (silk < .5) { float d = length(gl_PointCoord - .5)*2.; if (d > 1.) discard; a *= smoothstep(1., .6, d); }
  gl_FragColor = vec4(mix(base, highlight, vMix), a);
}`;

const trailVertex = `
attribute float age; uniform float dot_; varying float vAge;
void main() {
  vAge = age; vec4 view = modelViewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*view;
  gl_PointSize = dot_*(age > .999 ? 15. : .6 + 2.6*age*age)/-view.z;
}`;

const trailFragment = `
uniform vec3 color; varying float vAge;
void main() {
  float d = length(gl_PointCoord - .5)*2.; if (d > 1.) discard;
  float a = vAge > .999 ? smoothstep(.36, .3, d) + .42*pow(1. - d, 2.2) : vAge*vAge*.7*smoothstep(1., .5, d);
  gl_FragColor = vec4(color, min(a, 1.));
}`;

// The section nearest the middle of the screen, and whether it is near enough to show its object.
function nearestSection(sections: HTMLElement[]) {
  let index = 0, distance = Infinity;
  sections.forEach((section, i) => {
    const box = section.getBoundingClientRect(), d = Math.abs((box.top + box.bottom - innerHeight) / 2);
    if (d < distance) { distance = d; index = i; }
  });
  return { index, close: distance < innerHeight * 0.86 };
}

function paintPage(colors: string[]) {
  const style = document.documentElement.style;
  style.setProperty('--bg', colors[0]);
  style.setProperty('--ink', colors[1]);
  style.setProperty('--accent', colors[4]);
  style.setProperty('--on-accent', colors[5]);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', colors[0]);
}

/** Runs the wave on the canvas and colours the page for the section in view. Returns a function that stops it. */
export function startWave(canvas: HTMLCanvasElement) {
  T.ColorManagement.enabled = false; // the shaders write the palette's colours as they are
  const look: Look = document.documentElement.dataset.look === 'silk' ? 'silk' : 'plate';
  const silk = look === 'silk', palette = palettes[look];
  const sections = [...document.querySelectorAll<HTMLElement>('.scene')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smallScreen = innerWidth < 820;

  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    // Without WebGL the page keeps its text on the look's first colours.
    console.warn('WebGL is not available, so the wave is off', error);
    return () => {};
  }
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.z = 11;

  // ---- Particles
  const count = silk ? (smallScreen ? 24000 : 56000) : (smallScreen ? 34000 : 80000);
  const ends = silk ? 2 : 1;
  const geometry = new T.BufferGeometry();
  const addAttribute = (name: string, values: Float32Array, size: number) => {
    const all = new Float32Array(count * size * ends);
    for (let i = 0; i < count * ends; i++) for (let k = 0; k < size; k++) all[i * size + k] = values[Math.floor(i / ends) * size + k];
    geometry.setAttribute(name, new T.BufferAttribute(all, size));
  };
  const field = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    field[i * 2] = (Math.random() - 0.5) * (smallScreen ? 15 : 25);
    field[i * 2 + 1] = 6.5 - Math.pow(Math.random(), 0.8) * 17;
  }
  addAttribute('field', field, 2);
  addAttribute('rnd', Float32Array.from({ length: count * 4 }, Math.random), 4);
  objects.forEach((object, i) => addAttribute(`s${i}`, scatter(count, object.parts()), 4));
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(count * ends * 3), 3));
  geometry.setAttribute('end', new T.BufferAttribute(Float32Array.from({ length: count * ends }, (_, i) => (silk ? (i % 2) * 2 - 1 : 0)), 1));

  const dotSize = { value: 1 };
  const uniforms = {
    time: { value: 0 }, form: { value: 0 }, object: { value: 0 }, dot_: dotSize, silk: { value: silk ? 1 : 0 },
    scale: { value: 1 }, turn: { value: 0 }, phone: { value: smallScreen ? 1 : 0 },
    offset: { value: new T.Vector2() }, electron: { value: new T.Vector2() },
    pointer: { value: new T.Vector3() }, place: { value: new T.Vector3() }, anchor: { value: new T.Vector3() },
    base: { value: new T.Color(palette[0][2]) }, highlight: { value: new T.Color(palette[0][3]) },
  };
  const flat = { transparent: true, depthTest: false, depthWrite: false };
  const material = new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...flat });
  const particles = silk ? new T.LineSegments(geometry, material) : new T.Points(geometry, material);
  particles.frustumCulled = false;
  scene.add(particles);

  // ---- Electron: the first trail point is the electron itself
  const trailLength = 150, trail = new Float32Array(trailLength * 3), trailGeometry = new T.BufferGeometry();
  trailGeometry.setAttribute('position', new T.BufferAttribute(trail, 3));
  trailGeometry.setAttribute('age', new T.BufferAttribute(Float32Array.from({ length: trailLength }, (_, i) => 1 - i / trailLength), 1));
  const electronColor = { value: new T.Color(palette[0][4]) };
  const trailMaterial = new T.ShaderMaterial({ uniforms: { dot_: dotSize, color: electronColor }, vertexShader: trailVertex, fragmentShader: trailFragment, ...flat });
  const trailPoints = new T.Points(trailGeometry, trailMaterial);
  trailPoints.frustumCulled = false;
  scene.add(trailPoints);

  // ---- Size, quality and pointer
  let quality = 1, halfWidth = 1, narrow = smallScreen;
  const resize = () => {
    narrow = innerWidth < 820;
    const ratio = Math.min(devicePixelRatio, quality > 0.8 ? 2 : quality > 0.5 ? 1.4 : 1);
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    halfWidth = Math.tan(T.MathUtils.degToRad(20)) * camera.position.z * camera.aspect;
    dotSize.value = innerHeight * ratio * 0.028;
    geometry.setDrawRange(0, Math.floor((count * ends * quality) / 2) * 2);
  };
  const pointer = { x: 0, y: 0, strength: 0 };
  const movePointer = (event: PointerEvent) => {
    pointer.x = (event.clientX / innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / innerHeight - 0.5) * 2;
    pointer.strength = 1;
  };
  addEventListener('resize', resize);
  addEventListener('pointermove', movePointer);
  resize();

  // ---- Animation
  let time = 0, form = 0, active = 0, section = -1, last = performance.now(), frame = 0;
  let frames = 0, slowFrames = 0;
  const base = new T.Color(), highlight = new T.Color(), electronTarget = new T.Color();
  const q = new T.Vector2(0.4, 0.2), offset = new T.Vector2(), offsetTarget = new T.Vector2();
  const onWave = new T.Vector3(), anchor = uniforms.anchor.value, position = new T.Vector3();

  const draw = (now: number) => {
    const elapsed = now - last, dt = Math.min(0.05, elapsed / 1000), first = section < 0;
    last = now;
    if (!still) time += dt;

    // Slow devices get fewer particles and pixels.
    if (elapsed < 400) {
      frames++;
      if (elapsed > 30) slowFrames++;
      if (frames === 50) {
        if (slowFrames > 30 && quality > 0.4) { quality *= 0.72; resize(); }
        frames = slowFrames = 0;
      }
    }

    const { index, close } = nearestSection(sections);
    if (index !== section) {
      section = index;
      paintPage(palette[index]);
      base.set(palette[index][2]); highlight.set(palette[index][3]); electronTarget.set(palette[index][4]);
    }

    // An object returns to the wave before the next one forms. Section 0 is the wave alone.
    const wanted = index - 1, show = index > 0 && close;
    if (still) {
      if (show) active = wanted;
      form = show ? 1 : 0;
    } else {
      if (show && form < 0.03) active = wanted;
      const goal = show && active === wanted ? 1 : 0;
      form += Math.sign(goal - form) * Math.min(Math.abs(goal - form), dt / (goal ? 1.9 : 0.8));
    }

    // The wave steers the electron, and the view follows it loosely.
    if (!still) for (let i = 0; i < 3; i++) {
      const { vx, vy } = guide(q.x, q.y, time), limit = Math.min(1, 3 / Math.hypot(vx, vy));
      q.x += vx * limit * dt * 0.5;
      q.y += vy * limit * dt * 0.5;
    }
    offsetTarget.set(q.x - (narrow ? 0 : 1.4) - (narrow ? 1 : 2.6) * Math.sin(time * 0.31), q.y - 1 - 1.2 * Math.sin(time * 0.23));
    offset.lerp(offsetTarget, first ? 1 : Math.min(1, dt * 1.2));
    const x = q.x - offset.x, z = q.y - offset.y, h = guide(q.x, q.y, time).height * 0.52 - 0.17;
    onWave.set(x, h * Math.cos(tilt) - z * Math.sin(tilt), h * Math.sin(tilt) + z * Math.cos(tilt));

    const object = objects[active];
    const scale = narrow ? object.phoneScale : Math.min(object.scale, halfWidth / 6.6);
    const turn = still ? 0 : object.sway * Math.sin(time * 0.38) + pointer.x * 0.12;
    uniforms.place.value.set(narrow ? object.phoneX : object.side * halfWidth * 0.47, narrow ? object.phoneY : object.y, 0);
    const [ex, ey, ez] = electronSpot(active, time);
    anchor.set(ex * Math.cos(turn) + ez * Math.sin(turn), ey, ez * Math.cos(turn) - ex * Math.sin(turn))
      .multiplyScalar(scale).add(uniforms.place.value);
    const eased = form * form * (3 - 2 * form);
    position.lerpVectors(onWave, anchor, eased);
    position.y += Math.sin(eased * Math.PI) * 0.9;
    if (first || still) for (let i = 0; i < trailLength; i++) position.toArray(trail, i * 3);
    else { trail.copyWithin(3, 0, trailLength * 3 - 3); position.toArray(trail, 0); }
    trailGeometry.attributes.position.needsUpdate = true;

    pointer.strength *= 0.985;
    uniforms.pointer.value.set(pointer.x * halfWidth, pointer.y * 5, still ? 0 : pointer.strength);
    uniforms.time.value = time;
    uniforms.form.value = form;
    uniforms.object.value = active;
    uniforms.scale.value = scale;
    uniforms.turn.value = turn;
    uniforms.offset.value.copy(offset);
    uniforms.electron.value.set(x, z);
    const blend = Math.min(1, dt * 3);
    uniforms.base.value.lerp(base, blend);
    uniforms.highlight.value.lerp(highlight, blend);
    electronColor.value.lerp(electronTarget, blend);

    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('resize', resize);
    removeEventListener('pointermove', movePointer);
    paintPage(palette[0]);
    geometry.dispose();
    material.dispose();
    trailGeometry.dispose();
    trailMaterial.dispose();
    renderer.dispose();
  };
}
