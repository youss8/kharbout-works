/* The room: a walkable developer's room for the Kharbout Works concept.
   The room's shell, desk and lighting are built here. Furniture and props load from
   models/ and the photographed materials from textures/; see models/CREDITS.txt. */
import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

/* Fonts first: the posters, book spines and whiteboard are drawn with them. */
await Promise.race([
  Promise.all(['700 40px "Bricolage Grotesque"', '600 20px "Atkinson Hyperlegible Next"', '500 20px "Geist Mono"'].map((f) => document.fonts.load(f).catch(() => {}))),
  new Promise((r) => setTimeout(r, 2500)),
]);

/* ================= Renderer and film pipeline ================= */
const canvas = $('#gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch {
  $('#load').textContent = 'This browser cannot draw the room. The plain site has everything.';
  throw new Error('WebGL unavailable');
}
let pixelRatio = Math.min(devicePixelRatio, 1.5);
renderer.setPixelRatio(pixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
const fx = new THREE.Scene(); /* light beams, dust and steam: drawn after the room, never shaded */
const cssScene = new THREE.Scene();
scene.background = new THREE.Color(0x05080c);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 40);
camera.rotation.order = 'YXZ';
const cssRenderer = new CSS3DRenderer({ element: $('#css3d') });

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, 4, 4);
ao.updateGtaoMaterial({ radius: 0.42, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 10 });
ao.blendIntensity = 1;
composer.addPass(ao);
const fxPass = new RenderPass(fx, camera); fxPass.clear = false; fxPass.clearDepth = false; composer.addPass(fxPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.75, 1.05); composer.addPass(bloom);
composer.addPass(new OutputPass());
const film = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: 0.035 }, vig: { value: 0.42 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, grain, vig; varying vec2 vUv;
    float rnd(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5; float r2 = dot(d, d); vec2 off = d * r2 * 0.010;
      vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      c *= 1.0 - vig * smoothstep(0.12, 0.62, r2);
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(c, c * vec3(1.03, 1.0, 0.95), smoothstep(0.35, 1.0, l));   /* warm highlights */
      c = mix(c, c * vec3(0.94, 1.0, 1.06), 1.0 - smoothstep(0.0, 0.35, l)); /* cool shadows */
      c += (rnd(vUv * vec2(1733.0, 977.0) + fract(time) * 61.0) - 0.5) * grain;
      gl_FragColor = vec4(c, 1.0);
    }`,
});
composer.addPass(film);

/* ================= Helpers ================= */
let seed = 11;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const tex = (w, h, draw, repeat) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
};
/* A relief map made from a colour map: darker lines sit lower. */
const bumpOf = (src, contrast = 1.7) => {
  const t = tex(src.image.width, src.image.height, (g) => { g.filter = `grayscale(1) contrast(${contrast})`; g.drawImage(src.image, 0, 0); });
  t.colorSpace = THREE.NoColorSpace; t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.repeat.copy(src.repeat); return t;
};
const noiseTex = (size, repeat, lo = 110, hi = 150) => {
  const t = tex(size, size, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = lo + rnd() * (hi - lo); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, repeat);
  t.colorSpace = THREE.NoColorSpace; return t;
};
const std = (o) => new THREE.MeshStandardMaterial(o);
const lit = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
const rbox = (w, h, d, mat, x, y, z, r = 0.008, parent = scene) => {
  const m = lit(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.0005, Math.min(r, Math.min(w, h, d) / 2 - 0.0005))), mat));
  m.position.set(x, y, z); parent.add(m); return m;
};
const cyl = (rt, rb, h, mat, x, y, z, parent = scene, seg = 40) => {
  const m = lit(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat));
  m.position.set(x, y, z); parent.add(m); return m;
};
const stick = (a, b, r, mat, parent = scene) => {
  const d = b.clone().sub(a);
  const m = lit(new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 16), mat));
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  parent.add(m); return m;
};
const plane = (w, h, mat, x, y, z, ry = 0, rx = 0, parent = scene) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; parent.add(m); return m;
};
const glowMat = (hex, k = 3) => { const m = new THREE.MeshBasicMaterial({ color: hex }); m.color.multiplyScalar(k); return m; };
const DISPLAY = '"Bricolage Grotesque", sans-serif', BODY = '"Atkinson Hyperlegible Next", sans-serif', MONO = '"Geist Mono", monospace';
const HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
const C = { ink: '#12304F', paper: '#F4F1EA', signal: '#E8590C', steel: '#5F7C9C', green: '#0B7A55', plum: '#7E3A96', amber: '#9A7400' };

/* Small animations: each runs for a duration and reports progress 0 to 1. */
const anims = [];
const animate = (dur, fn, done) => { if (reduced) { fn(1); done?.(); return; } anims.push({ t: 0, dur, fn, done }); };
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
let shadowsDirty = true;
/* Hand-built stand-ins are kept in groups, so each can step aside when its real model arrives. */
const old = {}, loaded = {};
const capture = (fn) => { const n = scene.children.length; fn(); const g = new THREE.Group(); scene.children.slice(n).forEach((c) => g.add(c)); scene.add(g); return g; };

/* ================= Textures ================= */
const grain = (g, x, y, w, h, n, dark, alpha) => {
  for (let i = 0; i < n; i++) {
    const yy = y + rnd() * h, ph = rnd() * 9;
    g.strokeStyle = `rgba(${dark},${alpha * (0.4 + rnd())})`; g.lineWidth = 0.5 + rnd() * 1.4;
    g.beginPath(); g.moveTo(x, yy);
    for (let px = x; px <= x + w; px += 32) g.lineTo(px, yy + Math.sin(px * 0.012 + ph) * 2.4);
    g.stroke();
  }
};
const floorTex = tex(2048, 2048, (g, w, h) => {
  const rows = 14, rh = h / rows, tones = ['#9c7850', '#96724b', '#a27d55', '#8f6c46', '#9a764f', '#a58158', '#8a6842'];
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 500;
    while (x < w) {
      const len = 520 + rnd() * 640;
      g.fillStyle = tones[Math.floor(rnd() * tones.length)]; g.fillRect(x, r * rh, len, rh);
      grain(g, x, r * rh, len, rh, 34, '60,38,16', 0.1);
      if (rnd() > 0.6) { const kx = x + rnd() * len, ky = r * rh + rh * (0.25 + rnd() * 0.5); g.fillStyle = 'rgba(52,32,14,.35)'; g.beginPath(); g.ellipse(kx, ky, 10 + rnd() * 10, 5 + rnd() * 4, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(28,16,6,.75)'; g.fillRect(x + len - 2, r * rh, 3, rh);
      x += len;
    }
    g.fillStyle = 'rgba(28,16,6,.7)'; g.fillRect(0, r * rh, w, 2.5);
  }
}, [2.2, 1.85]);
const walnutTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#573a25'; g.fillRect(0, 0, w, h);
  grain(g, 0, 0, w, h, 170, '28,14,5', 0.24); grain(g, 0, 0, w, h, 80, '150,104,62', 0.13);
});
const rugTex = tex(1024, 700, (g, w, h) => {
  g.fillStyle = '#1a3350'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60000; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${rnd() * 0.09})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  g.strokeStyle = '#e4dccb'; g.lineWidth = 10; g.strokeRect(46, 46, w - 92, h - 92);
  g.lineWidth = 3; g.strokeRect(70, 70, w - 140, h - 140);
  g.strokeStyle = C.signal; g.lineWidth = 4; g.strokeRect(84, 84, w - 168, h - 168);
});
const skyTex = (night) => tex(1024, 640, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (night) { gr.addColorStop(0, '#060b15'); gr.addColorStop(1, '#17263f'); } else { gr.addColorStop(0, '#6ea4d8'); gr.addColorStop(0.6, '#f0d2a8'); gr.addColorStop(1, '#ffe2b4'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let layer = 0; layer < 2; layer++) {
    let x = -20;
    while (x < w) {
      const bw = 50 + rnd() * 90, bh = 110 + rnd() * (layer ? 150 : 240);
      g.fillStyle = night ? (layer ? '#0b1422' : '#101c30') : (layer ? '#8d9db0' : '#c9b9a4');
      g.fillRect(x, h - bh, bw, bh);
      for (let wy = h - bh + 12; wy < h - 10; wy += 18) for (let wx = x + 8; wx < x + bw - 8; wx += 14) {
        if (night ? rnd() > 0.7 : rnd() > 0.5) { g.fillStyle = night ? '#ffd58a' : 'rgba(255,240,210,.4)'; g.fillRect(wx, wy, 7, 9); }
      }
      x += bw + rnd() * 16;
    }
  }
});
const CODE = {
  'ApproveLeaveRequest.php': [`<?php

namespace App\\Actions;

final class ApproveLeaveRequest
{
    public function handle(
        Reviewer $reviewer,
        LeaveRequest $leave,
        int $seenVersion,
        string $key,
    ): LeaveRequest {
        return DB::transaction(function ()
            use ($reviewer, $leave,
                 $seenVersion, $key) {

            // one key, one answer
            Idempotency::reserve($key);

            $updated = LeaveRequest::query()
                ->whereKey($leave->id)
                ->where('version', $seenVersion)
                ->update([
                    'status' => 'approved',
                    'version' => $seenVersion + 1,
                ]);

            // the loser gets a clear 409
            if ($updated === 0) {
                throw new StaleVersion($leave);
            }

            AuditEvent::record(
                $reviewer, $leave, 'approved',
            );

            return $leave->refresh();
        });
    }
}`, 'Laravel · action'],
  'ApprovalRaceTest.php': [`<?php

it('saves one approval when two race',
    function () {
        $leave = LeaveRequest::factory()
            ->inReview()
            ->create();

        $a = approveAs('A', $leave, version: 1);
        $b = approveAs('B', $leave, version: 1);

        expect($a->status())->toBe(200)
            ->and($b->status())->toBe(409)
            ->and($b->json('error'))
            ->toBe('stale_version');

        expect($leave->refresh()->version)
            ->toBe(2);

        // one winner, one audit event
        expect(AuditEvent::count())->toBe(1);
    });

it('answers a retry with the stored reply',
    function () {
        $leave = LeaveRequest::factory()
            ->inReview()
            ->create();

        $first = approveAs('A', $leave,
            version: 1, key: 'abc');
        $again = approveAs('A', $leave,
            version: 1, key: 'abc');

        expect($again->json())
            ->toEqual($first->json());

        expect(AuditEvent::count())->toBe(1);
    });`, 'Pest · test'],
  'LeaveQuote.php': [`<?php

namespace App\\Livewire;

final class LeaveQuote extends Component
{
    public string $from = '';

    public string $to = '';

    public string $type = 'annual';

    // the same engine prices the preview,
    // the validation and the deduction
    #[Computed]
    public function quote(): Quote
    {
        return app(QuoteLeave::class)->handle(
            employee: auth()->user(),
            from: $this->from,
            to: $this->to,
            type: $this->type,
        );
    }

    public function submit(): void
    {
        $this->validate();

        LeaveRequest::open(
            auth()->user(),
            $this->quote,
        );

        $this->dispatch('leave-requested');
    }

    public function render(): View
    {
        return view('livewire.leave-quote');
    }
}`, 'Livewire · component'],
};
const codeTex = (name) => tex(660, 1160, (g, w, h) => {
  const [text, kind] = CODE[name];
  g.fillStyle = '#0c1420'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#16273a'; g.fillRect(0, 0, w, 44);
  g.font = `500 17px ${MONO}`; const tabW = g.measureText(name).width + 40;
  g.fillStyle = '#0c1420'; g.fillRect(0, 0, tabW, 44);
  g.fillStyle = '#a8b3c2'; g.fillText(name, 18, 28);
  g.fillStyle = C.signal; g.fillRect(0, 42, tabW, 2);
  const rules = [[/^\/\/.*/, '#7d8b9c'], [/^'[^']*'/, '#3dd69a'], [/^\$\w+/, '#8fb4e6'], [/^(?:public|function|final|class|namespace|return|use|new|if|throw|int|string|void|extends|it|expect)\b/, '#ff9457'], [/^(?:->|::)\w+/, '#e6b93d'], [/^#\[\w+\]/, '#d39bf0'], [/^[A-Z]\w+/, '#d39bf0']];
  text.split('\n').forEach((ln, i) => {
    const y = 78 + i * 25.5;
    g.fillStyle = '#3a4f66'; g.textAlign = 'right'; g.fillText(String(i + 1), 44, y); g.textAlign = 'left';
    let x = 62, rest = ln;
    while (rest.length) {
      let hit = null;
      for (const [re, col] of rules) { const m = rest.match(re); if (m) { hit = [m[0], col]; break; } }
      if (!hit) { const m = rest.match(/^(\s+|[a-z_]+|.)/); hit = [m[0], '#eef1f4']; }
      g.fillStyle = hit[1]; g.fillText(hit[0], x, y);
      x += g.measureText(hit[0]).width; rest = rest.slice(hit[0].length);
    }
  });
  g.fillStyle = '#16273a'; g.fillRect(0, h - 34, w, 34);
  g.fillStyle = '#3dd69a'; g.fillText('● ' + kind, 18, h - 11); g.fillStyle = '#a8b3c2'; g.textAlign = 'right'; g.fillText('PHP 8.4', w - 18, h - 11); g.textAlign = 'left';
});
const posterTex = tex(1000, 700, (g, w, h) => {
  g.fillStyle = C.paper; g.fillRect(0, 0, w, h);
  g.fillStyle = C.ink; g.font = `500 22px ${MONO}`; g.fillText('T H E   S T A C K', 60, 84);
  g.fillStyle = C.signal; g.fillRect(60, 104, 64, 4);
  [['T', 'Tailwind CSS'], ['A', 'Alpine.js'], ['L', 'Laravel'], ['L', 'Livewire']].forEach(([l, n], i) => {
    const x = 60 + i * 225;
    g.fillStyle = C.ink; g.beginPath(); g.roundRect(x, 150, 205, 360, 18); g.fill();
    g.fillStyle = C.paper; g.font = `700 250px ${DISPLAY}`; g.textAlign = 'center'; g.fillText(l, x + 102, 420);
    g.fillStyle = C.ink; g.font = `600 28px ${BODY}`; g.fillText(n, x + 102, 566); g.textAlign = 'left';
  });
  g.fillStyle = '#52667C'; g.font = `400 22px ${BODY}`; g.fillText('One stack, from the data model to the interface.', 60, 640);
});
const boardTex = tex(1300, 900, (g, w, h) => {
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h);
  g.fillStyle = C.ink; g.font = `700 62px ${HAND}`; g.fillText('How I work', 60, 100);
  g.strokeStyle = C.signal; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 122); g.quadraticCurveTo(230, 138, 410, 118); g.stroke();
  const node = (x, y, t, col) => { g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.roundRect(x, y, 190, 74, 14); g.stroke(); g.fillStyle = col; g.font = `700 30px ${HAND}`; g.textAlign = 'center'; g.fillText(t, x + 95, y + 48); g.textAlign = 'left'; };
  const arrow = (x1, y1, x2, y2, col) => { g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 18 * Math.cos(a - 0.45), y2 - 18 * Math.sin(a - 0.45)); g.moveTo(x2, y2); g.lineTo(x2 - 18 * Math.cos(a + 0.45), y2 - 18 * Math.sin(a + 0.45)); g.stroke(); };
  node(60, 190, 'Draft', C.ink); arrow(256, 227, 316, 227, C.ink); node(322, 190, 'In review', C.signal); arrow(518, 227, 578, 227, C.ink); node(584, 190, 'Approved', C.green);
  g.strokeStyle = '#B3123A'; g.lineWidth = 4; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(150, 270); g.quadraticCurveTo(410, 370, 680, 270); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#B3123A'; g.font = `700 28px ${HAND}`; g.fillText('Draft → Approved: blocked, with the reason', 150, 380);
  g.fillStyle = C.ink; g.font = `700 30px ${HAND}`; g.fillText('two reviewers, one winner', 850, 200);
  g.font = `700 26px ${HAND}`; g.fillStyle = C.green; g.fillText('A → 200 OK', 860, 250); g.fillStyle = '#B3123A'; g.fillText('B → 409 Conflict', 860, 292);
  g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(830, 150, 410, 170);
  ['Answer once, then make it reusable', 'Production data stays in production', 'History is documentation', 'Streams that never collide', 'AI with tests and a human on every merge', 'Old and new side by side until the numbers match'].forEach((t, i) => {
    const x = 60 + (i % 2) * 620, y = 500 + Math.floor(i / 2) * 120;
    g.fillStyle = C.signal; g.font = `700 44px ${HAND}`; g.fillText(String(i + 1), x, y);
    g.fillStyle = C.ink; g.font = `700 29px ${HAND}`;
    let line = '', ly = y - 8;
    t.split(' ').forEach((wd) => { if (g.measureText(line + wd).width > 500) { g.fillText(line, x + 50, ly); line = ''; ly += 38; } line += wd + ' '; });
    g.fillText(line, x + 50, ly);
  });
});
const corkTex = tex(840, 630, (g, w, h) => {
  g.fillStyle = '#b98d5e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '90,60,30' : '230,190,140'},${rnd() * 0.35})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  g.save(); g.translate(70, 50); g.rotate(-0.025);
  g.fillStyle = '#fdfcf9'; g.fillRect(0, 0, 400, 520);
  g.fillStyle = C.ink; g.font = `700 40px ${DISPLAY}`; g.fillText('Youssef Kharbout', 30, 68);
  g.font = `500 15px ${MONO}`; g.fillStyle = '#52667C'; g.fillText('TALL STACK DEVELOPER · CV', 30, 96);
  g.fillStyle = C.signal; g.fillRect(30, 112, 40, 3);
  [['Experience', 5], ['Education', 2], ['Languages', 3]].reduce((y, [t, n]) => {
    g.fillStyle = C.ink; g.font = `700 19px ${BODY}`; g.fillText(t, 30, y);
    for (let i = 0; i < n; i++) { g.fillStyle = '#d5dae0'; g.fillRect(30, y + 16 + i * 20, 240 + rnd() * 100, 8); }
    return y + 44 + n * 20;
  }, 156);
  g.fillStyle = C.signal; g.beginPath(); g.arc(200, 14, 9, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(520, 90); g.rotate(0.06);
  g.fillStyle = '#FFD9BF'; g.fillRect(0, 0, 250, 230);
  g.fillStyle = C.ink; g.font = `700 34px ${HAND}`; g.fillText('Remote', 28, 80); g.fillText('from', 28, 126); g.fillText('Feb 2027', 28, 172);
  g.beginPath(); g.arc(125, 16, 9, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(540, 380); g.rotate(-0.04);
  g.fillStyle = '#fdfcf9'; g.fillRect(0, 0, 230, 170);
  g.fillStyle = C.ink; g.font = `700 24px ${BODY}`; g.fillText('English · Deutsch', 20, 60); g.font = `400 20px ${BODY}`; g.fillStyle = '#52667C'; g.fillText('Both as PDF', 20, 96);
  g.fillStyle = C.green; g.beginPath(); g.arc(115, 14, 9, 0, 7); g.fill(); g.restore();
});
const spineTex = (text, bg, fg) => tex(96, 512, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.fillRect(0, 34, w, 4); g.fillRect(0, h - 38, w, 4);
  g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2);
  g.font = `700 34px ${DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2);
});
const beamTex = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,214,160,${0.1 + rnd() * 0.4})`; g.fillRect(rnd() * w, 0, 2 + rnd() * 14, h); }
  const fade = g.createLinearGradient(0, 0, 0, h); fade.addColorStop(0, 'rgba(0,0,0,0.1)'); fade.addColorStop(0.55, 'rgba(0,0,0,0.55)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = fade; g.fillRect(0, 0, w, h);
  const side = g.createLinearGradient(0, 0, w, 0); side.addColorStop(0, '#000'); side.addColorStop(0.12, 'rgba(0,0,0,0)'); side.addColorStop(0.88, 'rgba(0,0,0,0)'); side.addColorStop(1, '#000');
  g.fillStyle = side; g.fillRect(0, 0, w, h);
});
const dotTex = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, '#000'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const clockTex = tex(512, 512, (g) => {
  g.fillStyle = '#f6f3ec'; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0; g.strokeStyle = C.ink; g.lineWidth = big ? 9 : 3; g.beginPath(); g.moveTo(256 + Math.sin(a) * (big ? 196 : 214), 256 - Math.cos(a) * (big ? 196 : 214)); g.lineTo(256 + Math.sin(a) * 232, 256 - Math.cos(a) * 232); g.stroke(); }
});

/* ================= Materials ================= */
const plaster = noiseTex(256, [10, 5]);
const weave = noiseTex(128, [14, 14], 60, 200);
const floorBump = bumpOf(floorTex);
const M = {
  wall: std({ color: 0xd6d0c2, roughness: 0.93, bumpMap: plaster, bumpScale: 0.35 }),
  accent: std({ color: 0x132638, roughness: 0.9, bumpMap: plaster, bumpScale: 0.35 }),
  ceiling: std({ color: 0xeeebe3, roughness: 0.96 }),
  floor: std({ map: floorTex, bumpMap: floorBump, bumpScale: 1.4, roughnessMap: floorBump, roughness: 0.5, color: 0xd8cfc2 }),
  trim: std({ color: 0xeeeae0, roughness: 0.55 }),
  walnut: std({ map: walnutTex, bumpMap: bumpOf(walnutTex, 1.4), bumpScale: 0.5, roughness: 0.4 }),
  steel: std({ color: 0x191c21, roughness: 0.42, metalness: 0.85 }),
  alu: std({ color: 0xb4b9c1, roughness: 0.3, metalness: 0.95 }),
  plastic: std({ color: 0x0e1115, roughness: 0.46, metalness: 0.15 }),
  gloss: new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.06, metalness: 0.3, clearcoat: 1 }),
  felt: std({ color: 0x1c242d, roughness: 1, bumpMap: weave, bumpScale: 0.4 }),
  fabric: std({ color: 0x212c39, roughness: 0.95, bumpMap: weave, bumpScale: 0.8 }),
  leather: std({ color: 0x8f4f25, roughness: 0.5, bumpMap: plaster, bumpScale: 0.25 }),
  linen: std({ color: 0xd9d1c0, roughness: 1, bumpMap: weave, bumpScale: 0.5, side: THREE.DoubleSide }),
  ceramic: std({ color: 0xe8590c, roughness: 0.16 }),
  white: std({ color: 0xece8de, roughness: 0.45 }),
  leaf: std({ color: 0x2c6a44, roughness: 0.5 }),
  clay: std({ color: 0xd3ccbd, roughness: 0.8 }),
  rug: std({ map: rugTex, roughness: 1, bumpMap: weave, bumpScale: 1.2 }),
  led: glowMat(0xff6a1f, 4),
  bulb: glowMat(0xffd9a8, 5),
};

/* Photographed materials (Poly Haven, CC0) replace the drawn floor, plaster and walnut once they load. */
const TL = new THREE.TextureLoader();
const photo = (file, rx, ry, srgb) => { const t = TL.load('textures/' + file, () => { shadowsDirty = true; bakeSoon(900); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
Object.assign(M.floor, { map: photo('herringbone_parquet_Diffuse.jpg', 3, 2.5, true), normalMap: photo('herringbone_parquet_nor_gl.jpg', 3, 2.5), roughnessMap: photo('herringbone_parquet_Rough.jpg', 3, 2.5), bumpMap: null, roughness: 0.72 });
M.floor.color.set(0xf2ebe2); M.floor.normalScale.set(0.8, 0.8);
{ const n = photo('plastered_wall_04_nor_gl.jpg', 3, 1.5), r = photo('plastered_wall_04_Rough.jpg', 3, 1.5);
  [M.wall, M.accent, M.ceiling].forEach((m) => { Object.assign(m, { normalMap: n, roughnessMap: r, bumpMap: null, roughness: 1 }); m.normalScale.set(0.7, 0.7); }); }
Object.assign(M.walnut, { map: photo('natural_walnut_veneer_Diffuse.jpg', 1, 1, true), normalMap: photo('natural_walnut_veneer_nor_gl.jpg', 1, 1), roughnessMap: photo('natural_walnut_veneer_Rough.jpg', 1, 1), bumpMap: null, roughness: 0.85 });
M.walnut.color.set(0xb9a48f);

/* ================= The room ================= */
const RW = 6, RD = 5, RH = 2.8;
plane(RW, RD, M.floor, 0, 0, 0, 0, -Math.PI / 2);
lit(plane(RW, RD, M.ceiling, 0, RH, 0, 0, Math.PI / 2), true, false);
plane(RW, RH, M.accent, 0, RH / 2, -RD / 2);
plane(RD, RH, M.wall, RW / 2, RH / 2, 0, -Math.PI / 2);
plane(RW, RH, M.wall, 0, RH / 2, RD / 2, Math.PI);
const LX = -RW / 2 - 0.06;
[[0.9, 0.45, 5, 0], [0.5, 2.55, 5, 0], [1.4, 1.6, 1.5, -1.75], [1.4, 1.6, 1.5, 1.75]].forEach(([h, y, d, z]) => {
  const m = lit(new THREE.Mesh(new THREE.BoxGeometry(0.12, h, d), M.wall)); m.position.set(LX, y, z); scene.add(m);
});
rbox(0.22, 0.04, 2.1, M.trim, -2.94, 0.9, 0, 0.008);
[0.9, 2.3].forEach((y) => rbox(0.08, 0.05, 2.04, M.trim, -3.04, y, 0, 0.004));
[-1, 0, 1].forEach((z) => rbox(0.08, 1.4, 0.05, M.trim, -3.04, 1.6, z, 0.004));
/* Blinds: thirty slats that turn together */
const slats = [];
for (let i = 0; i < 30; i++) { const s = rbox(0.045, 0.003, 1.96, M.trim, -2.985, 2.27 - i * 0.046, 0, 0.001); slats.push(s); }
let blindsOpen = true;
const tiltSlats = (a) => slats.forEach((s) => (s.rotation.z = a));
tiltSlats(0.2);
/* Curtains */
[-1.24, 1.24].forEach((z) => {
  const geo = new THREE.PlaneGeometry(0.46, 2.42, 28, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 46) * 0.024 + Math.sin(p.getX(i) * 17) * 0.01);
  geo.computeVertexNormals();
  const m = lit(new THREE.Mesh(geo, M.linen)); m.position.set(-2.9, 1.25, z); m.rotation.y = Math.PI / 2; scene.add(m);
});
stick(V(-2.9, 2.47, -1.55), V(-2.9, 2.47, 1.55), 0.012, M.steel);
const skyDay = skyTex(false), skyNight = skyTex(true);
const skyMat = new THREE.MeshBasicMaterial({ map: skyDay }); skyMat.color.setScalar(1.7);
const sky = plane(9, 5.6, skyMat, -5.2, 1.9, 0, Math.PI / 2); sky.receiveShadow = false;
/* The drawn skyline is the stand-in; a photographed panorama (Poly Haven, CC0) takes over when it loads. */
const view = {};
[['day', 'canary_wharf.jpg', 2.2], ['night', 'shanghai_bund.jpg', 0.6]].forEach(([k, file, turn]) => TL.load('textures/' + file, (t) => {
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; view[k] = { t, turn };
  setView(); bakeSoon(900);
}));
const setView = () => { const v = view[lookTo === LOOK.night ? 'night' : 'day']; sky.visible = !v; if (v) { scene.background = v.t; scene.backgroundRotation.y = v.turn; } };
/* Skirting, door, ceiling track */
rbox(RW, 0.08, 0.016, M.trim, 0, 0.04, -RD / 2 + 0.008, 0.003);
rbox(0.016, 0.08, RD, M.trim, RW / 2 - 0.008, 0.04, 0, 0.003);
rbox(RW, 0.08, 0.016, M.trim, 0, 0.04, RD / 2 - 0.008, 0.003);
rbox(1.0, 2.1, 0.03, M.trim, -1.7, 1.05, RD / 2 - 0.012, 0.004);
rbox(0.86, 1.98, 0.045, std({ color: 0xe6e1d5, roughness: 0.5 }), -1.7, 1.0, RD / 2 - 0.03, 0.006);
rbox(0.13, 0.02, 0.05, M.alu, -1.38, 1.02, RD / 2 - 0.08, 0.006);
rbox(1.7, 0.03, 0.045, M.steel, 0, RH - 0.016, -1.2, 0.004);
[-0.6, 0, 0.6].forEach((x) => { const c = cyl(0.045, 0.05, 0.13, M.steel, x, RH - 0.1, -1.2); c.rotation.x = -0.35; cyl(0.036, 0.036, 0.004, M.bulb, x, RH - 0.165, -1.222).rotation.x = -0.35; });
lit(plane(2.7, 1.8, M.rug, 0.05, 0.007, -0.75, 0, -Math.PI / 2), false, true);

/* Sockets, a light switch, a cable tray and the cables that every real desk trails */
{
  const hole = std({ color: 0x15171a, roughness: 0.6 }), cable = std({ color: 0x0c0d0f, roughness: 0.7 });
  [1.12, -2.3].forEach((x) => { rbox(0.086, 0.086, 0.008, M.trim, x, 0.3, -2.495, 0.004); [-0.012, 0.012].forEach((d) => (cyl(0.0035, 0.0035, 0.004, hole, x + d, 0.3, -2.49, scene, 10).rotation.x = Math.PI / 2)); });
  rbox(0.082, 0.12, 0.008, M.trim, -1.08, 1.12, 2.495, 0.004); rbox(0.03, 0.05, 0.008, std({ color: 0xdedad0, roughness: 0.4 }), -1.08, 1.12, 2.49, 0.003).rotation.x = 0.12;
  rbox(0.9, 0.05, 0.11, M.steel, 0, 0.6, -2.37, 0.006);
  const run = (pts, r = 0.0035) => { for (let i = 0; i < pts.length - 1; i++) stick(pts[i], pts[i + 1], r, cable); };
  run([V(0.42, 0.6, -2.4), V(0.7, 0.5, -2.44), V(0.95, 0.36, -2.47), V(1.1, 0.31, -2.485)], 0.004);
  run([V(0, 0.92, -2.335), V(0.01, 0.78, -2.4), V(0.02, 0.63, -2.4)]);
  run([V(-0.6, 0.9, -2.26), V(-0.55, 0.78, -2.4), V(-0.4, 0.63, -2.4)]);
  run([V(0.76, 0.8, -2.42), V(0.7, 0.72, -2.44), V(0.44, 0.63, -2.42)]);
}

/* ================= Desk ================= */
const DT = 0.76, DZ = -2.05;
rbox(1.84, 0.04, 0.82, M.walnut, 0, DT - 0.02, DZ, 0.012);
[-0.74, 0.74].forEach((x) => { rbox(0.07, 0.69, 0.07, M.steel, x, 0.37, DZ, 0.01); rbox(0.08, 0.026, 0.72, M.steel, x, 0.013, DZ, 0.008); });
rbox(1.44, 0.05, 0.03, M.steel, 0, 0.66, DZ - 0.22, 0.006);
rbox(0.92, 0.004, 0.38, M.felt, 0, DT + 0.002, -1.855, 0.0015);
/* Slatted wall panel behind the desk */
rbox(2.14, 1.78, 0.016, M.felt, 0, 1.63, -2.49, 0.003);
{
  const n = 43, im = lit(new THREE.InstancedMesh(new RoundedBoxGeometry(0.028, 1.76, 0.024, 2, 0.004), M.walnut, n)), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { o.position.set(-1.05 + i * 0.05, 1.63, -2.472); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  scene.add(im);
}

/* Main monitor. While you walk it shows a drawn copy of the desktop; when you sit, the real HTML takes its place. */
const SW = 0.76, SH = 0.4275, SC = V(0, 1.15, -2.2705);
rbox(0.776, 0.446, 0.012, M.plastic, 0, SC.y, -2.2776, 0.005);
rbox(0.52, 0.3, 0.036, M.plastic, 0, SC.y - 0.012, -2.3, 0.016);
rbox(0.1, 0.1, 0.03, M.steel, 0, SC.y - 0.03, -2.328, 0.006);
{ const neck = rbox(0.062, 0.36, 0.014, M.alu, 0, 0.955, -2.352, 0.005); neck.rotation.x = -0.06; }
rbox(0.25, 0.008, 0.2, M.alu, 0, DT + 0.004, -2.32, 0.004);
cyl(0.016, 0.016, 0.004, M.steel, 0, DT + 0.009, -2.37);
rbox(0.008, 0.002, 0.002, glowMat(0xffffff, 2), 0.36, SC.y - 0.2195, -2.2712, 0.0005).castShadow = false;
const screenCanvas = document.createElement('canvas'); screenCanvas.width = 1280; screenCanvas.height = 720;
const screenTexture = new THREE.CanvasTexture(screenCanvas); screenTexture.colorSpace = THREE.SRGBColorSpace; screenTexture.anisotropy = maxAniso;
/* Screens are unlit: a lit glass surface picks up a hot spot from the light that stands in for the screen's own glow. */
const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture }); screenMat.color.setScalar(1.05);
const screen = plane(SW, SH, screenMat, SC.x, SC.y, SC.z); screen.receiveShadow = false;
/* Second monitor, turned on end for code */
const side = new THREE.Group(); side.position.set(-0.67, 1.13, -2.2); side.rotation.y = 0.42; scene.add(side);
rbox(0.346, 0.596, 0.012, M.plastic, 0, 0, 0.006, 0.005, side);
rbox(0.22, 0.38, 0.034, M.plastic, 0, 0, -0.014, 0.014, side);
const codeNames = Object.keys(CODE), codeTexes = {};
const codeMat = new THREE.MeshBasicMaterial({ map: (codeTexes[codeNames[0]] = codeTex(codeNames[0])) }); codeMat.color.setScalar(1.25);
plane(0.33, 0.58, codeMat, 0, 0, 0.0132, 0, 0, side).receiveShadow = false;
rbox(0.04, 0.16, 0.03, M.alu, 0, -0.29, -0.03, 0.006, side);
rbox(0.2, 0.012, 0.16, M.alu, 0, -0.364, -0.02, 0.005, side);
/* PC tower */
{
  const pc = new THREE.Group(); pc.position.set(0.76, DT, -2.2); scene.add(pc);
  const W = 0.21, H = 0.44, D = 0.43, t = 0.008, board = std({ color: 0x0d1218, roughness: 0.55, metalness: 0.3 });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => cyl(0.012, 0.012, 0.012, M.steel, a * 0.08, 0.006, b * 0.17, pc, 16));
  rbox(W, t, D, M.plastic, 0, 0.016, 0, 0.003, pc);            /* floor */
  rbox(W, t, D, M.plastic, 0, H + 0.008, 0, 0.003, pc);        /* roof */
  rbox(t, H, D, M.plastic, W / 2 - t / 2, H / 2 + 0.012, 0, 0.003, pc);  /* far side */
  rbox(W, H, t, M.plastic, 0, H / 2 + 0.012, -D / 2 + t / 2, 0.003, pc); /* back */
  rbox(W, H, t, M.plastic, 0, H / 2 + 0.012, D / 2 - t / 2, 0.003, pc);  /* front */
  rbox(W - 0.012, 0.085, D - 0.02, M.plastic, 0, 0.062, 0, 0.004, pc);    /* power supply shroud */
  rbox(0.004, 0.31, 0.3, board, W / 2 - 0.014, 0.275, -0.035, 0.001, pc); /* motherboard */
  rbox(0.07, 0.085, 0.085, M.alu, W / 2 - 0.052, 0.335, -0.085, 0.006, pc); /* cooler */
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.004, 10, 40), M.led); r.position.set(W / 2 - 0.09, 0.335, -0.085); r.rotation.y = Math.PI / 2; pc.add(r); cyl(0.03, 0.03, 0.006, M.steel, W / 2 - 0.089, 0.335, -0.085, pc).rotation.z = Math.PI / 2; }
  for (let i = 0; i < 4; i++) { rbox(0.03, 0.115, 0.005, M.steel, W / 2 - 0.032, 0.335, 0.005 + i * 0.012, 0.001, pc); rbox(0.032, 0.007, 0.006, M.led, W / 2 - 0.05, 0.335 + 0.0, 0.005 + i * 0.012, 0.001, pc).castShadow = false; }
  rbox(0.115, 0.042, 0.27, M.plastic, W / 2 - 0.075, 0.2, -0.03, 0.006, pc); /* graphics card */
  rbox(0.003, 0.01, 0.23, M.led, W / 2 - 0.134, 0.2, -0.03, 0.001, pc).castShadow = false;
  [-0.1, 0.03].forEach((z) => cyl(0.04, 0.04, 0.004, M.steel, W / 2 - 0.075, 0.177, z, pc));
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.004, 10, 40), M.led); r.position.set(-0.01, 0.335, -D / 2 + 0.022); pc.add(r); }
  stick(V(W / 2 - 0.03, 0.11, 0.09), V(W / 2 - 0.05, 0.19, 0.11), 0.004, M.steel, pc); stick(V(W / 2 - 0.03, 0.11, 0.11), V(W / 2 - 0.03, 0.3, 0.07), 0.003, M.steel, pc);
  [0.1, 0.225, 0.35].forEach((y) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.005, 12, 48), M.led); r.position.set(0, y, D / 2 + 0.003); pc.add(r); cyl(0.04, 0.04, 0.004, M.steel, 0, y, D / 2 + 0.002, pc).rotation.x = Math.PI / 2; });
  [0.03, H].forEach((y) => (rbox(0.003, 0.006, D - 0.04, M.led, -W / 2 + 0.006, y, 0, 0.001, pc).castShadow = false));
  const glass = plane(D - 0.016, H - 0.004, new THREE.MeshPhysicalMaterial({ color: 0x0a0f15, transparent: true, opacity: 0.3, roughness: 0.03, clearcoat: 1, depthWrite: false }), -W / 2, H / 2 + 0.012, 0, -Math.PI / 2, 0, pc);
  glass.receiveShadow = false;
  rbox(0.004, 0.012, 0.012, M.steel, -W / 2 - 0.002, H * 0.5, D / 2 - 0.03, 0.002, pc);
}
/* Keyboard: each key is its own instance so it can be pressed */
old.kbBase = rbox(0.325, 0.018, 0.12, M.steel, 0, DT + 0.013, -1.84, 0.006);
const keyBase = [], keyObj = new THREE.Object3D();
const keys3d = lit(new THREE.InstancedMesh(new RoundedBoxGeometry(0.0185, 0.009, 0.0185, 2, 0.003), std({ roughness: 0.55 }), 70));
{
  const col = new THREE.Color(); let n = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
    if (r === 4 && c > 3 && c < 10) continue;
    keyBase.push(V((c - 6.5) * 0.0215, DT + 0.026, -1.84 + (r - 2) * 0.0215));
    keyObj.position.copy(keyBase[n]); keyObj.updateMatrix(); keys3d.setMatrixAt(n, keyObj.matrix);
    const accent = (r === 0 && c === 0) || (r === 2 && c === 13);
    keys3d.setColorAt(n, col.set(accent ? 0xe8590c : c === 0 || c === 13 || r === 4 ? 0x25384d : 0xe4decf)); n++;
  }
  keys3d.count = n; scene.add(keys3d);
  old.kbSpace = rbox(0.126, 0.009, 0.0185, std({ color: 0xe4decf, roughness: 0.55 }), 0.0107, DT + 0.026, -1.797, 0.003);
}
const tapKey = () => {
  const i = Math.floor(Math.random() * keyBase.length);
  const set = (dy) => { keyObj.position.copy(keyBase[i]); keyObj.position.y += dy; keyObj.updateMatrix(); keys3d.setMatrixAt(i, keyObj.matrix); keys3d.instanceMatrix.needsUpdate = true; };
  if (keys3d.visible) { set(-0.004); setTimeout(() => set(0), 90); }
  sfx('key');
};
/* Mouse, mug, notebook, highlighter, phone, headphones */
{ const m = (old.mouse = lit(new THREE.Mesh(new THREE.SphereGeometry(0.03, 32, 20), M.plastic))); m.scale.set(1, 0.6, 1.75); m.position.set(0.3, DT + 0.016, -1.84); scene.add(m); }
const MUG = V(-0.36, DT, -1.9);
cyl(0.041, 0.036, 0.092, M.ceramic, MUG.x, DT + 0.046, MUG.z);
cyl(0.035, 0.035, 0.002, std({ color: 0x241306, roughness: 0.1 }), MUG.x, DT + 0.0915, MUG.z).castShadow = false;
{ const t = lit(new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 12, 32), M.ceramic)); t.position.set(MUG.x - 0.045, DT + 0.048, MUG.z); scene.add(t); }
old.notebook = capture(() => {
{ const b = rbox(0.15, 0.014, 0.21, std({ color: 0x17324f, roughness: 0.7 }), 0.5, DT + 0.007, -1.84, 0.004); b.rotation.y = -0.18;
  const p = cyl(0.008, 0.008, 0.13, M.ceramic, 0.5, DT + 0.022, -1.84); p.rotation.set(Math.PI / 2, 0, 0.5); }
});
const phoneTex = (lit2) => tex(360, 760, (g, w, h) => {
  g.fillStyle = lit2 ? '#0f1a26' : '#030405'; g.fillRect(0, 0, w, h);
  if (!lit2) return;
  g.fillStyle = '#eef1f4'; g.textAlign = 'center'; g.font = `700 110px ${DISPLAY}`; g.fillText(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), w / 2, 200);
  g.fillStyle = '#16273a'; g.beginPath(); g.roundRect(24, 300, w - 48, 170, 26); g.fill();
  g.textAlign = 'left'; g.fillStyle = '#ff9457'; g.font = `500 22px ${MONO}`; g.fillText('NEW MESSAGE', 48, 346);
  g.fillStyle = '#eef1f4'; g.font = `700 30px ${BODY}`; g.fillText('Hiring for 2027?', 48, 392); g.font = `400 24px ${BODY}`; g.fillStyle = '#a8b3c2'; g.fillText('Tap to write to Youssef', 48, 432);
});
const phone = new THREE.Group(); phone.position.set(0.73, DT + 0.005, -1.76); phone.rotation.y = 0.32; scene.add(phone);
rbox(0.074, 0.009, 0.153, M.plastic, 0, 0, 0, 0.004, phone);
const phoneOff = phoneTex(false), phoneMat = new THREE.MeshBasicMaterial({ map: phoneOff });
plane(0.068, 0.146, phoneMat, 0, 0.0048, 0, 0, -Math.PI / 2, phone).receiveShadow = false;
{
  const g = (old.headset = new THREE.Group()); g.position.set(-0.8, DT, -1.9); scene.add(g);
  cyl(0.05, 0.055, 0.012, M.steel, 0, 0.006, 0, g); cyl(0.008, 0.008, 0.25, M.steel, 0, 0.13, 0, g); rbox(0.03, 0.02, 0.09, M.steel, 0, 0.26, 0, 0.008, g);
  const band = lit(new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 12, 40, Math.PI), M.plastic)); band.position.set(0, 0.19, 0); band.rotation.y = Math.PI / 2; g.add(band);
  [-0.082, 0.082].forEach((z) => { const c = cyl(0.043, 0.043, 0.036, M.fabric, 0, 0.165, z, g); c.rotation.x = Math.PI / 2; cyl(0.03, 0.03, 0.04, M.led, 0, 0.165, z, g).rotation.x = Math.PI / 2; });
}
/* Desk lamp */
old.lamp = capture(() => {
cyl(0.07, 0.075, 0.016, M.steel, 0.5, DT + 0.008, -2.33);
stick(V(0.5, DT, -2.33), V(0.5, 1.5, -2.33), 0.009, M.steel);
stick(V(0.5, 1.5, -2.33), V(0.3, 1.56, -1.98), 0.008, M.steel);
cyl(0.03, 0.07, 0.09, M.steel, 0.3, 1.53, -1.98);
});
const lampBulb = cyl(0.055, 0.055, 0.004, M.bulb.clone(), 0.3, 1.483, -1.98); lampBulb.castShadow = false;
rbox(1.7, 0.012, 0.012, M.led, 0, DT + 0.03, -2.45, 0.003).castShadow = false;

/* ================= Chair ================= */
const chair = new THREE.Group(); chair.position.set(1.02, 0, -0.95); chair.rotation.y = -0.9; scene.add(chair);
const chairTop = new THREE.Group(); chair.add(chairTop);
let chairSpin = chairTop; /* the part that turns: the hand-built seat, then the real chair once it loads */
for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const l = rbox(0.3, 0.025, 0.045, M.steel, Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15, 0.008, chair); l.rotation.y = -a; const w = lit(new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), M.plastic)); w.position.set(Math.cos(a) * 0.3, 0.03, Math.sin(a) * 0.3); chair.add(w); }
cyl(0.025, 0.03, 0.36, M.alu, 0, 0.26, 0, chair);
rbox(0.5, 0.085, 0.48, M.fabric, 0, 0.48, 0, 0.038, chairTop);
rbox(0.46, 0.62, 0.07, M.fabric, 0, 0.87, 0.25, 0.032, chairTop).rotation.x = 0.12;
rbox(0.3, 0.16, 0.06, M.fabric, 0, 1.26, 0.29, 0.03, chairTop).rotation.x = 0.12;
[-0.27, 0.27].forEach((x) => { rbox(0.055, 0.03, 0.27, M.plastic, x, 0.69, 0.02, 0.01, chairTop); rbox(0.03, 0.2, 0.03, M.steel, x, 0.59, 0.06, 0.006, chairTop); });

/* ================= Whiteboard, shelves, clock ================= */
rbox(1.36, 0.96, 0.02, M.alu, -1.95, 1.5, -2.488, 0.006);
plane(1.3, 0.9, std({ map: boardTex, roughness: 0.22 }), -1.95, 1.5, -2.476);
rbox(0.9, 0.015, 0.06, M.alu, -1.95, 1.015, -2.46, 0.004);
[[C.ink, -2.15], [C.signal, -2.05], [C.green, -1.95]].forEach(([c, x]) => { cyl(0.009, 0.009, 0.12, std({ color: c, roughness: 0.4 }), x, 1.032, -2.455).rotation.z = Math.PI / 2; });

const SX = 1.95, books = [];
[1.32, 1.8].forEach((y) => rbox(1.14, 0.03, 0.24, M.walnut, SX, y, -2.375, 0.006));
{
  let x = SX - 0.5;
  [['VAULT · 20 KITS', C.ink, C.paper, 'vault'], ['DEVELOPER TOOLS', C.signal, '#1b0d03', 'proof'], ['PLANNING TEMPLATES', C.paper, C.ink, 'toolbox'], ['PROMPT BLUEPRINTS', C.green, C.paper, 'toolbox'], ['CLAUDE CODE SKILLS', C.plum, C.paper, 'toolbox'], ['THE LAB', C.steel, '#0c1622', 'toolbox']].forEach(([t, bg, fg, app]) => {
    const w = 0.058 + rnd() * 0.012, h = 0.3 + rnd() * 0.03, flat = std({ color: bg, roughness: 0.7 });
    const b = lit(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.19), [flat, flat, std({ color: 0xf3efe4, roughness: 0.9 }), flat, std({ map: spineTex(t, bg, fg), roughness: 0.7 }), flat]));
    b.position.set(x + w / 2, 1.815 + h / 2, -2.37); scene.add(b); books.push({ mesh: b, app, title: t, w, h }); x += w + 0.004;
  });
  rbox(0.04, 0.26, 0.18, std({ color: 0x9a7400, roughness: 0.7 }), x + 0.06, 1.94, -2.37, 0.003).rotation.z = -0.3;
  old.shelfPlant = capture(() => {
cyl(0.06, 0.045, 0.1, M.clay, SX + 0.42, 1.865, -2.37);
  for (let i = 0; i < 7; i++) { const l = lit(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), M.leaf)); const a = i * 0.9; l.scale.set(1, 0.5, 2); l.position.set(SX + 0.42 + Math.cos(a) * 0.04, 1.93 + (i % 3) * 0.02, -2.37 + Math.sin(a) * 0.04); l.rotation.set(0.5, a, 0); scene.add(l); }
});
  old.fillers = capture(() => {
let x2 = SX - 0.5;
  for (let i = 0; i < 9; i++) { const w = 0.028 + rnd() * 0.03, h = 0.2 + rnd() * 0.09; rbox(w, h, 0.17, std({ color: [0x12304f, 0xd9d2c2, 0x5f7c9c, 0x8a3b12, 0x2c4a3a, 0xf4f1ea][i % 6], roughness: 0.75 }), x2 + w / 2, 1.335 + h / 2, -2.37, 0.003); x2 += w + 0.003; }
});
}
/* Speaker on the lower shelf */
rbox(0.2, 0.14, 0.16, M.plastic, SX + 0.36, 1.405, -2.37, 0.015);
const cone = cyl(0.045, 0.045, 0.004, M.alu, SX + 0.36, 1.41, -2.288); cone.rotation.x = Math.PI / 2;
rbox(1.14, 0.62, 0.42, M.white, SX, 0.34, -2.28, 0.012);
rbox(1.1, 0.03, 0.4, M.walnut, SX, 0.665, -2.28, 0.006);
[-0.034, 0.034].forEach((dx) => rbox(0.012, 0.12, 0.012, M.alu, SX + dx, 0.36, -2.066, 0.003));
rbox(0.004, 0.56, 0.002, std({ color: 0xbdb7aa, roughness: 0.6 }), SX, 0.34, -2.069, 0.001);
[-1, 1].forEach((s) => rbox(0.05, 0.03, 0.05, M.steel, SX + s * 0.5, 0.015, -2.28, 0.004));
/* Things on the cabinet */
old.cabPlant = capture(() => {
cyl(0.075, 0.06, 0.13, M.clay, SX - 0.36, 0.745, -2.28);
for (let i = 0; i < 9; i++) { const h = 0.2 + rnd() * 0.22, l = lit(new THREE.Mesh(new THREE.ConeGeometry(0.03, h, 8), M.leaf)), a = rnd() * 6.28; l.scale.z = 0.3; l.position.set(SX - 0.36 + Math.cos(a) * 0.03, 0.8 + h / 2, -2.28 + Math.sin(a) * 0.03); l.rotation.set((rnd() - 0.5) * 0.5, a, (rnd() - 0.5) * 0.5); scene.add(l); }
});
[0, 1, 2].forEach((i) => rbox(0.24 - i * 0.02, 0.022, 0.17, std({ color: [0x12304f, 0xe8590c, 0xd9d2c2][i], roughness: 0.7 }), SX + 0.2, 0.692 + i * 0.023, -2.26, 0.003).rotation.y = i * 0.12);
/* Clock: keeps real time */
const clockG = new THREE.Group(); clockG.position.set(SX, 2.48, -2.47); scene.add(clockG);
cyl(0.17, 0.17, 0.03, M.steel, 0, 0, 0, clockG).rotation.x = Math.PI / 2;
plane(0.31, 0.31, std({ map: clockTex, roughness: 0.6, transparent: true }), 0, 0, 0.017, 0, 0, clockG);
const hand = (len, wid, mat) => { const g = new THREE.Group(); g.position.z = 0.02; rbox(wid, len, 0.004, mat, 0, len / 2 - 0.015, 0, 0.001, g).castShadow = false; clockG.add(g); return g; };
const hHand = hand(0.085, 0.012, M.steel), mHand = hand(0.125, 0.008, M.steel), sHand = hand(0.135, 0.003, std({ color: 0xe8590c, roughness: 0.4 }));
const setClock = () => { const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60; sHand.rotation.z = -(s / 60) * Math.PI * 2; mHand.rotation.z = -(m / 60) * Math.PI * 2; hHand.rotation.z = -(h / 12) * Math.PI * 2; };
setClock(); setInterval(setClock, 1000);

/* ================= Right wall: poster, pin board, sofa, floor lamp ================= */
rbox(0.03, 0.74, 1.04, M.steel, RW / 2 - 0.015, 1.62, -0.65, 0.006);
plane(1.0, 0.7, std({ map: posterTex, roughness: 0.55 }), RW / 2 - 0.032, 1.62, -0.65, -Math.PI / 2);
rbox(0.03, 0.5, 0.66, M.walnut, RW / 2 - 0.015, 1.62, 0.62, 0.006);
plane(0.62, 0.465, std({ map: corkTex, roughness: 0.95 }), RW / 2 - 0.032, 1.62, 0.62, -Math.PI / 2);
{
  const s = (old.sofa = new THREE.Group()); s.position.set(2.5, 0, 0); scene.add(s);
  rbox(0.92, 0.26, 1.96, M.leather, 0, 0.21, 0, 0.06, s);
  [-0.47, 0.47].forEach((z) => { rbox(0.7, 0.15, 0.9, M.leather, -0.07, 0.41, z, 0.06, s); rbox(0.2, 0.42, 0.88, M.leather, 0.24, 0.66, z, 0.08, s).rotation.z = -0.14; });
  rbox(0.22, 0.6, 1.96, M.leather, 0.36, 0.5, 0, 0.08, s);
  [-1.04, 1.04].forEach((z) => rbox(0.92, 0.5, 0.17, M.leather, 0, 0.36, z, 0.075, s));
  [[-0.38, -0.95], [-0.38, 0.95], [0.4, -0.95], [0.4, 0.95]].forEach(([x, z]) => cyl(0.02, 0.014, 0.08, M.steel, x, 0.04, z, s, 12));
  const p = rbox(0.13, 0.36, 0.36, std({ color: 0xe8590c, roughness: 0.9, bumpMap: weave, bumpScale: 0.8 }), 0.12, 0.64, -0.72, 0.06, s); p.rotation.set(0.1, 0.2, -0.3);
  const p2 = rbox(0.12, 0.34, 0.34, std({ color: 0x17324f, roughness: 0.9, bumpMap: weave, bumpScale: 0.8 }), 0.12, 0.63, 0.74, 0.06, s); p2.rotation.set(-0.1, -0.2, -0.3);
}
old.plant = capture(() => {
cyl(0.19, 0.14, 0.34, M.clay, -2.5, 0.17, -2.0);
cyl(0.17, 0.17, 0.01, std({ color: 0x2b1d12, roughness: 1 }), -2.5, 0.335, -2.0);
for (let i = 0; i < 13; i++) {
  const h = 0.55 + rnd() * 0.65, l = lit(new THREE.Mesh(new THREE.ConeGeometry(0.05, h, 8), M.leaf)), a = rnd() * 6.28, r = rnd() * 0.09;
  l.scale.z = 0.28; l.position.set(-2.5 + Math.cos(a) * r, 0.33 + h / 2, -2.0 + Math.sin(a) * r); l.rotation.set((rnd() - 0.5) * 0.35, a, (rnd() - 0.5) * 0.35); scene.add(l);
}
});
cyl(0.14, 0.15, 0.02, M.steel, 2.55, 0.01, 2.0);
cyl(0.012, 0.012, 1.5, M.steel, 2.55, 0.76, 2.0);
const shadeMat = glowMat(0xffd9a8, 1);
cyl(0.14, 0.19, 0.28, shadeMat, 2.55, 1.6, 2.0).castShadow = false;

/* ================= Light ================= */
const hemi = new THREE.HemisphereLight(0xcfe0f5, 0x8a745a, 0.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffdcb4, 8); sun.position.set(-7, 3.75, 1.8); sun.target.position.set(0.5, 0.2, -0.9);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.012; sun.shadow.radius = 2.2;
Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 4.2, bottom: -4.2, near: 1, far: 16 }); scene.add(sun, sun.target);
const winFill = new THREE.RectAreaLight(0xbfd8ff, 3, 2, 1.4); winFill.position.set(-2.9, 1.6, 0); winFill.lookAt(0, 1.1, 0); scene.add(winFill);
const bounce = new THREE.PointLight(0xffb878, 1.4, 4.5, 1.6); bounce.position.set(-0.2, 0.25, -0.5); scene.add(bounce);
const screenGlow = new THREE.PointLight(0xb9ccf5, 0.5, 2.6, 1.8); screenGlow.position.set(0, SC.y, SC.z + 0.22); scene.add(screenGlow);
const strip = new THREE.RectAreaLight(0xff6a1f, 6, 1.7, 0.08); strip.position.set(0, DT + 0.06, -2.42); strip.lookAt(0, 1.6, -2.5); scene.add(strip);
const lamp = new THREE.SpotLight(0xffd3a0, 4, 3.5, 0.8, 0.75, 1.6); lamp.position.set(0.3, 1.48, -1.98); lamp.target.position.set(0.2, DT, -1.86);
lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0005; lamp.shadow.radius = 3; scene.add(lamp, lamp.target);
const corner = new THREE.PointLight(0xffc98a, 0, 7, 1.8); corner.position.set(2.5, 1.55, 1.95); scene.add(corner);
const fans = new THREE.PointLight(0xff6a1f, 0.25, 1.6, 2); fans.position.set(0.71, DT + 0.3, -2.17); scene.add(fans);

const LOOK = {
  day: { sun: 8, hemi: 0.2, win: 3.4, bounce: 1.8, strip: 5, lamp: 3, corner: 5, exp: 1.0, env: 0.95, sky: 1.5, beam: 1 },
  night: { sun: 0, hemi: 0.03, win: 0.28, bounce: 0, strip: 15, lamp: 20, corner: 7, exp: 1.02, env: 0.6, sky: 1.3, beam: 0 },
};
const look = { ...LOOK.day }; let lookTo = LOOK.day;
let lampOn = true, cornerOn = false, ledIndex = 0;
const LEDS = [0xff6a1f, 0x49b6ff, 0x4dffa6, 0xd27bff, 0x000000];
const ledColor = new THREE.Color(LEDS[0]);

/* Sun beams and dust */
const sunDir = sun.target.position.clone().sub(sun.position).normalize();
const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, opacity: 0.055 });
for (let i = 0; i < 9; i++) {
  const y = 1.0 + i * 0.155, L = Math.min(y / -sunDir.y, 5.6), a = V(-2.98, y, -0.97), b = V(-2.98, y, 0.97);
  const g = new THREE.BufferGeometry(), c = b.clone().addScaledVector(sunDir, L), d = a.clone().addScaledVector(sunDir, L);
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, d].flatMap((p) => [p.x, p.y, p.z]), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  fx.add(new THREE.Mesh(g, beamMat));
}
const DUST = 420, dustBase = new Float32Array(DUST * 3), dustGeo = new THREE.BufferGeometry();
for (let i = 0; i < DUST; i++) { const y = 0.95 + Math.random() * 1.3, t = Math.random() * Math.min(y / -sunDir.y, 5.2), z = -0.95 + Math.random() * 1.9; dustBase.set([-2.95 + sunDir.x * t, y + sunDir.y * t, z + sunDir.z * t], i * 3); }
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustBase.slice(), 3));
const dustMat = new THREE.PointsMaterial({ map: dotTex, size: 0.008, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, color: 0xffd9a8, opacity: 0.75 });
fx.add(new THREE.Points(dustGeo, dustMat));
/* Steam over the mug */
const STEAM = 16, steamGeo = new THREE.BufferGeometry(); steamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STEAM * 3), 3));
fx.add(new THREE.Points(steamGeo, new THREE.PointsMaterial({ map: dotTex, size: 0.05, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, color: 0xffffff, opacity: 0.05 })));

const applyLook = () => {
  const open = blindsOpen ? 1 : 0.12;
  sun.intensity = look.sun; hemi.intensity = look.hemi; winFill.intensity = look.win * (blindsOpen ? 1 : 0.35); bounce.intensity = look.bounce * open;
  strip.intensity = ledIndex === 4 ? 0 : look.strip; strip.color.copy(ledColor); fans.color.copy(ledColor); fans.intensity = ledIndex === 4 ? 0 : 0.25;
  M.led.color.copy(ledColor).multiplyScalar(4);
  lamp.intensity = lampOn ? look.lamp : 0; lampBulb.material.color.setHex(0xffd9a8).multiplyScalar(lampOn ? 5 : 0.15);
  corner.intensity = cornerOn ? look.corner : 0; shadeMat.color.setHex(0xffd9a8).multiplyScalar(cornerOn ? 2.4 : 0.35);
  renderer.toneMappingExposure = look.exp; scene.environmentIntensity = look.env; skyMat.color.setScalar(look.sky); scene.backgroundIntensity = look.sky;
  beamMat.opacity = 0.055 * look.beam * open; dustMat.opacity = 0.5 * look.beam * open;
};
applyLook();

/* Reflections and bounced light come from a picture of the room itself, retaken when the light changes. */
const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
const cubeCam = new THREE.CubeCamera(0.1, 30, cubeRT); cubeCam.position.set(0.2, 1.35, -0.3);
let envRT = null, bakeTimer = 0;
const bake = () => { renderer.shadowMap.needsUpdate = true; cubeCam.update(renderer, scene); const rt = pmrem.fromCubemap(cubeRT.texture); scene.environment = rt.texture; envRT?.dispose(); envRT = rt; };
const bakeSoon = (ms = 1400) => { clearTimeout(bakeTimer); bakeTimer = setTimeout(() => { bake(); bake(); }, ms); };

/* ================= Sound (off until asked for) ================= */
let ac = null, soundOn = false, noiseBuf = null, tone = null;
const sfx = (kind) => {
  if (!soundOn || !ac) return;
  const t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
  if (kind === 'duck') { const o = ac.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(820, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.06); o.frequency.exponentialRampToValueAtTime(640, t + 0.17); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.19); o.connect(g); o.start(t); o.stop(t + 0.2); return; }
  if (kind === 'step') { const o = ac.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.09); g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(g); o.start(t); o.stop(t + 0.13); return; }
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = noiseBuf; f.type = 'bandpass';
  const [freq, vol, dur] = kind === 'key' ? [2600, 0.05, 0.03] : kind === 'switch' ? [1500, 0.16, 0.05] : [3200, 0.07, 0.04];
  f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); n.connect(f); f.connect(g); n.start(t); n.stop(t + dur + 0.02);
};
const setSound = (on) => {
  soundOn = on;
  if (on && !ac) {
    ac = new AudioContext(); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(); tone = ac.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = 'lowpass'; f.frequency.value = 170; n.connect(f); f.connect(tone); tone.connect(ac.destination); n.start();
  }
  if (ac) { ac.resume(); tone.gain.value = on ? 0.05 : 0; }
  const b = $('#sound'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Sound on' : 'Sound off';
  cone.scale.setScalar(on ? 1.12 : 1);
};

/* ================= The computer ================= */
const os = $('#os');
/* The HTML layer is drawn in millimetres, not metres: at metre scale the screen is a fraction of a
   CSS pixel from the browser's virtual camera, which draws correctly but cannot be clicked. */
const K = 1000, cssCamera = camera.clone();
const osObj = new CSS3DObject(os); osObj.position.copy(SC).multiplyScalar(K); osObj.scale.setScalar((SW / 1280) * K); cssScene.add(osObj);
const APPS = {
  work: { title: 'Projects', glyph: 'P', url: 'work.html', lead: true },
  case: { title: 'HR lifecycle case study', short: 'Case study', glyph: 'HR', url: 'case-study.html' },
  proof: { title: 'Approval race', glyph: '409', url: 'developer-tool.html' },
  toolbox: { title: 'Toolbox', glyph: 'T', url: 'toolbox.html' },
  vault: { title: 'Vault kits', glyph: '20', url: 'vault.html' },
  cv: { title: 'CV', glyph: 'CV', url: 'cv.html' },
  mail: { title: 'Contact', glyph: '@', native: 'os-mail' },
  about: { title: 'About me', glyph: 'YK', native: 'os-about' },
};
const win = $('#os-win'), frame = $('#os-frame');
let openApp = null;
/* The drawn copy of the desktop that the monitor shows while you walk */
const paintScreen = () => {
  const g = screenCanvas.getContext('2d'); g.textBaseline = 'alphabetic';
  g.fillStyle = '#0A121B'; g.fillRect(0, 0, 1280, 720);
  g.fillStyle = '#16273A'; g.textAlign = 'right'; g.font = `700 300px ${DISPLAY}`; g.fillText('TALL', 1210, 470);
  g.font = `500 13px ${MONO}`; g.fillStyle = '#8794A6'; g.fillText('TAILWIND CSS · ALPINE.JS · LARAVEL · LIVEWIRE', 1204, 628);
  Object.values(APPS).forEach((app, i) => {
    const x = 28 + Math.floor(i / 4) * 142 + 34, y = 28 + (i % 4) * 138 + 12;
    g.fillStyle = app.lead ? '#F4F1EA' : '#16273A'; g.beginPath(); g.roundRect(x, y, 68, 68, 18); g.fill();
    g.textAlign = 'center'; g.fillStyle = app.lead ? '#12304F' : '#EEF1F4'; g.font = `700 ${app.glyph.length > 2 ? 26 : 34}px ${DISPLAY}`; g.fillText(app.glyph, x + 34, y + 46);
    g.font = `600 15px ${BODY}`; g.fillStyle = '#EEF1F4'; g.fillText(app.short || app.title, x + 34, y + 96);
  });
  if (openApp) {
    const app = APPS[openApp];
    g.fillStyle = app.url ? '#D9D5CB' : '#16273A'; g.beginPath(); g.roundRect(10, 10, 1260, 648, 14); g.fill();
    g.fillStyle = '#0A121B'; g.beginPath(); g.roundRect(10, 10, 1260, 44, [14, 14, 0, 0]); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#EEF1F4'; g.font = `700 15px ${BODY}`; g.fillText(app.title, 24, 38);
    g.fillStyle = app.url ? '#12304F' : '#EEF1F4'; g.font = `700 84px ${DISPLAY}`; g.fillText(app.title, 84, 240);
    g.fillStyle = app.url ? '#DDD8CC' : '#24364A'; [300, 336, 372].forEach((y, i) => g.fillRect(84, y, 620 - i * 110, 14));
    g.fillStyle = '#E8590C'; g.fillRect(84, 150, 48, 4);
  }
  g.fillStyle = '#16273A'; g.fillRect(0, 668, 1280, 52);
  g.fillStyle = '#F4F1EA'; g.beginPath(); g.roundRect(14, 678, 32, 32, 6); g.fill(); g.fillStyle = '#E8590C'; g.fillRect(24, 684, 4, 20);
  g.textAlign = 'left'; g.font = `600 14px ${BODY}`; g.fillStyle = '#A8B3C2'; ['Projects', 'Approval race', 'Toolbox', 'CV', 'Contact'].reduce((x, t) => { g.fillText(t, x, 700); return x + g.measureText(t).width + 30; }, 66);
  g.textAlign = 'right'; g.font = `500 13px ${MONO}`; g.fillText(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), 1262, 699);
  screenTexture.needsUpdate = true;
};
const osOpen = (id) => {
  const app = APPS[id]; openApp = id; win.hidden = false;
  $('#os-title').textContent = app.title;
  $('#os-url').textContent = app.url ? `kharbout-works.vercel.app/${app.url.replace('.html', '')}` : app.title.toLowerCase();
  $$('.os-native', win).forEach((n) => (n.hidden = n.id !== app.native));
  frame.hidden = !app.url;
  if (app.url && frame.getAttribute('src') !== app.url) frame.setAttribute('src', app.url);
  $$('#os-pins button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.app === id)));
  paintScreen(); sfx('click');
};
const osClose = () => { openApp = null; win.hidden = true; $$('#os-pins button').forEach((b) => b.setAttribute('aria-pressed', 'false')); paintScreen(); sfx('click'); };
Object.entries(APPS).forEach(([id, app]) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'os-icon'; if (app.lead) b.dataset.lead = '';
  b.innerHTML = `<span class="os-glyph" aria-hidden="true">${app.glyph}</span><span>${app.short || app.title}</span>`;
  b.addEventListener('click', () => osOpen(id)); $('#os-icons').append(b);
  if (['work', 'proof', 'toolbox', 'cv', 'mail'].includes(id)) { const p = document.createElement('button'); p.type = 'button'; p.dataset.app = id; p.textContent = app.short || app.title; p.setAttribute('aria-pressed', 'false'); p.addEventListener('click', () => (openApp === id ? osClose() : osOpen(id))); $('#os-pins').append(p); }
});
$('#os-close').addEventListener('click', osClose);
frame.addEventListener('load', () => { try { frame.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape') back(); else tapKey(); }); } catch {} });
const tick = () => { $('#os-clock').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); if (!openApp) paintScreen(); };
tick(); setInterval(tick, 20000);

/* ================= Places you can go ================= */
const lookQ = (pos, target) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(pos, target, V(0, 1, 0)));
const FOCUS = {
  board: { center: V(-1.95, 1.5, -2.476), normal: V(0, 0, 1), w: 1.3, h: 0.9, eyebrow: 'Whiteboard · approach', title: 'How I work on a team', text: 'A workflow that refuses illegal moves, one winner when two people approve at once, and six habits I bring with the code.', app: 'about', open: 'Open “About me” on the computer' },
  shelf: { center: V(SX, 1.72, -2.3), normal: V(0, 0, 1), w: 1.2, h: 1.0, eyebrow: 'Shelf · toolbox', title: 'Everything you can take away', text: 'Pull a book off the shelf to open it on the computer: Vault kits, developer tools, templates, prompt blueprints, skills and the Lab.', app: 'toolbox', open: 'Open the Toolbox on the computer' },
  poster: { center: V(RW / 2 - 0.032, 1.62, -0.65), normal: V(-1, 0, 0), w: 1.0, h: 0.7, eyebrow: 'Poster · the stack', title: 'Tailwind CSS, Alpine.js, Laravel, Livewire', text: 'One stack from the data model to the interface. The projects on the computer are all built with it.', app: 'work', open: 'Open the projects on the computer' },
  cork: { center: V(RW / 2 - 0.032, 1.62, 0.62), normal: V(-1, 0, 0), w: 0.62, h: 0.47, eyebrow: 'Pin board · CV', title: 'The CV, in English and German', text: 'Work history, education and languages on one page, with both PDFs.', app: 'cv', open: 'Open the CV on the computer' },
  code: { center: V(-0.67, 1.13, -2.2).add(V(Math.sin(0.42), 0, Math.cos(0.42)).multiplyScalar(0.014)), normal: V(Math.sin(0.42), 0, Math.cos(0.42)), w: 0.33, h: 0.58, eyebrow: 'Second monitor · code', title: 'The kind of code I write', text: 'An action, its test and a Livewire component. Click the monitor again to change the file. The code here is illustrative.', app: 'proof', open: 'Replay the approval race on the computer' },
  sofa: { pose: { pos: V(2.2, 1.02, 0.15), look: V(-1.2, 1.0, -1.5) }, eyebrow: 'Sofa · the view', title: 'Take a seat', text: 'The whole room from the sofa. Try the Night button, the blinds and the lamp from here.', app: 'work', open: 'Go to the desk and open the projects' },
  arm: { pose: { pos: V(-2.0, 1.02, 1.25), look: V(0.4, 1.0, -2.0) }, eyebrow: 'Armchair · the view', title: 'The reading chair', text: 'The desk from across the room, with the sun coming in beside you.', app: 'work', open: 'Go to the desk and open the projects' },
  door: { pose: { pos: V(-1.1, 1.55, 0.9), look: V(-1.7, 1.2, 2.5) }, eyebrow: 'Door · the way out', title: 'Prefer a plain page?', text: 'Everything in this room is also on the ordinary site, with no walking required.', href: 'index.html', open: 'Open the plain site' },
};
const fitDist = (w, h, fw, fh) => { const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); return Math.max(h / 2 / t / fh, w / 2 / (t * camera.aspect) / fw); };
const poseFor = (center, normal, w, h, fw, fh) => { const pos = center.clone().addScaledVector(normal, fitDist(w, h, fw, fh)); return { pos, q: lookQ(pos, center) }; };
const seatPose = () => poseFor(SC, V(0, 0, 1), SW, SH, 0.9, 0.74);
const focusPose = (f) => { if (f.pose) return { pos: f.pose.pos.clone(), q: lookQ(f.pose.pos, f.pose.look) }; const p = poseFor(f.center, f.normal, f.w, f.h, 0.7, 0.5); p.pos.y -= f.h * 0.2; return p; };

/* ================= Moving ================= */
let mode = 'intro', yaw = 0, pitch = 0, tYaw = 0, tPitch = 0, tween = null, saved = null, focusId = null, bob = 0;
const keys = new Set(), vel = V(0, 0, 0); let glide = 0;
const syncLook = () => { yaw = tYaw = camera.rotation.y; pitch = tPitch = camera.rotation.x; };
const INTRO = { pos: V(2.2, 1.5, 2.1), look: V(-0.5, 1.05, -2.0) };
camera.position.copy(INTRO.pos); camera.lookAt(INTRO.look); syncLook();
const flyTo = ({ pos, q }, dur = 1700, done) => { tween = { p0: camera.position.clone(), q0: camera.quaternion.clone(), p1: pos.clone(), q1: q.clone(), t: 0, dur: reduced || location.search.includes('instant') ? 0 : dur, done }; };
const ui = () => {
  canvas.classList.toggle('is-seated', mode === 'seated');
  document.body.classList.toggle('is-seated', mode === 'seated');
  $('#stand').hidden = mode !== 'seated';
  $('#hint').hidden = mode !== 'walk';
  $('#ctx').hidden = mode !== 'focus';
  if (mode !== 'walk') $('#tip').hidden = true;
  const cur = mode === 'walk' ? 'room' : mode === 'focus' ? focusId : mode === 'seated' ? openApp : '';
  $$('#nav button').forEach((b) => b.setAttribute('aria-current', String(!!cur && b.dataset.go === cur)));
};
const remember = () => { if (mode === 'walk') saved = { pos: camera.position.clone(), q: camera.quaternion.clone() }; };
const sit = (app) => {
  if (mode === 'fly' || mode === 'intro') return;
  remember(); const was = mode; mode = 'fly'; focusId = null; ui();
  if (app) osOpen(app);
  flyTo(seatPose(), was === 'seated' ? 0 : 1900, () => { mode = 'seated'; ui(); });
};
const focus = (id) => {
  if (mode === 'fly' || mode === 'intro') return;
  const f = FOCUS[id]; remember(); mode = 'fly'; focusId = id; ui();
  $('#ctx-eyebrow').textContent = f.eyebrow; $('#ctx-title').textContent = f.title; $('#ctx-text').textContent = f.text; $('#ctx-open').textContent = f.open;
  $('#ctx-open').onclick = () => (f.href ? (location.href = f.href) : sit(f.app));
  flyTo(focusPose(f), 1600, () => { mode = 'focus'; ui(); });
};
const back = () => {
  if (mode !== 'seated' && mode !== 'focus') return;
  mode = 'fly'; focusId = null; ui();
  const p = V(0.9, 1.62, 0.5);
  flyTo(saved || { pos: p, q: lookQ(p, V(0, 1.1, -2.2)) }, 1400, () => { syncLook(); mode = 'walk'; ui(); canvas.focus({ preventScroll: true }); });
};
const go = (id) => {
  if (mode === 'intro' || mode === 'fly') return;
  if (id === 'room') return back();
  if (FOCUS[id]) return focus(id);
  if (mode === 'seated') { osOpen(id); ui(); } else sit(id);
};
$$('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
$$('[data-back]').forEach((b) => b.addEventListener('click', back));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return back();
  if (mode === 'seated') tapKey();
  if (e.target.closest?.('#os') || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = Number(e.key);
  if (n >= 1 && n <= 7) return go($$('#nav button')[n - 1].dataset.go);
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

/* ================= Things you can touch ================= */
const zones = [];
const zone = (w, h, d, x, y, z, tip, action, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.set(x, y, z); m.rotation.y = ry; m.layers.set(1); m.userData = { tip, action }; scene.add(m); zones.push(m); return m; };
let codeIndex = 0;
const nextCode = () => { codeIndex = (codeIndex + 1) % codeNames.length; const n = codeNames[codeIndex]; codeMat.map = codeTexes[n] || (codeTexes[n] = codeTex(n)); codeMat.needsUpdate = true; sfx('click'); };
const toggleBlinds = () => {
  const from = slats[0].rotation.z, to = blindsOpen ? 1.32 : 0.2; blindsOpen = !blindsOpen; sfx('switch');
  animate(900, (k) => { tiltSlats(from + (to - from) * easeIO(k)); shadowsDirty = true; }, () => bakeSoon(200));
};
const spinChair = () => { const from = chairSpin.rotation.y; sfx('click'); animate(2600, (k) => { chairSpin.rotation.y = from + Math.PI * 4 * easeOut(k); shadowsDirty = true; }); };
const ringPhone = () => {
  phoneMat.map = phoneTex(true); phoneMat.color.setScalar(1.6); phoneMat.needsUpdate = true; sfx('switch');
  animate(700, (k) => { phone.rotation.z = Math.sin(k * 40) * 0.03 * (1 - k); }, () => { phone.rotation.z = 0; sit('mail'); setTimeout(() => { phoneMat.map = phoneOff; phoneMat.color.setScalar(1); phoneMat.needsUpdate = true; }, 6000); });
};
const pullBook = (b) => { const z0 = -2.37; sfx('click'); animate(520, (k) => { b.mesh.position.z = z0 + 0.1 * easeOut(k); shadowsDirty = true; }, () => { sit(b.app); setTimeout(() => animate(500, (k) => { b.mesh.position.z = z0 + 0.1 * (1 - easeIO(k)); shadowsDirty = true; }), 2200); }); };
const cycleLed = () => { ledIndex = (ledIndex + 1) % LEDS.length; ledColor.setHex(LEDS[ledIndex]); sfx('switch'); bakeSoon(300); };

zone(0.8, 0.47, 0.06, 0, SC.y, -2.27, 'Sit at the computer', () => sit());
zone(0.36, 0.14, 0.14, 0, DT + 0.03, -1.84, 'Sit at the computer', () => sit());
zone(0.36, 0.62, 0.05, -0.67, 1.13, -2.2, 'Read the code', () => (mode === 'focus' && focusId === 'code' ? nextCode() : focus('code')), 0.42);
zone(0.22, 0.45, 0.44, 0.76, DT + 0.22, -2.2, 'Change the light colour', cycleLed);
zone(0.3, 0.85, 0.45, 0.42, 1.2, -2.15, 'Switch the desk lamp', () => { lampOn = !lampOn; sfx('switch'); bakeSoon(300); });
zone(0.1, 0.03, 0.17, 0.73, DT + 0.012, -1.76, 'Pick up the phone', ringPhone, 0.32);
zone(0.12, 0.12, 0.12, MUG.x, DT + 0.05, MUG.z, 'Still hot', () => sfx('click'));
zone(0.6, 1.3, 0.6, 1.02, 0.65, -0.95, 'Spin the chair', spinChair);
zone(1.32, 0.92, 0.05, -1.95, 1.5, -2.46, 'Read the whiteboard', () => focus('board'));
zone(0.05, 0.72, 1.02, RW / 2 - 0.03, 1.62, -0.65, 'Look at the stack', () => focus('poster'));
zone(0.05, 0.5, 0.66, RW / 2 - 0.03, 1.62, 0.62, 'Read the CV', () => focus('cork'));
zone(0.1, 1.45, 2.0, -2.96, 1.6, 0, 'Turn the blinds', toggleBlinds);
zone(0.95, 0.9, 2.1, 2.5, 0.45, 0, 'Sit on the sofa', () => focus('sofa'));
zone(0.4, 1.8, 0.4, 2.55, 0.9, 2.0, 'Switch the floor lamp', () => { cornerOn = !cornerOn; sfx('switch'); bakeSoon(300); });
zone(0.24, 0.18, 0.2, SX + 0.36, 1.405, -2.37, 'Turn the sound on or off', () => setSound(!soundOn));
zone(0.95, 2.05, 0.1, -1.7, 1.03, RD / 2 - 0.04, 'Leave the room', () => focus('door'));
zone(1.15, 0.3, 0.26, SX, 1.5, -2.37, 'Look at the shelf', () => focus('shelf'));
zone(0.9, 1.0, 0.9, -2.1, 0.5, 1.35, 'Sit in the armchair', () => focus('arm'));
zone(0.16, 0.14, 0.16, 0.76, DT + 0.51, -2.14, 'Explain the bug to the duck', () => { sfx('duck'); const d = loaded.rubber_duck_toy; if (d) { const y0 = d.position.y, r0 = d.rotation.y; animate(520, (k) => { d.position.y = y0 + Math.sin(k * Math.PI) * 0.05; d.rotation.y = r0 + Math.sin(k * Math.PI * 2) * 0.5; shadowsDirty = true; }); } });
books.forEach((b) => zone(b.w, b.h, 0.2, b.mesh.position.x, b.mesh.position.y, -2.37, `Open “${b.title.replace(' · ', ', ').toLowerCase()}”`, () => (mode === 'focus' ? pullBook(b) : focus('shelf'))));

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); ray.layers.set(1);
const pick = (e) => { ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera); return ray.intersectObjects(zones, false)[0]?.object.userData; };
const tip = $('#tip');
let drag = null;
canvas.addEventListener('pointerdown', (e) => { if (mode !== 'walk' && mode !== 'focus') return; drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (mode !== 'walk' && mode !== 'focus') return;
  if (!drag) { const hit = pick(e); canvas.style.cursor = hit ? 'pointer' : ''; tip.hidden = !hit; if (hit) { tip.textContent = hit.tip; tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`; } return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (mode !== 'walk' || drag.moved < 4) return;
  canvas.classList.add('is-drag'); tip.hidden = true;
  /* Slow on purpose: a full-width drag turns the head about a third of the way round. */
  const k = (camera.fov * Math.PI / 180) / innerHeight * 0.9;
  tYaw += dx * k; tPitch = THREE.MathUtils.clamp(tPitch + dy * k, -0.9, 0.9);
});
canvas.addEventListener('pointerup', (e) => { canvas.classList.remove('is-drag'); const d = drag; drag = null; if (d && d.moved < 6) pick(e)?.action(); });
canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('is-drag'); });
canvas.addEventListener('pointerleave', () => { tip.hidden = true; });
canvas.addEventListener('wheel', (e) => { if (mode === 'walk') { glide = THREE.MathUtils.clamp(glide - e.deltaY * 0.0022, -1.6, 1.6); e.preventDefault(); } }, { passive: false });

