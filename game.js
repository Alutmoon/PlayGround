import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);
const world = $('world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#cbd3cc');
scene.fog = new THREE.Fog('#cbd3cc', 10, 25);
const camera = new THREE.PerspectiveCamera(36, 1, .1, 60);
camera.position.set(4.5, 3.25, 5.8);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
world.prepend(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, .95, 0);
controls.enableDamping = true;
controls.dampingFactor = .075;
controls.minDistance = 4.2;
controls.maxDistance = 9;
controls.maxPolarAngle = Math.PI * .48;
controls.minPolarAngle = .35;
controls.autoRotate = false;
controls.autoRotateSpeed = .8;

scene.add(new THREE.HemisphereLight('#f5f5e9', '#69736d', 2.0));
const keyLight = new THREE.DirectionalLight('#fff0d6', 3.1);
keyLight.position.set(-3.5, 7, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -5; keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 5; keyLight.shadow.camera.bottom = -5;
keyLight.shadow.bias = -.0005;
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight('#d5e6ed', 1.6);
fillLight.position.set(5, 4, -4); scene.add(fillLight);
const warm = new THREE.PointLight('#ffbb78', 28, 8);
warm.position.set(-2.2, 3.4, 1.4); scene.add(warm);

const mats = {
  wall: new THREE.MeshStandardMaterial({ color: '#b8c2bb', roughness: .92 }),
  wallDark: new THREE.MeshStandardMaterial({ color: '#71817a', roughness: .9 }),
  floor: new THREE.MeshStandardMaterial({ color: '#aeb4aa', roughness: .95 }),
  red: new THREE.MeshStandardMaterial({ color: '#bd4c39', roughness: .3, metalness: .14 }),
  redLight: new THREE.MeshStandardMaterial({ color: '#da6146', roughness: .3, metalness: .12 }),
  black: new THREE.MeshStandardMaterial({ color: '#202629', roughness: .58 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#181c1d', roughness: .93 }),
  metal: new THREE.MeshStandardMaterial({ color: '#aab4b1', metalness: .78, roughness: .28 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#d8dfdc', metalness: .88, roughness: .17 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: '#4b5555', metalness: .68, roughness: .42 }),
  seat: new THREE.MeshStandardMaterial({ color: '#272d2e', roughness: .9 }),
  cream: new THREE.MeshStandardMaterial({ color: '#e5d7b6', roughness: .36 }),
  gold: new THREE.MeshStandardMaterial({ color: '#d9a74f', metalness: .62, roughness: .28 }),
  glass: new THREE.MeshStandardMaterial({ color: '#f4d57a', emissive: '#d9903d', emissiveIntensity: .55, roughness: .28 }),
  lens: new THREE.MeshStandardMaterial({ color: '#d94638', emissive: '#76261e', emissiveIntensity: .25 }),
  green: new THREE.MeshStandardMaterial({ color: '#8ea36e', roughness: .65 }),
  board: new THREE.MeshStandardMaterial({ color: '#40534d', roughness: .9 }),
};
const parts = new Map();
function mesh(geometry, material, pos, parent = scene, partId = null, name = '') {
  const obj = new THREE.Mesh(geometry, material);
  if (pos) obj.position.set(...pos);
  obj.castShadow = true; obj.receiveShadow = true;
  if (partId) { obj.userData.partId = partId; if (!parts.has(partId)) parts.set(partId, []); parts.get(partId).push(obj); }
  if (name) obj.name = name;
  parent.add(obj); return obj;
}
function box(parent, size, pos, material, id = null, name = '') { return mesh(new THREE.BoxGeometry(...size), material, pos, parent, id, name); }
function cylinder(parent, radiusTop, radiusBottom, height, pos, material, id = null, radial = 18) { return mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radial), material, pos, parent, id); }
function beam(parent, a, b, radius, material, id = null, radial = 10) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b), d = end.clone().sub(start);
  const obj = mesh(new THREE.CylinderGeometry(radius, radius, d.length(), radial), material, start.clone().add(end).multiplyScalar(.5).toArray(), parent, id);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return obj;
}
function torus(parent, radius, tube, pos, material, id = null) { return mesh(new THREE.TorusGeometry(radius, tube, 10, 36), material, pos, parent, id); }
function profilePanel(parent, points, width, material, id = 'body', x = 0) {
  const shape = new THREE.Shape();
  points.forEach(([z, y], i) => {
    const px = -z;
    if (i === 0) shape.moveTo(px, y); else shape.lineTo(px, y);
  });
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .018, bevelThickness: .012 });
  const panel = mesh(geometry, material, [x - width / 2, 0, 0], parent, id);
  panel.rotation.y = Math.PI / 2;
  return panel;
}
function addGarage() {
  box(scene, [18, 8, .2], [0, 3.8, -3.1], mats.wall);
  box(scene, [18, .24, .26], [0, 2.15, -2.94], mats.wallDark);
  const floor = box(scene, [18, .12, 14], [0, -.07, 0], mats.floor); floor.receiveShadow = true;
  // Subtle workshop floor seams
  const seamMat = new THREE.MeshBasicMaterial({ color: '#929a8e', transparent: true, opacity: .35 });
  for (let x = -8; x <= 8; x += 2) box(scene, [.012, .002, 13], [x, -.005, 0], seamMat);
  for (let z = -6; z <= 6; z += 2) box(scene, [17, .002, .012], [0, -.005, z], seamMat);
  // Pegboard, wall sign and service shelf
  box(scene, [3.3, 1.7, .12], [-2.8, 3.05, -2.91], mats.board);
  for (let x = -4.25; x < -1.25; x += .24) for (let y = 2.42; y < 3.78; y += .22) {
    const dot = mesh(new THREE.SphereGeometry(.018, 6, 5), mats.metal, [x, y, -2.83]); dot.castShadow = false;
  }
  box(scene, [3.5, .12, .34], [-2.8, 2.18, -2.72], mats.darkMetal);
  box(scene, [2.4, .58, .08], [1.35, 3.45, -2.94], mats.cream);
  box(scene, [2.4, .08, .1], [1.35, 3.78, -2.88], mats.red);
  const signText = makeTextSprite('RODA RAYA', '#263a38', '#e7dcbd');
  signText.position.set(1.35, 3.47, -2.82); signText.scale.set(1.65, .42, 1); scene.add(signText);
  // workshop stool and tool trolley
  const cart = new THREE.Group(); cart.position.set(2.85, 0, -.65); scene.add(cart);
  box(cart, [.78, .62, .5], [0, .72, 0], mats.wallDark);
  box(cart, [.86, .08, .56], [0, 1.06, 0], mats.red);
  for (const x of [-.29, .29]) for (const z of [-.17, .17]) {
    const wheel = cylinder(cart, .07, .07, .07, [x, .12, z], mats.rubber, null, 12); wheel.rotation.z = Math.PI / 2;
  }
  for (let i = 0; i < 3; i++) box(cart, [.66, .018, .02], [0, .58 - i * .16, .258], mats.metal);
  // wall-mounted spanner silhouettes
  for (let i = 0; i < 4; i++) {
    const wrench = beam(scene, [-3.8 + i * .52, 2.6, -2.78], [-3.56 + i * .52, 3.12, -2.78], .025, i % 2 ? mats.chrome : mats.gold);
    wrench.rotation.z = -.1;
  }
  // Warm ceiling light
  const lamp = box(scene, [2.2, .08, .42], [-.3, 5.9, -.1], new THREE.MeshStandardMaterial({ color: '#fff2ca', emissive: '#ffe0a2', emissiveIntensity: 1.4 }));
  lamp.castShadow = false;
}
function makeTextSprite(text, color, background) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = background; ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = color; ctx.font = 'bold 54px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 256, 65);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture })); return sprite;
}
function addWheel(z, id) {
  const x = 0, y = .56, group = new THREE.Group(); group.position.set(x, y, z); scene.add(group);
  const tire = torus(group, .39, .075, [0, 0, 0], mats.rubber, id); tire.rotation.y = Math.PI / 2;
  const rim = torus(group, .315, .022, [0, 0, 0], mats.chrome, id); rim.rotation.y = Math.PI / 2;
  const inner = torus(group, .27, .01, [0, 0, 0], mats.darkMetal, id); inner.rotation.y = Math.PI / 2;
  for (const side of [-.075, .075]) {
    const hub = cylinder(group, .12, .12, .07, [side, 0, 0], mats.metal, id, 20); hub.rotation.z = Math.PI / 2;
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      beam(group, [side, Math.sin(a) * .1, Math.cos(a) * .1], [side * .55, Math.sin(a + 2.3) * .34, Math.cos(a + 2.3) * .34], .008, mats.chrome, id, 6);
    }
  }
  // Fine, shallow tread blocks suit a street-going Indonesian bebek tire.
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18;
    const nub = box(group, [.13, .012, .008], [0, Math.sin(a) * .463, Math.cos(a) * .463], mats.black, id);
    nub.rotation.x = -a;
  }
  return group;
}
function addBike() {
  const bike = new THREE.Group(); scene.add(bike);
  addWheel(1.22, 'frontTire'); addWheel(-1.1, 'rearTire');
  // Frame + underbone backbone
  beam(bike, [0, .94, -.88], [0, 1.37, .1], .045, mats.darkMetal);
  beam(bike, [0, .92, -.85], [0, 1.04, .75], .035, mats.darkMetal);
  beam(bike, [0, .98, -.82], [0, .64, -.4], .045, mats.darkMetal);
  beam(bike, [0, .65, -.4], [0, .69, .66], .04, mats.darkMetal);
  // Swing arm and visible chain side
  beam(bike, [-.1, .61, -.9], [-.1, .62, -.08], .055, mats.darkMetal, 'chain');
  beam(bike, [-.1, .62, -.08], [-.1, .62, -.9], .019, mats.gold, 'chain');
  torus(bike, .17, .019, [-.115, .62, -.88], mats.gold, 'chain').rotation.y = Math.PI / 2;
  torus(bike, .16, .016, [-.115, .62, -.12], mats.gold, 'chain').rotation.y = Math.PI / 2;
  // Rear shock, exhaust and foot pegs
  beam(bike, [-.15, .55, -.67], [-.15, 1.04, -.32], .055, mats.chrome);
  beam(bike, [-.15, .56, -.64], [-.15, 1.02, -.35], .025, mats.redLight);
  const exhaust = new THREE.Group(); exhaust.position.set(-.19, .48, -.35); bike.add(exhaust);
  beam(exhaust, [0, .15, .15], [0, -.03, -.38], .075, mats.chrome);
  beam(exhaust, [0, -.03, -.38], [0, -.11, -.65], .085, mats.darkMetal);
  cylinder(exhaust, .088, .088, .31, [0, -.1, -.76], mats.black).rotation.x = Math.PI / 2;
  // Engine casing group assigned as a whole interactive part
  const engine = new THREE.Group(); engine.position.set(-.02, .78, -.13); bike.add(engine);
  const caseMain = mesh(new THREE.CylinderGeometry(.3, .28, .34, 12), mats.darkMetal, [0, 0, 0], engine, 'engine'); caseMain.rotation.z = Math.PI / 2;
  const caseCover = mesh(new THREE.CylinderGeometry(.19, .19, .365, 16), mats.metal, [-.02, -.02, .02], engine, 'engine'); caseCover.rotation.z = Math.PI / 2;
  const engineCap = mesh(new THREE.CylinderGeometry(.1, .1, .39, 12), mats.darkMetal, [-.02, -.02, .025], engine, 'oil'); engineCap.rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) box(engine, [.31, .026, .035], [.015, .18 - i * .075, .08], mats.metal, 'engine');
  // Distinct oil plug, plug boot and spark lead on upper engine
  const plug = cylinder(engine, .048, .052, .12, [-.025, .24, .06], mats.chrome, 'sparkPlug', 10); plug.rotation.x = -.35;
  cylinder(engine, .036, .037, .08, [-.025, .3, .08], mats.black, 'sparkPlug', 10).rotation.x = -.35;
  const oilSump = cylinder(engine, .055, .055, .09, [-.22, -.2, -.06], mats.gold, 'oil', 10); oilSump.rotation.z = Math.PI / 2;
  // Battery box under the seat
  box(bike, [.28, .34, .32], [-.12, 1.12, -.44], mats.black, 'battery', 'Battery');
  box(bike, [.03, .17, .2], [-.28, 1.13, -.44], mats.darkMetal, 'battery');
  // Step-through frame and shaped Supra-style body panels (front is +Z).
  // The open waist between apron and rear side cover is a defining underbone silhouette.
  for (const side of [-1, 1]) {
    profilePanel(bike, [
      [-1.03, 1.24], [-.94, 1.43], [-.72, 1.51], [-.48, 1.48], [-.25, 1.39], [.02, 1.35], [.2, 1.2], [.13, 1.04], [-.14, .99], [-.39, 1.04], [-.69, 1.05], [-.91, 1.1],
    ], .035, mats.red, 'body', side * .17);
    // A small dark knee-grip insert keeps the apron from reading as a flat slab.
    box(bike, [.018, .17, .075], [side * .205, 1.17, .43], mats.black, 'body');
    // Slim ivory/red graphics follow the molded side cover rather than floating over a box.
    const stripe = box(bike, [.012, .035, .43], [side * .194, 1.3, -.49], mats.cream, 'body');
    stripe.rotation.x = -.12;
    const logo = makeTextSprite('SUPRA', '#f4e4c3', '#a84335');
    logo.position.set(side * .207, 1.19, -.66); logo.scale.set(.34, .095, 1); logo.material.depthWrite = false; bike.add(logo);
  }
  // Full-width front apron with a raised headlight cowl and tucked-in lower leg shield.
  profilePanel(bike, [
    [.9, 1.42], [.86, 1.64], [.69, 1.79], [.43, 1.76], [.3, 1.6], [.38, 1.43], [.53, 1.29], [.59, 1.08], [.77, 1.02], [.9, 1.16],
  ], .4, mats.red, 'body', 0);
  // Long, narrow two-up saddle with a slightly raised pillion section.
  const seatBase = box(bike, [.34, .09, .89], [0, 1.48, -.68], mats.black, 'seat'); seatBase.rotation.x = -.025;
  const saddle = mesh(new THREE.SphereGeometry(1, 24, 14), mats.seat, [0, 1.535, -.68], bike, 'seat');
  saddle.scale.set(.19, .075, .47);
  const pillion = mesh(new THREE.SphereGeometry(1, 20, 12), mats.seat, [0, 1.55, -.94], bike, 'seat');
  pillion.scale.set(.17, .065, .22);
  // Low step-through footboard and narrow center tunnel.
  box(bike, [.38, .075, .54], [0, .87, .04], mats.black, 'body');
  box(bike, [.15, .12, .48], [0, .94, .02], mats.darkMetal, 'body');
  // Thin molded mudguards trace the tire arc, a typical narrow underbone profile.
  const addMudguard = (centerZ, material, id) => {
    const points = [];
    for (let i = 0; i <= 16; i++) {
      const angle = -1.12 + i * (2.24 / 16);
      points.push(new THREE.Vector3(0, .56 + .5 * Math.cos(angle), centerZ + .5 * Math.sin(angle)));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    mesh(new THREE.TubeGeometry(curve, 28, .052, 8, false), material, null, bike, id);
  };
  addMudguard(1.22, mats.redLight, 'frontTire');
  addMudguard(-1.1, mats.red, 'rearTire');
  // Fork pair and fork gaiters
  for (const x of [-.15, .15]) {
    beam(bike, [x, .63, 1.18], [x * .7, 1.62, .47], .038, mats.chrome);
    beam(bike, [x, 1.15, .82], [x, 1.4, .64], .055, mats.darkMetal);
  }
  // Headlight, indicators and front cowl
  const head = mesh(new THREE.SphereGeometry(1, 24, 16), mats.redLight, [0, 1.68, .75], bike, 'body'); head.scale.set(.27, .2, .14);
  const lamp = mesh(new THREE.SphereGeometry(1, 20, 12), mats.cream, [0, 1.7, .88], bike, 'body'); lamp.scale.set(.17, .105, .055);
  for (const x of [-.3, .3]) {
    beam(bike, [x * .55, 1.56, .72], [x, 1.56, .72], .022, mats.darkMetal);
    const signal = mesh(new THREE.SphereGeometry(.055, 10, 8), mats.gold, [x, 1.56, .73], bike); signal.scale.set(1.3, .8, .8);
  }
  // Handlebar, grips, mirrors
  beam(bike, [-.46, 1.88, .53], [.46, 1.88, .53], .025, mats.metal);
  for (const x of [-.48, .48]) {
    cylinder(bike, .04, .04, .2, [x, 1.88, .53], mats.black, null, 12).rotation.z = Math.PI / 2;
    beam(bike, [x * .7, 1.91, .53], [x * .84, 2.24, .44], .013, mats.darkMetal);
    const mirror = mesh(new THREE.SphereGeometry(.11, 12, 8), mats.darkMetal, [x * .84, 2.26, .44]); mirror.scale.set(.78, 1, .2);
    mesh(new THREE.SphereGeometry(.083, 12, 8), mats.chrome, [x * .84, 2.26, .46]).scale.set(.8, 1, .18);
  }
  // Rear lamp, foot pegs, center stand
  mesh(new THREE.BoxGeometry(.22, .1, .11), mats.lens, [0, 1.3, -1.24], bike, 'rearTire');
  for (const x of [-.25, .25]) beam(bike, [x, .63, -.32], [x * 1.5, .63, -.32], .035, mats.darkMetal);
  beam(bike, [-.13, .52, .12], [-.23, .1, -.1], .023, mats.darkMetal);
  beam(bike, [.13, .52, .12], [.23, .1, -.1], .023, mats.darkMetal);
  beam(bike, [-.23, .1, -.1], [.23, .1, -.1], .022, mats.darkMetal);
  // Brake rotor, caliper and front hub
  const disc = torus(bike, .25, .025, [-.09, .56, 1.22], mats.chrome, 'brake'); disc.rotation.y = Math.PI / 2;
  const caliper = box(bike, [.13, .22, .1], [-.19, .72, 1.2], mats.gold, 'brake'); caliper.rotation.z = -.2;
  // The rotor sits close behind the tire from some camera angles, so give it
  // a forgiving invisible raycast target without changing the visible model.
  const brakeHitTarget = mesh(new THREE.SphereGeometry(.23, 16, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false }), [-.16, .56, 1.22], bike, 'brake');
  brakeHitTarget.castShadow = false; brakeHitTarget.receiveShadow = false;
  // kickstand and little service-bay mat
  beam(bike, [-.17, .43, -.25], [-.23, .08, -.4], .022, mats.darkMetal);
  const mat = mesh(new THREE.CylinderGeometry(1.2, 1.2, .025, 56), new THREE.MeshStandardMaterial({ color: '#65726a', roughness: .9 }), [0, -.005, 0]);
  mat.scale.set(1.15, 1, 1.95); mat.receiveShadow = true; mat.castShadow = false;
  return bike;
}
addGarage();
const bike = addBike();

