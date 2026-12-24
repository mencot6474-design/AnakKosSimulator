// ============================================================================
// Boot Preloader & Render Warmup System
// Downloads active game assets (images, audio, GLB models) into memory/browser
// cache, decodes bitmaps & core SFX, mounts active 3D character, warms PMREM
// environment maps, compiles WebGL shaders, and uploads priority 2D textures
// BEFORE the loading overlay fades out.
// ============================================================================

import manifest from 'virtual:kos-preload-manifest';

const PRIORITY_IMG_RE = /(zone[0-9]_full_bg|pov_|drag_arena_pano|angkot_seamless_pano|img_83a4d5acd68bed|img_7fac94abf83b85|img_c5c6eeafb96271|img_f2b246821de103|img_1305f214cb164f|img_d6a9e8f696c63a|img_14c524022b8bbe)/i;

function nextFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function withTimeout(promise, ms) {
  let timer = null;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ __timeout: true }), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function formatMB(bytes) {
  return (Math.max(0, bytes || 0) / 1048576).toFixed(1);
}

function isLowRamDevice(G) {
  const isMobile = !!(G && G.IS_MOBILE_PERF);
  const devMem = (typeof navigator !== 'undefined' && Number(navigator.deviceMemory)) || 0;
  return isMobile || (devMem > 0 && devMem <= 4);
}

async function runPool(items, concurrency, worker) {
  if (!items.length) return;
  let idx = 0;
  const count = Math.min(Math.max(1, concurrency), items.length);
  const runners = Array.from({ length: count }, async () => {
    while (idx < items.length) {
      const current = items[idx++];
      try {
        await worker(current);
      } catch (_) {
        // Individual failure is tracked inside worker so boot never stalls.
      }
    }
  });
  await Promise.all(runners);
}

function createOverlayUpdater() {
  const fillEl = document.getElementById('boot-bar-fill');
  const phaseEl = document.getElementById('boot-phase');
  const pctEl = document.getElementById('boot-pct');
  const metaEl = document.getElementById('boot-meta');

  let lastPct = -1;
  let lastPhase = '';
  let lastMeta = '';
  let pending = null;
  let rafId = 0;

  function flush() {
    rafId = 0;
    if (!pending) return;
    const { pct, phase, meta } = pending;
    pending = null;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (clamped !== lastPct) {
      lastPct = clamped;
      if (fillEl) fillEl.style.width = clamped + '%';
      if (pctEl) pctEl.textContent = clamped + '%';
    }
    if (phase && phase !== lastPhase) {
      lastPhase = phase;
      if (phaseEl) phaseEl.textContent = phase;
    }
    if (meta !== undefined && meta !== lastMeta) {
      lastMeta = meta;
      if (metaEl) metaEl.textContent = meta;
    }
  }

  return {
    update(pct, phase, meta, immediate = false) {
      pending = { pct, phase, meta };
      if (immediate) {
        if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
        flush();
        return;
      }
      if (!rafId && typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(flush);
      } else if (!rafId) {
        flush();
      }
    }
  };
}

function touch2DTexturesOnGpu(urls) {
  if (typeof document === 'undefined' || !window.KosAssets) return 0;
  let canvas = null;
  let ctx = null;
  try {
    canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;
    ctx = canvas.getContext('2d', { willReadFrequently: false });
  } catch (_) {
    return 0;
  }
  if (!ctx) return 0;

  let touched = 0;
  for (let i = 0; i < urls.length; i++) {
    const img = window.KosAssets.getCachedImage(urls[i]);
    if (!img) continue;
    try {
      ctx.drawImage(img, 0, 0, 1, 1);
      touched++;
    } catch (_) {}
  }
  canvas.width = 1;
  canvas.height = 1;
  return touched;
}