/* Tags: the content-bearing objects are also buttons */
const TAGS = [
  { text: 'Computer · projects', pos: V(0, 1.47, -2.25), act: () => sit() },
  { text: 'Whiteboard · approach', pos: V(-1.95, 2.06, -2.45), act: () => focus('board') },
  { text: 'Shelf · toolbox', pos: V(SX, 2.22, -2.35), act: () => focus('shelf') },
  { text: 'Poster · the stack', pos: V(2.95, 2.08, -0.65), act: () => focus('poster') },
  { text: 'Pin board · CV', pos: V(2.95, 1.96, 0.62), act: () => focus('cork') },
].map((t) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rm-tag'; b.textContent = t.text; b.addEventListener('click', () => mode === 'walk' && t.act()); $('#tags').append(b); return { ...t, el: b }; });
const tmp = V(0, 0, 0);
const placeTags = () => TAGS.forEach((t) => {
  tmp.copy(t.pos).project(camera);
  const show = mode === 'walk' && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
  t.el.hidden = !show;
  if (show) t.el.style.transform = `translate(${((tmp.x + 1) / 2) * innerWidth}px, ${((1 - tmp.y) / 2) * innerHeight}px)`;
});

/* Day and night, sound. Night is the room's theme switch: it shares the site's
   stored choice (yok-theme), so the pages opened on the computer follow it. */
const setNight = (night, quiet = false) => {
  lookTo = night ? LOOK.night : LOOK.day; cornerOn = night; lampOn = true;
  sky.material.map = night ? skyNight : skyDay; sky.material.needsUpdate = true; setView();
  document.documentElement.dataset.theme = night ? 'dark' : 'light';
  const button = $('#lights');
  button.setAttribute('aria-pressed', String(night)); button.textContent = night ? 'Day' : 'Night';
  if (!quiet) { try { localStorage.setItem('yok-theme', night ? 'dark' : 'light'); } catch {} sfx('switch'); }
  bakeSoon(1500);
};
$('#lights').addEventListener('click', () => setNight(lookTo === LOOK.day));
try { if (localStorage.getItem('yok-theme') === 'dark') setNight(true, true); } catch {}
$('#sound').addEventListener('click', () => setSound(!soundOn));

/* ================= Frame loop ================= */
const resize = () => {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false);
  composer.setPixelRatio(pixelRatio); composer.setSize(w, h); cssRenderer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < 1 ? 68 : 50; camera.updateProjectionMatrix();
  if (mode === 'seated') { const p = seatPose(); camera.position.copy(p.pos); camera.quaternion.copy(p.q); }
  if (mode === 'focus' && focusId) { const p = focusPose(FOCUS[focusId]); camera.position.copy(p.pos); camera.quaternion.copy(p.q); }
};
addEventListener('resize', resize); resize();
const walkable = (x, z) => Math.abs(x) < 2.6 && z < 2.15 && z > (Math.abs(x) < 1.25 ? -1.3 : x > 1.2 ? -1.75 : -2.0)
  && !(x > 1.1 && Math.abs(z) < 1.35) && !(Math.hypot(x + 2.1, z - 1.35) < 0.75) && !(Math.hypot(x - 1.02, z + 0.95) < 0.42) && !(x < -2.45 && Math.abs(z) < 1.5);