const tools = [
  { id: 'socket', icon: '⚒', label: 'SOCKET' },
  { id: 'oil', icon: '◉', label: 'OIL CAN' },
  { id: 'electric', icon: 'ϟ', label: 'TESTER' },
  { id: 'air', icon: '◌', label: 'AIR PUMP' },
];
const jobs = [
  {
    customer: 'Maya Putri', initials: 'MP', bike: 'Honda Supra X 125', year: '2018', priority: 'NORMAL',
    complaint: 'Motor susah hidup pagi-pagi, kadang harus distarter berkali-kali.', payout: 185000, minutes: 8,
    tip: 'Every good repair starts with a careful diagnosis.',
    tasks: [
      { title: 'Test ignition system', part: 'battery', partName: 'Battery', tool: 'electric', toolName: 'Tester', desc: 'Check the battery and ignition circuit before replacing parts.', group: 'engine' },
      { title: 'Replace spark plug', part: 'sparkPlug', partName: 'Spark plug', tool: 'socket', toolName: 'Socket wrench', desc: 'Remove the worn plug and fit a fresh one. Find it above the engine.', group: 'engine' },
      { title: 'Top up engine oil', part: 'oil', partName: 'Oil cap / sump', tool: 'oil', toolName: 'Oil can', desc: 'Give the engine fresh oil to keep it running smoothly.', group: 'engine' },
    ],
  },
  {
    customer: 'Budi Santoso', initials: 'BS', bike: 'Yamaha Jupiter Z', year: '2016', priority: 'QUICK JOB',
    complaint: 'Ban depan terasa kempes dan remnya bunyi kalau dipakai.', payout: 145000, minutes: 6,
    tip: 'A quick tire pressure check can save a long walk home.',
    tasks: [
      { title: 'Inflate front tire', part: 'frontTire', partName: 'Front tire', tool: 'air', toolName: 'Air pump', desc: 'Bring the front tire back up to safe road pressure.', group: 'tire' },
      { title: 'Adjust front brake', part: 'brake', partName: 'Front brake', tool: 'socket', toolName: 'Socket wrench', desc: 'Tighten and align the front brake assembly at the wheel.', group: 'tire' },
    ],
  },
  {
    customer: 'Rina Wulandari', initials: 'RW', bike: 'Honda Revo Fit', year: '2019', priority: 'NORMAL',
    complaint: 'Rantai bunyi terus dan motor terasa berat waktu jalan.', payout: 160000, minutes: 7,
    tip: 'A clean chain lasts longer. Check slack before you lube it.',
    tasks: [
      { title: 'Lube the drive chain', part: 'chain', partName: 'Drive chain', tool: 'oil', toolName: 'Chain lube', desc: 'Apply lubricant to the chain and sprockets on the left side.', group: 'drive' },
      { title: 'Check battery terminals', part: 'battery', partName: 'Battery', tool: 'electric', toolName: 'Tester', desc: 'Make sure the battery connection is clean and secure.', group: 'engine' },
      { title: 'Check rear tire', part: 'rearTire', partName: 'Rear tire', tool: 'air', toolName: 'Air pump', desc: 'Inspect tire pressure and give it a quick top-up.', group: 'tire' },
    ],
  },
];
let jobIndex = 0, job = jobs[jobIndex], taskIndex = 0;
let selectedTool = null, selectedObjectPart = null, completedJobs = 0, cash = 250000, reputation = 4.8;
let engineHealth = 62, driveHealth = 78, tireHealth = 54;
const pickables = [];
for (const meshes of parts.values()) pickables.push(...meshes);
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const halo = new THREE.Mesh(new THREE.TorusGeometry(.24, .012, 8, 48), new THREE.MeshBasicMaterial({ color: '#c8f05c', transparent: true, opacity: .94 }));
halo.visible = false; halo.renderOrder = 5; scene.add(halo);
const targetHalo = new THREE.Mesh(new THREE.TorusGeometry(.24, .009, 8, 48), new THREE.MeshBasicMaterial({ color: '#ee925d', transparent: true, opacity: .88 }));
targetHalo.visible = true; targetHalo.renderOrder = 4; scene.add(targetHalo);
let haloRadius = .24, targetHaloRadius = 1;
function positionTarget(partId) {
  const target = parts.get(partId)?.[0];
  if (!target) { targetHalo.visible = false; return; }
  const bounds = new THREE.Box3().setFromObject(target), center = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
  targetHalo.position.copy(center); targetHalo.quaternion.copy(camera.quaternion);
  targetHaloRadius = Math.max(.72, Math.min(1.7, Math.max(size.x, size.y, size.z) * 2.4));
  targetHalo.scale.setScalar(targetHaloRadius);
  targetHalo.visible = true;
}

