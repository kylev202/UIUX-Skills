// Sill: letters the colour of the wall, readable only where a real light rakes across them.
import * as T from 'three';
import { createStage, clamp, mix, ease } from 'stage';
import glb from './model.glb';

const $ = (s) => document.querySelector(s), root = document.documentElement, STEP = 11;
const r = [.36, .06, .98, .94], n = [.02, .09, .98, .58], base = { az: 0, el: 1, d: 17, box: [8.4, 7], r, n };
const poses = {
  night: { ...base, az: -7, t: [0, .9, .6] }, read: { ...base, az: 8, el: 3, t: [0, .9, .6] },
  work: { ...base, az: -10, el: 4, t: [STEP, .9, .6] }, rest: { ...base, az: 12, el: 2, t: [STEP * 2, .9, .6] },
  morning: { ...base, az: -5, el: 3, d: 60, r: [.41, .06, .98, .94], box: [29.5, 9], t: [STEP, .9, .6] },
};
const K = { read: ['#ffe2c0', .60], work: ['#eaf1ff', .74], rest: ['#ff9a45', .56] };   // light colour, cone half-angle
const P = (color, metalness, roughness, o) => new T.MeshPhysicalMaterial({ color, metalness, roughness, ...o });
const materials = { wall: P('#90565b', 0, .93), enamel: P('#8fc3de', 0, .3, { clearcoat: .6, side: T.DoubleSide }), inner: P('#fff4e4', 0, .6, { side: T.DoubleSide, emissive: '#fff', emissiveIntensity: 0 }), brass: P('#c9963f', 1, .28), glass: P('#fff', 0, .4, { emissive: '#fff', emissiveIntensity: 0 }) };
const want0 = { on: [0, 7], dim: [.7, 12], px: [0, 5], py: [0, 5] };
let spot, bounce, cone, aim, moon, sun, sky, touched = false;

