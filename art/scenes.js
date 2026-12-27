// Every pipe picture on the site. Positions are in the design's own pixels; 100 of them make one unit of pipe.
import { THREE, R, BEND, materials, pipe, elbow, flange, valve, clamp, reducer, glassPipe, stage } from './kit.js';

const WALL = '#E8ECEF';
const PAINT = { pipe: '#FFB900', accent: '#FFB900', wheel: '#E8321C', glass: '#5f7f9f', rim: 0.85 };
const Z = 0.95; // how far pipes stand off the wall
const SLIM = 0.23; // radius of the pipe beside the text
const DIR = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };

/** A window onto the wall: w x h design pixels with its top left corner at (x, y). */
function wall({ x = 0, y = 0, w, h, scale = 2, unit = 100, colour = WALL }) {
  const S = stage({ width: w, height: h, dpr: scale, wall: colour, shadow: 0.17, unit });
  const W = w / unit,
    H = h / unit;
  S.camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 100);
  S.camera.position.set(0, 0, 40);
  const s = S.lamp.shadow.camera;
  Object.assign(s, { left: -W / 2 - 3, right: W / 2 + 3, top: H / 2 + 3, bottom: -H / 2 - 3, near: 0.1, far: 60 });
  s.updateProjectionMatrix();
  S.at = (px, py) => [(px - x - w / 2) / unit, (y + h / 2 - py) / unit];
  S.M = materials(PAINT);
  S.unit = unit;
  return S;
}

/** Puts parts on that wall. Angles and lengths are read off the page positions. */
function plumber(S, z = Z) {
  const { M, at, unit } = S;
  const g = new THREE.Group();
  g.position.z = z;
  S.scene.add(g);
  const add = (o, x, y, turn = 0) => {
    [o.position.x, o.position.y] = at(x, y);
    o.rotation.z = turn;
    g.add(o);
    return o;
  };
  const flat = (o) => {
    o.traverse((m) => (m.castShadow = false));
    return o;
  };
  const quarter = (x, y, from, to, mat, grow = 0) => {
    const a = DIR[from],
      b = DIR[to];
    const m = new THREE.Mesh(new THREE.TorusGeometry(BEND, R + grow, 48, 64, Math.PI / 2), mat);
    m.castShadow = m.receiveShadow = true;
    const ends = [Math.atan2(-a[1], -a[0]), Math.atan2(-b[1], -b[0])];
    m.rotation.z = Math.abs(ends[0] - ends[1]) > Math.PI ? Math.max(...ends) : Math.min(...ends);
    const [cx, cy] = at(x, y);
    m.position.set(cx + (a[0] + b[0]) * BEND, cy + (a[1] + b[1]) * BEND, 0);
    return m;
  };
  return {
    g,
    add,
    run(x1, y1, x2, y2, { glass = false, radius = R } = {}) {
      const len = Math.hypot(x2 - x1, y2 - y1) / unit,
        turn = Math.atan2(-(y2 - y1), x2 - x1);
      return add(glass ? glassPipe(len, M) : pipe(len, M.paint, { radius }), x1, y1, turn);
    },
    bend(x, y, from, to, glass = false) {
      if (glass) {
        const rim = M.rim.clone();
        rim.uniforms.gloss.value = 0;
        const edge = flat(quarter(x, y, from, to, rim, 0.004));
        edge.renderOrder = 3;
        g.add(flat(quarter(x, y, from, to, M.glass)), edge);
        return;
      }
      g.add(quarter(x, y, from, to, M.paint));
      for (const d of [DIR[from], DIR[to]]) {
        const weld = new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 12, 72), M.paint);
        weld.rotation.set(d[0] ? 0 : Math.PI / 2, d[0] ? Math.PI / 2 : 0, 0);
        const [cx, cy] = at(x, y);
        weld.position.set(cx + d[0] * BEND, cy + d[1] * BEND, 0);
        weld.castShadow = true;
        g.add(weld);
      }
    },
    joint: (x, y, { down = false, one = 0, r = R } = {}) =>
      add(flange(M.paint, M, { one, r, bolts: r < R ? 6 : 8, radius: r + (r < R ? 0.19 : 0.24) }), x, y, down ? -Math.PI / 2 : 0),
    hold: (x, y, { down = false, r = R } = {}) => add(clamp(M, z, r), x, y, down ? Math.PI / 2 : 0),
    narrow: (x, y, from, to, turn, len) => add(reducer(M.paint, from, to, len), x, y, turn),
  };
}

