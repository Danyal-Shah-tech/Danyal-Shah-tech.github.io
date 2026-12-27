// Pipe parts, all built from one unit system: 1 unit = 100 px on a 1440 px page.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
export const R = 0.4; // pipe radius
export const BEND = 0.86; // centre line radius of an elbow

export function materials(c) {
  const paint = (color, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, ...extra });
  return {
    paint: paint(c.pipe),
    paint2: paint(c.accent),
    wheel: paint(c.wheel ?? c.accent),
    steel: new THREE.MeshStandardMaterial({ color: '#aeb6bf', roughness: 0.28, metalness: 1 }),
    dark: new THREE.MeshStandardMaterial({ color: '#1c2026', roughness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0,
      transmission: 1,
      thickness: 0.02,
      ior: 1.12,
      specularIntensity: 0.25,
      envMapIntensity: 0.5,
      side: THREE.FrontSide,
    }),
    // the tinted edge that makes glass look thick: clear in the middle, darker at the rim
    rim: new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      uniforms: {
        tint: { value: new THREE.Color(c.glass ?? '#6f8fb0') },
        power: { value: 2.6 },
        strength: { value: c.rim ?? 0.75 },
        gloss: { value: 0.85 },
      },
      vertexShader:
        'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader:
        'uniform vec3 tint; uniform float power; uniform float strength; uniform float gloss; varying vec3 n; varying vec3 v; void main(){ vec3 m = normalize(n); float f = pow(1. - abs(dot(m, normalize(v))), power) * strength; float up = dot(m, normalize(vec3(-.45, .75, .48))); float shine = smoothstep(.965, .992, up) * gloss; vec3 c = mix(pow(tint, vec3(1./2.2)), vec3(1.), step(f, shine)); gl_FragColor = vec4(c, max(f, shine)); }',
    }),
  };
}

const mesh = (geo, mat, shadow = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
};

/** Straight pipe along +x from 0 to length. */
export function pipe(length, mat, { open = false, radius = R } = {}) {
  const g = new THREE.CylinderGeometry(radius, radius, length, 72, 1, open);
  g.rotateZ(Math.PI / 2);
  g.translate(length / 2, 0, 0);
  return mesh(g, mat);
}

/** Quarter bend: enters along +x at the origin, leaves along +y (turn = 1) or -y (turn = -1). */
export function elbow(mat, turn = 1, { bend = BEND, weld = true } = {}) {
  const group = new THREE.Group();
  const g = new THREE.TorusGeometry(bend, R, 48, 64, Math.PI / 2);
  const m = mesh(g, mat);
  m.rotation.z = turn > 0 ? -Math.PI / 2 : 0;
  m.position.y = turn * bend;
  group.add(m);
  if (weld)
    for (const [x, y, z] of [
      [0, 0, Math.PI / 2],
      [bend, turn * bend, 0],
    ]) {
      const w = mesh(new THREE.TorusGeometry(R, 0.022, 12, 72), mat);
      w.rotation.set(z ? 0 : Math.PI / 2, z, 0);
      w.position.set(x, y, 0);
      group.add(w);
    }
  return group;
}

/** A pair of bolted flanges centred on the origin, axis along x. */
export function flange(mat, M, { bolts = 8, r = R, radius = r + 0.24, one = 0 } = {}) {
  const group = new THREE.Group();
  const t = 0.13;
  for (const s of one ? [one] : [-1, 1]) {
    const shape = new THREE.CylinderGeometry(radius, radius, t, 72);
    shape.rotateZ(Math.PI / 2);
    const f = mesh(shape, mat);
    f.position.x = s * (t / 2 + 0.025);
    group.add(f);
    const neck = new THREE.CylinderGeometry(r + 0.012, r + 0.09, 0.14, 72);
    neck.rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2);
    const n = mesh(neck, mat);
    n.position.x = s * (t + 0.09);
    group.add(n);
    for (let i = 0; i < bolts; i++) {
      const a = ((i + 0.5) / bolts) * Math.PI * 2;
      const nut = new THREE.CylinderGeometry(0.062, 0.062, 0.075, 6);
      nut.rotateZ(Math.PI / 2);
      const b = mesh(nut, M.steel);
      b.position.set(s * (t + 0.055), Math.sin(a) * (radius - 0.105), Math.cos(a) * (radius - 0.105));
      group.add(b);
    }
  }
  if (!one) {
    const gasket = new THREE.CylinderGeometry(radius - 0.02, radius - 0.02, 0.05, 72);
    gasket.rotateZ(Math.PI / 2);
    group.add(mesh(gasket, M.dark));
  }
  return group;
}