const clock = new THREE.Clock(), fwd = V(0, 0, 0), want = V(0, 0, 0);
let elapsed = 0, frames = 0, slow = 0, tuned = false;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05); elapsed += dt;
  for (const k in look) look[k] = damp(look[k], lookTo[k], 3, dt);
  applyLook();
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t = Math.min(1, a.t + (dt * 1000) / a.dur); a.fn(a.t); if (a.t >= 1) { anims.splice(i, 1); a.done?.(); } }

  if (tween) {
    tween.t = tween.dur ? Math.min(1, tween.t + (dt * 1000) / tween.dur) : 1;
    const k = easeIO(tween.t);
    camera.position.lerpVectors(tween.p0, tween.p1, k); camera.quaternion.slerpQuaternions(tween.q0, tween.q1, k);
    if (tween.t >= 1) { const d = tween.done; tween = null; d?.(); }
  } else if (mode === 'intro' && !reduced) {
    camera.position.set(INTRO.pos.x + Math.sin(elapsed * 0.12) * 0.35, INTRO.pos.y + Math.sin(elapsed * 0.09) * 0.04, INTRO.pos.z); camera.lookAt(INTRO.look);
  } else if (mode === 'walk') {
    yaw = damp(yaw, tYaw, 9, dt); pitch = damp(pitch, tPitch, 9, dt);
    const f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const s = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    want.set(0, 0, 0).addScaledVector(fwd, f * 1.35 + glide).addScaledVector(tmp.set(-fwd.z, 0, fwd.x), s * 1.1);
    vel.x = damp(vel.x, want.x, 7, dt); vel.z = damp(vel.z, want.z, 7, dt); glide = damp(glide, 0, 3.5, dt);
    const p = camera.position, speed = Math.hypot(vel.x, vel.z);
    if (walkable(p.x + vel.x * dt, p.z)) p.x += vel.x * dt; else vel.x = 0;
    if (walkable(p.x, p.z + vel.z * dt)) p.z += vel.z * dt; else vel.z = 0;
    const before = Math.sin(bob); bob += speed * dt * 6.2;
    if (speed > 0.3 && before > 0 && Math.sin(bob) <= 0) sfx('step');
    p.y = 1.62 + (reduced ? 0 : Math.sin(bob * 2) * 0.014 * Math.min(1, speed));
    const idle = reduced ? 0 : 1;
    camera.rotation.set(pitch + Math.sin(elapsed * 0.7) * 0.0022 * idle, yaw + Math.sin(elapsed * 0.43) * 0.0018 * idle, Math.sin(bob) * 0.004 * Math.min(1, speed) + Math.sin(elapsed * 0.31) * 0.0012 * idle);
  }

  /* Dust drifts in the sun; steam rises from the mug */
  if (!reduced) {
    const dp = dustGeo.attributes.position;
    for (let i = 0; i < DUST; i++) dp.setXYZ(i, dustBase[i * 3] + Math.sin(elapsed * 0.11 + i) * 0.07, dustBase[i * 3 + 1] + Math.sin(elapsed * 0.07 + i * 1.7) * 0.06, dustBase[i * 3 + 2] + Math.cos(elapsed * 0.09 + i * 0.6) * 0.07);
    dp.needsUpdate = true;
    const sp = steamGeo.attributes.position;
    for (let i = 0; i < STEAM; i++) { const k = (elapsed * 0.16 + i / STEAM) % 1; sp.setXYZ(i, MUG.x + Math.sin(k * 7 + i) * 0.016 * k * 2, DT + 0.1 + k * 0.2, MUG.z + Math.cos(k * 5 + i * 2) * 0.014 * k * 2); }
    sp.needsUpdate = true;
  }

  if (shadowsDirty) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; }
  film.uniforms.time.value = elapsed;
  placeTags();
  composer.render(dt);
  if (mode === 'seated' || mode === 'fly') {
    cssCamera.position.copy(camera.position).multiplyScalar(K); cssCamera.quaternion.copy(camera.quaternion);
    cssCamera.fov = camera.fov; cssCamera.aspect = camera.aspect; cssCamera.updateProjectionMatrix();
    cssRenderer.render(cssScene, cssCamera);
  }
  /* If the machine struggles, trade resolution, then the soft corner shading, for smoothness. */
  if (!tuned && mode !== 'intro' && document.hasFocus() && dt < 0.049) { frames++; if (dt > 0.03) slow++; if (frames === 120) { tuned = true; if (slow > 70) { pixelRatio = 1; ao.enabled = false; resize(); } else if (slow > 30) { pixelRatio = Math.min(pixelRatio, 1.15); resize(); } } }
});

