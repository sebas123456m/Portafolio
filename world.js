import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createMusic } from './music.js';

const host = document.getElementById('world-canvas');
const loader = document.getElementById('world-loader');
// Si el mundo no puede arrancar, la página cambia al resumen escrito (ver index.html: worldFailed).
const failWorld = detail => { console.error('Mundo 3D:', detail); window.worldFailed?.(); };
window.addEventListener('error', event => { if (!document.body.classList.contains('world-ready')) failWorld(event.message); });
window.addEventListener('unhandledrejection', event => { if (!document.body.classList.contains('world-ready')) failWorld(event.reason?.message); });
const titleEl = document.getElementById('world-title');
const kickerEl = document.getElementById('world-kicker');
const descriptionEl = document.getElementById('world-description');
const tagsEl = document.getElementById('world-tags');
const worldPanel = document.querySelector('.world-panel');
const driveButtons = [...document.querySelectorAll('[data-drive]')];

// Paradas de la zona de Experiencia. Edita aquí los textos que ve el visitante.
// sign = letrero 3D sobre la estación · short = nombre corto en mensajes.
const stations = [
  { id: 'colombo', group: 'experiencia', sign: 'COLOMBO AMERICANO', short: 'Colombo Americano', kicker: 'EXPERIENCIA · SEP 2026 – HOY', title: 'Analista de Business Intelligence · Centro Colombo Americano', description: 'Creé bots en Python que descargan y organizan la información de varias plataformas educativas: un proceso que tomaba 48 horas ahora toma 4. Diseñé una base de datos que reúne asistencias y notas en una sola fuente, y tableros en Power BI para seguir a los 6.489 estudiantes del programa Yes Bogotá.', tags: ['Python', 'SQL', 'Power BI', 'De 48 h a 4 h'], position: [14, 0], kind: 'bi', color: 0x73e1d1 },
  { id: 'pharmaderm', group: 'experiencia', sign: 'PHARMADERM', short: 'Pharmaderm', kicker: 'EXPERIENCIA · SEP 2025 – MAR 2026', title: 'Analista de Datos Jr. · Pharmaderm', description: 'Construí tableros en Power BI para que el área comercial siguiera sus resultados y calculara comisiones. Reuní datos de varias fuentes, verifiqué que fueran confiables y automaticé tareas repetitivas con SQL y Python.', tags: ['Power BI', 'SQL', 'Python', 'Indicadores comerciales'], position: [-9, -5], kind: 'etl', color: 0xb5ff69 },
  { id: 'netplatino', group: 'experiencia', sign: 'NETPLATINO', short: 'Netplatino', kicker: 'EXPERIENCIA · SEP 2023 – SEP 2025', title: 'Desarrollador de Software Jr. · Netplatino', description: 'Administré el sistema que controla el inventario de las bodegas (WMS) y di soporte a sus usuarios para que la operación no se detuviera. Desarrollé mejoras con PHP, JavaScript y MySQL, y preparé reportes para medir la productividad.', tags: ['Sistema de bodegas (WMS)', 'PHP · JavaScript', 'MySQL', 'Soporte a usuarios'], position: [9, -5], kind: 'wms', color: 0xffad70 },
  { id: 'sicex', group: 'experiencia', sign: 'SICEX', short: 'SICEX', kicker: 'EXPERIENCIA · JUN 2022 – DIC 2022', title: 'Auxiliar de Datos · SICEX', description: 'Limpié y unifiqué bases de datos de varios países para que la información fuera consistente. Preparé reportes con SQL y automaticé la clasificación de datos con reglas de negocio.', tags: ['SQL', 'Datos de varios países', 'Calidad de datos'], position: [9, 5], kind: 'network', color: 0xc49bff },
  { id: 'herramientas', group: 'habilidades', sign: 'HABILIDADES', short: 'Habilidades', kicker: 'HABILIDADES', title: 'Mi caja de herramientas', description: 'Power BI para crear tableros, SQL para consultar bases de datos, Python para automatizar y analizar, y Excel para organizar y explorar información.', tags: ['Power BI', 'SQL', 'Python', 'Excel'], position: [6, -12], kind: 'skills', color: 0xffd166 },
  { id: 'perfil', group: 'perfil', sign: 'SOBRE MÍ', short: 'Sobre mí', kicker: 'SOBRE MÍ', title: 'Hola, soy Sebastián', description: 'Analista de Datos en Bogotá y estudiante de Ciencia de Datos. Ayudo a los equipos a entender sus números: reúno información de distintas fuentes, la ordeno y la convierto en reportes y tableros fáciles de leer.', tags: ['Bogotá', 'Ciencia de Datos', 'Inglés B2'], position: [-9, 5], kind: 'profile', color: 0x76b7ff },
  { id: 'contacto', group: 'contacto', sign: 'CONTACTO', short: 'Contacto', kicker: 'CONTACTO', title: '¿Conversamos?', description: 'Si buscas a alguien que convierta datos en información clara para decidir, escríbeme. Respondo por correo o LinkedIn.', tags: ['Bogotá, Colombia'], position: [-14, 0], kind: 'contact', color: 0xff8f70 }
];

// Texto de los letreros grandes de cada parada: [etiqueta superior, título, subtítulo].
const signBoards = {
  colombo: ['EXPERIENCIA · 2026 – HOY', 'COLOMBO AMERICANO', 'Analista de Business Intelligence'],
  pharmaderm: ['EXPERIENCIA · 2025 – 2026', 'PHARMADERM', 'Analista de Datos Jr.'],
  netplatino: ['EXPERIENCIA · 2023 – 2025', 'NETPLATINO', 'Desarrollador de Software Jr.'],
  sicex: ['EXPERIENCIA · 2022', 'SICEX', 'Auxiliar de Datos'],
  herramientas: ['HABILIDADES', 'MIS HERRAMIENTAS', 'Power BI · SQL · Python · Excel'],
  perfil: ['SOBRE MÍ', 'SEBASTIÁN MÉNDEZ', 'Analista de Datos y BI · Bogotá'],
  contacto: ['CONTACTO', '¿CONVERSAMOS?', 'Correo · LinkedIn · CV']
};
const signLogos = { pharmaderm: './assets/pharmaderm-logo.png', netplatino: './assets/netplatino-logo.png', sicex: './assets/sicex-logo.png' };

// ---------------------------------------------------------------------------
// Escenario nocturno estilizado.
const scene = new THREE.Scene();
const skyCanvas = document.createElement('canvas'); skyCanvas.width = 4; skyCanvas.height = 512;
{
  const g = skyCanvas.getContext('2d'); const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#040816'); grad.addColorStop(0.5, '#0c1934'); grad.addColorStop(1, '#1c2f55');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 512);
}
const skyTexture = new THREE.CanvasTexture(skyCanvas); skyTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = skyTexture;
scene.fog = new THREE.FogExp2('#13213e', 0.017);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 160);
camera.position.set(0, 17, 28);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch (error) {
  failWorld(error);
}
if (!renderer || !host) throw new Error('No se pudo inicializar el escenario Three.js.');
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.25 : 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.domElement.setAttribute('aria-hidden', 'true');
host.appendChild(renderer.domElement);
// Ajustes según el dispositivo: menos carga en pantallas pequeñas y sin animación si el sistema pide reducir movimiento.
const SMALL_SCREEN = window.innerWidth < 760;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Funciones que se ejecutan en cada cuadro: (tiempo, delta, posición del carro).
const worldTick = [];

scene.add(new THREE.HemisphereLight(0x7f9be0, 0x0a1420, 1.15));
const moon = new THREE.DirectionalLight(0xb3c8ff, 1.9);
moon.castShadow = true;
moon.shadow.mapSize.setScalar(SMALL_SCREEN ? 1024 : 2048);
Object.assign(moon.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.04;
scene.add(moon, moon.target);
const moonOffset = new THREE.Vector3(-12, 24, 10);
const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(4.5, 48), new THREE.MeshBasicMaterial({ color: 0xf4efd8, fog: false }));
const moonHalo = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshBasicMaterial({ color: 0x9fb6ff, transparent: true, opacity: 0.12, fog: false, depthWrite: false }));
scene.add(moonDisc, moonHalo);
worldTick.push((t, dt, focus) => {
  moon.position.copy(focus).add(moonOffset); moon.target.position.copy(focus);
  moonDisc.position.set(focus.x + 38, 42, focus.z - 95); moonDisc.lookAt(focus.x, 8, focus.z);
  moonHalo.position.copy(moonDisc.position).add(new THREE.Vector3(0, 0, -0.5)); moonHalo.quaternion.copy(moonDisc.quaternion);
});

const mat = (color, emissive = 0x000000, roughness = 0.62, metalness = 0.16) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: emissive ? 0.55 : 0, roughness, metalness });
const flat = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, flatShading: true });
let seed = 7391;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + rand() * (b - a);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();