/** The first screen, left to right: in from the top, through the valve, a gap, glass, and home down the side. */
function bigRun(S, { fitted = false } = {}) {
  const p = plumber(S),
    X = 1010,
    Y = 232,
    GX = 1360,
    GY = 690,
    SX = 72;
  p.run(X, -60, X, Y - 86);
  p.joint(X, 112, { down: true });
  p.bend(X, Y, 'up', 'right');
  p.run(X + 86, Y, X + 250, Y);
  p.joint(X + 116, Y);
  const v = p.add(valve(S.M.paint, S.M.wheel, S.M, { turn: 0 }), X + 182, Y);
  p.joint(X + 254, Y, { one: -1 });
  p.joint(GX, 328, { down: true, one: 1 });
  p.run(GX, 338, GX, GY - 86, { glass: true });
  p.bend(GX, GY, 'up', 'left', true);
  p.run(190, GY, GX - 86, GY, { glass: true });
  p.joint(176, GY);
  p.run(SX + 86, GY, 176, GY);
  p.bend(SX, GY, 'right', 'down');
  p.run(SX, GY + 86, SX, GY + 130);
  p.narrow(SX, GY + 130, R, SLIM, -Math.PI / 2, 0.46);
  p.run(SX, GY + 170, SX, 1300, { radius: SLIM });
  if (fitted) p.add(loosePart(S.M), 1274, 232);
  return { S, wheel: v.getObjectByName('wheel') };
}

/** The same run on a small screen, drawn at 60 px to the unit. It reaches far left so wide phones and tablets stay filled. */
const SMALL = { w: 1200, h: 390, unit: 60 };
function smallRun(S) {
  const p = plumber(S),
    u = 0.6,
    W = SMALL.w,
    GX = W - 46,
    Y = 62,
    GY = 300,
    X = GX - 51.6;
  p.run(-20, Y, X - 12, Y);
  p.joint(X - 88.8, Y);
  for (const q of [140, 440, 740]) p.hold(q, Y);
  p.add(valve(S.M.paint, S.M.wheel, S.M, { turn: 0 }), X - 49.2, Y);
  p.joint(X - 6, Y, { one: -1 });
  p.joint(GX, Y + 96 * u, { down: true, one: 1 });
  p.run(GX, Y + 106 * u, GX, GY - 51.6, { glass: true });
  p.bend(GX, GY, 'up', 'left', true);
  p.run(-20, GY, GX - 51.6, GY, { glass: true });
  return { S };
}

/** The missing elbow with a flange on each end. Its way in is at the origin. */
function loosePart(M) {
  const o = new THREE.Group();
  const a = flange(M.paint, M, { one: 1 }),
    b = flange(M.paint, M, { one: -1 });
  a.position.x = -0.1;
  b.position.set(BEND, -BEND - 0.1, 0);
  b.rotation.z = -Math.PI / 2;
  o.add(elbow(M.paint, -1), a, b);
  for (const [x, y, z] of [
    [-0.1, 0, Math.PI / 2],
    [BEND, -BEND - 0.1, 0],
  ]) {
    const gasket = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.052, 72), M.dark);
    gasket.position.set(x, y, 0);
    gasket.rotation.z = z;
    o.add(gasket);
  }
  return o;
}

// ---- Pictures --------------------------------------------------------------------------------------------------

/** Average many slightly different lights and sub-pixel shifts: soft shadows, clean edges. Returns rgb, top row first. */
function expose({ renderer, scene, camera, lamp, light }, samples, spread = 2.6) {
  const w = renderer.domElement.width,
    h = renderer.domElement.height,
    gl = renderer.getContext();
  const px = new Uint8Array(w * h * 4),
    sum = new Float32Array(w * h * 3);
  for (let i = 0; i < samples; i++) {
    const a = i * 2.39996,
      r = Math.sqrt((i + 0.5) / samples) * spread;
    lamp.position.set(light[0] + Math.cos(a) * r, light[1] + Math.sin(a) * r, light[2]);
    camera.setViewOffset(w, h, ((i * 0.754877) % 1) - 0.5, ((i * 0.56984) % 1) - 0.5, w, h);
    renderer.render(scene, camera);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const s = ((h - 1 - y) * w + x) * 4,
          d = (y * w + x) * 3;
        sum[d] += px[s];
        sum[d + 1] += px[s + 1];
        sum[d + 2] += px[s + 2];
      }
  }
  for (let j = 0; j < sum.length; j++) sum[j] /= samples;
  return { w, h, rgb: sum };
}