/* ================= Real models (Poly Haven, CC0) =================
   Each is centred, stood on the floor at the given spot and, if asked, scaled to a height or width. */
const gltf = new GLTFLoader();
const model = (id, { x, y = 0, z, ry = 0, h, w, hide, then }) => gltf.loadAsync("models/" + id + "/" + id + ".gltf").then(({ scene: m }) => {
  const box = new THREE.Box3().setFromObject(m), size = box.getSize(V(0, 0, 0));
  const k = h ? h / size.y : w ? w / Math.max(size.x, size.z) : 1, holder = new THREE.Group();
  m.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  m.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const mt = o.material; if (mt.map) mt.map.anisotropy = maxAniso;
    if (mt.transparent || mt.alphaTest) { mt.transparent = false; mt.alphaTest = 0.5; mt.side = THREE.DoubleSide; }
  });
  holder.add(m); holder.scale.setScalar(k); holder.position.set(x, y, z); holder.rotation.y = ry; scene.add(holder);
  (hide || []).forEach((g) => g && (g.visible = false));
  loaded[id] = holder; then?.(holder, size, k); shadowsDirty = true; bakeSoon(700);
}).catch((e) => console.warn('Model not loaded, keeping the stand-in:', id, e.message));
model('sofa_03', { x: 2.52, z: 0, ry: -Math.PI / 2, w: 2.3, hide: [old.sofa] });
model('modern_coffee_table_01', { x: 1.6, z: 0 });
model('gamepad', { x: 1.6, y: 0.39, z: 0.3, ry: 0.5, w: 0.2 });
model('side_table_01', { x: 2.6, z: 1.55 });
model('ceramic_vase_01', { x: 2.6, y: 0.55, z: 1.55, h: 0.3 });
model('modern_arm_chair_01', { x: -2.1, z: 1.35, ry: 2.25 });
model('potted_plant_01', { x: -2.5, z: -2.0, hide: [old.plant] });
model('potted_plant_02', { x: SX - 0.36, y: 0.68, z: -2.26, h: 0.42, hide: [old.cabPlant] });
model('potted_plant_04', { x: SX + 0.42, y: 1.815, z: -2.37, h: 0.2, hide: [old.shelfPlant] });
model('book_encyclopedia_set_01', { x: SX - 0.22, y: 1.335, z: -2.37, h: 0.25, hide: [old.fillers] });
model('desk_lamp_arm_01', { x: 0.5, y: DT, z: -2.2, h: 0.62, hide: [old.lamp, lampBulb], then: () => { lamp.position.set(0.44, DT + 0.5, -2.12); lamp.target.position.set(0.22, DT, -1.88); } });
model('office_notepads', { x: 0.52, y: DT, z: -1.86, ry: -0.18, w: 0.27, hide: [old.notebook] });
model('round_spectacles', { x: -0.22, y: DT + 0.004, z: -1.72, ry: 0.5 });
model('rubber_duck_toy', { x: 0.76, y: DT + 0.452, z: -2.14, ry: -0.5, h: 0.085 });