// Isla principal (zona de Experiencia).
const island = new THREE.Mesh(new THREE.CylinderGeometry(30, 26, 4, 40, 1), flat(0x142a33));
island.position.y = -2.3; island.userData.noCast = true; scene.add(island);
const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 80), new THREE.MeshStandardMaterial({ color: 0x1d3f47, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.28; ground.userData.noCast = true; scene.add(ground);

// Pasto instanciado que se mece con el viento.
const grassTime = { value: 0 };
worldTick.push(t => { grassTime.value = t; });
const grassGeo = new THREE.ConeGeometry(0.05, 0.36, 3); grassGeo.translate(0, 0.18, 0);
const grassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
grassMat.onBeforeCompile = shader => {
  shader.uniforms.uTime = grassTime;
  shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float sway = max(position.y, 0.0);
    vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
    transformed.x += sin(uTime * 1.7 + ip.x * 0.55 + ip.y * 0.35) * sway * 0.22;
    transformed.z += cos(uTime * 1.3 + ip.x * 0.4) * sway * 0.12;`);
};
function addGrass(parent, cx, cz, radius, count, baseY, avoid = []) {
  if (SMALL_SCREEN) count = Math.round(count * 0.4);
  const mesh = new THREE.InstancedMesh(grassGeo, grassMat, count);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 4; tries++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * radius;
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
    const k = rr(0.6, 1.35);
    _m.compose(_p.set(x, baseY, z), _q.setFromEuler(_e.set(rr(-0.15, 0.15), rand() * Math.PI, rr(-0.15, 0.15))), _s.set(k, k * rr(0.8, 1.6), k));
    mesh.setMatrixAt(n, _m);
    mesh.setColorAt(n, _c.setHSL(rr(0.44, 0.52), rr(0.22, 0.4), rr(0.17, 0.27)));
    n++;
  }
  mesh.count = n; mesh.userData.noCast = true;
  parent.add(mesh); return mesh;
}

// Pinos, rocas, farolas y piedras del camino.
const trunkGeo = new THREE.CylinderGeometry(0.12, 0.18, 0.8, 6);
const pineGeos = [new THREE.ConeGeometry(1.1, 1.6, 7), new THREE.ConeGeometry(0.85, 1.4, 7), new THREE.ConeGeometry(0.58, 1.2, 7)];
const trunkMat = flat(0x3d2d25);
const pineMats = [flat(0x1b4a47), flat(0x22594f), flat(0x163f46), flat(0x2a5f58)];
function addPine(parent, x, z, s = 1, baseY = -0.28) {
  const g = new THREE.Group(); g.position.set(x, baseY, z); g.scale.setScalar(s); g.rotation.y = rand() * Math.PI;
  const trunk = new THREE.Mesh(trunkGeo, trunkMat); trunk.position.y = 0.4; g.add(trunk);
  const m = pineMats[Math.floor(rand() * pineMats.length)];
  pineGeos.forEach((geo, i) => { const c = new THREE.Mesh(geo, m); c.position.y = 1.2 + i * 0.75; g.add(c); });
  parent.add(g); return g;
}
const rockGeo = new THREE.DodecahedronGeometry(0.6, 0);
const rockMat = flat(0x4a5866);
function addRock(parent, x, z, s = 1, baseY = -0.28) {
  const r = new THREE.Mesh(rockGeo, rockMat);
  r.position.set(x, baseY + 0.08, z); r.scale.set(s * rr(0.8, 1.4), s * rr(0.45, 0.85), s * rr(0.8, 1.3)); r.rotation.set(rand(), rand() * 3, rand());
  parent.add(r); return r;
}
const lampPostMat = flat(0x262d35, 0.6);
const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffc46b, emissiveIntensity: 2.4 });
function addLamp(parent, x, z, intensity = 24, baseY = -0.28) {
  // Farol de hierro colgado de un poste de madera.
  const g = new THREE.Group(); g.position.set(x, baseY, z);
  const wood = flat(0x3f2a1c, 0.85);
  const part = (geo, m, px, py, pz, parentObj = g) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(px, py, pz); parentObj.add(mesh); return mesh; };
  part(new THREE.BoxGeometry(0.16, 3.3, 0.16), wood, 0, 1.65, 0);
  part(new THREE.BoxGeometry(0.78, 0.1, 0.1), wood, 0.33, 3.15, 0);
  part(new THREE.BoxGeometry(0.08, 0.55, 0.08), wood, 0.16, 2.9, 0).rotation.z = -0.8;
  const lantern = new THREE.Group(); lantern.position.set(0.62, 2.78, 0); g.add(lantern);
  part(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 4), lampPostMat, 0, 0.26, 0, lantern);
  part(new THREE.ConeGeometry(0.22, 0.2, 4), lampPostMat, 0, 0.1, 0, lantern).rotation.y = Math.PI / 4;
  part(new THREE.BoxGeometry(0.2, 0.28, 0.2), bulbMat, 0, -0.12, 0, lantern).userData.noCast = true;
  for (const [bx, bz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) part(new THREE.BoxGeometry(0.03, 0.32, 0.03), lampPostMat, bx, -0.12, bz, lantern);
  part(new THREE.BoxGeometry(0.28, 0.05, 0.28), lampPostMat, 0, -0.29, 0, lantern);
  const light = new THREE.PointLight(0xffc27a, intensity, 12, 2); light.position.set(0.62, 2.55, 0); g.add(light);
  parent.add(g); return g;
}
const stoneGeo = new THREE.CylinderGeometry(1, 1, 0.08, 7);
const stoneMat = flat(0x5c6773);
function addStones(parent, points, baseY = -0.25) {
  const mesh = new THREE.InstancedMesh(stoneGeo, stoneMat, points.length);
  points.forEach(([x, z], i) => {
    const s = rr(0.28, 0.42);
    _m.compose(_p.set(x + rr(-0.12, 0.12), baseY, z + rr(-0.12, 0.12)), _q.setFromEuler(_e.set(0, rand() * 3, 0)), _s.set(s, 1, s * rr(0.8, 1.1)));
    mesh.setMatrixAt(i, _m);
  });
  mesh.userData.noCast = true; parent.add(mesh); return mesh;
}
const linePoints = (ax, az, bx, bz, step = 0.95) => {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step));
  return Array.from({ length: n + 1 }, (_, i) => [ax + (bx - ax) * i / n, az + (bz - az) * i / n]);
};

// Cielo estrellado (sigue a la cámara).
const starPositions = new Float32Array(1400 * 3);
for (let i = 0; i < 1400; i++) {
  const a = rand() * Math.PI * 2, elev = rr(0.12, 1.4), r = 120;
  starPositions[i * 3] = Math.cos(a) * Math.cos(elev) * r;
  starPositions[i * 3 + 1] = Math.sin(elev) * r * 0.6;
  starPositions[i * 3 + 2] = Math.sin(a) * Math.cos(elev) * r;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 0.45, transparent: true, opacity: 0.85, sizeAttenuation: true, fog: false, depthWrite: false }));
scene.add(stars);
worldTick.push((t, dt, focus) => { stars.position.set(focus.x, 0, focus.z); });

// Luciérnagas.
const fireflyCount = 70;
const fireflyPos = new Float32Array(fireflyCount * 3);
const fireflyBase = Array.from({ length: fireflyCount }, () => { const a = rand() * Math.PI * 2, r = rr(3, 20); return [Math.cos(a) * r, rr(0.4, 2.4), Math.sin(a) * r, rand() * 10]; });
const fireflyGeo = new THREE.BufferGeometry(); fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
const fireflies = new THREE.Points(fireflyGeo, new THREE.PointsMaterial({ color: 0xe4ff8f, size: 0.16, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(fireflies);
worldTick.push(t => {
  fireflyBase.forEach(([x, y, z, ph], i) => {
    fireflyPos[i * 3] = x + Math.sin(t * 0.4 + ph) * 0.9;
    fireflyPos[i * 3 + 1] = y + Math.sin(t * 1.1 + ph * 2) * 0.35;
    fireflyPos[i * 3 + 2] = z + Math.cos(t * 0.35 + ph) * 0.9;
  });
  fireflyGeo.attributes.position.needsUpdate = true;
  fireflies.material.opacity = 0.65 + Math.sin(t * 2.3) * 0.25;
});

// Decoración de la isla principal.
const signAvoid = stations.map(s => [s.position[0], s.position[1], 3.2]);
addGrass(scene, 0, 0, 29, 7000, -0.28, [[0, 0, 3.6], [0, -18, 3], [-10, -18, 3], ...signAvoid]);
for (let i = 0; i < 46; i++) {
  const a = rand() * Math.PI * 2, r = rr(18.5, 28);
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (Math.abs(x) < 5 && z < -14) continue; // deja libre la vista de la puerta de Estudios
  if (x < -4 && x > -16 && z < -13) continue; // y la de Certificaciones
  if (z > 10 && Math.abs(x) < 18) continue; // no tapar la cámara al inicio
  addPine(scene, x, z, rr(0.9, 1.7));
}
for (let i = 0; i < 18; i++) { const a = rand() * Math.PI * 2, r = rr(16.5, 26); addRock(scene, Math.cos(a) * r, Math.sin(a) * r, rr(0.6, 1.4)); }

// Camino de piedras que une las paradas, y otro hacia el portal.
const innerRing = [...stations].sort((a, b) => Math.atan2(a.position[1], a.position[0]) - Math.atan2(b.position[1], b.position[0]))
  .map(s => new THREE.Vector3(s.position[0] * 0.72, 0, s.position[1] * 0.72));
const ringCurve = new THREE.CatmullRomCurve3(innerRing, true, 'catmullrom', 0.3);
addStones(scene, ringCurve.getSpacedPoints(Math.round(ringCurve.getLength() / 0.95)).map(v => [v.x, v.z]));
addStones(scene, linePoints(0, -4.2, 0, -16.5));
addStones(scene, linePoints(-3.0, -2.4, -10, -16.5));

// Plaza central con poste de flechas que orienta al visitante.
const plaza = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.12, 24), flat(0x3b4652));
plaza.position.y = -0.24; plaza.userData.noCast = true; scene.add(plaza);
const signpost = new THREE.Group(); scene.add(signpost);
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 4.6, 8), flat(0x5b4434)); pole.position.y = 2.0; signpost.add(pole);
const arrowTexture = (text, color) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#efe5cf'; g.fillRect(0, 0, 512, 128);
  g.fillStyle = color; g.fillRect(0, 0, 512, 10); g.fillRect(0, 118, 512, 10);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const label = () => { g.fillStyle = '#efe5cf'; g.fillRect(0, 10, 512, 108); g.fillStyle = '#1b252e'; g.font = '700 50px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68, 480); tex.needsUpdate = true; };
  label(); document.fonts?.load('700 50px Cinzel').then(label).catch(() => {});
  return tex;
};
const addArrow = (label, toX, toZ, y, color) => {
  const arm = new THREE.Group(); arm.position.y = y; arm.rotation.y = Math.atan2(-toZ, toX); signpost.add(arm);
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.58, 0.07), flat(0x4a3426)); board.position.x = 1.2; arm.add(board);
  const faceMat = tex => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.8 });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), faceMat(arrowTexture(`${label}  →`, color))); front.position.set(1.2, 0, 0.037); arm.add(front);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), faceMat(arrowTexture(`←  ${label}`, color))); back.position.set(1.2, 0, -0.037); back.rotation.y = Math.PI; arm.add(back);
};
addArrow('ESTUDIOS', 0, -18, 3.85, '#b98aff');
addArrow('EXPERIENCIA', 14, 0, 3.25, '#73e1d1');
addArrow('CERTIFICACIONES', -10, -18, 2.65, '#ffd166');
addArrow('CONTACTO', -14, 0, 2.05, '#ff8f70');
addArrow('HABILIDADES', 6, -12, 1.45, '#ffd166');

// Letreros grandes de las paradas.
const hex = color => `#${color.toString(16).padStart(6, '0')}`;
// Estandarte heráldico (reemplaza a los letreros): mástil de madera, tela con cola de golondrina que ondea,
// escudo con inicial, nombre en Cinzel, cargo y placa de pergamino con el logo.
const bannerTime = { value: 0 };
worldTick.push(t => { bannerTime.value = t; });
const waveBanner = (material, dir = 1) => {
  material.customProgramCacheKey = () => `banner${dir}`;
  material.onBeforeCompile = shader => {
    shader.uniforms.uTime = bannerTime;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hang = pow(1.0 - uv.y, 1.25);
      transformed.z += ${dir.toFixed(1)} * sin(uTime * 2.1 + position.y * 1.5 + ${dir.toFixed(1)} * position.x * 1.1) * 0.13 * hang;
      transformed.x += ${dir.toFixed(1)} * sin(uTime * 1.4 + position.y * 0.9) * 0.04 * hang;`);
  };
  return material;
};
const BW = 512, BH = 880;
const bannerPath = g => { g.beginPath(); g.moveTo(0, 0); g.lineTo(BW, 0); g.lineTo(BW, BH); g.lineTo(BW / 2, BH - 95); g.lineTo(0, BH); g.closePath(); };
const shieldPath = (g, cx, top, w, h) => {
  g.beginPath(); g.moveTo(cx - w / 2, top); g.lineTo(cx + w / 2, top); g.lineTo(cx + w / 2, top + h * 0.45);
  g.quadraticCurveTo(cx + w / 2, top + h * 0.85, cx, top + h); g.quadraticCurveTo(cx - w / 2, top + h * 0.85, cx - w / 2, top + h * 0.45); g.closePath();
};
const wrapLines = (g, text, maxW) => {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) { const test = line ? `${line} ${w}` : w; if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
  if (line) lines.push(line); return lines;
};
function addSignBoard(group, id, color, fallback = ['', '', '']) {
  const [kicker, title, sub] = signBoards[id] || fallback;
  const cloth = new THREE.Color(color).lerp(new THREE.Color(0x141a2c), 0.58);
  const clothHex = `#${cloth.getHexString()}`, clothDark = `#${cloth.clone().multiplyScalar(0.7).getHexString()}`;
  const accent = hex(color), gold = '#d9b45a', cream = '#f3e6c4';
  const makeCanvas = () => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; return c; };
  const front = makeCanvas(), back = makeCanvas();
  const frontTex = new THREE.CanvasTexture(front), backTex = new THREE.CanvasTexture(back);
  for (const tx of [frontTex, backTex]) { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; }
  let logo = null;
  const paintCloth = g => {
    g.clearRect(0, 0, BW, BH);
    g.save(); bannerPath(g); g.clip();
    const grad = g.createLinearGradient(0, 0, BW, 0); grad.addColorStop(0, clothDark); grad.addColorStop(0.5, clothHex); grad.addColorStop(1, clothDark);
    g.fillStyle = grad; g.fillRect(0, 0, BW, BH);
    g.globalAlpha = 0.06; g.fillStyle = '#000'; for (let x = 0; x < BW; x += 6) g.fillRect(x, 0, 2, BH); g.globalAlpha = 1; // trama de la tela
    g.fillStyle = clothDark; g.fillRect(0, 0, BW, 46);                                                                         // dobladillo del mástil
    g.restore();
    g.save(); g.translate(BW / 2, BH / 2); g.scale(0.94, 0.955); g.translate(-BW / 2, -BH / 2 + 8); bannerPath(g); g.restore();
    g.strokeStyle = gold; g.lineWidth = 7; g.stroke();
  };
  const paintShield = (g, letter) => {
    shieldPath(g, BW / 2, 74, 168, 196); g.fillStyle = cream; g.fill(); g.lineWidth = 8; g.strokeStyle = gold; g.stroke();
    shieldPath(g, BW / 2, 92, 132, 158); g.lineWidth = 3; g.strokeStyle = accent; g.stroke();
    g.fillStyle = clothHex; g.font = '900 104px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(letter, BW / 2, 168);
  };
  const draw = () => {
    const g = front.getContext('2d');
    paintCloth(g);
    paintShield(g, (title.replace(/[¿?]/g, '').trim()[0] || '').toUpperCase());
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = gold; g.font = '700 26px Cinzel, Georgia, serif';
    let ks = 26; while (g.measureText(kicker).width > 430 && ks > 16) { ks -= 1; g.font = `700 ${ks}px Cinzel, Georgia, serif`; }
    g.fillText(kicker, BW / 2, 330);
    g.strokeStyle = gold; g.lineWidth = 3; g.beginPath(); g.moveTo(110, 356); g.lineTo(220, 356); g.moveTo(292, 356); g.lineTo(402, 356); g.stroke();
    g.save(); g.translate(BW / 2, 356); g.rotate(Math.PI / 4); g.fillStyle = gold; g.fillRect(-8, -8, 16, 16); g.restore();
    // Título: una línea si cabe; si no, dos líneas.
    let size = 74, lines = [title];
    g.font = `900 ${size}px Cinzel, Georgia, serif`;
    while (g.measureText(title).width > 440 && size > 54) { size -= 2; g.font = `900 ${size}px Cinzel, Georgia, serif`; }
    if (g.measureText(title).width > 440) { size = 60; g.font = `900 ${size}px Cinzel, Georgia, serif`; lines = wrapLines(g, title, 440); while (lines.some(l => g.measureText(l).width > 440) && size > 36) { size -= 2; g.font = `900 ${size}px Cinzel, Georgia, serif`; } }
    g.fillStyle = cream; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8;
    let y = 438; lines.forEach(l => { g.fillText(l, BW / 2, y); y += size * 1.05; });
    g.shadowBlur = 0;
    g.fillStyle = '#e8dcc0'; g.font = '500 30px "Alegreya Sans", Arial, sans-serif';
    wrapLines(g, sub, 430).slice(0, 2).forEach(l => { y += 6; g.fillText(l, BW / 2, y + 22); y += 36; });
    if (logo) {
      const pw = 300, ph = 116, px = (BW - pw) / 2, py = Math.max(y + 34, 600);
      g.fillStyle = cream; g.beginPath(); g.roundRect(px, py, pw, ph, 14); g.fill(); g.strokeStyle = gold; g.lineWidth = 4; g.stroke();
      const s = Math.min((pw - 40) / logo.width, (ph - 26) / logo.height);
      g.drawImage(logo, BW / 2 - logo.width * s / 2, py + ph / 2 - logo.height * s / 2, logo.width * s, logo.height * s);
    }
    frontTex.needsUpdate = true;
    const b = back.getContext('2d'); paintCloth(b); paintShield(b, ''); backTex.needsUpdate = true;
  };
  draw();
  if (signLogos[id]) { const img = new Image(); img.onload = () => { logo = img; draw(); }; img.src = signLogos[id]; }
  Promise.all([document.fonts?.load('900 64px Cinzel'), document.fonts?.load('500 30px "Alegreya Sans"')]).then(draw).catch(() => {});

  // Mástil con travesaño, punta dorada y base de piedra.
  const pole = flat(0x4a3121, 0.85), goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b45a, roughness: 0.35, metalness: 0.7, flatShading: true });
  const add = (mesh, x, y, z) => { mesh.position.set(x, y, z); group.add(mesh); return mesh; };
  add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 1.0), flat(0x5b6470)), 0, 0.22, -0.15);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.0, 8), pole), 0, 3.2, -0.15);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 8), pole), 0, 5.75, -0.05).rotation.z = Math.PI / 2;
  add(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 6), goldMat), 0, 6.4, -0.15);
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), goldMat), s * 1.47, 5.75, -0.05);
  // Tela (frente y reverso) que ondea.
  const geo = new THREE.PlaneGeometry(2.55, 2.55 * BH / BW, 8, 18);
  const mk = (map, dir) => waveBanner(new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.95, alphaTest: 0.5 }), dir);
  const frontMesh = add(new THREE.Mesh(geo, mk(frontTex, 1)), 0, 5.72 - 2.55 * BH / BW / 2, 0.02);
  const backMesh = add(new THREE.Mesh(geo, mk(backTex, -1)), 0, frontMesh.position.y, -0.01); backMesh.rotation.y = Math.PI;
}
function buildSignStation(station) {
  const [px, pz] = station.position;
  const group = new THREE.Group(); group.position.set(px, -0.28, pz); group.rotation.y = Math.atan2(-px, -pz); scene.add(group);
  addSignBoard(group, station.id, station.color, [station.kicker, station.sign, '']);
  // Aro luminoso en el suelo, justo donde se detiene el carro.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 8, 48), new THREE.MeshStandardMaterial({ color: station.color, emissive: station.color, emissiveIntensity: 0.55 }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.05, 3.2); ring.userData.noCast = true; group.add(ring); station.ring = ring;
  addLamp(group, 2.95, 0.7, 26, 0);
  return group;
}

const animated = [];
let galaxy = 'data';
const studioObjects = [];
const setGalaxy = next => { galaxy = next; carSpeed = 0; };