const NIGHT = '#5c6064';
const SHADOW = [16, 35, 63];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * The picture that turns `base` (or the bare wall) into `target` when laid on top.
 * It is as see-through as it can be, except where `dark`, the same view on a dark wall, shows that something solid is there.
 */
function overlay(target, base, dark) {
  const { w, h, rgb: t } = target,
    paper = rgb(WALL),
    night = rgb(NIGHT),
    out = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const at = (k) => t[i * 3 + k],
      under = (k) => (base ? base.rgb[i * 3 + k] : paper[k]);
    let least = 0,
      solid = 0,
      shade = 0;
    for (let k = 0; k < 3; k++) {
      const a = at(k),
        b = under(k);
      least = Math.max(least, a < b ? (b - a) / Math.max(b, 1) : (a - b) / Math.max(255 - b, 1));
      if (dark) solid += (1 - (a - dark.rgb[i * 3 + k]) / (paper[k] - night[k])) / 3;
      shade += (b - a) / Math.max(b - SHADOW[k], 1) / 3;
    }
    if (least < 0.007) continue;
    // Plain shadow gets one colour, so it stays smooth when the file is compressed.
    const plain = shade > 0 && shade < 0.4 && [0, 1, 2].every((k) => Math.abs(under(k) + (SHADOW[k] - under(k)) * shade - at(k)) < 2.5);
    const a = plain ? shade : Math.min(1, Math.max(least, solid));
    for (let k = 0; k < 3; k++) out[i * 4 + k] = plain ? SHADOW[k] : (at(k) - (1 - a) * under(k)) / a + 0.5;
    out[i * 4 + 3] = a * 255 + 0.5;
  }
  return picture(out, w, h);
}

/** The same view on the usual wall and on a dark one. */
const both = (box, draw, samples) => [WALL, NIGHT].map((colour) => take(draw(wall({ ...box, colour })), samples));

function picture(data, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').putImageData(new ImageData(data, w, h), 0, 0);
  return c;
}

/** Same-sized pictures side by side, `across` to a row. */
function sheet(frames, across) {
  const { width: w, height: h } = frames[0],
    c = document.createElement('canvas');
  c.width = w * across;
  c.height = h * Math.ceil(frames.length / across);
  frames.forEach((f, i) => c.getContext('2d').drawImage(f, (i % across) * w, Math.floor(i / across) * h));
  return c;
}

const opaque = (shot) => {
  const out = new Uint8ClampedArray(shot.w * shot.h * 4).fill(255);
  for (let i = 0; i < shot.w * shot.h; i++) for (let k = 0; k < 3; k++) out[i * 4 + k] = shot.rgb[i * 3 + k] + 0.5;
  return picture(out, shot.w, shot.h);
};

const free = (S) => {
  S.renderer.dispose();
  S.renderer.forceContextLoss();
};
const take = (S, samples, spread) => {
  const shot = expose(S, samples, spread);
  free(S);
  return shot;
};

const HERO = { w: 1520, h: 1000 };
const solid = ([light, dark], base) => overlay(light, base, dark);
export const hero = ({ scale = 2, samples = 24 }) => solid(both({ ...HERO, scale }, (S) => bigRun(S).S, samples));
export const heroSmall = ({ scale = 2.5, samples = 24 }) => solid(both({ ...SMALL, scale }, (S) => smallRun(S).S, samples));