/* Scanned objects (Google Scanned Objects, Google Research, CC BY 4.0): OBJ with one photo texture, Z up. */
const scan = (dir, { x, y = DT, z, ry = 0, flat = false, hide }) => new OBJLoader().loadAsync('models/' + dir + '/model.obj').then((m) => {
  const t = new THREE.TextureLoader().load('models/' + dir + '/texture.jpg'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
  const mat = std({ map: t, roughness: 0.5 });
  m.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = true; } });
  const turn = new THREE.Group(); turn.add(m); if (!flat) turn.rotation.x = -Math.PI / 2;
  const box = new THREE.Box3().setFromObject(turn), holder = new THREE.Group();
  turn.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  holder.add(turn); holder.position.set(x, y, z); holder.rotation.y = ry; scene.add(holder);
  (hide || []).forEach((g) => g && (g.visible = false)); loaded[dir] = holder; shadowsDirty = true; bakeSoon(700);
}).catch((e) => console.warn('Scan not loaded, keeping the stand-in:', dir, e.message));
scan('gso_blackwidow', { x: 0, z: -1.83, hide: [old.kbBase, old.kbSpace, keys3d] });
scan('gso_taipan', { x: 0.3, z: -1.82, hide: [old.mouse] });
scan('gso_kraken', { x: -0.8, z: -1.86, ry: 0.5, flat: true, hide: [old.headset] });