const labelTexture = (text, color) => {
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 144;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(10,19,23,0.91)';
  ctx.strokeStyle = `#${color.toString(16).padStart(6, '0')}`;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(5, 5, 630, 134, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#eaf5ef'; ctx.font = '600 32px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 320, 72, 590);
  return new THREE.CanvasTexture(canvas);
};
const addBox = (parent, position, size, material, rotationY = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position); mesh.rotation.y = rotationY; mesh.castShadow = false; mesh.receiveShadow = false; parent.add(mesh); return mesh;
};
const addCylinder = (parent, position, radiusTop, radiusBottom, height, material, sides = 12) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, sides), material);
  mesh.position.set(...position); parent.add(mesh); return mesh;
};
const companyLogoTextures = {
  sicex: new THREE.TextureLoader().load('./assets/sicex-logo.png'),
  netplatino: new THREE.TextureLoader().load('./assets/netplatino-logo.png'),
  pharmaderm: new THREE.TextureLoader().load('./assets/pharmaderm-logo.png')
};
Object.values(companyLogoTextures).forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; });
const addCompanyLogo = (group, logoKey, station) => {
  const texture = companyLogoTextures[logoKey];
  const x = -2.05, z = 0.25;
  const width = logoKey === 'pharmaderm' ? 2.5 : logoKey === 'netplatino' ? 2.05 : 1.48;
  const height = logoKey === 'pharmaderm' ? 0.46 : logoKey === 'netplatino' ? 0.98 : 2.18;
  const support = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 0.92, 8), mat(0x547b77, 0x172e2e, 0.5, 0.38));
  support.position.set(x, 0.48, z - 0.12); group.add(support);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.025, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
  panel.position.set(x, logoKey === 'pharmaderm' ? 1.45 : 1.74, z);
  panel.renderOrder = 4;
  group.add(panel);
};
function buildCampus(station, index) {
  const group = new THREE.Group();
  group.position.set(station.position[0], -0.2, station.position[1]);
  scene.add(group);
  const accent = mat(station.color, station.color, 0.35, 0.34);
  const dark = mat(0x1b292f, 0x071013, 0.48, 0.52);
  const pale = mat(0x99b8ac, 0x101c1b, 0.48, 0.22);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.055, 8, 64), new THREE.MeshStandardMaterial({ color: station.color, emissive: station.color, emissiveIntensity: 0.9, roughness: 0.34, metalness: 0.35 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; group.add(ring); station.ring = ring;
  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.018, 5, 48), mat(0x365b5a, 0x173e3a, 0.38, 0.42));
  inner.rotation.x = -Math.PI / 2; inner.position.y = 0.06; group.add(inner);
  addCylinder(group, [0, 0.12, 0], 1.52, 1.8, 0.24, dark, 12);

  if (station.kind === 'etl') {
    for (let col = 0; col < 3; col++) {
      const rack = addBox(group, [-1.1 + col * 1.1, 1.0, -0.28], [0.77, 1.7, 0.72], dark, col * 0.025);
      animated.push({ object: rack, baseY: 1.0, phase: col * 0.7, amp: 0.035 });
      for (let row = 0; row < 4; row++) {
        addBox(group, [-1.1 + col * 1.1, 0.42 + row * 0.34, 0.095], [0.5, 0.09, 0.035], row === 3 ? accent : pale);
        addCylinder(group, [-1.28 + col * 1.1, 0.42 + row * 0.34, 0.14], 0.045, 0.045, 0.045, accent, 8).rotation.x = Math.PI / 2;
      }
    }
    for (let i = 0; i < 3; i++) addCylinder(group, [-1.15 + i * 1.15, 2.15, -0.28], 0.035, 0.035, 0.55, accent, 8);
  } else if (station.kind === 'bi') {
    addBox(group, [0, 1.42, -0.25], [3.55, 2.15, 0.18], dark);
    addBox(group, [0, 1.42, -0.145], [3.25, 1.84, 0.025], mat(0x0c2527, 0x092222, 0.3, 0.24));
    addBox(group, [0, 0.3, -0.25], [0.18, 0.62, 0.2], pale);
    addBox(group, [0, 0.06, -0.25], [1.32, 0.13, 0.54], dark);
    for (let i = 0; i < 6; i++) {
      const height = [0.55, 0.92, 0.72, 1.22, 0.95, 1.48][i];
      addBox(group, [-1.22 + i * 0.46, 0.62 + height / 2, -0.105], [0.26, height, 0.035], i === 3 ? accent : mat(0x347d75, 0x0d3834, 0.38, 0.15));
    }
    const trend = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.024, 5, 28, Math.PI * 1.4), accent);
    trend.position.set(0.82, 1.9, -0.09); trend.rotation.z = 0.4; group.add(trend);
  } else if (station.kind === 'wms') {
    for (let rack = 0; rack < 3; rack++) {
      const x = -1.35 + rack * 1.35;
      for (let level = 0; level < 3; level++) {
        addBox(group, [x, 0.62 + level * 0.61, -0.4], [0.11, 0.12, 0.85], accent);
        addBox(group, [x - 0.48, 0.67 + level * 0.61, -0.4], [0.08, 0.56, 0.1], pale);
        addBox(group, [x + 0.48, 0.67 + level * 0.61, -0.4], [0.08, 0.56, 0.1], pale);
        const cargo = addBox(group, [x, 0.39 + level * 0.61, -0.4], [0.42, 0.42, 0.58], level === 1 ? mat(0xc4834f, 0x573018, 0.62, 0.05) : mat(0x8b9f8b, 0x142219, 0.66, 0.04));
        animated.push({ object: cargo, baseY: cargo.position.y, phase: rack * 0.5 + level, amp: 0.025 });
      }
    }
    addBox(group, [0, 0.2, 0.72], [3.2, 0.14, 0.35], dark);
    for (let i = 0; i < 5; i++) addCylinder(group, [-1.15 + i * 0.57, 0.3, 0.72], 0.14, 0.14, 0.065, accent, 12).rotation.x = Math.PI / 2;
  } else if (station.kind === 'network') {
    const points = [];
    for (let i = 0; i < 9; i++) {
      const angle = i * Math.PI * 2 / 9;
      const radius = 0.62 + (i % 3) * 0.24;
      const node = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17 + (i % 3) * 0.045, 1), i % 3 === 0 ? accent : pale);
      node.position.set(Math.cos(angle) * radius, 0.65 + (i % 4) * 0.32, Math.sin(angle) * radius - 0.3);
      group.add(node); points.push(node.position.clone()); animated.push({ object: node, baseY: node.position.y, phase: i * 0.47, amp: 0.12 });
    }
    for (let i = 0; i < points.length; i++) {
      const geometry = new THREE.BufferGeometry().setFromPoints([points[i], points[(i + 3) % points.length]]);
      group.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: station.color, transparent: true, opacity: 0.5 })));
    }
    for (let i = 0; i < 3; i++) addCylinder(group, [-0.92 + i * 0.9, 0.35 + i * 0.23, 0.88], 0.09, 0.09, 0.7 + i * 0.46, i === 1 ? accent : pale, 7);
  } else if (station.kind === 'skills') {
    const tools = [
      { name: 'POWER BI', color: 0xf2c811, logo: 'powerbi' },
      { name: 'PYTHON', color: 0x3776ab, logo: 'python' },
      { name: 'SQL', color: 0xe74856, logo: 'sql' },
      { name: 'EXCEL', color: 0x217346, logo: 'excel' }
    ];
    tools.forEach((tool, i) => {
      const x = -1.5 + i;
      const toolMat = new THREE.MeshStandardMaterial({ color: tool.color, emissive: tool.color, emissiveIntensity: 0.38, metalness: 0.28, roughness: 0.32 });
      const stand = addBox(group, [x, 0.82, -0.35], [0.78, 1.2, 0.18], dark);
      addBox(group, [x, 1.12, -0.22], [0.68, 0.82, 0.08], toolMat);
      const iconCanvas = document.createElement('canvas'); iconCanvas.width = 256; iconCanvas.height = 256;
      const iconCtx = iconCanvas.getContext('2d');
      iconCtx.lineJoin = 'round'; iconCtx.lineCap = 'round';
      if (tool.logo === 'powerbi') {
        iconCtx.fillStyle = '#f2c811';
        iconCtx.beginPath(); iconCtx.roundRect(42, 112, 38, 94, 10); iconCtx.fill();
        iconCtx.beginPath(); iconCtx.roundRect(92, 72, 42, 134, 10); iconCtx.fill();
        iconCtx.beginPath(); iconCtx.roundRect(147, 40, 48, 166, 12); iconCtx.fill();
        iconCtx.beginPath(); iconCtx.roundRect(209, 88, 28, 118, 10); iconCtx.fill();
      } else if (tool.logo === 'python') {
        // Canonical stacked Python snakes: blue upper-left, yellow lower-right.
        const pythonPath = (commands, color) => {
          iconCtx.beginPath();
          commands.forEach(([type, ...args]) => iconCtx[type](...args));
          iconCtx.closePath(); iconCtx.fillStyle = color; iconCtx.fill();
        };
        pythonPath([
          ['moveTo', 126, 20], ['lineTo', 174, 20], ['quadraticCurveTo', 205, 20, 205, 51], ['lineTo', 205, 115],
          ['quadraticCurveTo', 205, 132, 188, 132], ['lineTo', 114, 132], ['quadraticCurveTo', 101, 132, 101, 145],
          ['lineTo', 101, 160], ['lineTo', 62, 160], ['quadraticCurveTo', 34, 160, 34, 132], ['lineTo', 34, 82],
          ['quadraticCurveTo', 34, 57, 60, 57], ['lineTo', 113, 57], ['quadraticCurveTo', 126, 57, 126, 44]
        ], '#28577b');
        pythonPath([
          ['moveTo', 130, 236], ['lineTo', 82, 236], ['quadraticCurveTo', 51, 236, 51, 205], ['lineTo', 51, 141],
          ['quadraticCurveTo', 51, 124, 68, 124], ['lineTo', 142, 124], ['quadraticCurveTo', 155, 124, 155, 111],
          ['lineTo', 155, 96], ['lineTo', 194, 96], ['quadraticCurveTo', 222, 96, 222, 124], ['lineTo', 222, 174],
          ['quadraticCurveTo', 222, 199, 196, 199], ['lineTo', 143, 199], ['quadraticCurveTo', 130, 199, 130, 212]
        ], '#b58a00');
        pythonPath([
          ['moveTo', 126, 34], ['lineTo', 173, 34], ['quadraticCurveTo', 191, 34, 191, 52], ['lineTo', 191, 113],
          ['lineTo', 113, 113], ['quadraticCurveTo', 84, 113, 84, 143], ['lineTo', 84, 144], ['lineTo', 62, 144],
          ['quadraticCurveTo', 50, 144, 50, 132], ['lineTo', 50, 82], ['quadraticCurveTo', 50, 73, 60, 73],
          ['lineTo', 113, 73], ['quadraticCurveTo', 142, 73, 142, 44], ['lineTo', 142, 34]
        ], '#3776ab');
        pythonPath([
          ['moveTo', 130, 222], ['lineTo', 83, 222], ['quadraticCurveTo', 65, 222, 65, 204], ['lineTo', 65, 143],
          ['lineTo', 143, 143], ['quadraticCurveTo', 172, 143, 172, 113], ['lineTo', 172, 112], ['lineTo', 194, 112],
          ['quadraticCurveTo', 206, 112, 206, 124], ['lineTo', 206, 174], ['quadraticCurveTo', 206, 183, 196, 183],
          ['lineTo', 143, 183], ['quadraticCurveTo', 114, 183, 114, 212], ['lineTo', 114, 222]
        ], '#ffd43b');
        iconCtx.fillStyle = '#ffffff'; iconCtx.beginPath(); iconCtx.arc(76, 77, 8, 0, Math.PI * 2); iconCtx.fill();
        iconCtx.beginPath(); iconCtx.arc(181, 179, 8, 0, Math.PI * 2); iconCtx.fill();
      } else if (tool.logo === 'sql') {
        iconCtx.fillStyle = '#e74856'; iconCtx.beginPath(); iconCtx.ellipse(128, 59, 89, 31, 0, 0, Math.PI * 2); iconCtx.fill();
        iconCtx.fillRect(39, 59, 178, 119);
        iconCtx.beginPath(); iconCtx.ellipse(128, 178, 89, 31, 0, 0, Math.PI); iconCtx.fill();
        iconCtx.strokeStyle = '#ff9098'; iconCtx.lineWidth = 9; iconCtx.beginPath(); iconCtx.ellipse(128, 59, 89, 31, 0, 0, Math.PI * 2); iconCtx.stroke();
        iconCtx.beginPath(); iconCtx.ellipse(128, 118, 89, 31, 0, 0, Math.PI); iconCtx.stroke();
      } else {
        iconCtx.fillStyle = '#185c37'; iconCtx.beginPath(); iconCtx.roundRect(74, 25, 157, 206, 20); iconCtx.fill();
        iconCtx.fillStyle = '#21a366'; iconCtx.beginPath(); iconCtx.roundRect(25, 53, 128, 150, 18); iconCtx.fill();
        iconCtx.strokeStyle = '#ffffff'; iconCtx.lineWidth = 18;
        iconCtx.beginPath(); iconCtx.moveTo(60, 88); iconCtx.lineTo(116, 164); iconCtx.moveTo(116, 88); iconCtx.lineTo(60, 164); iconCtx.stroke();
      }
      const icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(iconCanvas), transparent: true, depthWrite: false, depthTest: false }));
      icon.scale.set(0.58, 0.58, 1); icon.position.set(x, 1.17, 0.02); icon.renderOrder = 20; group.add(icon);
      const nameCanvas = document.createElement('canvas'); nameCanvas.width = 256; nameCanvas.height = 72;
      const nameCtx = nameCanvas.getContext('2d'); nameCtx.fillStyle = '#f5fbff'; nameCtx.font = '700 30px Arial, sans-serif'; nameCtx.textAlign = 'center'; nameCtx.textBaseline = 'middle'; nameCtx.fillText(tool.name, 128, 36);
      const name = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(nameCanvas), transparent: true, depthWrite: false, depthTest: false }));
      name.scale.set(0.92, 0.26, 1); name.position.set(x, 0.49, 0.02); name.renderOrder = 21; group.add(name);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.025, 6, 32), toolMat);
      halo.position.set(x, 1.12, -0.08); group.add(halo);
      animated.push({ object: stand, baseY: stand.position.y, phase: i * 0.65, amp: 0.025 });
    });
  } else if (station.kind === 'campus') {
    const concrete = mat(0x9aaba9, 0x202b2b, 0.62, 0.28);
    const frame = mat(0xd0d8d3, 0x283b3b, 0.4, 0.34);
    const glass = new THREE.MeshStandardMaterial({ color: 0x438e8b, emissive: 0x123c3a, emissiveIntensity: 0.7, roughness: 0.22, metalness: 0.48, transparent: true, opacity: 0.86 });
    const windowLight = mat(0x9de5d4, 0x3c9c89, 0.3, 0.22);
    addBox(group, [0, 0.16, 0], [7.4, 0.22, 5.8], mat(0x394b4a, 0x142b29, 0.7, 0.22));
    // Compact multi-storey glass-and-concrete façade for the explorable campus panorama.
    addBox(group, [0, 4.45, -1.15], [5.8, 8.1, 3.25], concrete);
    addBox(group, [0, 4.42, 0.52], [5.42, 7.72, 0.12], glass);
    for (let row = 0; row < 8; row++) {
      const y = 0.95 + row * 0.92;
      addBox(group, [0, y, 0.62], [5.58, 0.105, 0.11], frame);
      for (let col = 0; col < 6; col++) {
        const x = -2.3 + col * 0.92;
        addBox(group, [x, y + 0.38, 0.64], [0.73, 0.62, 0.045], (row + col) % 5 === 0 ? windowLight : glass);
      }
    }
    for (let col = 0; col < 7; col++) addBox(group, [-2.78 + col * 0.927, 4.45, 0.65], [0.105, 7.95, 0.12], frame);
    // Open lobby, V-shaped entrance supports, and escalator ribbons.
    addBox(group, [0, 1.18, 0.82], [2.55, 1.95, 0.12], mat(0x163b3a, 0x1b7063, 0.24, 0.42));
    addBox(group, [0, 0.27, 0.84], [2.75, 0.17, 0.16], windowLight);
    const makeColumn = (start, end, width = 0.28) => {
      const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(width, a.distanceTo(b), width), frame);
      beam.position.copy(a).add(b).multiplyScalar(0.5);
      beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); group.add(beam);
    };
    for (const side of [-1, 1]) {
      makeColumn([side * 2.75, 0.32, 1.35], [side * 1.52, 2.7, 1.35]);
      makeColumn([side * 0.35, 0.32, 1.35], [side * 1.52, 2.7, 1.35]);
      const escalator = addBox(group, [side * 0.78, 0.62, 1.85], [0.64, 0.12, 1.88], windowLight); escalator.rotation.x = -0.36;
      const rail = addBox(group, [side * 0.78, 0.98, 1.84], [0.08, 0.08, 1.92], frame); rail.rotation.x = -0.36;
    }
    for (const [x, z] of [[-3.05, 2.0], [3.05, 1.9], [-3.15, -1.8], [3.1, -1.8]]) {
      addBox(group, [x, 0.42, z], [0.72, 0.62, 0.72], mat(0x526d61, 0x213d30, 0.82, 0.08));
      const tree = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), mat(0x77bd8c, 0x245e44, 0.75, 0.08));
      tree.position.set(x, 1.15, z); group.add(tree); animated.push({ object: tree, baseY: tree.position.y, phase: x + z, amp: 0.045 });
    }
    const campusHalo = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.045, 7, 64), accent);
    campusHalo.rotation.x = -Math.PI / 2; campusHalo.position.y = 0.32; group.add(campusHalo); animated.push({ object: campusHalo, baseY: campusHalo.position.y, phase: 0.8, amp: 0.08 });
  } else if (station.kind === 'contact') {
    addBox(group, [0, 0.78, 0], [1.8, 1.2, 0.22], dark);
    const envelope = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.42, 4), accent);
    envelope.position.set(0, 1.15, 0.26); envelope.rotation.y = Math.PI / 4; group.add(envelope);
    const signal = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 7, 36), accent);
    signal.position.set(0, 2.35, 0); group.add(signal); animated.push({ object: signal, baseY: signal.position.y, phase: 0.4, amp: 0.16 });
  } else {
    const profileCore = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 16), accent);
    profileCore.position.y = 1.55; group.add(profileCore);
    addCylinder(group, [0, 0.55, 0], 0.7, 0.9, 0.65, dark, 12);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.045, 7, 48), accent);
    halo.position.y = 1.55; group.add(halo); animated.push({ object: halo, baseY: halo.position.y, phase: 0, amp: 0.12 });
    for (let i = 0; i < 3; i++) addBox(group, [-1.1 + i * 1.1, 0.32, 0.82], [0.72, 0.1, 0.08], i === 1 ? accent : pale);
  }

  if (station.kind === 'etl') addCompanyLogo(group, 'pharmaderm', station);
  else if (station.kind === 'wms') addCompanyLogo(group, 'netplatino', station);
  else if (station.kind === 'network') addCompanyLogo(group, 'sicex', station);
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 640; labelCanvas.height = 144;
  const ctx = labelCanvas.getContext('2d');
  ctx.fillStyle = 'rgba(9,17,22,.94)'; ctx.strokeStyle = `#${station.color.toString(16).padStart(6, '0')}`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(4, 4, 632, 136, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#edf7ef'; ctx.font = '600 30px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 40px Arial'; ctx.fillText(station.sign || station.kicker, 320, 72, 590);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(labelCanvas), transparent: true, depthWrite: false }));
  sprite.scale.set(4.9, 1.1, 1); sprite.position.set(0, station.kind === 'campus' ? 9.7 : 3.25, 0); group.add(sprite);
  return group;
}
stations.forEach(buildSignStation);