function money(value) { return 'Rp ' + Math.round(value).toLocaleString('id-ID'); }
function setTaskText(title, description) { $('stepTitle').textContent = title; $('stepDescription').textContent = description; }
function renderTools() {
  const root = $('toolkit'); root.innerHTML = '';
  tools.forEach((tool, i) => {
    const button = document.createElement('button'); button.className = 'tool-btn' + (tool.id === selectedTool ? ' selected' : '');
    button.setAttribute('aria-label', tool.label); button.innerHTML = `<span class="tool-icon">${tool.icon}</span><small>${tool.label}</small>`;
    button.addEventListener('click', () => { selectedTool = tool.id; renderTools(); updateActionButton(); beep(420, .035); });
    root.appendChild(button);
  });
}
function renderJob() {
  const current = job.tasks[taskIndex];
  $('customer').textContent = job.customer; $('avatar').textContent = job.initials;
  $('bikeName').innerHTML = `${job.bike} <i>·</i> ${job.year}`;
  $('priority').textContent = job.priority; $('complaint').textContent = job.complaint;
  $('payout').textContent = money(job.payout); $('timeEstimate').textContent = `${job.minutes} MIN`;
  $('tipText').textContent = job.tip;
  const total = job.tasks.length, done = taskIndex;
  $('taskCount').textContent = `${done} / ${total} COMPLETE`;
  $('progressPct').textContent = `${Math.round(done / total * 100)}%`;
  $('progressBar').style.width = `${done / total * 100}%`;
  $('progressRing').style.background = `conic-gradient(#9fc644 ${done / total * 100}%, #edf0e9 0)`;
  $('stepCounter').innerHTML = taskIndex >= total ? `✓ <span>/ ${String(total).padStart(2, '0')}</span>` : `${String(taskIndex + 1).padStart(2, '0')} <span>/ ${String(total).padStart(2, '0')}</span>`;
  const list = $('taskList'); list.innerHTML = '';
  job.tasks.forEach((task, i) => {
    const row = document.createElement('div'); row.className = `task-item ${i < taskIndex ? 'done' : i === taskIndex ? 'active' : ''}`;
    row.innerHTML = `<span class="task-state">${i < taskIndex ? '✓' : i === taskIndex ? '•' : ''}</span><span class="task-copy"><strong>${task.title}</strong><small>${task.partName.toUpperCase()} · ${task.toolName.toUpperCase()}</small></span>`;
    list.appendChild(row);
  });
  if (current) {
    setTaskText(current.title, `${current.desc} Select ${current.toolName.toLowerCase()}, then click the ${current.partName.toLowerCase()}.`);
    $('conditionText').textContent = 'NEEDS SERVICE'; $('nextJob').hidden = true;
  } else {
    setTaskText('Beautifully done. Back on the road!', 'The customer is happy and your workshop reputation is growing.');
    $('conditionText').textContent = 'SERVICE COMPLETE'; $('nextJob').hidden = false;
    $('nextJob').innerHTML = `TAKE NEXT CUSTOMER <span>→</span>`;
  }
  selectedObjectPart = null; halo.visible = false;
  $('selectedPart').textContent = 'None selected';
  positionTarget(current?.part);
  updateActionButton(); renderTools(); updateCondition();
}
function updateActionButton() {
  const current = job.tasks[taskIndex];
  const button = $('useTool');
  if (!current) { button.disabled = true; $('useLabel').textContent = 'JOB COMPLETE'; return; }
  button.disabled = !selectedObjectPart || !selectedTool;
  $('useLabel').textContent = !selectedTool ? 'CHOOSE A TOOL' : !selectedObjectPart ? 'SELECT A PART' : 'USE TOOL';
}
function updateCondition() {
  $('engineCondition').textContent = `${engineHealth}%`; $('engineMeter').style.width = `${engineHealth}%`;
  $('driveCondition').textContent = `${driveHealth}%`; $('driveMeter').style.width = `${driveHealth}%`;
  $('tireCondition').textContent = `${tireHealth}%`; $('tireMeter').style.width = `${tireHealth}%`;
}
function toast(message, type = 'good') {
  const el = $('toast'); el.textContent = message; el.className = `toast ${type} show`;
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2050);
}
function beep(frequency = 600, duration = .06) {
  if (soundMuted) return;
  try {
    const context = beep.context || (beep.context = new AudioContext());
    const osc = context.createOscillator(), gain = context.createGain();
    osc.frequency.value = frequency; osc.type = 'sine'; gain.gain.setValueAtTime(.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration);
    osc.connect(gain); gain.connect(context.destination); osc.start(); osc.stop(context.currentTime + duration);
  } catch (_) { /* sound is a harmless enhancement */ }
}
let soundMuted = true;
function moveSelection(id) {
  selectedObjectPart = id;
  const target = parts.get(id)?.[0];
  if (target) {
    const bounds = new THREE.Box3().setFromObject(target), center = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
    halo.position.copy(center); halo.quaternion.copy(camera.quaternion); haloRadius = Math.max(.18, Math.min(.38, Math.max(size.x, size.y, size.z) * .68));
    halo.scale.setScalar(haloRadius / .24); halo.visible = true;
  }
  const map = { frontTire: 'Front tire', rearTire: 'Rear tire', sparkPlug: 'Spark plug', oil: 'Oil cap / sump', engine: 'Engine casing', battery: 'Battery', chain: 'Drive chain', brake: 'Front brake', body: 'Body panel', seat: 'Seat' };
  $('selectedPart').textContent = map[id] || id;
  updateActionButton(); beep(510, .025);
}
let pointerStart = null;
renderer.domElement.addEventListener('pointerdown', (event) => { pointerStart = { x: event.clientX, y: event.clientY }; });
renderer.domElement.addEventListener('pointerup', (event) => {
  if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) { pointerStart = null; return; }
  pointerStart = null;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, false);
  const targetPart = job.tasks[taskIndex]?.part;
  // Repair targets may sit just behind a fairing. If the ray reaches the task
  // target too, prefer that mesh so the pulsing target marker remains actionable.
  const hit = hits.find((item) => item.object.userData.partId === targetPart) || hits[0];
  if (hit && hit.object.userData.partId) moveSelection(hit.object.userData.partId);
});
$('useTool').addEventListener('click', () => {
  const current = job.tasks[taskIndex]; if (!current) return;
  if (!selectedTool) { toast('Choose the right tool from your toolkit first.', 'bad'); return; }
  if (!selectedObjectPart) { toast('Click a part on the motorcycle first.', 'bad'); return; }
  if (selectedObjectPart !== current.part) { toast(`This order needs the ${current.partName.toLowerCase()}. Find the highlighted repair target.`, 'bad'); return; }
  if (selectedTool !== current.tool) { toast(`Wrong tool — this step needs the ${current.toolName.toLowerCase()}.`, 'bad'); beep(180, .1); return; }
  taskIndex++;
  const healthGain = 14;
  if (current.group === 'engine') engineHealth = Math.min(100, engineHealth + healthGain);
  if (current.group === 'drive') driveHealth = Math.min(100, driveHealth + healthGain);
  if (current.group === 'tire') tireHealth = Math.min(100, tireHealth + healthGain);
  if (taskIndex >= job.tasks.length) {
    cash += job.payout; completedJobs++; reputation = Math.min(5, +(reputation + .02).toFixed(2));
    $('cash').textContent = money(cash); $('rep').textContent = reputation.toFixed(1);
    toast(`Service complete! ${money(job.payout)} added to the till.`, 'good'); beep(760, .14);
  } else {
    toast(`Nice work — ${current.title.toLowerCase()} complete.`, 'good'); beep(660, .07);
  }
  selectedTool = null; renderJob();
});
$('clearPart').addEventListener('click', () => { selectedObjectPart = null; halo.visible = false; $('selectedPart').textContent = 'None selected'; updateActionButton(); });
$('nextJob').addEventListener('click', () => {
  jobIndex = (jobIndex + 1) % jobs.length; job = jobs[jobIndex]; taskIndex = 0; selectedTool = null;
  $('bikeName').setAttribute('title', 'Customer bike');
  toast(`New customer: ${job.customer}. Order ready!`, 'good'); renderJob();
});
$('skipJob').addEventListener('click', () => {
  if (taskIndex > 0) toast('Job abandoned — no payment received.', 'bad');
  jobIndex = (jobIndex + 1) % jobs.length; job = jobs[jobIndex]; taskIndex = 0; selectedTool = null; renderJob();
});
$('rotateBtn').addEventListener('click', () => { controls.autoRotate = !controls.autoRotate; $('rotateBtn').classList.toggle('active', controls.autoRotate); toast(controls.autoRotate ? 'Auto-rotate on — click again to stop.' : 'Auto-rotate paused.', 'good'); });
$('resetViewBtn').addEventListener('click', () => {
  controls.autoRotate = false; camera.position.set(4.5, 3.25, 5.8); controls.target.set(0, .95, 0); controls.update();
  $('rotateBtn').classList.remove('active'); $('viewName').textContent = 'SIDE VIEW';
});
$('soundBtn').addEventListener('click', () => { soundMuted = !soundMuted; $('soundBtn').textContent = soundMuted ? '♫' : '♪'; $('soundBtn').style.color = soundMuted ? '' : '#77a348'; if (!soundMuted) beep(660, .08); });
window.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '4') { selectedTool = tools[Number(event.key) - 1].id; renderTools(); updateActionButton(); }
  if (event.key.toLowerCase() === 'r') $('resetViewBtn').click();
  if (event.key === 'Enter' && !$('useTool').disabled) $('useTool').click();
});
renderJob();

function resize() {
  const width = Math.max(1, world.clientWidth), height = Math.max(1, world.clientHeight);
  renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
}
const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(world); resize();
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();
  controls.update();
  if (targetHalo.visible) {
    targetHalo.quaternion.copy(camera.quaternion);
    targetHalo.material.opacity = .64 + Math.sin(time * 3.2) * .23;
    const pulse = 1 + Math.sin(time * 3.2) * .025;
    targetHalo.scale.setScalar(targetHaloRadius * pulse);
  }
  if (halo.visible) halo.quaternion.copy(camera.quaternion);
  renderer.render(scene, camera);
}
animate();
$('loading').classList.add('done');
setTimeout(() => $('loading')?.remove(), 600);
