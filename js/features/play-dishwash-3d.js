import * as THREE from '../vendor/three-r180/three.module.min.js';

const { Vector2, Vector3, Group, Mesh, MeshPhongMaterial, BoxGeometry, CylinderGeometry,
  SphereGeometry, LatheGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3 } = THREE;
const material = (color, shininess = 28) => new MeshPhongMaterial({ color, shininess });
const metal = material(0x8b9ba5, 105);
const chrome = material(0xc7dde1, 150);
const darkSteel = material(0x496069, 66);
const porcelain = material(0xf9f7ed, 86);
const water = material(0x35c6ed, 95);
water.transparent = true;
water.opacity = .76;
water.depthWrite = false;

function part(group, geometry, surface, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, surface);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}
function box(group, surface, w, h, d, x = 0, y = 0, z = 0) {
  return part(group, new BoxGeometry(w, h, d), surface, x, y, z);
}
function pipe(group, surface, points, radius) {
  const path = new CatmullRomCurve3(points.map(point => new Vector3(...point)));
  return part(group, new TubeGeometry(path, 28, radius, 10, false), surface);
}
function rings(profiles) {
  return new LatheGeometry(profiles.map(([radius, y]) => new Vector2(radius, y)), 48);
}
function roundedRectangle(w, d, radius) {
  return [
    [w / 2 - radius, d / 2 - radius], [-w / 2 + radius, d / 2 - radius],
    [-w / 2 + radius, -d / 2 + radius], [w / 2 - radius, -d / 2 + radius]
  ].flatMap(([x, z], corner) => Array.from({ length: 8 }, (_, i) => {
    const angle = (corner + i / 7) * Math.PI / 2;
    return [x + radius * Math.cos(angle), z + radius * Math.sin(angle)];
  }));
}
function sinkModel() {
  const group = new Group();
  const profiles = [
    [4.55, 3.12, .34, -.1], [4.55, 3.12, .34, .02], [4.35, 2.96, .34, .08],
    [3.76, 2.25, .36, .04], [3.62, 2.1, .35, -.1], [3.25, 1.74, .42, -.79],
    [2.94, 1.51, .39, -.87], [0.02, 0.02, .005, -.87]
  ].map(([w, d, r, y]) => roundedRectangle(w, d, r).map(([x, z]) => [x, y, z + .12]));
  const vertices = [];
  for (let ring = 0; ring < profiles.length - 1; ring++) {
    for (let i = 0; i < profiles[ring].length; i++) {
      const next = (i + 1) % profiles[ring].length;
      vertices.push(...profiles[ring][i], ...profiles[ring + 1][i], ...profiles[ring][next],
        ...profiles[ring][next], ...profiles[ring + 1][i], ...profiles[ring + 1][next]);
    }
  }
  const steel = metal.clone();
  steel.side = THREE.DoubleSide;
  const bowl = new THREE.BufferGeometry();
  bowl.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  bowl.computeVertexNormals();
  part(group, bowl, steel);
  part(group, new CylinderGeometry(.23, .23, .045, 28), darkSteel, 0, -.84, .12);
  part(group, new CylinderGeometry(.27, .27, .11, 32), chrome, .13, .12, -1.15);
  pipe(group, chrome, [[.13,.12,-1.15],[.13,1.32,-1.15],[.06,1.84,-.98],[-.17,1.88,-.6],[-.31,1.65,-.2],[-.31,1.43,-.12]], .105);
  part(group, new CylinderGeometry(.126, .126, .13, 24), chrome, -.31, 1.41, -.12);
  pipe(group, chrome, [[.22,.24,-1.1],[.54,.24,-1.1],[.64,.52,-1.1]], .065);
  return group;
}
function plateModel() {
  const group = new Group();
  part(group, rings([[0,0],[.48,0],[.84,.03],[1.14,.12],[1.25,.23],[1.22,.28],
    [1.08,.26],[.85,.16],[.64,.105],[0,.10]]), porcelain);
  return group;
}
function spongeModel() {
  const group = new Group();
  box(group, material(0xf8c84d), 1.75, .35, 1.12, 0, .16, 0);
  box(group, material(0x297651), 1.77, .11, 1.14, 0, .37, 0);
  const texture = material(0x458756);
  for (let i = 0; i < 24; i++) {
    part(group, new SphereGeometry(.025, 5, 4), texture, ((i * 13) % 31 - 15) * .053,
      .43, ((i * 17) % 23 - 11) * .047);
  }
  return group;
}
function soapModel() {
  const group = new Group();
  const yellow = material(0xf1d644, 94);
  const cap = material(0x299270, 74);
  const bottle = part(group, rings([[0,0],[.45,0],[.55,.18],[.56,.85],[.47,1.1],
    [.52,1.43],[.34,1.72],[.21,1.8],[.2,1.95],[0,1.95]]), yellow);
  bottle.scale.x = 1.13;
  bottle.scale.z = .72;
  part(group, new CylinderGeometry(.21, .23, .15, 24), porcelain, 0, 1.97, 0);
  part(group, new CylinderGeometry(.13, .16, .2, 24), cap, 0, 2.12, 0);
  box(group, cap, .45, .10, .26, .10, 2.23, 0);
  return group;
}
function glovesModel() {
  const group = new Group();
  const pink = material(0xef538e, 52);
  for (const side of [-1, 1]) {
    const hand = new Group();
    hand.position.x = side * .67;
    hand.rotation.z = side * .12;
    group.add(hand);
    part(hand, new CylinderGeometry(.30, .33, .65, 18, 1, true), pink, 0, 1.62, 0).scale.z = .63;
    part(hand, new SphereGeometry(1, 16, 12), pink, 0, 1.13, 0).scale.set(.34, .45, .20);
    [-.23, -.075, .08, .23].forEach((x, index) => {
      const finger = part(hand, new THREE.CapsuleGeometry(.082, [.36,.49,.47,.34][index], 5, 9),
        pink, x, .65, .02);
      finger.rotation.z = x * 1.4;
    });
    part(hand, new THREE.CapsuleGeometry(.106, .32, 5, 9), pink, -side * .35, .99, .025).rotation.z = -side * .72;
  }
  return group;
}
function basinModel(filled) {
  const group = new Group();
  const basin = material(0x62a5b5, 62);
  part(group, rings([[0,0],[.84,0],[1.03,.14],[1.29,.64],[1.38,.67],
    [1.38,.73],[1.24,.72],[1.2,.61],[.94,.17],[0,.11]]), basin).scale.z = .81;
  if (filled) {
    part(group, new CylinderGeometry(1.14, 1.14, .035, 48), water, 0, .50, 0).scale.z = .81;
    const ripple = part(group, new TorusGeometry(.71, .019, 7, 45), material(0xb9f5ff), 0, .526, 0);
    ripple.rotation.x = Math.PI / 2;
    ripple.scale.y = .81;
  }
  return group;
}
function rackModel(filled) {
  const group = new Group();
  box(group, material(0xa6a8a0), 3.05, .14, 1.91, 0, .03, 0);
  for (const z of [-.86, .86]) {
    pipe(group, chrome, [[-1.45,.17,z],[-1.45,.82,z],[1.45,.82,z],[1.45,.17,z]], .047);
  }
  for (let x = -1.2; x < 1.4; x += .37) {
    pipe(group, metal, [[x,.52,-.86],[x,.37,-.48],[x,.22,0],[x,.37,.48],[x,.52,.86]], .044);
  }
  for (const x of [-1.45, 1.45]) {
    pipe(group, chrome, [[x,.81,-.86],[x,.81,0],[x,.81,.86]], .043);
  }
  if (filled) {
    const plate = plateModel();
    plate.scale.setScalar(.63);
    plate.rotation.z = Math.PI * .46;
    plate.rotation.y = .36;
    plate.position.set(.20, .98, .02);
    group.add(plate);
  }
  return group;
}