// The studio is a second explorable galaxy, connected at the north edge of the data island.
const studio = new THREE.Group(); scene.add(studio);
studio.visible = false;
studio.position.set(0, 0, -180);
const studioFloor = new THREE.Mesh(new THREE.CircleGeometry(48, 64), new THREE.MeshStandardMaterial({ color: 0x1d3f47, roughness: 1 }));
studioFloor.rotation.x = -Math.PI / 2; studioFloor.position.y = -0.42; studio.add(studioFloor);
const studioGrid = new THREE.GridHelper(96, 48, 0x7662c7, 0x33365d); studioGrid.position.y = -0.38; studioGrid.material.transparent = true; studioGrid.material.opacity = 0.34; 
for (const radius of [42, 32, 20]) { const orbit = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 6, 96), new THREE.MeshBasicMaterial({ color: 0x9c75ff, transparent: true, opacity: 0.55 })); orbit.rotation.x = -Math.PI / 2; orbit.position.y = -0.32;  }
const studyHub = new THREE.Group(); studyHub.position.set(0, 0, -24); studio.add(studyHub);
const studyPodium = new THREE.Mesh(new THREE.CylinderGeometry(13.3, 13.8, 0.72, 64), flat(0x323c47));
studyPodium.position.y = -0.78; studyHub.add(studyPodium);
const studyPodiumTop = new THREE.Mesh(new THREE.CircleGeometry(13.25, 80), flat(0x3b4652));
studyPodiumTop.rotation.x = -Math.PI / 2; studyPodiumTop.position.y = -0.415; studyHub.add(studyPodiumTop);
// Borde de la plaza en piedra más oscura.
const plazaEdge = new THREE.Mesh(new THREE.RingGeometry(12.6, 13.25, 64), flat(0x2b343e));
plazaEdge.rotation.x = -Math.PI / 2; plazaEdge.position.y = -0.41; studyHub.add(plazaEdge);

// Fuente de piedra en el centro de la plaza de Estudios.
const fountain = new THREE.Group(); fountain.position.y = -0.415; studyHub.add(fountain);
const fStone = flat(0x7a8390), fStoneDark = flat(0x5d6672);
const waterMat = new THREE.MeshStandardMaterial({ color: 0x2f86a8, emissive: 0x0f4d6b, emissiveIntensity: 0.7, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.92 });
const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.05, 0.6, 20), fStone); basin.position.y = 0.3; fountain.add(basin);
const basinRim = new THREE.Mesh(new THREE.TorusGeometry(2.78, 0.17, 6, 28), fStoneDark); basinRim.rotation.x = -Math.PI / 2; basinRim.position.y = 0.62; fountain.add(basinRim);
const basinWater = new THREE.Mesh(new THREE.CircleGeometry(2.64, 40), waterMat); basinWater.rotation.x = -Math.PI / 2; basinWater.position.y = 0.56; basinWater.userData.noCast = true; fountain.add(basinWater);
const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.35, 10), fStone); pedestal.position.y = 1.2; fountain.add(pedestal);
const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.45, 0.38, 16), fStoneDark); bowl.position.y = 1.95; fountain.add(bowl);
const bowlWater = new THREE.Mesh(new THREE.CircleGeometry(0.98, 28), waterMat); bowlWater.rotation.x = -Math.PI / 2; bowlWater.position.y = 2.12; bowlWater.userData.noCast = true; fountain.add(bowlWater);
const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.55, 8), fStone); finial.position.y = 2.4; fountain.add(finial);
const finialTop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), fStone); finialTop.position.y = 2.72; fountain.add(finialTop);
const fountainLight = new THREE.PointLight(0x6fc8ff, 14, 9, 2); fountainLight.position.y = 1.4; fountain.add(fountainLight);
// Ondas en el agua.
const ripples = [0, 1, 2].map(i => {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.y = 0.575; fountain.add(r); return { r, phase: i / 3 };
});
// Chorros: gotas que caen del tazón superior y salen del remate.
const DROPS = 220;
const dropPos = new Float32Array(DROPS * 3);
const dropSeed = Array.from({ length: DROPS }, (_, i) => ({ a: rand() * Math.PI * 2, p: rand(), top: i < 50 }));
const dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({ color: 0xcdeeff, size: 0.075, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
fountain.add(drops);
worldTick.push(t => {
  if (!studio.visible) return;
  dropSeed.forEach(({ a, p, top }, i) => {
    const k = (t * (top ? 0.9 : 0.7) + p) % 1;
    let r, y;
    if (top) { r = 0.05 + k * 0.75; y = 2.78 + k * 0.55 - k * k * 1.25; }   // surtidor del remate
    else { r = 1.08 + k * 0.8; y = 2.1 - k * k * 1.55; }                    // cortina que cae del tazón
    dropPos[i * 3] = Math.cos(a) * r; dropPos[i * 3 + 1] = y; dropPos[i * 3 + 2] = Math.sin(a) * r;
  });
  dropGeo.attributes.position.needsUpdate = true;
  ripples.forEach(({ r, phase }) => {
    const k = (t * 0.35 + phase) % 1;
    r.scale.setScalar(1.9 + k * 0.75); r.material.opacity = (1 - k) * 0.35;
  });
  fountainLight.intensity = 14 + Math.sin(t * 2.1) * 1.5;
});
const studyApproach = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.34, -3), new THREE.Vector3(0, -0.34, -13), new THREE.Vector3(0, -0.34, -24)]);

const studioLight = new THREE.PointLight(0x8fb0ff, 30, 55); studioLight.position.set(0, 9, -180); scene.add(studioLight);
const senaLogoTexture = new THREE.TextureLoader().load('./assets/sena-logo-cropped.png');
senaLogoTexture.colorSpace = THREE.SRGBColorSpace;
const britishCouncilTexture = new THREE.TextureLoader().load('./assets/british-council-logo.png');
britishCouncilTexture.colorSpace = THREE.SRGBColorSpace;
const compCampusInfo = {
  kicker: 'UCOMPENSAR · CAMPUS AV. 68', sign: 'UCOMPENSAR · CIENCIA DE DATOS',
  title: 'Pregrado en Ciencia de Datos · Fundación Universitaria Compensar',
  description: 'Pregrado en Ciencia de Datos de la Fundación Universitaria Compensar (2022–2026), con formación en análisis de información, Python, inteligencia artificial y aprendizaje automático. La estación incluye una panorámica 3D inspirada en el nuevo campus de la Avenida 68, con fachada acristalada, plaza de acceso, soportes en V y zonas verdes.',
  tags: ['UCompensar', 'Ciencia de Datos', 'Campus Av. 68 · Python · IA'],
  href: 'https://admisiones.ucompensar.edu.co/recorrido-nuevo-campus-av-68/',
  kind: 'campus', color: 0xb98aff, position: [8.4, -24]
};
const compCampus = buildCampus(compCampusInfo, -1);
scene.remove(compCampus); compCampus.position.set(8.4, -0.4, -24); compCampus.rotation.y = 0; compCampus.userData.title = compCampusInfo.title;
compCampus.userData.description = compCampusInfo.description; compCampus.userData.tags = compCampusInfo.tags;
compCampus.userData.href = compCampusInfo.href; compCampus.userData.external = true; studio.add(compCampus);
const createStudioStation = (x, z, title, color, kind, visualTitle = title, parent = studio) => {
  const group = new THREE.Group(); group.position.set(x, 0, z); group.userData.title = title; group.userData.description = kind === 'sena' ? 'Tecnólogo en Análisis y Desarrollo de Software (ADSO) del SENA. Formación en análisis, diseño, codificación y despliegue de soluciones de software, con tecnologías de cloud, ciberseguridad, Big Data, IoT y Machine Learning. Modalidad virtual.' : 'Pregrado en Ciencia de Datos de la Fundación Universitaria Compensar (2022–2026). El programa prepara para analizar, interpretar y transformar grandes volúmenes de información con Python, inteligencia artificial y aprendizaje automático. Tiene un enfoque práctico y aplicado a la toma de decisiones, con laboratorios y proyectos en sectores como negocios, salud e industria.'; group.userData.tags = kind === 'sena' ? ['SENA','ADSO','Cloud · Ciberseguridad · Big Data · IoT · ML'] : ['Compensar','Python · IA · Machine Learning','2022–2026']; group.userData.href = '#experiencia'; parent.add(group);
  const accent = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.62, roughness: 0.32, metalness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.65, 0.42, 12), mat(0x252946, 0x14152e, 0.5, 0.4)); base.position.y = -0.13; group.add(base);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.055, 7, 48), accent); halo.rotation.x = Math.PI / 2; halo.position.y = 0.12; group.add(halo);
  if (kind === 'sena') {
    for (const side of [-1, 1]) {
      addBox(group, [0, 1.95, side * 0.42], [3.35, 3.0, 0.16], mat(0x10291c, 0x07150c, 0.48, 0.36));
      addBox(group, [0, 1.95, side * 0.515], [3.1, 2.76, 0.05], new THREE.MeshBasicMaterial({ color: 0xffffff }));
      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(2.72, 2.64),
        new THREE.MeshBasicMaterial({ map: senaLogoTexture, transparent: true, side: THREE.DoubleSide, toneMapped: false })
      );
      logo.position.set(0, 1.95, side * 0.55);
      if (side < 0) logo.rotation.y = Math.PI;
      group.add(logo);
    }
  } else if (kind === 'british') {
    addBox(group, [0, 1.9, 0], [3.65, 2.35, 0.18], mat(0xf7f7fb, 0x23205b, 0.24, 0.3));
    addBox(group, [0, 1.9, 0.12], [3.48, 2.18, 0.045], new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const logo = new THREE.Mesh(
      new THREE.PlaneGeometry(3.15, 1.0),
      new THREE.MeshBasicMaterial({ map: britishCouncilTexture, transparent: true, side: THREE.DoubleSide, toneMapped: false })
    );
    logo.position.set(0, 1.92, 0.15);
    group.add(logo);
  } else if (kind === 'desk') {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 1.45), mat(0x8d705f)); desk.position.y = 1.1; group.add(desk);
    for (const xLeg of [-1.35, 1.35]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), mat(0x533f44)); leg.position.set(xLeg, 0.52, 0); group.add(leg); }
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.18, 0.13), mat(0x17223d, 0x243edd, 0.26, 0.45)); monitor.position.set(0, 2.0, -0.43); group.add(monitor);
    for (let i = 0; i < 5; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28 + (i % 3) * 0.14, 0.045), new THREE.MeshBasicMaterial({ color: [0x64f0d0,0x8c79ff,0xffbd70][i % 3] })); bar.position.set(-0.6 + i * 0.29, 1.75, -0.35); group.add(bar); }
  } else if (kind === 'book') {
    const book = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.23, 1.5), mat(0x4e52a2)); book.position.set(0, 0.42, 0); group.add(book);
    const book2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.23, 1.5), mat(0xa45974)); book2.position.set(0.18, 0.66, -0.08); group.add(book2);
    const glyph = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 8, 32), accent); glyph.position.y = 1.58; group.add(glyph);
  } else {
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 2), accent); orb.position.y = 1.75; group.add(orb); if (kind !== 'credential' && kind !== 'project') studioObjects.push({ object: orb, float: 0.3, phase: x });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.045, 7, 48), accent); ring.position.y = 1.75; ring.rotation.x = 0.8; group.add(ring); if (kind !== 'credential' && kind !== 'project') studioObjects.push({ object: ring, spin: 0.25 });
  }
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 112;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(13,14,30,.92)'; ctx.strokeStyle = `#${color.toString(16).padStart(6, '0')}`; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(4,4,504,104,18); ctx.fill(); ctx.stroke(); ctx.fillStyle='#f4efff'; ctx.font='600 27px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='600 25px Arial'; ctx.fillText(visualTitle.toUpperCase(),256,56,470);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent:true, depthWrite:false })); label.scale.set(4.2,0.92,1); label.position.y=kind === 'sena' || kind === 'british' ? 4.15 : 3.3; group.add(label);
  return group;
};
createStudioStation(-8.4, -24, 'Tecnólogo en Análisis y Desarrollo de Software (ADSO)', 0x72e5cf, 'sena', 'SENA · TECNÓLOGO');
const englishStation = createStudioStation(0, -34, 'Inglés B2 · Aptis General · British Council', 0x7772da, 'british', 'INGLÉS B2 · BRITISH COUNCIL');
englishStation.userData.description = 'Nivel global B2 de inglés acreditado mediante Aptis General del British Council (octubre de 2026). El reporte muestra Listening B2, Reading B2, Speaking B1 y Writing A2.';
englishStation.userData.tags = ['British Council', 'Aptis General · B2', 'Listening B2 · Reading B2 · Speaking B1 · Writing A2'];
englishStation.userData.href = 'https://www.britishcouncil.org/exam/aptis';
englishStation.userData.external = true;

// Decoración de la zona de Estudios (coordenadas locales del grupo "studio").
addGrass(studio, 0, -20, 34, 4200, -0.42, [[0, -24, 13.6], [0, 0, 3]]);
for (let i = 0; i < 40; i++) {
  const a = rand() * Math.PI * 2, r = rr(26, 40);
  const x = Math.cos(a) * r, z = -20 + Math.sin(a) * r;
  if ((z > -3 && Math.abs(x) < 6) || Math.hypot(x, z) > 46) continue;
  addPine(studio, x, z, rr(1, 1.8), -0.42);
}
for (let i = 0; i < 12; i++) { const a = rand() * Math.PI * 2, r = rr(22, 34); addRock(studio, Math.cos(a) * r, -20 + Math.sin(a) * r, rr(0.6, 1.4), -0.42); }
addStones(studio, linePoints(0, -1.5, 0, -10.5), -0.39);
addLamp(studio, -4, -6, 26, -0.42); addLamp(studio, 4, -6, 26, -0.42);