/** The hand wheel in ten steps of one fifth of a turn, so they loop. Only the inside is needed: its rim looks the same all the way round. */
export function wheel({ scale = 2, samples = 20, steps = 10 }) {
  const { S, wheel: turning } = bigRun(wall({ x: 1112, y: 152, w: 160, h: 160, scale }));
  const shots = Array.from({ length: steps }, (_, i) => {
    turning.rotation.z = -(i / steps) * ((Math.PI * 2) / 5);
    return expose(S, samples);
  });
  free(S);
  return sheet(
    shots.map((shot) => disc(opaque(shot), 69 * scale)),
    steps,
  );
}
const disc = (from, radius) => {
  const c = document.createElement('canvas'),
    q = c.getContext('2d');
  c.width = from.width;
  c.height = from.height;
  q.arc(c.width / 2, c.height / 2, radius, 0, Math.PI * 2);
  q.clip();
  q.drawImage(from, 0, 0);
  return c;
};

/** The loose part: `steps` pictures from hanging in the air to almost home. Its way in is at (110, 100) of each. */
export function part({ scale = 1.5, samples = 32, steps = 10 }) {
  const views = [WALL, NIGHT].map((colour) => {
    const S = wall({ x: -110, y: -100, w: 400, h: 460, scale, colour }),
      o = loosePart(S.M);
    [o.position.x, o.position.y] = S.at(0, 0);
    S.scene.add(o);
    const shots = Array.from({ length: steps }, (_, i) => {
      const away = 1 - i / (steps - 1);
      o.rotation.set(0.42 * away, -0.55 * away, -0.34 * away);
      o.position.z = Z + 0.06 + 0.7 * away;
      return expose(S, samples);
    });
    free(S);
    return shots;
  });
  return sheet(
    views[0].map((shot, i) => overlay(shot, null, views[1][i])),
    steps,
  );
}

/** The part in its place, laid over the gap. */
export function fitted({ scale = 2, samples = 24 }) {
  const box = { x: 1164, y: 132, w: 356, h: 370, scale };
  const base = take(bigRun(wall(box)).S, samples);
  return solid(
    both(box, (S) => bigRun(S, { fitted: true }).S, samples),
    base,
  );
}

const COLUMN = { x: 20, w: 230 };
const column = (S, parts = () => {}) => {
  const p = plumber(S);
  p.run(72, -400, 72, 800, { radius: SLIM });
  parts(p);
  return S;
};
/** A few rows of the pipe beside the text; the page stretches them. */
export const spine = ({ scale = 2, samples = 32 }) => overlay(take(column(wall({ ...COLUMN, y: 0, h: 16, scale })), samples));
const onColumn =
  (h, parts) =>
  ({ scale = 2, samples = 24 }) => {
    const box = { ...COLUMN, y: -h / 2, h, scale };
    return overlay(take(column(wall(box), parts), samples), take(column(wall(box)), samples));
  };
export const spineClamp = onColumn(230, (p) => p.hold(72, 0, { down: true, r: SLIM }));
export const spineJoint = onColumn(310, (p) => p.joint(72, 0, { down: true, r: SLIM }));
/** A small branch from the pipe to a card. */
export const branch = onColumn(260, (p) => {
  p.run(72, 0, 176, 0, { radius: 0.17 });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 16, 48), p.g.children[0].material);
  collar.castShadow = true;
  p.add(collar, 97, 0).rotation.y = Math.PI / 2;
  p.joint(158, 0, { one: 1, r: 0.17 });
});

/** Out above the contact form. The spout's mouth is at (1060, 316). */
export const outlet = ({ scale = 2, samples = 24 }) =>
  solid(
    both(
      { w: 1440, h: 460, scale },
      (S) => {
        const p = plumber(S),
          X = 72,
          Y = 186,
          N = 1060;
        p.run(X, -400, X, Y - 180, { radius: SLIM });
        p.narrow(X, Y - 184, SLIM, R, -Math.PI / 2, 0.46);
        p.run(X, Y - 142, X, Y - 86);
        p.bend(X, Y, 'up', 'right');
        p.run(X + 86, Y, N - 86, Y);
        p.joint(262, Y);
        p.joint(872, Y);
        p.hold(440, Y);
        p.hold(690, Y);
        spout(p, N, Y, 1);
        return S;
      },
      samples,
    ),
  );