const models = {
  sink: [sinkModel, [1.0, 5.8, 8], [0, .40, 0], 4.42],
  sponge: [spongeModel, [3.8, 4.3, 6], [0, .24, 0], 2.12],
  'dish-soap': [soapModel, [3, 3.6, 7], [0, 1.11, 0], 2.5],
  plate: [plateModel, [1.9, 7, 6], [0, .1, 0], 2.7],
  gloves: [glovesModel, [1.5, 3, 8], [0, 1.05, 0], 2.6],
  basin: [() => basinModel(false), [3, 5, 6], [0, .38, 0], 2.9],
  waterBasin: [() => basinModel(true), [3, 5, 6], [0, .38, 0], 2.9],
  rack: [() => rackModel(false), [4, 4, 6], [0, .48, 0], 3.75],
  fullRack: [() => rackModel(true), [4, 4, 6], [0, .75, 0], 3.9]
};
const world = new THREE.Scene();
world.add(new THREE.HemisphereLight(0xf1ffff, 0x858069, 1.45));
const key = new THREE.DirectionalLight(0xfff4db, 2.1);
key.position.set(-3, 7, 4);
const fill = new THREE.DirectionalLight(0xd1e9ff, 1.2);
fill.position.set(5, 4, -3);
world.add(key, fill);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .05, 50);
const cachedModels = new Map();
let renderer;
let detach;