const portal = new THREE.Group(); portal.position.set(0, 0, -18); scene.add(portal);
const portalFrame = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.28, 14, 72), new THREE.MeshStandardMaterial({ color:0xb48aff, emissive:0x713bff, emissiveIntensity:2.8, metalness:0.42, roughness:0.2 })); portalFrame.name = 'gateway-frame'; portalFrame.rotation.x = Math.PI / 2; portalFrame.position.y=3.25; portal.add(portalFrame);
const portalRing = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.07, 8, 72), new THREE.MeshBasicMaterial({color:0x64edff,transparent:true,opacity:0.92})); portalRing.name = 'gateway-ring'; portalRing.rotation.x=Math.PI/2; portalRing.position.y=3.25; portal.add(portalRing);
const portalTrigger = new THREE.Mesh(new THREE.CircleGeometry(2.25,48),new THREE.MeshBasicMaterial({transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false})); portalTrigger.position.set(0,1.15,0); portal.add(portalTrigger);
const portalField = new THREE.Mesh(new THREE.CircleGeometry(2.85, 64), new THREE.MeshBasicMaterial({color:0x6038b8,transparent:true,opacity:0.48,side:THREE.DoubleSide})); portalField.name = 'gateway-field'; portalField.position.set(0,3.25,0); portal.add(portalField);
const portalRunes = []; for(let i=0;i<18;i++){const rune=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.52,0.12),new THREE.MeshBasicMaterial({color:i%2?0x78f5ff:0xe3c6ff,transparent:true,opacity:0.86}));rune.name='gateway-rune';const angle=(i/18)*Math.PI*2;rune.position.set(Math.cos(angle)*3.25,3.25+Math.sin(angle)*3.25,0);rune.rotation.z=angle;portal.add(rune);portalRunes.push(rune);}
const portalCore = new THREE.Mesh(new THREE.CircleGeometry(2.85, 48), new THREE.MeshBasicMaterial({ color:0x5035a2, transparent:true, opacity:0.66, side:THREE.DoubleSide })); portalCore.name = 'gateway-core'; portalCore.position.y=3.2; portal.add(portalCore);
const studyDestinationCanvas = document.createElement('canvas'); studyDestinationCanvas.width = 512; studyDestinationCanvas.height = 128;
const studyDestinationCtx = studyDestinationCanvas.getContext('2d'); studyDestinationCtx.fillStyle = 'rgba(8,13,25,.88)'; studyDestinationCtx.strokeStyle = 'rgba(214,239,255,.92)'; studyDestinationCtx.lineWidth = 5; studyDestinationCtx.beginPath(); studyDestinationCtx.roundRect(24, 22, 464, 84, 24); studyDestinationCtx.fill(); studyDestinationCtx.stroke(); studyDestinationCtx.fillStyle = '#ffffff'; studyDestinationCtx.font = '700 46px Cinzel, Georgia, serif'; studyDestinationCtx.textAlign = 'center'; studyDestinationCtx.textBaseline = 'middle'; studyDestinationCtx.shadowColor = '#000000'; studyDestinationCtx.shadowBlur = 5; studyDestinationCtx.fillText('ESTUDIOS', 256, 64);
const studyDestinationLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(studyDestinationCanvas), transparent: true, depthWrite: false })); studyDestinationLabel.name = 'gateway-destination'; studyDestinationLabel.scale.set(4.6, 1.15, 1); studyDestinationLabel.position.set(0, 3.25, 0.12); portal.add(studyDestinationLabel);
const portalLabelCanvas=document.createElement('canvas'); portalLabelCanvas.width=512; portalLabelCanvas.height=112; const portalCtx=portalLabelCanvas.getContext('2d'); portalCtx.fillStyle='rgba(12,14,27,.94)'; portalCtx.strokeStyle='#b98aff'; portalCtx.lineWidth=3; portalCtx.beginPath(); portalCtx.roundRect(4,4,504,104,18); portalCtx.fill(); portalCtx.stroke(); portalCtx.fillStyle='#f5edff'; portalCtx.font='700 28px Cinzel, Georgia, serif'; portalCtx.textAlign='center'; portalCtx.textBaseline='middle'; portalCtx.fillText('PORTAL · ESTUDIOS',256,56);
const portalLabel=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(portalLabelCanvas),transparent:true,depthWrite:false})); portalLabel.scale.set(5.5,1.2,1); portalLabel.position.set(0,7.5,0); portal.add(portalLabel);
const returnTitleCanvas=document.createElement('canvas');returnTitleCanvas.width=512;returnTitleCanvas.height=112;const returnTitleCtx=returnTitleCanvas.getContext('2d');returnTitleCtx.fillStyle='rgba(12,14,27,.96)';returnTitleCtx.strokeStyle='#79f0e0';returnTitleCtx.lineWidth=3;returnTitleCtx.beginPath();returnTitleCtx.roundRect(4,4,504,104,18);returnTitleCtx.fill();returnTitleCtx.stroke();returnTitleCtx.fillStyle='#f1fffb';returnTitleCtx.font='600 28px Arial';returnTitleCtx.textAlign='center';returnTitleCtx.textBaseline='middle';returnTitleCtx.fillText('PORTAL · VOLVER A EXPERIENCIA',256,56);
const dataPortalLabel=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(returnTitleCanvas),transparent:true,depthWrite:false})); dataPortalLabel.scale.set(5.5,1.2,1); dataPortalLabel.position.set(0,7.5,0); dataPortalLabel.material.rotation=Math.PI; portal.add(dataPortalLabel);
for(const side of [-1,1]){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.36,6.8,10),new THREE.MeshStandardMaterial({color:0x41366b,emissive:0x301765,emissiveIntensity:0.8,metalness:0.6}));pillar.name='gateway-pillar';pillar.position.set(side*3.45,3.2,0);portal.add(pillar);const lamp=new THREE.PointLight(0x9e68ff,18,11);lamp.name='gateway-light';lamp.position.set(side*3.45,4.5,0.5);portal.add(lamp);}
// Reuse the gateway at the exact same world position on both sides of the link.
const returnPortal = portal.clone(true); returnPortal.position.set(0,0,-180); returnPortal.rotation.y=Math.PI; scene.add(returnPortal);
returnPortal.traverse(o => { if (o.name === 'gateway-destination') o.visible = false; });
const returnTitle=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(returnTitleCanvas),transparent:true,depthWrite:false}));returnTitle.scale.set(5.5,1.2,1);returnTitle.position.set(0,7.5,-180);scene.add(returnTitle);
const makeGateway = (text, colors, labelWidth = 5.5, destination = '') => {
  const gate = portal.clone(true); gate.position.set(0, 0, 0);
  gate.traverse(object => {
    if (object.isSprite) { object.visible = false; return; }
    if (object.isPointLight && object.name === 'gateway-light') object.color.setHex(colors.glow);
    if (!object.material) return;
    object.material = Array.isArray(object.material) ? object.material.map(material => material.clone()) : object.material.clone();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (!material.color) continue;
      if (object.name === 'gateway-frame') { material.color.setHex(colors.frame); material.emissive?.setHex(colors.glow); }
      else if (object.name === 'gateway-ring' || object.name === 'gateway-rune') material.color.setHex(colors.ring);
      else if (object.name === 'gateway-field') material.color.setHex(colors.field);
      else if (object.name === 'gateway-core') material.color.setHex(colors.core);
      else if (object.name === 'gateway-pillar') { material.color.setHex(colors.pillar); material.emissive?.setHex(colors.glow); }
    }
  });
  const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 144;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(12,14,27,.96)'; ctx.strokeStyle = `#${colors.ring.toString(16).padStart(6, '0')}`; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(5, 5, 630, 134, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4f0ff'; ctx.font = '600 31px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 320, 72, 590);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }));
  label.scale.set(labelWidth, labelWidth * (1.2 / 5.5), 1); label.position.set(0, 7.5, 0); gate.add(label);
  if (destination) {
    const destinationCanvas = document.createElement('canvas'); destinationCanvas.width = 512; destinationCanvas.height = 128;
    const destinationCtx = destinationCanvas.getContext('2d');
    destinationCtx.fillStyle = 'rgba(8,13,25,.88)'; destinationCtx.strokeStyle = 'rgba(214,239,255,.92)'; destinationCtx.lineWidth = 5; destinationCtx.beginPath(); destinationCtx.roundRect(24, 22, 464, 84, 24); destinationCtx.fill(); destinationCtx.stroke();
    destinationCtx.fillStyle = '#ffffff'; destinationCtx.font = '800 48px Arial, sans-serif'; destinationCtx.textAlign = 'center'; destinationCtx.textBaseline = 'middle';
    destinationCtx.shadowColor = '#000000'; destinationCtx.shadowBlur = 5;
    destinationCtx.fillText(destination, 256, 64, 430);
    const destinationLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(destinationCanvas), transparent: true, depthWrite: false }));
    destinationLabel.name = 'gateway-destination'; destinationLabel.scale.set(4.6, 1.15, 1); destinationLabel.position.set(0, 3.25, 0.12); gate.add(destinationLabel);
  }
  return gate;
};

// ---------------------------------------------------------------------------
// Puertas medievales entre zonas (reemplazan a los portales mágicos).
portal.visible = false; returnPortal.visible = false; returnTitle.visible = false;
const gateStone = flat(0x6b7480);
const stoneDark = flat(0x4f5862);
const doorWood = flat(0x5a3b26, 0.85);
const doorPlank = flat(0x47301f, 0.9);
const ironMat = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.5, metalness: 0.6, flatShading: true });
const OPEN_W = 2.2, OPEN_SPRING = 3.4; // media anchura del vano y altura donde empieza el arco
const archPath = (path, w, spring) => { path.moveTo(-w, 0); path.lineTo(-w, spring); path.absarc(0, spring, w, Math.PI, 0, true); path.lineTo(w, 0); path.lineTo(-w, 0); };
const signTexture = (text, color) => {
  const c = document.createElement('canvas'); c.width = 768; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#efe5cf'; g.fillRect(0, 0, 768, 160);
  g.fillStyle = color; g.fillRect(0, 0, 768, 12); g.fillRect(0, 148, 768, 12);
  g.fillStyle = '#1b252e'; g.font = '700 68px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 384, 86, 720);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  document.fonts?.ready.then(() => { g.fillStyle = '#efe5cf'; g.fillRect(0, 12, 768, 136); g.fillStyle = '#1b252e'; g.font = '700 68px Cinzel, Georgia, serif'; g.fillText(text, 384, 86, 720); tex.needsUpdate = true; });
  return tex;
};
function buildGate(label, accent, baseY) {
  const gate = new THREE.Group();
  // Muro con vano en arco.
  const wallShape = new THREE.Shape(); wallShape.moveTo(-2.9, 0); wallShape.lineTo(2.9, 0); wallShape.lineTo(2.9, 6.4); wallShape.lineTo(-2.9, 6.4); wallShape.lineTo(-2.9, 0);
  const hole = new THREE.Path(); archPath(hole, OPEN_W, OPEN_SPRING); wallShape.holes.push(hole);
  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 1.1, bevelEnabled: false }); wallGeo.translate(0, 0, -0.55);
  const wall = new THREE.Mesh(wallGeo, gateStone); wall.position.y = baseY; gate.add(wall);
  // Dovelas marcadas alrededor del arco.
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI - i * Math.PI / 8;
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.55, 1.16), stoneDark);
    v.position.set(Math.cos(a) * (OPEN_W + 0.26), baseY + OPEN_SPRING + Math.sin(a) * (OPEN_W + 0.26), 0); v.rotation.z = a - Math.PI / 2; gate.add(v);
  }
  // Torres con almenas.
  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.7, 7.6, 1.7), gateStone); tower.position.set(side * 3.55, baseY + 3.8, 0); gate.add(tower);
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.3, 1.86), stoneDark); band.position.set(side * 3.55, baseY + 7.4, 0); gate.add(band);
    for (const [mx, mz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.5), gateStone); merlon.position.set(side * 3.55 + mx, baseY + 7.82, mz); gate.add(merlon);
    }
    // Estandarte del color de la zona.
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.1), new THREE.MeshStandardMaterial({ color: accent, roughness: 0.9, side: THREE.DoubleSide }));
    banner.position.set(side * 3.55, baseY + 5.2, 0.87); gate.add(banner);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.4, 3), banner.material); tip.rotation.z = Math.PI; tip.rotation.y = Math.PI / 6; tip.position.set(side * 3.55, baseY + 4.0, 0.87); tip.scale.z = 0.05; gate.add(tip);
  }
  // Almenas sobre el muro central.
  for (let i = -2; i <= 2; i++) { const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 1.1), gateStone); merlon.position.set(i * 1.05, baseY + 6.67, 0); gate.add(merlon); }
  // Resplandor del umbral (se ve al abrir las puertas).
  const glowShape = new THREE.Shape(); archPath(glowShape, OPEN_W, OPEN_SPRING);
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(glowShape, 24), new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  glow.position.set(0, baseY, -0.2); glow.userData.noCast = true; gate.add(glow);
  // Portones de madera con bisagras en los bordes del vano.
  const doors = [];
  for (const side of [-1, 1]) {
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0); leafShape.lineTo(OPEN_W, 0); leafShape.lineTo(OPEN_W, OPEN_SPRING);
    leafShape.absarc(0, OPEN_SPRING, OPEN_W, 0, Math.PI / 2, false); leafShape.lineTo(0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.16, bevelEnabled: false }); leafGeo.translate(-OPEN_W, 0, -0.08);
    const hinge = new THREE.Group(); hinge.position.set(side * OPEN_W, baseY, 0.42); gate.add(hinge);
    const leaf = new THREE.Mesh(leafGeo, doorWood); leaf.scale.x = side; hinge.add(leaf);
    // Tablones, herrajes y argolla.
    for (let p = 1; p < 4; p++) { const plank = new THREE.Mesh(new THREE.BoxGeometry(0.05, 4.4, 0.03), doorPlank); plank.position.set(-side * p * 0.55, 2.2, 0.1); hinge.add(plank); }
    for (const y of [1.0, 3.1]) { const strap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.04), ironMat); strap.position.set(-side * 1.08, y, 0.11); hinge.add(strap); }
    const ringPull = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 14), ironMat); ringPull.position.set(-side * 1.85, 2.2, 0.14); hinge.add(ringPull);
    doors.push({ hinge, side });
  }
  // Antorchas con fuego que parpadea.
  const flames = [];
  for (const side of [-1, 1]) {
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.7, 6), ironMat); holder.position.set(side * 2.62, baseY + 3.3, 0.72); holder.rotation.x = 0.35; gate.add(holder);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.45, 7), new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff7a1a, emissiveIntensity: 3 }));
    flame.position.set(side * 2.62, baseY + 3.85, 0.85); flame.userData.noCast = true; gate.add(flame);
    const light = new THREE.PointLight(0xff9a3c, 22, 11, 2); light.position.set(side * 2.62, baseY + 3.9, 1.3); gate.add(light);
    flames.push({ flame, light, phase: side * 2.3 });
  }
  // Letrero de madera sobre el arco.
  const board = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.95, 0.12), flat(0x4a3426)); board.position.set(0, baseY + 7.45, 0.3); gate.add(board);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 0.82), new THREE.MeshStandardMaterial({ map: signTexture(label, `#${accent.toString(16).padStart(6, '0')}`), emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.8 }));
  face.material.emissiveMap = face.material.map; face.position.set(0, baseY + 7.45, 0.365); gate.add(face);
  gate.userData = { doors, flames, glow, open: 0 };
  return gate;
}
const studiesGate = buildGate('ESTUDIOS', 0xb98aff, -0.28);
studiesGate.position.set(0, 0, -18.6); scene.add(studiesGate);
const returnGate = buildGate('EXPERIENCIA', 0x73e1d1, -0.42);
returnGate.position.set(0, 0, -179.4); returnGate.rotation.y = Math.PI; scene.add(returnGate);
const allGates = [studiesGate, returnGate];
worldTick.push((t, dt, focus) => {
  for (const gate of allGates) {
    const { doors, flames, glow } = gate.userData;
    const near = Math.hypot(focus.x - gate.position.x, focus.z - gate.position.z) < 10;
    gate.userData.open += ((near ? 1 : 0) - gate.userData.open) * (1 - Math.exp(-4 * dt));
    const o = gate.userData.open;
    doors.forEach(({ hinge, side }) => { hinge.rotation.y = side * o * 1.45; });
    glow.material.opacity = o * 0.32;
    flames.forEach(({ flame, light, phase }) => {
      const f = 0.85 + Math.sin(t * 13 + phase) * 0.08 + Math.sin(t * 7.3 + phase * 2) * 0.07;
      flame.scale.set(1, f * 1.1, 1); light.intensity = 22 * f;
    });
  }
});


// ---------------------------------------------------------------------------
// Villa medieval de Estudios: reemplaza el campus de vidrio y las pantallas con aros de neón.
studio.children.filter(c => c.userData.title).forEach(c => studio.remove(c));
Object.assign(signBoards, {
  compensar: ['ESTUDIOS · 2022 – 2026', 'UCOMPENSAR', 'Pregrado en Ciencia de Datos'],
  sena: ['ESTUDIOS · SENA', 'SENA', 'Tecnólogo en Análisis y Desarrollo (ADSI)'],
  ingles: ['IDIOMAS · 2026', 'INGLÉS B2', 'Certificado Aptis · British Council']
});
Object.assign(signLogos, { sena: './assets/sena-logo-cropped.png', ingles: './assets/british-council-logo.png' });
const PLAZA_Y = -0.415;
const vStone = flat(0x7d8693), vStoneDark = flat(0x5b6470);
const vWood = flat(0x4a3121, 0.85), vBeam = flat(0x3a2619, 0.85), vPlaster = flat(0xd8c9a8);
const slateBlue = flat(0x34506e), slatePurple = flat(0x4e4180), tileRed = flat(0x8e3d2c);
const windowGlow = new THREE.MeshStandardMaterial({ color: 0xffd79a, emissive: 0xffb455, emissiveIntensity: 1.8 });
const archShape = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s; };
const archMesh = (w, h, depth, material) => new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(w, h), { depth, bevelEnabled: false }), material);
const roofPrism = (halfW, h, length, material) => {
  const s = new THREE.Shape(); s.moveTo(-halfW, 0); s.lineTo(halfW, 0); s.lineTo(0, h); s.lineTo(-halfW, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: false }); g.translate(0, 0, -length / 2);
  return new THREE.Mesh(g, material);
};
const addAt = (parent, mesh, x, y, z) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
const addFlag = (parent, x, y, z, color) => {
  addAt(parent, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), vBeam), x, y + 0.55, z);
  const cloth = addAt(parent, new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.9 })), x + 0.36, y + 0.86, z);
  worldTick.push(t => { if (studio.visible) cloth.rotation.y = Math.sin(t * 3 + x) * 0.35; });
};
const addTorchLight = (parent, x, y, z) => {
  const flame = addAt(parent, new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 7), new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff7a1a, emissiveIntensity: 3 })), x, y, z);
  flame.userData.noCast = true;
  addAt(parent, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.5, 6), vBeam), x, y - 0.38, z - 0.05);
  const light = addAt(parent, new THREE.PointLight(0xff9a3c, 16, 9, 2), x, y + 0.2, z + 0.4);
  worldTick.push(t => { if (!studio.visible) return; const f = 0.85 + Math.sin(t * 12 + x * 3) * 0.08 + Math.sin(t * 7 + z) * 0.07; flame.scale.y = f * 1.1; light.intensity = 16 * f; });
};

// Compensar: castillo-universidad con dos torres.
const castle = new THREE.Group(); castle.position.set(8.4, PLAZA_Y, -24.8); studio.add(castle);
addAt(castle, new THREE.Mesh(new THREE.BoxGeometry(5.0, 3.6, 3.2), vStone), 0, 1.8, 0);
addAt(castle, roofPrism(1.75, 1.7, 5.3, slateBlue), 0, 3.6, 0).rotation.y = Math.PI / 2;
for (let i = -2; i <= 2; i++) addAt(castle, new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.4), vStone), i * 0.9, 3.8, 1.45);
for (const side of [-1, 1]) {
  addAt(castle, new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 5.4, 12), vStone), side * 2.55, 2.7, 1.45);
  addAt(castle, new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.0, 12), slateBlue), side * 2.55, 6.4, 1.45);
  addFlag(castle, side * 2.55, 7.35, 1.45, 0xb98aff);
  addAt(castle, archMesh(0.36, 0.75, 0.1, windowGlow), side * 2.55, 3.6, 2.37);
  addAt(castle, archMesh(0.5, 1.0, 0.1, windowGlow), side * 1.2, 2.1, 1.6);
}
addAt(castle, archMesh(1.4, 2.3, 0.12, vWood), 0, 0, 1.62);
addAt(castle, archMesh(1.75, 2.55, 0.1, vStoneDark), 0, 0, 1.58);
addTorchLight(castle, -1.15, 2.1, 1.72); addTorchLight(castle, 1.15, 2.1, 1.72);
const castleBoard = new THREE.Group(); castleBoard.position.set(8.4, PLAZA_Y, -19.4); studio.add(castleBoard);
addSignBoard(castleBoard, 'compensar', 0xb98aff);