export const outletSmall = ({ scale = 2.5, samples = 24 }) =>
  solid(
    both(
      { w: SMALL.w, h: 260, unit: 60, scale },
      (S) => {
        const p = plumber(S),
          N = SMALL.w - 84,
          Y = 62;
        p.run(-20, Y, N - 51.6, Y);
        p.joint(N - 150, Y);
        for (const q of [220, 540, 840]) p.hold(q, Y);
        spout(p, N, Y, 0.6);
        return S;
      },
      samples,
    ),
  );
function spout(p, x, y, u) {
  p.bend(x, y, 'left', 'down');
  p.joint(x, y + 98 * u, { down: true });
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(R, 0.52, 0.24, 72), p.g.children[0].material);
  lip.castShadow = true;
  p.add(lip, x, y + 124 * u);
}

/** A slim pipe that lies between two sections on small screens, and its joint. */
const RAIL = { h: 150, unit: 60 };
const rail = (S, parts = () => {}) => {
  const p = plumber(S);
  p.run(-600, 40, 1400, 40, { radius: SLIM });
  parts(p);
  return S;
};
export const railStrip = ({ scale = 2.5, samples = 32 }) => overlay(take(rail(wall({ ...RAIL, w: 16, scale })), samples));
export function railJoint({ scale = 2.5, samples = 24 }) {
  const box = { ...RAIL, x: -60, w: 140, scale };
  return overlay(
    take(
      rail(wall(box), (p) => p.joint(0, 40, { r: SLIM })),
      samples,
    ),
    take(rail(wall(box)), samples),
  );
}

/** A blank number plate on its chain. The big one hangs in a row, the small one in two rows on phones. */
function plate({ w, h, cut, unit, scale, samples, box, top, links }) {
  const S = wall({ ...box, unit, scale }),
    p = plumber(S),
    r = 0.09,
    shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - cut);
  shape.lineTo(w - cut, h);
  shape.lineTo(-w + cut, h);
  shape.lineTo(-w, h - cut);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  const hole = new THREE.Path();
  hole.absarc(0, h - 0.14, 0.065, 0, Math.PI * 2);
  shape.holes.push(hole);
  const white = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const m = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 3,
      curveSegments: 24,
    }),
    white,
  );
  m.castShadow = m.receiveShadow = true;
  p.add(m, 0, top + h * unit).position.z = -0.62;
  for (let i = 0; i < links; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.083, i ? 0.018 : 0.023, 14, 48), S.M.steel);
    p.add(ring, 0, (i / (links - 1)) * (top + 0.15 * unit)).position.z = -0.05;
    if (i % 2) ring.rotation.y = Math.PI / 2;
  }
  return overlay(take(S, samples));
}
export const tag = ({ scale = 2, samples = 24 }) =>
  plate({ w: 1.18, h: 0.61, cut: 0.3, unit: 100, scale, samples, box: { x: -128, y: -14, w: 300, h: 250 }, top: 48, links: 5 });
export const tagSmall = ({ scale = 2.5, samples = 24 }) =>
  plate({ w: 1.4, h: 0.98, cut: 0.3, unit: 60, scale, samples, box: { x: -90, y: -10, w: 200, h: 190 }, top: 26, links: 5 });