export async function runBootPreloader(G) {
  const startTime = performance.now();
  const ui = createOverlayUpdater();
  const assets = window.KosAssets;
  const lowRam = isLowRamDevice(G);
  const strategy = lowRam ? 'mobile-lean' : 'desktop-full';

  const safeManifest = manifest && Array.isArray(manifest.images)
    ? manifest
    : { images: [], audio: [], models: [], totalFiles: 0, totalBytes: 0 };

  const images = safeManifest.images || [];
  const audio = safeManifest.audio || [];
  const models = safeManifest.models || [];
  const totalFiles = images.length + audio.length + models.length;
  const totalBytes = safeManifest.totalBytes || 0;

  const failed = [];
  let loadedFiles = 0;
  let loadedBytes = 0;

  const concurrencyImg = lowRam ? 6 : 12;
  const concurrencyAudio = lowRam ? 4 : 8;
  const concurrencyModel = lowRam ? 2 : 4;

  const imgMeta = () => `${loadedFiles}/${totalFiles} · ${formatMB(loadedBytes)} / ${formatMB(totalBytes)} MB`;

  // Pause simulation while preloading & warming up GPU
  if (G && G.sim) G.sim.paused = true;

  ui.update(2, 'Menyiapkan aset...', totalFiles ? imgMeta() : 'Memuat ruang 3D...', true);
  await nextFrame();

  // ---------------------------------------------------------------------------
  // PHASE 1 (0% -> 58%): Download & decode active images
  // Desktop: decode & pin all active images so zero stall during gameplay.
  // Mobile/Low-RAM: warm HTTP/SW cache for all, decode & pin priority images.
  // ---------------------------------------------------------------------------
  const imgDone = { n: 0 };
  const phase1Start = performance.now();
  await runPool(images, concurrencyImg, async (entry) => {
    const isPriority = PRIORITY_IMG_RE.test(entry.url);
    const shouldPin = !lowRam || isPriority;
    let ok = false;
    try {
      if (shouldPin && assets && typeof assets.loadImage === 'function') {
        const res = await withTimeout(
          assets.loadImage(entry.url, { decode: true, cache: true }),
          12000
        );
        ok = !!(res && !res.__timeout);
      } else {
        const res = await withTimeout(fetch(entry.url, { cache: 'default' }), 10000);
        if (res && !res.__timeout && res.ok) {
          await res.arrayBuffer();
          ok = true;
        }
      }
    } catch (_) {
      ok = false;
    }
    imgDone.n++;
    loadedFiles++;
    if (ok) loadedBytes += entry.size || 0;
    else failed.push(entry.url);
    const frac = images.length ? imgDone.n / images.length : 1;
    ui.update(2 + frac * 56, 'Memuat gambar...', imgMeta());
  });
  const phase1Ms = Math.round(performance.now() - phase1Start);

  // Immediately hydrate zone backdrop references so street map opens on frame 1
  if (G && G.sm2dImages && assets && typeof assets.getCachedImage === 'function') {
    const zoneFallback = {
      zone0FullBg: window.NOTA_ZONE0_BG || './game-assets/images/img_83a4d5acd68bed.webp',
      zone1FullBg: window.NOTA_ZONE1_BG || './game-assets/images/img_7fac94abf83b85.webp',
      zone2FullBg: window.NOTA_ZONE2_BG || './game-assets/images/img_c5c6eeafb96271.webp',
      zone3FullBg: window.NOTA_ZONE3_BG || './game-assets/images/zone3_full_bg.webp',
      zone4FullBg: window.NOTA_ZONE4_BG || './game-assets/images/zone4_full_bg.webp'
    };
    Object.entries(zoneFallback).forEach(([k, u]) => {
      const im = assets.getCachedImage(u);
      if (im) G.sm2dImages[k] = im;
    });
  }

  // ---------------------------------------------------------------------------
  // PHASE 2 (58% -> 72%): Download active audio bank buffers
  // ---------------------------------------------------------------------------
  const phase2Start = performance.now();
  const audDone = { n: 0 };
  await runPool(audio, concurrencyAudio, async (entry) => {
    let ok = false;
    try {
      if (assets && typeof assets.loadAudioBuffer === 'function') {
        const res = await withTimeout(assets.loadAudioBuffer(entry.url), 12000);
        ok = !!(res && !res.__timeout);
      } else {
        const res = await withTimeout(fetch(entry.url, { cache: 'default' }), 10000);
        if (res && !res.__timeout && res.ok) {
          await res.arrayBuffer();
          ok = true;
        }
      }
    } catch (_) {
      ok = false;
    }
    audDone.n++;
    loadedFiles++;
    if (ok) loadedBytes += entry.size || 0;
    else failed.push(entry.url);
    const frac = audio.length ? audDone.n / audio.length : 1;
    ui.update(58 + frac * 14, 'Memuat audio...', imgMeta());
  });
  const phase2Ms = Math.round(performance.now() - phase2Start);

  // ---------------------------------------------------------------------------
  // PHASE 3 (72% -> 86%): Download active 3D GLB models into memory buffer cache
  // Mobile/Low-RAM: only preload active character + beat_drag (other chars on-demand).
  // ---------------------------------------------------------------------------
  const phase3Start = performance.now();
  const activeCharId = window.V189_SELECTED_CHAR || (localStorage.getItem && localStorage.getItem('anakkos_selected_char')) || 'bang_udin';
  const targetModels = lowRam
    ? models.filter((m) => m.url.includes(activeCharId) || m.url.includes('beat_drag'))
    : models;
  const skippedModelCount = models.length - targetModels.length;
  const skippedModelBytes = models.filter((m) => !targetModels.includes(m)).reduce((acc, m) => acc + (m.size || 0), 0);
  if (skippedModelCount > 0) {
    loadedFiles += skippedModelCount;
    loadedBytes += skippedModelBytes;
  }
  const mdlDone = { n: 0 };
  await runPool(targetModels, concurrencyModel, async (entry) => {
    let ok = false;
    try {
      if (assets && typeof assets.loadGLBBuffer === 'function') {
        const res = await withTimeout(assets.loadGLBBuffer(entry.url), 20000);
        ok = !!(res && !res.__timeout);
      } else {
        const res = await withTimeout(fetch(entry.url, { cache: 'default' }), 15000);
        if (res && !res.__timeout && res.ok) {
          await res.arrayBuffer();
          ok = true;
        }
      }
    } catch (_) {
      ok = false;
    }
    mdlDone.n++;
    loadedFiles++;
    if (ok) loadedBytes += entry.size || 0;
    else failed.push(entry.url);
    const frac = targetModels.length ? mdlDone.n / targetModels.length : 1;
    ui.update(72 + frac * 14, 'Memuat model 3D...', imgMeta());
  });
  const phase3Ms = Math.round(performance.now() - phase3Start);

  // ---------------------------------------------------------------------------
  // PHASE 4 (86% -> 99%): Decode core SFX, mount 3D character, warm PMREM & GPU
  // ---------------------------------------------------------------------------
  const phase4Start = performance.now();

  // 4A. Decode core SFX buffers from memory (zero network)
  ui.update(88, 'Menyiapkan efek suara...', imgMeta(), true);
  await nextFrame();
  if (G && G.sfx && typeof G.sfx.preloadAsync === 'function') {
    const coreKeys = G.sfx.coreKeys || [];
    await withTimeout(G.sfx.preloadAsync(coreKeys, 4), 5000);
  }

  // 4B. Parse & mount selected 3D character from cached GLB buffer
  ui.update(91, 'Memuat karakter 3D...', imgMeta(), true);
  await nextFrame();
  if (G && typeof G.loadEmbeddedCharacter === 'function') {
    try {
      await withTimeout(Promise.resolve(G.loadEmbeddedCharacter()), 10000);
    } catch (_) {}
  }

  // 4C. Pre-build fridge showcase clones so first fridge click is instant
  ui.update(93, 'Menyiapkan properti...', imgMeta(), true);
  await nextFrame();
  try {
    if (G && typeof G.FRIDGE_ITEM_META !== 'undefined' && typeof G.getCachedFridgeShowcaseClone === 'function') {
      Object.keys(G.FRIDGE_ITEM_META).forEach((k) => G.getCachedFridgeShowcaseClone(k));
    }
  } catch (err) {
    console.warn('Fridge prewarm skipped:', err);
  }

  // 4D. Warm all 3 PMREM environment map buckets cleanly across frames
  if (G && typeof G.getCachedEnvMap === 'function') {
    const buckets = lowRam ? ['day'] : ['day', 'golden', 'night'];
    for (let i = 0; i < buckets.length; i++) {
      ui.update(94 + i, 'Menyiapkan cahaya 3D...', imgMeta(), true);
      await nextFrame();
      try { G.getCachedEnvMap(buckets[i]); } catch (e) { console.warn('PMREM skipped:', buckets[i], e); }
    }
  }

  // 4E. Compile WebGL shaders + render 1 warm frame behind loading overlay
  ui.update(97, 'Kompilasi shader GPU...', imgMeta(), true);
  await nextFrame();
  try {
    if (G && G.renderer && G.scene && G.camera) {
      const prevShow = G.inspectShowcaseRoot ? G.inspectShowcaseRoot.visible : false;
      if (G.inspectShowcaseRoot) G.inspectShowcaseRoot.visible = true;
      if (typeof G.ensureTexturedStandardMaterials === 'function') {
        G.ensureTexturedStandardMaterials(G.scene);
      }
      G.renderer.compile(G.scene, G.camera);
      G.renderer.render(G.scene, G.camera);
      if (G.inspectShowcaseRoot) G.inspectShowcaseRoot.visible = prevShow;
      G.renderer.render(G.scene, G.camera);
    }
  } catch (err) {
    console.warn('Shader warmup skipped:', err);
  }

  // 4F. Touch priority 2D decoded textures onto offscreen canvas for GPU raster upload
  ui.update(99, 'Menyiapkan tekstur 2D...', imgMeta(), true);
  await nextFrame();
  const priorityUrls = images.filter((x) => PRIORITY_IMG_RE.test(x.url)).map((x) => x.url);
  const touched2D = touch2DTexturesOnGpu(priorityUrls);
  const phase4Ms = Math.round(performance.now() - phase4Start);

  // Schedule non-core audio decoding gently on idle (desktop only, already in RAM)
  if (!lowRam && G && G.sfx && typeof G.sfx.preloadAsync === 'function' && G.sfx.bank) {
    const coreSet = new Set(G.sfx.coreKeys || []);
    const restKeys = Object.keys(G.sfx.bank).filter((k) => !coreSet.has(k));
    setTimeout(() => {
      try { G.sfx.preloadAsync(restKeys, 2); } catch (_) {}
    }, 1200);
  }

  const totalMs = Math.round(performance.now() - startTime);
  const report = {
    strategy,
    totalFiles,
    loadedFiles: loadedFiles - failed.length,
    failedCount: failed.length,
    failed,
    loadedMB: +formatMB(loadedBytes),
    totalMB: +formatMB(totalBytes),
    touched2D,
    timingsMs: {
      images: phase1Ms,
      audio: phase2Ms,
      models: phase3Ms,
      gpuWarmup: phase4Ms,
      total: totalMs
    },
    stats: assets && typeof assets.getStats === 'function' ? assets.getStats() : null
  };
  window.__kosBootReport = report;
  if (G) G.bootPreloader = { done: true, report };

  const doneMeta = failed.length
    ? `${report.loadedFiles}/${totalFiles} · ${report.loadedMB} MB (${failed.length} dilewati)`
    : `${report.loadedFiles}/${totalFiles} · ${report.loadedMB} MB · ${(totalMs / 1000).toFixed(1)}d`;
  ui.update(100, 'Siap dimainkan!', doneMeta, true);

  await new Promise((r) => setTimeout(r, 180));
  return report;
}
