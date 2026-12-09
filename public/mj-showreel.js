/* MJ Studio Motion Reel: 5 custom 3D studio pillars on an interactive Three.js orbital stage.
   Supports auto-motion, scroll parallax, pointer drag/tilt, chapter tabs, prev/next & fullscreen lightbox. */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const saveData = !!navigator.connection?.saveData;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;

const SCENES = [
  {
    step: '01 / 05',
    name: 'Interactive Web Experiences',
    sub: 'Fast, mobile-friendly websites built to turn visits into enquiries',
    img: '/media/showreel/interface-architecture-1600.webp',
    accent: 0xffd60a
  },
  {
    step: '02 / 05',
    name: 'Online Stores & Checkout',
    sub: 'Smooth product catalogues, cart flows and secure UPI & card payments',
    img: '/media/showreel/commerce-motion-1600.webp',
    accent: 0x1f3bff
  },
  {
    step: '03 / 05',
    name: 'Business Software & AI',
    sub: 'Practical billing dashboards, WhatsApp automation and AI chatbots',
    img: '/media/showreel/intelligent-systems-1600.webp',
    accent: 0xffd60a
  },
  {
    step: '04 / 05',
    name: 'Google & Meta Ads',
    sub: 'Targeted search, Instagram and Facebook ad campaigns built for enquiries',
    img: '/media/showreel/google-meta-ads-1600.webp',
    accent: 0x1f3bff
  },
  {
    step: '05 / 05',
    name: 'Google SEO & Local Growth',
    sub: 'Local search rankings and Google Business Profile visibility for nearby customers',
    img: '/media/showreel/search-momentum-1600.webp',
    accent: 0xffd60a
  }
];

let threePromise;
const loadThree = () => (threePromise ??= import(THREE_URL));

function shortestDelta(from, to) {
  const twoPi = Math.PI * 2;
  let d = ((to - from) % twoPi + twoPi) % twoPi;
  if (d > Math.PI) d -= twoPi;
  return d;
}