/** Valve on a run along x, hand wheel facing the reader. */
export function valve(mat, wheelMat, M, { turn = 0.2 } = {}) {
  const group = new THREE.Group();
  const body = new THREE.SphereGeometry(0.6, 64, 48);
  body.scale(1.05, 0.98, 0.9);
  group.add(mesh(body, mat));
  const bonnet = new THREE.CylinderGeometry(0.3, 0.38, 0.5, 64);
  bonnet.rotateX(Math.PI / 2);
  const b = mesh(bonnet, mat);
  b.position.z = 0.6;
  group.add(b);
  const cap = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 64);
  cap.rotateX(Math.PI / 2);
  const c = mesh(cap, mat);
  c.position.z = 0.86;
  group.add(c);
  const stem = new THREE.CylinderGeometry(0.07, 0.07, 0.5, 24);
  stem.rotateX(Math.PI / 2);
  const s = mesh(stem, M.steel);
  s.position.z = 1.12;
  group.add(s);
  const wheel = new THREE.Group();
  wheel.name = 'wheel';
  wheel.position.z = 1.3;
  wheel.add(mesh(new THREE.TorusGeometry(0.7, 0.075, 24, 96), wheelMat));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + turn;
    const g = new THREE.CylinderGeometry(0.045, 0.06, 0.66, 20);
    const k = mesh(g, wheelMat);
    k.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0);
    k.rotation.z = a - Math.PI / 2;
    wheel.add(k);
  }
  const hub = new THREE.CylinderGeometry(0.15, 0.17, 0.17, 40);
  hub.rotateX(Math.PI / 2);
  wheel.add(mesh(hub, wheelMat));
  const nut = new THREE.CylinderGeometry(0.075, 0.075, 0.06, 6);
  nut.rotateX(Math.PI / 2);
  const n = mesh(nut, M.steel);
  n.position.z = 0.11;
  wheel.add(n);
  group.add(wheel);
  return group;
}

/** Bracket that holds a pipe (axis along x) on the wall. */
export function clamp(M, z, r = R) {
  const group = new THREE.Group();
  const strap = mesh(new THREE.TorusGeometry(r + 0.03, 0.042, 16, 72), M.steel);
  strap.rotation.y = Math.PI / 2;
  group.add(strap);
  const foot = mesh(new RoundedBoxGeometry(0.15, r * 2 + 0.36, 0.07, 4, 0.03), M.steel);
  foot.position.z = -z + 0.04;
  group.add(foot);
  return group;
}

/** Glass pipe: a clear wall plus its tinted edge. */
export function glassPipe(length, M, opts = {}) {
  const group = new THREE.Group();
  const wall = pipe(length, M.glass, { open: true, ...opts });
  wall.castShadow = false;
  group.add(wall);
  const rim = pipe(length, M.rim, { open: true, radius: R + 0.004, ...opts });
  rim.castShadow = false;
  rim.renderOrder = 3;
  group.add(rim);
  return group;
}
/** Cone that joins a wide pipe to a slim one, along +x. */
export function reducer(mat, from, to, length = 0.5) {
  const g = new THREE.CylinderGeometry(to, from, length, 72);
  g.rotateZ(-Math.PI / 2);
  g.translate(length / 2, 0, 0);
  return mesh(g, mat);
}

export function stage({
  width,
  height,
  dpr = 1,
  wall,
  fov = 16,
  tiltX = 0,
  tiltY = 0,
  shadow = 0.28,
  env = 0.42,
  unit = 100,
  light = [-5, 7, 11],
  sun = 2.35,
  clear = false,
}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: clear, premultipliedAlpha: true });
  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = env;
  if (clear) renderer.setClearColor(0, 0);
  else {
    scene.background = new THREE.Color(wall);
    scene.backgroundIntensity = 1;
  }
  const W = width / unit,
    H = height / unit;
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200);
  const dist = H / 2 / Math.tan((fov * Math.PI) / 360);
  camera.position.set(Math.sin(tiltY) * dist, Math.sin(tiltX) * dist, dist * Math.cos(tiltX) * Math.cos(tiltY));
  camera.lookAt(0, 0, 0);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: shadow, color: '#10233f', toneMapped: false }),
  );
  plane.receiveShadow = true;
  if (!clear) scene.add(plane);
  const lamp = new THREE.DirectionalLight('#fffaf2', sun);
  lamp.position.set(...light);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(4096, 4096);
  const s = Math.max(W, H) * 0.62;
  Object.assign(lamp.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.1, far: 60 });
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.02;
  lamp.shadow.radius = 3;
  scene.add(lamp, lamp.target);
  return { renderer, scene, camera, lamp, light, width, height, dpr };
}