// SENA: taller de artesano con entramado de madera, chimenea y yunque.
const workshop = new THREE.Group(); workshop.position.set(-8.4, PLAZA_Y, -25.4); studio.add(workshop);
addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 3.0), vPlaster), 0, 1.25, 0);
addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.5, 3.1), vStoneDark), 0, 0.25, 0);
for (const x of [-2.05, -0.7, 0.7, 2.05]) addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.08), vBeam), x, 1.25, 1.52);
for (const y of [1.25, 2.45]) addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.14, 0.08), vBeam), 0, y, 1.52);
for (const [x, s] of [[-1.38, 1], [1.38, -1]]) { const brace = addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.06), vBeam), x, 1.85, 1.55); brace.rotation.z = s * 0.75; }
addAt(workshop, roofPrism(2.4, 1.6, 4.7, tileRed), 0, 2.5, 0).rotation.y = Math.PI / 2;
addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), vStone), 1.3, 3.6, -0.5);
addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.75, 0.1), vWood), 0, 0.88, 1.54);
for (const x of [-1.38, 1.38]) addAt(workshop, new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.6, 0.08), windowGlow), x, 1.0, 1.53);
const anvil = new THREE.Group(); anvil.position.set(1.9, 0, 2.3); workshop.add(anvil);
addAt(anvil, new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.5, 8), vWood), 0, 0.25, 0);
addAt(anvil, new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.32), ironMat), 0, 0.62, 0);
addAt(anvil, new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 6), ironMat), -0.5, 0.62, 0).rotation.z = Math.PI / 2;
addTorchLight(workshop, -0.85, 1.9, 1.62);
const workshopBoard = new THREE.Group(); workshopBoard.position.set(-8.4, PLAZA_Y, -21.4); studio.add(workshopBoard);
addSignBoard(workshopBoard, 'sena', 0x72e5cf);

// Inglés: torre de idiomas.
const tower = new THREE.Group(); tower.position.set(0, PLAZA_Y, -34.6); studio.add(tower);
addAt(tower, new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 6.6, 14), vStone), 0, 3.3, 0);
addAt(tower, new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.35, 14), vStoneDark), 0, 6.75, 0);
addAt(tower, new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.8, 14), slatePurple), 0, 8.3, 0);
addFlag(tower, 0, 9.65, 0, 0x7772da);
addAt(tower, archMesh(1.1, 2.0, 0.12, vWood), 0, 0, 1.62);
for (const [y, a] of [[3.2, 0], [4.6, 0.6], [4.6, -0.6], [5.8, 0]]) {
  const w = addAt(tower, archMesh(0.36, 0.75, 0.08, windowGlow), Math.sin(a) * 1.6, y, Math.cos(a) * 1.6); w.rotation.y = a;
}
addTorchLight(tower, -0.95, 1.9, 1.6);
const towerBoard = new THREE.Group(); towerBoard.position.set(0, PLAZA_Y, -31.2); studio.add(towerBoard);
addSignBoard(towerBoard, 'ingles', 0x7772da);

// Aros de piedra donde se detiene el carro.
for (const [sx, sz] of [[8.4, -16.5], [-8.4, -18.5], [0, -28.5]]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 8, 48), new THREE.MeshStandardMaterial({ color: 0xffd79a, emissive: 0xffb455, emissiveIntensity: 0.45 }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(sx, PLAZA_Y + 0.05, sz); ring.userData.noCast = true; studio.add(ring);
}


// ---------------------------------------------------------------------------
// Zona de Certificaciones: Salón de Honor con los certificados en marcos dorados.
// Edita aquí los textos; las imágenes están en assets/certs/. Orden: de la más reciente a la más antigua.
const certificates = [
  { id: 'colombo-yes', img: './assets/certs/colombo-yes.jpg', aspect: 1400 / 1082, plaque: 'COLOMBO AMERICANO · 2026', short: 'Inglés B1.2', kicker: 'CERTIFICACIÓN · DIC 2026', title: 'Inglés B1.2 · Sector TIC · Centro Colombo Americano', description: 'Constancia del programa Yes, Bogotá (Secretaría de Desarrollo Económico): 160 horas de inglés virtual enfocado en el sector TIC, de septiembre a noviembre de 2026.', tags: ['160 horas', 'Inglés B1.2', 'Yes, Bogotá'] },
  { id: 'talentotech', img: './assets/certs/talentotech.jpg', aspect: 1287 / 994, plaque: 'TALENTO TECH · 2026', short: 'IA Talento Tech', kicker: 'CERTIFICACIÓN · MAR 2026', title: 'Bootcamp de Inteligencia Artificial · Talento Tech (MinTIC)', description: 'Bootcamp de inteligencia artificial nivel básico, de 159 horas, del Ministerio TIC con la Unión Temporal Innova Digital (Ubicua Technology, Cendi y Poliandino).', tags: ['159 horas', 'Inteligencia artificial', 'MinTIC · Talento Tech'] },
  { id: 'unal', img: './assets/certs/unal.jpg', aspect: 1081 / 1400, plaque: 'U. NACIONAL · 2023', short: 'U. Nacional', kicker: 'DIPLOMADO · SEP 2023', title: 'Diplomado en Desarrollo de Aplicaciones Móviles · Universidad Nacional de Colombia', description: 'Diplomado de 280 horas (nivel básico, semipresencial) de la Facultad de Ingeniería, en convenio con la Agencia ATENEA. Verificable en hermes.unal.edu.co con el código 0ZFVYK2YM77NH.', tags: ['280 horas', 'Apps móviles', 'Universidad Nacional'] },
  { id: 'microsoft', img: './assets/certs/microsoft.jpg', aspect: 1400 / 1082, plaque: 'MICROSOFT · 2023', short: 'Microsoft Excel', kicker: 'CERTIFICACIÓN · JUL 2023', title: 'Microsoft Office Specialist: Excel 2019 Associate', description: 'Certificación oficial de Microsoft en Excel. Se puede verificar en verify.certiport.com con el código 6rbq-Dwo5.', tags: ['Microsoft', 'Excel 2019', 'Verificable'] },
  { id: 'javeriana', img: './assets/certs/javeriana.jpg', aspect: 1400 / 998, plaque: 'U. JAVERIANA · 2023', short: 'Excel Avanzado', kicker: 'CERTIFICACIÓN · JUN 2023', title: 'Excel Avanzado · Pontificia Universidad Javeriana', description: 'Curso de educación continua de la Facultad de Ingeniería, con una intensidad de 49 horas.', tags: ['49 horas', 'Excel', 'Javeriana'] },
  { id: 'cisco', img: './assets/certs/cisco.jpg', aspect: 1400 / 1082, plaque: 'CISCO · 2023', short: 'Cisco', kicker: 'CERTIFICACIÓN · ABR 2023', title: 'Introduction to Data Science · Cisco Networking Academy', description: 'Curso sobre el potencial y los retos de la analítica de datos, y el papel de los datos en la inteligencia artificial y el machine learning.', tags: ['Ciencia de datos', 'IA y machine learning', 'Cisco'] },
  { id: 'oracle', img: './assets/certs/oracle.jpg', aspect: 1400 / 1082, plaque: 'ORACLE ACADEMY · 2023', short: 'Oracle', kicker: 'CERTIFICACIÓN · MAR 2023', title: 'Database Design · Oracle Academy', description: 'Aprobé el examen final del curso de diseño de bases de datos de Oracle Academy.', tags: ['Bases de datos', 'Modelado de datos', 'Oracle'] },
  { id: 'ds4a', img: './assets/certs/ds4a.jpg', aspect: 1400 / 991, plaque: 'DS4A COLOMBIA · 2022', short: 'DS4A', kicker: 'CERTIFICACIÓN · DIC 2022', title: 'Fundamentos en Analítica de Datos · DS4A Colombia', description: 'Programa de 90 horas del Ministerio TIC y Correlation One. Me gradué con honores.', tags: ['90 horas', 'Graduado con honores', 'MinTIC · Correlation One'] }
];
const certZone = new THREE.Group(); certZone.position.set(0, 0, -420); certZone.visible = false; scene.add(certZone);
const HALL_Y = -0.415, HALL_C = [0, -24], HALL_R = 11.5;
const certFloor = new THREE.Mesh(new THREE.CircleGeometry(48, 64), new THREE.MeshStandardMaterial({ color: 0x1d3f47, roughness: 1 }));
certFloor.rotation.x = -Math.PI / 2; certFloor.position.y = -0.42; certFloor.userData.noCast = true; certZone.add(certFloor);
const hallBase = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 14, 0.72, 64), flat(0x323c47)); hallBase.position.set(0, -0.78, HALL_C[1]); certZone.add(hallBase);
const hallTop = new THREE.Mesh(new THREE.CircleGeometry(13.45, 80), flat(0x3b4652)); hallTop.rotation.x = -Math.PI / 2; hallTop.position.set(0, HALL_Y, HALL_C[1]); hallTop.userData.noCast = true; certZone.add(hallTop);
const hallEdge = new THREE.Mesh(new THREE.RingGeometry(12.8, 13.45, 64), flat(0x2b343e)); hallEdge.rotation.x = -Math.PI / 2; hallEdge.position.set(0, HALL_Y + 0.005, HALL_C[1]); certZone.add(hallEdge);
addGrass(certZone, 0, -20, 34, 4200, -0.42, [[0, HALL_C[1], 13.8], [0, 0, 3]]);
for (let i = 0; i < 40; i++) {
  const a = rand() * Math.PI * 2, r = rr(26, 40);
  const x = Math.cos(a) * r, z = -20 + Math.sin(a) * r;
  if ((z > -3 && Math.abs(x) < 6) || Math.hypot(x, z) > 46) continue;
  addPine(certZone, x, z, rr(1, 1.8), -0.42);
}
for (let i = 0; i < 12; i++) { const a = rand() * Math.PI * 2, r = rr(22, 34); addRock(certZone, Math.cos(a) * r, -20 + Math.sin(a) * r, rr(0.6, 1.4), -0.42); }
addStones(certZone, linePoints(0, -1.5, 0, -10.5), -0.39);
addLamp(certZone, -4, -6, 26, -0.42); addLamp(certZone, 4, -6, 26, -0.42);

// Brasero central.
const brazier = new THREE.Group(); brazier.position.set(HALL_C[0], HALL_Y, HALL_C[1]); certZone.add(brazier);
addAt(brazier, new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.1, 10), vStone), 0, 0.55, 0);
addAt(brazier, new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.5, 0.45, 12), ironMat), 0, 1.3, 0);
const brazierFlames = [0, 1, 2, 3, 4].map(i => {
  const a = i / 5 * Math.PI * 2, r = i === 0 ? 0 : 0.42;
  const f = addAt(brazier, new THREE.Mesh(new THREE.ConeGeometry(i === 0 ? 0.34 : 0.22, i === 0 ? 1.0 : 0.65, 7), new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff7a1a, emissiveIntensity: 3 })), Math.cos(a) * r, 1.85, Math.sin(a) * r);
  f.userData.noCast = true; return f;
});
const brazierLight = addAt(brazier, new THREE.PointLight(0xff9a3c, 42, 22, 2), 0, 2.4, 0);
worldTick.push(t => {
  if (!certZone.visible) return;
  brazierFlames.forEach((f, i) => { f.scale.y = 0.85 + Math.sin(t * 11 + i * 1.7) * 0.15; });
  brazierLight.intensity = 42 * (0.88 + Math.sin(t * 13) * 0.07 + Math.sin(t * 7.1) * 0.05);
});

// Certificados en marcos dorados sobre pedestales, en semicírculo mirando al brasero.
const goldTrim = new THREE.MeshStandardMaterial({ color: 0xd9b45a, roughness: 0.35, metalness: 0.7, flatShading: true });
const plaqueTexture = text => {
  const c = document.createElement('canvas'); c.width = 640; c.height = 112;
  const g = c.getContext('2d');
  const paint = () => {
    g.fillStyle = '#3a2619'; g.fillRect(0, 0, 640, 112);
    g.strokeStyle = '#d9b45a'; g.lineWidth = 6; g.strokeRect(6, 6, 628, 100);
    g.fillStyle = '#e8cf8a'; g.font = '700 44px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 320, 60, 590);
    tex.needsUpdate = true;
  };
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  paint(); document.fonts?.load('700 44px Cinzel').then(paint).catch(() => {});
  return tex;
};
const certLoader = new THREE.TextureLoader();
// Las imágenes de los certificados se descargan solo cuando el visitante va hacia el Salón de Honor.
const certMaterials = [];
let certsLoaded = false;
const loadCertTextures = () => {
  if (certsLoaded) return; certsLoaded = true;
  certMaterials.forEach(({ material, img }) => certLoader.load(img, tex => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    material.map = tex; material.emissiveMap = tex; material.color.set(0xffffff); material.emissiveIntensity = 0.6; material.needsUpdate = true;
  }));
};
certificates.forEach((c, i) => {
  const spread = 170, ang = (-spread / 2 + (certificates.length > 1 ? i * spread / (certificates.length - 1) : spread / 2)) * Math.PI / 180;
  const lx = HALL_C[0] + Math.sin(ang) * HALL_R, lz = HALL_C[1] - Math.cos(ang) * HALL_R;
  c.local = [lx, lz];
  const g = new THREE.Group(); g.position.set(lx, HALL_Y, lz); g.rotation.y = Math.atan2(HALL_C[0] - lx, HALL_C[1] - lz); certZone.add(g);
  let fw = 3.3, fh = fw / c.aspect;
  if (fh > 2.7) { fh = 2.7; fw = fh * c.aspect; }   // certificados verticales
  const cy = 1.35 + fh / 2;
  addAt(g, new THREE.Mesh(new THREE.BoxGeometry(fw + 0.7, 0.5, 1.1), vStone), 0, 0.25, -0.1);
  addAt(g, new THREE.Mesh(new THREE.BoxGeometry(fw + 0.9, 0.12, 1.25), vStoneDark), 0, 0.53, -0.1);
  for (const s of [-1, 1]) addAt(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, cy + fh / 2 + 0.45, 0.16), vBeam), s * (fw / 2 + 0.3), (cy + fh / 2 + 0.45) / 2 + 0.5, -0.15);
  addAt(g, roofPrism(fw / 2 + 0.55, 0.65, 0.7, vBeam), 0, cy + fh / 2 + 0.3, -0.1);
  addAt(g, new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), goldTrim), 0, cy + fh / 2 + 1.0, -0.1);
  addAt(g, new THREE.Mesh(new THREE.BoxGeometry(fw + 0.2, fh + 0.2, 0.06), vWood), 0, cy, -0.06);
  for (const [w, h, x, y] of [[fw + 0.34, 0.17, 0, fh / 2 + 0.08], [fw + 0.34, 0.17, 0, -fh / 2 - 0.08], [0.17, fh + 0.34, fw / 2 + 0.08, 0], [0.17, fh + 0.34, -fw / 2 - 0.08, 0]]) {
    addAt(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), goldTrim), x, cy + y, 0);
  }
  const certMaterial = new THREE.MeshStandardMaterial({ color: 0xe9dcbc, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.7 });
  certMaterials.push({ material: certMaterial, img: c.img });
  addAt(g, new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), certMaterial), 0, cy, 0.04);
  const plaque = addAt(g, new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.455), new THREE.MeshStandardMaterial({ map: plaqueTexture(c.plaque), emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.8 })), 0, 0.92, 0.07);
  plaque.material.emissiveMap = plaque.material.map;
  addAt(g, new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.56, 0.08), vBeam), 0, 0.92, 0.02);
});

// Puertas: ida desde la isla (lado noroeste) y regreso desde el salón.
const certGate = buildGate('CERTIFICACIONES', 0xffd166, -0.28);
certGate.position.set(-10, 0, -18.6); scene.add(certGate);
const certReturnGate = buildGate('EXPERIENCIA', 0x73e1d1, -0.42);
certReturnGate.position.set(0, 0, -419.4); certReturnGate.rotation.y = Math.PI; scene.add(certReturnGate);
allGates.push(certGate, certReturnGate);

