/** Three.js scene for the shop hero. Loaded lazily by ShopScene.astro. */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  SRGBColorSpace,
  Scene,
  TextureLoader,
  WebGLRenderer,
} from 'three';

export function initShopScene(root: HTMLElement, getProgress: () => number) {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas.gl')!;
  const urls: string[] = JSON.parse(root.dataset.covers || '[]');

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new Scene();
  scene.fog = new Fog(0x2c5291, 6, 15);
  const camera = new PerspectiveCamera(34, 1, 0.1, 50);

  // Lights: soft fill, white key, two green rims
  scene.add(new AmbientLight(0xffffff, 0.55));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(-3, 4, 6);
  scene.add(key);
  const rim1 = new PointLight(0xb8d4ff, 60, 14, 2);
  rim1.position.set(3.5, 1.5, -2);
  scene.add(rim1);
  const rim2 = new PointLight(0xb8d4ff, 35, 12, 2);
  rim2.position.set(-3, -2.5, 1);
  scene.add(rim2);

  // Glow disc behind the books
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d')!; const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, 'rgba(184,212,255,0.55)'); grd.addColorStop(0.4, 'rgba(184,212,255,0.12)'); grd.addColorStop(1, 'rgba(184,212,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    return new CanvasTexture(c);
  })();
  const glow = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  glow.position.set(0, 0, -3);
  scene.add(glow);

  // Shared side textures
  const pagesTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 8;
    const g = c.getContext('2d')!;
    for (let x = 0; x < 64; x++) { g.fillStyle = x % 3 === 0 ? '#c9cec9' : '#eef1ee'; g.fillRect(x, 0, 1, 8); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  })();
  const spineMat = new MeshStandardMaterial({ color: 0x1f3d70, roughness: 0.5, metalness: 0.1, emissive: 0xb8d4ff, emissiveIntensity: 0.06 });
  const pagesMat = new MeshStandardMaterial({ map: pagesTex, roughness: 0.9 });
  const pagesTopMat = new MeshStandardMaterial({ color: 0xdfe3df, roughness: 0.9 });
  const backMat = new MeshStandardMaterial({ color: 0x112040, roughness: 0.6 });

  const loader = new TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const W = 1, H = 1.414, D = 0.13;
  const geo = new BoxGeometry(W, H, D);
  const group = new Group();
  scene.add(group);

  let loaded = 0;
  const books = urls.map((url, i) => {
    const tex = loader.load(url, () => { loaded++; if (loaded === urls.length) root.classList.add('ready'); });
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = maxAniso;
    const front = new MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.05 });
    // box faces: +x, -x, +y, -y, +z, -z  → pages, spine, top, bottom, front, back
    const mesh = new Mesh(geo, [pagesMat, spineMat, pagesTopMat, pagesTopMat, front, backMat]);
    group.add(mesh);
    return { mesh, seed: i * 1.7 };
  });

  // Particles
  const N = 420;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 14; pos[i * 3 + 1] = (Math.random() - 0.5) * 9; pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1; }
  const pGeo = new BufferGeometry();
  pGeo.setAttribute('position', new BufferAttribute(pos, 3));
  const dots = new Points(pGeo, new PointsMaterial({ color: 0xb8d4ff, size: 0.03, transparent: true, opacity: 0.7, depthWrite: false, blending: AdditiveBlending }));
  scene.add(dots);

  // Layouts
  const n = books.length;
  const scatter = (i: number, t: number) => {
    // a slow carousel that keeps covers facing the viewer
    const a = (i / n) * Math.PI * 2 + t * 0.16;
    return {
      x: Math.cos(a) * 1.45,
      y: Math.sin(a * 2 + i) * 0.28,
      z: Math.sin(a) * 1.35 - 0.2,
      ry: -0.32 + Math.cos(a) * 0.35,
      rx: Math.sin(t * 0.5 + i) * 0.08,
      rz: Math.cos(t * 0.4 + i) * 0.05,
    };
  };
  const row = (i: number) => {
    // an overlapping fan, like books spread on a table
    const k = i - (n - 1) / 2;
    return { x: k * 0.5, y: -Math.abs(k) * 0.05, z: -Math.abs(k) * 0.32 + (i % 2) * 0.04, ry: -0.18 - k * 0.2, rx: 0, rz: k * 0.015 };
  };
  const smooth = (x: number) => x * x * (3 - 2 * x);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  // Responsive camera + horizontal offset (books sit right of the text on desktop, above it on mobile)
  let mobile = false;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    mobile = w < 900;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  // Pointer parallax
  let px = 0, py = 0, tx = 0, ty = 0;
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  }

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(root);
  const t0 = performance.now();
  let raf = 0, running = false;

  function frame() {
    const t = (performance.now() - t0) / 1000;
    const p = smooth(Math.min(1, Math.max(0, (getProgress() - 0.15) / 0.6)));
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;

    const baseX = mobile ? 0 : lerp(2.05, 2.25, p);
    const baseY = mobile ? lerp(1.05, 1.25, p) : 0;
    group.position.set(baseX, baseY, 0);
    group.rotation.y = px * 0.35;
    group.rotation.x = py * 0.18;
    group.scale.setScalar(mobile ? lerp(0.7, 0.62, p) : lerp(1, 0.95, p));

    books.forEach(({ mesh, seed }, i) => {
      const s = scatter(i, t), r = row(i);
      mesh.position.set(lerp(s.x, r.x, p), lerp(s.y, r.y, p) + Math.sin(t * 0.9 + seed) * 0.06 * (1 - p * 0.6), lerp(s.z, r.z, p));
      mesh.rotation.set(lerp(s.rx, r.rx, p), lerp(s.ry, r.ry, p) + (p > 0.98 ? Math.sin(t * 0.6 + seed) * 0.05 : 0), lerp(s.rz, r.rz, p));
    });

    camera.position.set(0, 0, lerp(7.4, 6.2, p));
    camera.lookAt(group.position.x * 0.35, group.position.y * 0.5, 0);
    dots.rotation.y = t * 0.02;
    dots.position.y = Math.sin(t * 0.2) * 0.2;
    glow.position.x = group.position.x;
    glow.position.y = group.position.y;
    rim1.intensity = 55 + Math.sin(t * 1.3) * 8;

    renderer.render(scene, camera);
  }
  function loop() {
    if (running) return;
    running = true;
    const tick = () => {
      if (!visible || document.hidden) { running = false; return; }
      frame();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  loop();
  void raf;
}