/* The office chair (ShareTextures, CC0) comes as FBX with separate texture files. */
{
  const tl = new THREE.TextureLoader();
  const map = (n, srgb) => { const t = tl.load('models/armchair_15/3D_armchair_14_' + n + '-1K.jpg'); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
  /* The file names its textures as PNG; they are stored here as JPEG. */
  const names = new THREE.LoadingManager(); names.setURLModifier((u) => u.replace(/.png$/i, '.jpg'));
  new FBXLoader(names).loadAsync('models/armchair_15/armchair_15.fbx').then((m) => {
    const mat = std({ map: map('basecolor', true), normalMap: map('normal'), roughnessMap: map('roughness'), metalnessMap: map('metallic'), aoMap: map('AO'), roughness: 1, metalness: 1 });
    m.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = true; } });
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(V(0, 0, 0)), holder = new THREE.Group();
    m.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    holder.add(m); holder.scale.setScalar(0.96 / size.y);
    chair.children.forEach((c) => (c.visible = false)); chair.add(holder); chairSpin = holder; loaded.armchair_15 = holder;
    shadowsDirty = true; bakeSoon(700);
  }).catch((e) => console.warn('Office chair not loaded, keeping the stand-in:', e.message));
}

/* ================= Ready ================= */
paintScreen(); bake(); bake();
$('#load').textContent = 'Ready';
const enter = $('#enter'); enter.disabled = false;
enter.addEventListener('click', () => {
  $('#intro').dataset.gone = ''; document.body.classList.add('is-in');
  mode = 'fly'; ui();
  const pos = V(0.3, 1.62, 0.95);
  flyTo({ pos, q: lookQ(pos, V(-0.05, 1.1, -2.2)) }, 3400, () => { syncLook(); mode = 'walk'; ui(); canvas.focus({ preventScroll: true }); });
});
ui();
window.__room = { view: (p, t) => { camera.position.set(...p); camera.lookAt(...t); syncLook(); }, dbg: { ao, loaded, camera, bloom, film, fxPass, renderer, scene, lights: { winFill, bounce, screenGlow, strip, sun, lamp } }, go, sit, focus, back, state: () => mode, act: (tipText) => zones.find((z) => z.userData.tip.startsWith(tipText))?.userData.action() };