async function mountReel(host, { hud, chips = [], scrollTarget, big = false, initialIndex = 0, wireControls = false } = {}) {
  const T = await loadThree();
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, big ? 2 : 1.75));
  renderer.outputColorSpace = T.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'showreel-canvas';

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
  const ring = new T.Group();
  scene.add(ring);

  const R = 4.55;
  const W = 4.25;
  const H = (W * 10) / 16;
  const stepAngle = (Math.PI * 2) / SCENES.length;
  const loader = new T.TextureLoader();

  // Studio turntable orbital rings beneath the floating showcase frames
  const orbitGroup = new T.Group();
  orbitGroup.position.y = -H / 2 - 0.36;
  orbitGroup.rotation.x = Math.PI / 2;
  const outerOrbit = new T.Mesh(
    new T.RingGeometry(R - 0.55, R - 0.5, 72),
    new T.MeshBasicMaterial({ color: 0xffd60a, transparent: true, opacity: 0.32, side: T.DoubleSide })
  );
  const innerOrbit = new T.Mesh(
    new T.RingGeometry(R - 1.55, R - 1.51, 72),
    new T.MeshBasicMaterial({ color: 0x1f3bff, transparent: true, opacity: 0.42, side: T.DoubleSide })
  );
  orbitGroup.add(outerOrbit, innerOrbit);
  scene.add(orbitGroup);

  const matOuter = new T.MeshBasicMaterial({ color: 0x09090b });
  const matInner = new T.MeshBasicMaterial({ color: 0xf5f5f0 });
  const outerGeo = new T.PlaneGeometry(W + 0.24, H + 0.24);
  const innerGeo = new T.PlaneGeometry(W + 0.1, H + 0.1);
  const shadowGeo = new T.PlaneGeometry(W + 0.24, H + 0.24);
  const shotGeo = new T.PlaneGeometry(W, H);
  const cards = [];
  const shotMats = [];

  SCENES.forEach((item, i) => {
    const card = new T.Group();
    const a = i * stepAngle;
    card.position.set(Math.sin(a) * R, 0.14, Math.cos(a) * R);
    card.rotation.y = a;

    const shadow = new T.Mesh(shadowGeo, new T.MeshBasicMaterial({ color: item.accent }));
    shadow.position.set(0.18, -0.18, -0.06);

    const outer = new T.Mesh(outerGeo, matOuter);
    outer.position.z = -0.03;

    const inner = new T.Mesh(innerGeo, matInner);
    inner.position.z = -0.015;

    const tex = loader.load(item.img, (t) => {
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
    });
    const shotMat = new T.MeshBasicMaterial({ map: tex, color: 0xffffff });
    const shot = new T.Mesh(shotGeo, shotMat);

    card.add(shadow, outer, inner, shot);
    ring.add(card);
    cards.push(card);
    shotMats.push(shotMat);
  });

  // Floating neo-brutalist studio geometry accents
  const accents = [];
  const edgeMat = new T.LineBasicMaterial({ color: 0x09090b });
  [
    [0xffd60a, 0.42],
    [0x1f3bff, 0.34],
    [0xf5f5f0, 0.28],
    [0xffd60a, 0.26]
  ].forEach(([c, s], i) => {
    const g = i % 2 === 0 ? new T.BoxGeometry(s, s, s) : new T.OctahedronGeometry(s * 0.68, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c }));
    m.add(new T.LineSegments(new T.EdgesGeometry(g), edgeMat));
    m.userData.seed = i * 1.65;
    scene.add(m);
    accents.push(m);
  });

  host.prepend(canvas);
  host.classList.add('reel-ready');

  let w = 0, h = 0;
  function resize() {
    w = host.clientWidth;
    h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = R + (camera.aspect < 1.2 ? 9.6 : big ? 6.5 : 7.0);
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  ro ? ro.observe(host) : addEventListener('resize', resize);

  // Pointer tilt + drag-to-spin
  let mx = 0, my = 0, cx = 0, cy = 0;
  let dragging = false, dragStartX = 0, dragBaseAngle = 0;
  let currentAngle = initialIndex * stepAngle;
  let targetAngle = null;
  let holdUntil = 0;

  const onPointerDown = (e) => {
    if (e.target.closest('button, a')) return;
    dragging = true;
    dragStartX = e.clientX;
    dragBaseAngle = currentAngle;
    targetAngle = null;
    holdUntil = performance.now() + 5000;
    canvas.style.cursor = 'grabbing';
  };
  const onPointerMove = (e) => {
    const r = host.getBoundingClientRect();
    if (r.width && r.height) {
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    }
    if (!dragging) return;
    const dx = (e.clientX - dragStartX) / Math.max(240, r.width);
    currentAngle = dragBaseAngle - dx * Math.PI * 1.35;
    holdUntil = performance.now() + 4500;
  };
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = '';
    // Snap smoothly to nearest chapter after drag release
    const nearest = Math.round(currentAngle / stepAngle) * stepAngle;
    targetAngle = nearest;
    holdUntil = performance.now() + 4500;
  };
  const onLeave = () => { mx = 0; my = 0; endDrag(); };

  host.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', endDrag);
  if (finePointer) {
    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
  }

  function goToIndex(index) {
    const norm = ((index % SCENES.length) + SCENES.length) % SCENES.length;
    const desired = norm * stepAngle;
    targetAngle = currentAngle + shortestDelta(currentAngle, desired);
    holdUntil = performance.now() + 6000;
  }

  function stepBy(dir) {
    const baseIdx = Math.round(currentAngle / stepAngle);
    goToIndex(baseIdx + dir);
  }

  // Wire controls directly only when requested (e.g. inside lightbox)
  const cleanups = [];
  if (wireControls) {
    host.querySelectorAll('[data-reel-step-dir]').forEach((btn) => {
      const onClick = () => stepBy(Number(btn.dataset.reelStepDir || 1));
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });
  }

  function scrollOffset() {
    if (!scrollTarget) return 0;
    const r = scrollTarget.getBoundingClientRect();
    const vh = innerHeight || 1;
    return Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / vh));
  }

  let front = -1, visible = false, running = false, disposed = false, last = 0, prevScroll = 0;
  function syncUI(idx) {
    front = idx;
    const item = SCENES[idx];
    if (hud) {
      const stepEl = hud.querySelector('[data-reel-step]');
      const nameEl = hud.querySelector('[data-reel-name]');
      const subEl = hud.querySelector('[data-reel-sub]');
      if (stepEl) stepEl.textContent = item.step;
      if (nameEl) nameEl.textContent = item.name;
      if (subEl) subEl.textContent = item.sub;
    }
    chips.forEach((chip, i) => {
      const active = i === idx;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function loop(t) {
    if (disposed || !visible || document.hidden) { running = false; return; }
    const dt = last ? Math.min(64, t - last) : 16;
    last = t;

    const sc = scrollOffset();
    const dScroll = sc - prevScroll;
    prevScroll = sc;

    if (!dragging) {
      if (targetAngle !== null) {
        const diff = targetAngle - currentAngle;
        const ease = 1 - Math.exp(-dt * 0.009);
        currentAngle += diff * ease;
        if (Math.abs(diff) < 0.0015) {
          currentAngle = targetAngle;
          targetAngle = null;
        }
      } else if (t > holdUntil) {
        currentAngle += dt * 0.00022 + dScroll * 1.1;
      } else {
        currentAngle += dScroll * 0.75;
      }
    }

    cx += (mx - cx) * 0.07;
    cy += (my - cy) * 0.07;

    ring.rotation.y = -currentAngle;
    ring.position.y = Math.sin(t * 0.0011) * 0.07;
    orbitGroup.rotation.z = currentAngle * 0.5;

    camera.position.x = cx * 1.8;
    camera.position.y = 0.42 - cy * 1.1;
    camera.lookAt(0, 0.06, 0);

    cards.forEach((c, i) => {
      const world = i * stepAngle + ring.rotation.y;
      const facing = Math.cos(world);
      c.rotation.y = -Math.sin(world) * 0.42 - ring.rotation.y;
      c.scale.setScalar(0.76 + Math.max(0, facing) * 0.28);
      const shade = 0.48 + Math.max(0, (facing + 0.3) / 1.3) * 0.52;
      shotMats[i].color.setRGB(shade, shade, shade);
    });

    accents.forEach((m, i) => {
      const a = t * 0.00042 + m.userData.seed;
      m.position.set(Math.cos(a) * (R + 1.45), Math.sin(a * 1.5) * 1.35 + 0.2, Math.sin(a) * 2.1 + 0.8);
      m.rotation.x += 0.007 + i * 0.002;
      m.rotation.y += 0.01;
    });

    const idx = ((Math.round(currentAngle / stepAngle) % SCENES.length) + SCENES.length) % SCENES.length;
    if (idx !== front) syncUI(idx);

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  function resume() {
    if (!disposed && visible && !running && !document.hidden) {
      running = true;
      last = 0;
      prevScroll = scrollOffset();
      requestAnimationFrame(loop);
    }
  }
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; resume(); }, { threshold: 0.08 });
  io.observe(host);
  document.addEventListener('visibilitychange', resume);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dispose(); });

  function dispose() {
    if (disposed) return;
    disposed = true;
    io.disconnect();
    ro?.disconnect();
    cleanups.forEach((fn) => fn());
    document.removeEventListener('visibilitychange', resume);
    window.removeEventListener('pointerup', endDrag);
    host.removeEventListener('pointerdown', onPointerDown);
    host.removeEventListener('pointermove', onPointerMove);
    host.removeEventListener('pointerleave', onLeave);
    scene.traverse((o) => {
      o.geometry?.dispose?.();
      const m = o.material;
      if (m) { m.map?.dispose?.(); m.dispose?.(); }
    });
    renderer.dispose();
    canvas.remove();
    host.classList.remove('reel-ready');
  }
  return { dispose, goToIndex, stepBy };
}