// Central data beacon and animated orbital rings.
const core = new THREE.Group(); core.position.set(0, -0.18, 0); scene.add(core);
const coreSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 2), mat(0x53bca6, 0x1c9f83, 0.28, 0.6));
core.add(coreSphere);
const coreWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.42, 1), new THREE.MeshBasicMaterial({ color: 0x91f2d2, wireframe: true, transparent: true, opacity: 0.58 }));
core.add(coreWire);
const orbitA = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.035, 6, 72), new THREE.MeshBasicMaterial({ color: 0x6df1ca, transparent: true, opacity: 0.76 }));
orbitA.rotation.x = Math.PI / 2.7; core.add(orbitA);
const orbitB = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.022, 5, 80), new THREE.MeshBasicMaterial({ color: 0x548ba3, transparent: true, opacity: 0.64 }));
orbitB.rotation.set(0.65, 0.45, 0.2); core.add(orbitB);
addCylinder(core, [0, -1.22, 0], 0.08, 0.48, 1.55, mat(0x39bf9d, 0x28aa8a, 0.28, 0.35), 10);
const coreLight = new THREE.PointLight(0x3ce4b1, 48, 12, 2); coreLight.position.y = 1.2; core.add(coreLight);
core.visible = false;

// Carreta de madera con toldo de lona y banderín: el vehículo del recorrido.
// (El código la sigue llamando "car"; las ruedas, la suspensión y el piloto automático no cambian.)
const car = new THREE.Group(); scene.add(car);
const GROUND = -0.28;
const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.85 });
const woodDark = new THREE.MeshStandardMaterial({ color: 0x4f321f, roughness: 0.9 });
const canvasCloth = new THREE.MeshStandardMaterial({ color: 0x8c7650, emissive: 0x000000, roughness: 1, side: THREE.DoubleSide });
const blackTrim = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.8 });
const chrome = new THREE.MeshStandardMaterial({ color: 0xc9a24e, roughness: 0.4, metalness: 0.7 });   // herrajes dorados
const carBodyGroup = new THREE.Group(); carBodyGroup.position.y = GROUND + 0.62; car.add(carBodyGroup);
const addPart = (geo, material, x, y, z) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); carBodyGroup.add(m); return m; };
addPart(new RoundedBoxGeometry(1.38, 0.18, 2.25, 2, 0.04), woodDark, 0, -0.1, 0);              // piso
for (const x of [-0.66, 0.66]) addPart(new RoundedBoxGeometry(0.08, 0.36, 2.25, 2, 0.02), wood, x, 0.12, 0);   // barandas
for (const z of [-1.1, 1.1]) addPart(new RoundedBoxGeometry(1.38, 0.36, 0.08, 2, 0.02), wood, 0, 0.12, z);
for (const z of [-0.7, -0.1, 0.5]) addPart(new RoundedBoxGeometry(1.42, 0.06, 0.1, 2, 0.02), chrome, 0, 0.2, z);  // flejes
const cover = addPart(new THREE.CylinderGeometry(0.68, 0.68, 1.5, 20, 1, true, -Math.PI / 2, Math.PI), canvasCloth, 0, 0.3, 0.3);
cover.rotation.x = -Math.PI / 2;                                                                   // toldo de lona
for (const z of [-0.45, 0.3, 1.05]) addPart(new THREE.TorusGeometry(0.69, 0.03, 6, 20, Math.PI), woodDark, 0, 0.3, z);
addPart(new RoundedBoxGeometry(0.9, 0.08, 0.36, 2, 0.02), wood, 0, 0.28, -0.85);                   // pescante
addPart(new RoundedBoxGeometry(0.1, 0.08, 1.0, 2, 0.02), woodDark, -0.2, -0.12, -1.55);            // varas de tiro
addPart(new RoundedBoxGeometry(0.1, 0.08, 1.0, 2, 0.02), woodDark, 0.2, -0.12, -1.55);
const headMat = new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffc46b, emissiveIntensity: 2.4 });
const tailMat = new THREE.MeshStandardMaterial({ color: 0x9e2b25, emissive: 0x5a120e, emissiveIntensity: 0.6, side: THREE.DoubleSide });
addPart(new RoundedBoxGeometry(0.16, 0.22, 0.16, 2, 0.03), blackTrim, 0.52, 0.5, -1.02);          // farol
addPart(new THREE.SphereGeometry(0.07, 10, 8), headMat, 0.52, 0.5, -1.02).userData.noCast = true;
// Mástil con banderín: se mece al acelerar (antes era la antena).
const antenna = addPart(new THREE.CylinderGeometry(0.015, 0.015, 0.95, 6), woodDark, -0.5, 0.92, 0.95);
const pennant = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), tailMat); pennant.position.set(0.21, 0.34, 0); antenna.add(pennant);
// Ruedas: pivote (dirección) > giro (rodar) > llanta + rin.
const WHEEL_R = 0.36;
const wheels = [], frontPivots = [];
const tireGeo = new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.3, 20).rotateZ(Math.PI / 2);
const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.31, 12).rotateZ(Math.PI / 2);
const hubGeo = new THREE.BoxGeometry(0.32, 0.06, 0.06);
for (const x of [-0.72, 0.72]) for (const z of [-0.76, 0.76]) {
  const pivot = new THREE.Group(); pivot.position.set(x, GROUND + WHEEL_R, z); car.add(pivot);
  const spin = new THREE.Group(); pivot.add(spin);
  spin.add(new THREE.Mesh(tireGeo, blackTrim), new THREE.Mesh(rimGeo, chrome));
  const hub = new THREE.Mesh(hubGeo, blackTrim); hub.position.x = x > 0 ? 0.02 : -0.02; spin.add(hub);
  wheels.push(spin); if (z < 0) frontPivots.push(pivot);
}
car.position.set(0, 0.06, 15); car.rotation.y = 0; car.scale.setScalar(1.2);
const headlight = new THREE.SpotLight(0xfff1c9, 45, 20, 0.55, 0.6, 1.5);
headlight.position.set(0, 0.4, -1.1); headlight.target.position.set(0, -0.3, -7); car.add(headlight, headlight.target);
// Al detenerse frente a una parada, los faros bajan para no deslumbrar el letrero o el certificado.
worldTick.push((t, dt) => { headlight.intensity += ((Math.abs(carSpeed) > 0.3 ? 45 : 10) - headlight.intensity) * (1 - Math.exp(-3 * dt)); });
// Suspensión: la carrocería cabecea al acelerar/frenar, se ladea al girar y las ruedas delanteras giran.
let prevYaw = 0, prevSpeed = 0, pitch = 0, roll = 0, steer = 0;
worldTick.push((t, dt) => {
  if (!dt) return;
  const yawRate = (car.rotation.y - prevYaw) / dt; prevYaw = car.rotation.y;
  const accel = (carSpeed - prevSpeed) / dt; prevSpeed = carSpeed;
  const k = 1 - Math.exp(-8 * dt);
  pitch += (THREE.MathUtils.clamp(accel * 0.012, -0.09, 0.09) - pitch) * k;
  roll += (THREE.MathUtils.clamp(-yawRate * carSpeed * 0.022, -0.12, 0.12) - roll) * k;
  steer += (THREE.MathUtils.clamp(yawRate * 0.28 * Math.sign(carSpeed || 1), -0.5, 0.5) - steer) * k;
  carBodyGroup.rotation.set(pitch, 0, roll);
  carBodyGroup.position.y = GROUND + 0.62 + Math.abs(Math.sin(t * 14)) * Math.min(Math.abs(carSpeed), 8) * 0.0035;
  frontPivots.forEach(p => { p.rotation.y = steer; });
  antenna.rotation.x = -pitch * 3 + Math.sin(t * 9) * Math.min(Math.abs(carSpeed), 8) * 0.008;
});


// ---------------------------------------------------------------------------
// Paradas de la zona de Estudios (coordenadas del mundo; el grupo "studio" está en z = -180).
// Edita aquí los textos de formación.
const studyStops = [
  { id: 'compensar', galaxy: 'studio', group: 'estudios', short: 'Compensar', kicker: 'ESTUDIOS · 2022 – 2026', title: 'Ciencia de Datos · Fundación Universitaria Compensar', description: 'Pregrado enfocado en analizar e interpretar información para apoyar decisiones, con Python, inteligencia artificial y aprendizaje automático.', tags: ['Pregrado', 'Python', 'Inteligencia artificial'], position: [8.4, -204], stopAt: [8.4, -196.5], radius: 8 },
  { id: 'sena', galaxy: 'studio', group: 'estudios', short: 'SENA', kicker: 'ESTUDIOS · SENA', title: 'Tecnólogo en Análisis y Desarrollo de Sistemas de Información', description: 'Formación para analizar, diseñar y programar sistemas de información y soluciones de software.', tags: ['Tecnólogo (ADSI)', 'Desarrollo de software', 'Bases de datos'], position: [-8.4, -204], stopAt: [-8.4, -198.5], radius: 8 },
  { id: 'ingles', galaxy: 'studio', group: 'estudios', short: 'Inglés', kicker: 'IDIOMAS · OCTUBRE 2026', title: 'Inglés B2 · British Council', description: 'Nivel B2 certificado con el examen Aptis General del British Council.', tags: ['Nivel B2', 'Aptis', 'British Council'], position: [0, -214], stopAt: [0, -208.5], radius: 7 }
];
stations.forEach(s => {
  s.galaxy = 'data'; s.radius = 4.8;
  const len = Math.hypot(s.position[0], s.position[1]);
  s.stopAt = [s.position[0] - s.position[0] / len * 4.2, s.position[1] - s.position[1] / len * 4.2];
});
const certStops = certificates.map(c => {
  const [lx, lz] = c.local, pz = lz - 420, cz = HALL_C[1] - 420;
  const dx = HALL_C[0] - lx, dz = cz - pz, len = Math.hypot(dx, dz);
  return { ...c, galaxy: 'certs', group: 'certificaciones', link: c.img, position: [lx, pz], stopAt: [lx + dx / len * 3.4, pz + dz / len * 3.4], radius: 4.5 };
});
const allStops = [...stations, ...studyStops, ...certStops];
const stopById = Object.fromEntries(allStops.map(s => [s.id, s]));
// Orden del recorrido guiado.
// Perfil → experiencias (de la más reciente a la primera) → estudios → certificaciones (de la más reciente a la más antigua) → habilidades → contacto.
const tour = ['perfil', 'colombo', 'pharmaderm', 'netplatino', 'sicex', 'compensar', 'sena', 'ingles', ...certificates.map(c => c.id), 'herramientas', 'contacto'];

const driveStatus = document.getElementById('drive-status');
const heroEl = document.getElementById('inicio');
const countEl = document.getElementById('world-count');
const contactActions = document.getElementById('world-actions');
const prevBtn = document.getElementById('tour-prev');
const nextBtn = document.getElementById('tour-next');
const destButtons = [...document.querySelectorAll('[data-go]')];
const driveControls = document.querySelector('.drive-controls');

let statusText = null;
const setStatus = text => {
  if (!driveStatus || text === statusText) return;
  statusText = text; driveStatus.textContent = text; driveStatus.hidden = !text;
};
const enterExplore = () => heroEl?.classList.add('is-exploring');
const announcer = document.getElementById('world-announce');
const announce = text => { if (announcer) announcer.textContent = text; };
// Íconos dibujados (mismo trazo que los de index.html).
const ICONS = {
  play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  soundOn: '<path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
  soundOff: '<path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
// Mover el foco al panel solo cuando el visitante pidió el viaje con un botón (no en cada parada automática).
let focusPanelOnArrival = false;

let currentStopId = null;
let tourIndex = -1;

// Recorrido automático: el carro avanza solo y espera en cada parada el tiempo de lectura.
const autoBar = document.getElementById('auto-bar');
const autoProgress = document.getElementById('auto-progress');
const autoToggle = document.getElementById('auto-toggle');
let autoTour = false, autoPaused = false, dwell = 0, dwellTotal = 8;
const readingTime = stop => Math.min(15, Math.max(6, (stop.title.length + stop.description.length) * 0.05));
const autoChip = document.getElementById('auto-chip');
// Música: suena solo durante el recorrido automático. Para usar una pista propia: createMusic({ file: './assets/musica.mp3' }).
const music = createMusic();
const soundBtn = document.getElementById('sound-toggle');
let muted = localStorage.getItem('portafolio-silencio') === '1';
const syncMusic = () => {
  if (autoTour && !autoPaused && !muted && !document.hidden) music.play(); else music.pause();
  if (soundBtn) { soundBtn.innerHTML = icon(muted ? 'soundOff' : 'soundOn'); soundBtn.setAttribute('aria-pressed', String(!muted)); soundBtn.title = muted ? 'Música apagada' : 'Música encendida'; }
};
soundBtn?.addEventListener('click', () => { muted = !muted; localStorage.setItem('portafolio-silencio', muted ? '1' : '0'); syncMusic(); });
document.addEventListener('visibilitychange', () => syncMusic());
const renderAuto = () => {
  // La barra siempre está en la ficha: sin modo automático ofrece activarlo; con él, pausar/continuar.
  if (autoBar) autoBar.classList.toggle('is-running', autoTour);
  if (autoToggle) autoToggle.innerHTML = !autoTour ? `${icon('play')}Recorrido automático` : autoPaused ? `${icon('play')}Continuar` : `${icon('pause')}Pausar`;
  if (autoChip) autoChip.setAttribute('aria-pressed', String(autoTour && !autoPaused));
  syncMusic();
};
renderAuto();   // dibuja el estado inicial de los botones de música y recorrido
const startAuto = () => { autoTour = true; autoPaused = false; dwell = 0; renderAuto(); };
const stopAuto = () => { autoTour = false; autoPaused = false; renderAuto(); };
autoToggle?.addEventListener('click', () => {
  if (!autoTour) { startAuto(); return; }           // arranca desde la parada actual
  autoPaused = !autoPaused; renderAuto();
});
const highlightRings = id => stations.forEach(s => { s.ring.material.emissiveIntensity = s.id === id ? 1.4 : 0.55; s.ring.scale.setScalar(s.id === id ? 1.06 : 1); });
const showStop = stop => {
  currentStopId = stop.id;
  const i = tour.indexOf(stop.id); if (i >= 0) tourIndex = i;
  kickerEl.textContent = stop.kicker;
  titleEl.textContent = stop.title;
  descriptionEl.textContent = stop.description;
  tagsEl.replaceChildren(...stop.tags.map(tag => { const span = document.createElement('span'); span.textContent = tag; return span; }));
  if (countEl) countEl.textContent = `Parada ${tourIndex + 1} de ${tour.length}`;
  if (worldPanel) worldPanel.style.setProperty('--stop-accent', stop.color ? `#${stop.color.toString(16).padStart(6, '0')}` : '');
  announce(`${stop.short}, parada ${tourIndex + 1} de ${tour.length}`);
  if (contactActions) contactActions.hidden = stop.id !== 'contacto';
  const certLink = document.getElementById('world-link');
  if (certLink) { certLink.hidden = !stop.link; if (stop.link) certLink.href = stop.link; }
  if (prevBtn) prevBtn.disabled = tourIndex <= 0;
  if (nextBtn) nextBtn.hidden = tourIndex >= tour.length - 1;
  destButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === stop.group)));
  highlightRings(stop.id);
  worldPanel?.classList.add('is-open');
  if (focusPanelOnArrival) { focusPanelOnArrival = false; titleEl.focus({ preventScroll: true }); }
  setStatus('');
  enterExplore();
  dwell = 0; dwellTotal = readingTime(stop);
  if (autoProgress) autoProgress.style.transform = 'scaleX(0)';
  renderAuto();
};
const hidePanel = () => {
  currentStopId = null;
  worldPanel?.classList.remove('is-open');
  highlightRings(null);
};