function setup({ scene, parts, gl }) {
  scene.background = new T.Color('#0e0408');
  const wall = new T.Mesh(new T.PlaneGeometry(120, 120), materials.wall); wall.receiveShadow = true; wall.position.x = STEP; scene.add(wall);
  // hand-trowelled plaster: soft noise used only as a bump, so a raking light finds it
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1500; i++) { const X = rnd() * 512, Y = rnd() * 512, w = 12 + rnd() * 60, a = rnd() * 3.14; x.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},.05)`; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { x.beginPath(); x.ellipse(X + ox, Y + oy, w, w * .22, a, 0, 7); x.fill(); } }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(21, 21); tex.anisotropy = 4;
  wall.material = materials.wall.clone(); wall.material.bumpMap = tex; wall.material.bumpScale = 2.2;
  // reflections for the metal and enamel
  const env = new T.Scene(); for (const [p, w, h, e, k] of [[[-6, 6, 8], 6, 3, 3, '#ffdcc0'], [[8, 2, 6], 1.5, 8, 2.4, '#a8c4ff'], [[0, -6, 4], 9, 2, .7, '#ff9c7a']]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k).multiplyScalar(e), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); }
  const tx = new T.PMREMGenerator(gl).fromScene(env, .04).texture; for (const m of ['enamel', 'brass', 'inner']) { materials[m].envMap = tx; materials[m].envMapIntensity = .5; }
  moon = new T.DirectionalLight('#7d92d8', .5); moon.position.set(-12, 8, 3.2); scene.add(moon);
  sun = new T.DirectionalLight('#fff0d8', 0); sun.position.set(STEP - 14, 16, 9); sun.target.position.set(STEP, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 9, bottom: -9, near: 1, far: 50 }); sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  sky = new T.HemisphereLight('#fff6ec', '#e8a58f', 0); scene.add(sky);
  spot = new T.SpotLight('#fff', 0, 26, .6, .55, 1.1); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.camera.near = .75; spot.shadow.radius = 3; spot.shadow.bias = -.0008; spot.shadow.normalBias = .02;
  aim = new T.Object3D(); aim.position.set(0, -10, 0); spot.position.set(0, -.15, 0); spot.target = aim; parts.head.add(spot, aim);
  bounce = new T.PointLight('#ff9d80', 0, 16, 1.6); scene.add(bounce);
  cone = new T.Mesh(new T.CylinderGeometry(.68, 3.1, 4.4, 64, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color() }, o: { value: 0 } },
    vertexShader: 'varying float h;varying vec3 nn,v;void main(){h=uv.y;nn=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying float h;varying vec3 nn,v;uniform vec3 c;uniform float o;void main(){float f=abs(dot(normalize(nn),normalize(v)));gl_FragColor=vec4(c*o*f*f*h*h,1.);}' }));
  cone.position.y = -2.95; parts.head.add(cone);
}
const col = new T.Color(), tmp = new T.Color(), at3 = new T.Vector3();
function frame(st) {
  const { parts, now, at } = st, go = st.at('morning'), m = ease(clamp(go * 2.6)), day = go > .45, w = { read: st.at('night') + st.at('read'), work: st.at('work'), rest: st.at('rest') + st.at('morning') };
  // the lamp slides ahead of the camera, tilts into the move and settles late
  const x = STEP * (w.work + 2 * w.rest), lead = (w.read * w.work + w.work * w.rest) * .9;
  parts.carriage.position.x = x;
  parts.head.rotation.set(mix(-.62, -1.62, m) * -1 + now.py * .22 * (1 - m), 0, lead * 1.1 + now.px * .5 * (1 - m));
  let half = 0; col.setRGB(0, 0, 0); for (const k in K) { col.add(tmp.set(K[k][0]).multiplyScalar(w[k])); half += K[k][1] * w[k]; }
  const dim = mix(1, mix(.06, 1.2, now.dim), st.at('rest')), on = day ? 0 : now.on * dim;
  moon.intensity = day ? 0 : mix(.5, 1.3, st.at('night') * (1 - now.on)); sun.intensity = day ? 5.2 : 0; sun.visible = day; sky.intensity = day ? 2.4 : 0;
  spot.color.copy(col); spot.angle = clamp(half, .2, 1.2); spot.intensity = 78 * on * (1 - m * .6); bounce.color.copy(col).lerp(tmp.set('#c4566a'), .45); bounce.intensity = 7 * on; bounce.position.set(x, -.6, 2.6);
  for (const k of ['inner', 'glass']) { materials[k].emissive.copy(col); materials[k].emissiveIntensity = (k === 'glass' ? 6 : .9) * on; }
  cone.material.uniforms.c.value.copy(col); cone.material.uniforms.o.value = .17 * on * (1 - m); const s = Math.tan(half) / Math.tan(.6); cone.scale.set(s, 1, s);
  // morning: the lamp turns to face you and its light fills the page, then clears to daylight, when the whole wall can be read
  parts.head.getWorldPosition(at3); const p = st.project(at3), g = clamp((go - .12) / .32) ** 2.2, R = Math.hypot(st.width, st.height) * 1.05;
  $('#flood').style.clipPath = `circle(${g * R}px at ${p[0]}px ${p[1]}px)`; $('#flood').style.opacity = 1 - ease(clamp((go - .55) / .4)); root.classList.toggle('day', go > .4);
}
const label = (v) => { $('#switch').textContent = v ? 'Turn it off again' : 'Turn on the lamp'; $('#switch').setAttribute('aria-pressed', !!v); };

createStage({ canvas: $('#stage'), glb, materials, poses, values: want0, setup, frame, lockQuality: /[?&]q=1/.test(location.search) }).then((st) => {
  const power = () => { const on = st.want.pos > .55 || touched; st.want.on = +on; label(on); st.wake(); };
  $('#switch').onclick = () => { touched = !touched; power(); };
  $('#off').onclick = () => { touched = false; };
  $('#dim').oninput = (e) => { st.want.dim = e.target.value / 100; st.wake(); };
  addEventListener('scroll', power, { passive: true });
  addEventListener('pointermove', (e) => { if (st.still.matches || e.pointerType === 'touch') return; st.want.px = e.clientX / st.width - .5; st.want.py = e.clientY / st.height - .5; st.wake(); }, { passive: true });
  power();
}).catch((e) => { console.warn(e.message); root.classList.add('no3d'); });