function modelFor(name) {
  if (!cachedModels.has(name)) {
    const model = models[name][0]();
    if (name === 'sink') {
      const flow = new Group();
      const stream = material(0x79dafa, 90);
      stream.transparent = true;
      stream.opacity = .37;
      stream.depthWrite = false;
      part(flow, new CylinderGeometry(.056, .082, 1.72, 12), stream, -.31, .48, -.10);
      const jets = [];
      for (let i = 0; i < 13; i++) {
        jets.push(part(flow, new SphereGeometry(.058, 9, 7),
          i % 3 ? water : material(0xc1f9ff, 95)));
      }
      model.add(flow);
      model.userData = { flow, jets };
    }
    cachedModels.set(name, model);
  }
  return cachedModels.get(name);
}

export function mountDishwash3D(board, { waterOn, still }) {
  if (!board.isConnected) return;
  detach?.();
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      detach?.();
      renderer.dispose();
      renderer = undefined;
    });
  }
  const views = [...board.querySelectorAll('[data-dw-model]')].map(anchor => {
    const canvas = document.createElement('canvas');
    canvas.className = 'dw-model-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const isBasin = anchor.classList.contains('dw-basin-art');
    (isBasin ? anchor : anchor.parentElement).appendChild(canvas);
    return { anchor, canvas, isBasin, context: canvas.getContext('2d'), name: anchor.dataset.dwModel };
  });
  let frame;
  let lastFrame = 0;
  const resize = new ResizeObserver(paintAll);
  resize.observe(board);
  const removal = new MutationObserver(() => { if (!board.isConnected) clean(); });
  removal.observe(board.parentElement, { childList: true });
  function clean() {
    cancelAnimationFrame(frame);
    resize.disconnect();
    removal.disconnect();
    for (const { anchor, canvas } of views) {
      anchor.classList.remove('dw-rendered');
      canvas.remove();
    }
    board.classList.remove('dw-is-3d');
    detach = undefined;
  }
  detach = clean;

  function paint(view, time = 0) {
    const { anchor, canvas, context, isBasin, name } = view;
    const bounds = anchor.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !context) return false;
    const parent = canvas.parentElement.getBoundingClientRect();
    const density = Math.min(devicePixelRatio || 1, 1.6);
    const width = Math.round(bounds.width * density);
    const height = Math.round(bounds.height * density);
    canvas.style.width = bounds.width + 'px';
    canvas.style.height = bounds.height + 'px';
    canvas.style.left = (isBasin ? -anchor.clientLeft : bounds.left - parent.left - canvas.parentElement.clientLeft) + 'px';
    canvas.style.top = (isBasin ? -anchor.clientTop : bounds.top - parent.top - canvas.parentElement.clientTop) + 'px';
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const model = modelFor(name);
    if (name === 'sink') {
      const { flow, jets } = model.userData;
      flow.visible = waterOn;
      if (waterOn) jets.forEach((drop, i) => {
        const fall = (i / jets.length + time / 590) % 1;
        drop.position.set(-.31 + Math.sin(i * 4) * fall * .047, 1.34 - fall * 1.86, -.12 + fall * .10);
        drop.scale.set(1, 2.55 - fall, 1);
      });
    }
    const [, position, lookAt, span] = models[name];
    const aspect = width / height;
    const halfHeight = span / 2 * Math.max(1, 1 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.position.fromArray(position);
    camera.lookAt(...lookAt);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    world.add(model);
    renderer.render(world, camera);
    world.remove(model);
    context.clearRect(0, 0, width, height);
    context.drawImage(renderer.domElement, 0, 0, width, height);
    anchor.classList.add('dw-rendered');
    return true;
  }
  function paintAll() {
    if (!board.isConnected) { clean(); return; }
    try {
      const painted = views.map(view => paint(view));
      board.classList.toggle('dw-is-3d', painted.some(Boolean));
    } catch (_) { clean(); }
  }
  const sink = views.find(view => view.name === 'sink');
  function animate(time) {
    if (!board.isConnected) { clean(); return; }
    try {
      if (time - lastFrame >= 50) {
        lastFrame = time;
        paint(sink, time);
      }
      frame = requestAnimationFrame(animate);
    } catch (_) { clean(); }
  }
  paintAll();
  if (detach === clean && sink && waterOn && !still) frame = requestAnimationFrame(animate);
}