/** The case study picture: a small network with one run gone and only its outline left. */
export function vanish({ width = 1144, height = 470, scale = 1.5, samples = 20, unit = 116 }) {
  const blue = '#2450F5';
  const S = stage({
    width,
    height,
    dpr: scale,
    wall: '#DCE6FF',
    fov: 14,
    tiltX: 0.62,
    tiltY: -0.55,
    shadow: 0.18,
    unit,
    light: [-4, 7, 10],
  });
  const M = materials(PAINT),
    g = new THREE.Group();
  g.position.z = 0.62;
  S.scene.add(g);
  const grid = new THREE.GridHelper(40, 40, '#9fb4f2', '#bccbf8');
  grid.rotation.x = Math.PI / 2;
  grid.position.z = 0.01;
  S.scene.add(grid);
  const put = (o, x, y, turn = 0) => {
    o.position.set(x, y, 0);
    o.rotation.z = turn;
    g.add(o);
    return o;
  };
  const run = (x1, y1, x2, y2) => put(pipe(Math.hypot(x2 - x1, y2 - y1), M.paint), x1, y1, Math.atan2(y2 - y1, x2 - x1));
  const joint = (x, y, down, one = 0) => put(flange(M.paint, M, { one }), x, y, down ? Math.PI / 2 : 0);
  const Y = 1.15,
    dashes = new THREE.LineDashedMaterial({ color: blue, dashSize: 0.13, gapSize: 0.09 });
  const wire = (points) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map((q) => new THREE.Vector3(...q))), dashes);
    l.computeLineDistances();
    g.add(l);
  };
  run(-9, Y, -1.75, Y);
  joint(-3.3, Y);
  joint(-1.75, Y, false, -1);
  for (const side of [R, -R])
    for (const z of [0, 0.004, 0.008])
      wire([
        [-1.6, Y + side + z, 0],
        [1.75, Y + side + z, 0],
      ]);
  for (const x of [-1.55, 1.7])
    wire(
      Array.from({ length: 49 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        return [x, Y + Math.cos(a) * R, Math.sin(a) * R];
      }),
    );
  const ghost = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, 3.3, 48, 1, true),
    new THREE.MeshBasicMaterial({ color: blue, transparent: true, opacity: 0.09, depthWrite: false }),
  );
  ghost.rotation.z = Math.PI / 2;
  ghost.position.set(0.07, Y, 0);
  g.add(ghost);
  joint(1.9, Y, false, 1);
  run(1.9, Y, 9, Y);
  joint(3.4, Y);
  run(-3.9, Y, -3.9, -7);
  joint(-3.9, -0.5, true);
  run(4.3, Y, 4.3, -7);
  put(valve(M.paint, M.wheel, M), 4.3, -0.9, Math.PI / 2);
  return opaque(take(S, samples, 2));
}

/** The gauge without its needle: the page draws the needle, because it moves. Its centre is at (186, 128) of 372 x 340. */
export function dial({ scale = 2, samples = 20 }) {
  const S = stage({ width: 372, height: 340, dpr: scale, wall: '#DCE3E9', fov: 16, shadow: 0.2 }),
    M = materials(PAINT),
    g = new THREE.Group();
  g.position.set(0, 0.42, 0.5);
  S.scene.add(g);
  const add = (geo, mat, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    m.position.z = z;
    g.add(m);
    return m;
  };
  const neck = pipe(2.4, M.paint, { radius: 0.17 });
  neck.rotation.z = -Math.PI / 2;
  neck.position.set(0, -0.9, -0.1);
  g.add(neck);
  const body = new THREE.CylinderGeometry(1.12, 1.16, 0.42, 96);
  body.rotateX(Math.PI / 2);
  add(body, M.paint);
  add(new THREE.TorusGeometry(1.08, 0.09, 24, 128), M.paint, 0.22);
  const c = document.createElement('canvas'),
    q = c.getContext('2d');
  c.width = c.height = 1024;
  q.fillStyle = '#fff';
  q.fillRect(0, 0, 1024, 1024);
  q.translate(512, 512);
  const from = Math.PI * 0.8,
    sweep = Math.PI * 1.4,
    arc = (a, b, colour) => {
      q.strokeStyle = colour;
      q.beginPath();
      q.arc(0, 0, 372, a, b);
      q.stroke();
    };
  q.lineWidth = 62;
  arc(from, from + sweep * 0.35, '#2450F5');
  arc(from + sweep * 0.35 + 0.012, from + sweep * 0.65 - 0.012, '#C6CED6');
  arc(from + sweep * 0.65, from + sweep, '#FFC400');
  q.strokeStyle = '#14171C';
  for (let i = 0; i <= 20; i++) {
    const a = from + (sweep * i) / 20,
      len = i % 5 ? 26 : 52;
    q.lineWidth = i % 5 ? 7 : 12;
    q.beginPath();
    q.moveTo(Math.cos(a) * 326, Math.sin(a) * 326);
    q.lineTo(Math.cos(a) * (326 - len), Math.sin(a) * (326 - len));
    q.stroke();
  }
  q.fillStyle = '#14171C';
  q.font = '700 74px "Sofia Sans"';
  q.textAlign = 'center';
  q.fillText('English', -168, 330);
  q.fillText('Greek', 178, 330);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  add(new THREE.CircleGeometry(1.03, 96), new THREE.MeshStandardMaterial({ map, roughness: 0.6 }), 0.212);
  return opaque(take(S, samples, 1.6));
}