// ---------------------------------------------------------------------------
// Piloto automático: el carro conduce solo hasta la parada elegida.
const STUDIO_SPAWN = { x: 0, z: -194, rotation: 0 };
const DATA_SPAWN = { x: 0, z: -14.5, rotation: Math.PI };
const CERTS_SPAWN = { x: 0, z: -434, rotation: 0 };
const DATA_FROM_CERTS = { x: -10, z: -14.5, rotation: Math.PI };
// Puertas: punto de aproximación, punto de cruce y lugar de aparición al otro lado.
const gates = {
  'data>studio': { approach: [0, -11], cross: [0, -22], spawn: STUDIO_SPAWN },
  'studio>data': { approach: [0, -188], cross: [0, -177], spawn: DATA_SPAWN },
  'data>certs': { approach: [-10, -11], cross: [-10, -22], spawn: CERTS_SPAWN },
  'certs>data': { approach: [0, -428], cross: [0, -417], spawn: DATA_FROM_CERTS }
};
const hops = (from, to) => from === to ? [] : (from === 'data' || to === 'data') ? [`${from}>${to}`] : [`${from}>data`, `data>${to}`];
// Zonas que el piloto automático rodea: plaza central y letreros.
const obstacles = { data: [[0, 0, 3.8], ...stations.map(s => [s.position[0], s.position[1], 3.0])], studio: [[0, -204, 3.8], [8.4, -203, 5], [-8.4, -204, 4], [0, -213, 3.6]], certs: [[0, -444, 2.6], ...certStops.map(s => [s.position[0], s.position[1], 2.6])] };
const planPath = (fx, fz, tx, tz, g) => {
  const detours = [];
  for (const [ox, oz, r] of obstacles[g]) {
    const sx = tx - fx, sz = tz - fz, len2 = sx * sx + sz * sz || 1;
    const k = Math.max(0, Math.min(1, ((ox - fx) * sx + (oz - fz) * sz) / len2));
    const cx = fx + sx * k, cz = fz + sz * k;
    if (Math.hypot(cx - ox, cz - oz) < r && k > 0.05 && k < 0.95) {
      const len = Math.sqrt(len2); let nx = -sz / len, nz = sx / len;
      if ((cx - ox) * nx + (cz - oz) * nz < 0) { nx = -nx; nz = -nz; }
      detours.push({ k, pt: [ox + nx * (r + 2.2), oz + nz * (r + 2.2)] });
    }
  }
  const points = detours.sort((a, b) => a.k - b.k).map(d => d.pt);
  points.push([tx, tz]);
  return points.map(([x, z]) => ({ x, z, g }));
};
let autoRoute = [];
let routeTarget = null;
let faceTarget = null;
const goToStop = id => {
  const stop = stopById[id]; if (!stop) return;
  clearIntroHint();
  autoRoute = []; faceTarget = null;
  let g = galaxy, x = car.position.x, z = car.position.z;
  for (const key of hops(g, stop.galaxy)) {
    const gt = gates[key];
    autoRoute.push(...planPath(x, z, gt.approach[0], gt.approach[1], g), { x: gt.cross[0], z: gt.cross[1], g });
    x = gt.spawn.x; z = gt.spawn.z; g = key.split('>')[1];
  }
  autoRoute.push(...planPath(x, z, stop.stopAt[0], stop.stopAt[1], g));
  routeTarget = stop;
  if (stop.galaxy === 'certs') loadCertTextures();
  hidePanel();
  enterExplore();
  if (reduceMotion.matches) {
    // Sin animación de viaje: la carreta aparece directamente frente a la parada.
    autoRoute = [];
    if (stop.galaxy !== galaxy) travelToGalaxy(stop.galaxy, { x: stop.stopAt[0], z: stop.stopAt[1], rotation: 0 });
    car.position.set(stop.stopAt[0], car.position.y, stop.stopAt[1]);
    car.rotation.y = Math.atan2(-(stop.position[0] - stop.stopAt[0]), -(stop.position[1] - stop.stopAt[1]));
    snapCamera(); routeTarget = null; showStop(stop); return;
  }
  setStatus(stop.galaxy !== galaxy ? `Cruzando la puerta hacia ${stop.short}…` : `En camino a ${stop.short}…`);
};

document.getElementById('start-tour')?.addEventListener('click', () => { stopAuto(); focusPanelOnArrival = true; goToStop(tour[0]); });
document.getElementById('auto-tour')?.addEventListener('click', () => { startAuto(); focusPanelOnArrival = true; goToStop(tour[0]); });
// Salir del recorrido: vuelve a la presentación (botón ✕ del panel o tecla Esc).
const exitWorld = () => {
  if (!heroEl?.classList.contains('is-exploring')) return;
  autoRoute = []; routeTarget = null; faceTarget = null; pressed.clear(); stopAuto(); hidePanel(); setStatus('');
  destButtons.forEach(b => b.setAttribute('aria-pressed', 'false'));
  heroEl.classList.remove('is-exploring');
  document.getElementById('auto-tour')?.focus({ preventScroll: true });
};
document.getElementById('world-exit')?.addEventListener('click', exitWorld);
window.addEventListener('keydown', event => { if (event.key === 'Escape') exitWorld(); });
autoChip?.addEventListener('click', () => {
  if (autoTour) { autoPaused = !autoPaused; renderAuto(); return; }
  startAuto();
  if (!currentStopId) goToStop(tour[Math.max(0, tourIndex)]);   // si no hay ficha abierta, va a la parada del recorrido
});
prevBtn?.addEventListener('click', () => { if (tourIndex > 0) { focusPanelOnArrival = true; goToStop(tour[tourIndex - 1]); } });
nextBtn?.addEventListener('click', () => { focusPanelOnArrival = true; goToStop(tour[Math.min(tour.length - 1, tourIndex + 1)]); });
destButtons.forEach(b => b.addEventListener('click', () => {
  stopAuto(); focusPanelOnArrival = true; goToStop(b.dataset.go);
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}));

// ---------------------------------------------------------------------------
// Conducción manual (opcional).
const pressed = new Set();
const clearIntroHint = () => driveControls?.classList.remove('is-guided');
const cancelAutopilot = () => { autoRoute = []; routeTarget = null; faceTarget = null; stopAuto(); };
const travelToGalaxy = (next, spawn) => {
  studio.visible = next === 'studio';
  certZone.visible = next === 'certs';
  if (next === 'certs') loadCertTextures();
  setGalaxy(next);
  hidePanel();
  car.position.set(spawn.x, 0, spawn.z); car.rotation.y = spawn.rotation;
  const behind = new THREE.Vector3(Math.sin(car.rotation.y), 0, Math.cos(car.rotation.y));
  camera.position.copy(car.position).addScaledVector(behind, 13).add(new THREE.Vector3(0, 13, 0));
};
window.addEventListener('keydown', event => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  if (event.target instanceof HTMLButtonElement && !event.target.dataset.drive) return;
  const key = event.key.toLowerCase();
  if (!['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) return;
  // Solo capturamos las flechas cuando el mundo está a la vista, para no bloquear el scroll del resto de la página.
  if (host.getBoundingClientRect().bottom < window.innerHeight * 0.5) return;
  event.preventDefault(); clearIntroHint(); cancelAutopilot(); enterExplore(); pressed.add(key);
});
window.addEventListener('keyup', event => pressed.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => pressed.clear());
driveButtons.forEach(button => {
  const key = button.dataset.drive;
  const down = event => { event.preventDefault(); clearIntroHint(); cancelAutopilot(); enterExplore(); pressed.add(key); };
  const up = event => { event.preventDefault(); pressed.delete(key); };
  button.addEventListener('pointerdown', down); button.addEventListener('pointerup', up); button.addEventListener('pointercancel', up); button.addEventListener('pointerleave', up);
  button.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') down(event); });
  button.addEventListener('keyup', event => { if (event.key === 'Enter' || event.key === ' ') up(event); });
  button.addEventListener('blur', () => pressed.delete(key));
});

const isNarrow = () => (host.clientWidth || window.innerWidth) < 760;
const resize = () => {
  const width = host.clientWidth || window.innerWidth;
  const height = host.clientHeight || window.innerHeight;
  camera.aspect = width / height;
  // En escritorio desplazamos el mundo a la derecha para dejar espacio al texto de la izquierda.
  if (width >= 760) camera.setViewOffset(width, height, -width * 0.16, 0, width, height); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
};
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(host); resize();

const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
scene.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; if (!o.userData.noCast && !o.material?.isMeshBasicMaterial) o.castShadow = true; });
const startTime = performance.now();
let previousTime = 0;
let carSpeed = 0;
let portalCooldown = 0;
function snapCamera() {
  const narrow = isNarrow();
  const behind = new THREE.Vector3(Math.sin(car.rotation.y), 0, Math.cos(car.rotation.y));
  camera.position.copy(car.position).addScaledVector(behind, narrow ? 15 : 11.5).add(new THREE.Vector3(0, (narrow ? 15 : 11.5) + (galaxy !== 'data' ? 1.5 : 0), 0));
  camera.lookAt(car.position.x - Math.sin(car.rotation.y) * 5, 0.5, car.position.z - Math.cos(car.rotation.y) * 5);
}
const frame = () => {
  const realT = (performance.now() - startTime) / 1000;
  const dt = Math.min(realT - previousTime, 0.1); previousTime = realT;
  // Con "reducir movimiento" el escenario queda quieto (banderas, pasto, luces), pero se puede seguir conduciendo.
  const t = reduceMotion.matches ? 0 : realT;
  core.rotation.y = t * 0.12; coreWire.rotation.y = -t * 0.1;
  orbitA.rotation.z = t * 0.16; orbitB.rotation.y = t * 0.12;
  stars.rotation.y = t * 0.003;
  animated.forEach(item => { item.object.position.y = item.baseY + Math.sin(t * 1.15 + item.phase) * item.amp; });
  if (portalCooldown > 0) portalCooldown = Math.max(0, portalCooldown - dt);

  while (autoRoute.length && autoRoute[0].g !== galaxy) autoRoute.shift();
  if (autoRoute.length) {
    // Piloto automático.
    const wp = autoRoute[0];
    const dx = wp.x - car.position.x, dz = wp.z - car.position.z, dist = Math.hypot(dx, dz);
    const last = autoRoute.length === 1;
    if (dist < (last ? 0.45 : 1.3)) {
      autoRoute.shift();
      if (!autoRoute.length && routeTarget) { faceTarget = routeTarget; }
    } else {
      const diff = wrapAngle(Math.atan2(-dx, -dz) - car.rotation.y);
      car.rotation.y += clamp(diff, -2.8 * dt, 2.8 * dt);
      const target = (last ? Math.min(8, dist * 2.2 + 0.8) : 8) * Math.max(0.3, Math.cos(Math.min(Math.abs(diff), Math.PI / 2)));
      carSpeed += clamp(target - carSpeed, -16 * dt, 10 * dt);
    }
  } else {
    const forward = pressed.has('arrowup') || pressed.has('w') || pressed.has('forward');
    const reverse = pressed.has('arrowdown') || pressed.has('s') || pressed.has('back');
    const left = pressed.has('arrowleft') || pressed.has('a') || pressed.has('left');
    const right = pressed.has('arrowright') || pressed.has('d') || pressed.has('right');
    if (forward) carSpeed = Math.min(8, carSpeed + 10 * dt);
    else if (reverse) carSpeed = Math.max(-3.5, carSpeed - 12 * dt);
    else carSpeed *= Math.exp(-4 * dt);
    const steering = (left ? 1 : 0) - (right ? 1 : 0);
    if (steering && Math.abs(carSpeed) > 0.08) car.rotation.y += steering * 1.75 * dt * Math.sign(carSpeed);
    if (faceTarget) {
      // Al llegar, el carro gira para mirar de frente la parada.
      const diff = wrapAngle(Math.atan2(-(faceTarget.position[0] - car.position.x), -(faceTarget.position[1] - car.position.z)) - car.rotation.y);
      car.rotation.y += clamp(diff, -2.4 * dt, 2.4 * dt);
      if (Math.abs(diff) < 0.02) faceTarget = null;
    }
  }
  if (Math.abs(carSpeed) < 0.035) carSpeed = 0;
  if (carSpeed !== 0) {
    car.position.x -= Math.sin(car.rotation.y) * carSpeed * dt;
    car.position.z -= Math.cos(car.rotation.y) * carSpeed * dt;
    if (galaxy === 'data') {
      if (Math.abs(car.position.x) > 15.7) car.position.x = Math.sign(car.position.x) * 15.7;
      if (car.position.z > 15.7) car.position.z = 15.7;
      if (car.position.z < -18.8) car.position.z = -18.8;
    } else {
      const base = galaxy === 'studio' ? -180 : -420;
      const dz = car.position.z - base;
      if (Math.abs(car.position.x) > 23.7) car.position.x = Math.sign(car.position.x) * 23.7;
      if (Math.abs(dz) > 39.5) car.position.z = base + Math.sign(dz) * 39.5;
      if (car.position.z > base - 0.2) car.position.z = base - 0.2;
    }
    wheels.forEach(wheel => { wheel.rotation.x -= carSpeed * dt / WHEEL_R; });
  }

  // Portal entre Experiencia y Estudios.
  if (portalCooldown === 0 && galaxy === 'data' && car.position.z <= -18 && Math.abs(car.position.x) < 2.35) {
    travelToGalaxy('studio', STUDIO_SPAWN); portalCooldown = 1.2;
  } else if (portalCooldown === 0 && galaxy === 'data' && car.position.z <= -18 && Math.abs(car.position.x + 10) < 2.35) {
    travelToGalaxy('certs', CERTS_SPAWN); portalCooldown = 1.2;
  } else if (portalCooldown === 0 && galaxy === 'studio' && car.position.z >= -180.2 && Math.abs(car.position.x) < 2.6) {
    travelToGalaxy('data', DATA_SPAWN); portalCooldown = 1.2;
  } else if (portalCooldown === 0 && galaxy === 'certs' && car.position.z >= -420.2 && Math.abs(car.position.x) < 2.6) {
    travelToGalaxy('data', DATA_FROM_CERTS); portalCooldown = 1.2;
  }

  const narrow = isNarrow();
  const behind = new THREE.Vector3(Math.sin(car.rotation.y), 0, Math.cos(car.rotation.y));
  const desiredCamera = car.position.clone().addScaledVector(behind, narrow ? 15 : 11.5).add(new THREE.Vector3(0, (narrow ? 15 : 11.5) + (galaxy !== 'data' ? 1.5 : 0), 0));
  camera.position.lerp(desiredCamera, reduceMotion.matches ? 1 : 0.12);
  camera.lookAt(car.position.x - Math.sin(car.rotation.y) * 5, 0.5, car.position.z - Math.cos(car.rotation.y) * 5);
  studioObjects.forEach(item => { if (item.spin) item.object.rotation.y += item.spin * dt; if (item.float) item.object.position.y += Math.sin(t * 1.3 + (item.phase || 0)) * item.float * dt; });
  portalFrame.rotation.y = Math.sin(t * 0.6) * 0.08; portalRing.rotation.z = t * 0.32; portalField.material.opacity = 0.38 + Math.sin(t * 2.1) * 0.12; portalRunes.forEach((rune, i) => { rune.material.opacity = 0.55 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3 + i)); });

  // Paneles por proximidad.
  const nearest = allStops.filter(s => s.galaxy === galaxy)
    .map(s => ({ s, d: Math.hypot(s.position[0] - car.position.x, s.position[1] - car.position.z) }))
    .sort((a, b) => a.d - b.d)[0];
  if (autoRoute.length) {
    // Viajando: no abrimos paneles de paso.
  } else if (nearest && nearest.d < nearest.s.radius && heroEl?.classList.contains('is-exploring')) {   // tras "Salir" no se reabre sola
    if (nearest.s.id !== currentStopId) showStop(nearest.s);
    routeTarget = null;
  } else {
    if (currentStopId) {
      const current = stopById[currentStopId];
      if (current.galaxy !== galaxy || Math.hypot(current.position[0] - car.position.x, current.position[1] - car.position.z) > current.radius + 6) hidePanel();
    }
    if (!currentStopId && heroEl?.classList.contains('is-exploring') && nearest) {
      const dx = nearest.s.position[0] - car.position.x, dz = nearest.s.position[1] - car.position.z;
      const bearing = wrapAngle(Math.atan2(-dx, -dz) - car.rotation.y);
      const arrow = arrows[(Math.round(-bearing / (Math.PI / 4)) + 8) % 8];
      setStatus(`Parada más cercana: ${nearest.s.short} ${arrow}` + (galaxy !== 'data' ? ' · La puerta detrás de ti vuelve a Experiencia' : ''));
    }
  }
  if (autoTour && !autoPaused && currentStopId && !autoRoute.length && !faceTarget) {
    dwell += dt;
    if (autoProgress) autoProgress.style.transform = `scaleX(${Math.min(1, dwell / dwellTotal)})`;
    if (dwell >= dwellTotal) {
      if (tourIndex < tour.length - 1) goToStop(tour[tourIndex + 1]);
      else stopAuto();
    }
  }
  worldTick.forEach(f => f(t, dt, car.position));
  renderer.render(scene, camera);
};
// El mundo solo se dibuja mientras está a la vista: al bajar al resumen se detiene y no gasta batería.
let looping = false;
const setLooping = on => { if (on === looping) return; looping = on; if (on) previousTime = (performance.now() - startTime) / 1000; renderer.setAnimationLoop(on ? frame : null); };
new IntersectionObserver(([entry]) => setLooping(entry.isIntersecting)).observe(host);
setLooping(true);
if (loader) loader.hidden = true;
document.body.classList.add('world-ready');
window.worldReady?.();