/* ---------- boot ---------- */
const stage = document.querySelector('[data-reel]');
if (stage) {
  const section = stage.closest('section') || stage;
  const hud = stage.querySelector('.showreel-hud');
  const chips = Array.from(section.querySelectorAll('[data-reel-goto]'));
  let activeIdx = 0;
  let reelInstance = null;

  const applyStaticUI = (idx) => {
    activeIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
    const item = SCENES[activeIdx];
    if (hud) {
      const stepEl = hud.querySelector('[data-reel-step]');
      const nameEl = hud.querySelector('[data-reel-name]');
      const subEl = hud.querySelector('[data-reel-sub]');
      if (stepEl) stepEl.textContent = item.step;
      if (nameEl) nameEl.textContent = item.name;
      if (subEl) subEl.textContent = item.sub;
    }
    chips.forEach((chip, i) => {
      const active = i === activeIdx;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const idx = Number(chip.dataset.reelGoto || 0);
      applyStaticUI(idx);
      reelInstance?.goToIndex(idx);
    });
  });
  stage.querySelectorAll('[data-reel-step-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = Number(btn.dataset.reelStepDir || 1);
      if (reelInstance) reelInstance.stepBy(dir);
      else applyStaticUI(activeIdx + dir);
    });
  });

  if (!reduce.matches && !saveData) {
    const start = () =>
      mountReel(stage, { hud, chips, scrollTarget: section, initialIndex: activeIdx })
        .then((inst) => {
          reelInstance = inst;
          if (activeIdx !== 0) inst.goToIndex(activeIdx);
        })
        .catch((e) => console.info('MJ showreel fallback', e.message));
    if ('IntersectionObserver' in window) {
      const once = new IntersectionObserver(
        (e) => { if (e[0].isIntersecting) { once.disconnect(); start(); } },
        { rootMargin: '480px 0px' }
      );
      once.observe(stage);
    } else start();

    // Fullscreen lightbox reel
    const box = document.getElementById('showreel-lightbox');
    const boxHost = box?.querySelector('[data-reel-lightbox]');
    let big = null;
    box?.addEventListener('mj:open', async () => {
      try {
        big = await mountReel(boxHost, {
          hud: box.querySelector('.showreel-hud'),
          big: true,
          initialIndex: activeIdx,
          wireControls: true
        });
      } catch (e) {
        console.info('MJ showreel lightbox fallback', e.message);
      }
    });
    box?.addEventListener('mj:close', () => {
      big?.dispose();
      big = null;
    });
  }
}
