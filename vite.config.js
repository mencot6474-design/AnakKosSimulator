import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function kosPreloadManifestPlugin() {
  const VIRTUAL_ID = 'virtual:kos-preload-manifest';
  const RESOLVED_ID = '\0' + VIRTUAL_ID;

  function walkFiles(dir, out = []) {
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkFiles(full, out);
      else out.push(full);
    }
    return out;
  }

  function buildManifest() {
    const root = process.cwd();
    const publicDir = path.join(root, 'public');
    const srcFiles = walkFiles(path.join(root, 'src')).filter((f) => /\.(js|css)$/.test(f));
    const indexHtml = path.join(root, 'index.html');
    if (fs.existsSync(indexHtml)) srcFiles.push(indexHtml);

    const allText = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

    const toItem = (relPath) => {
      const normalized = relPath.replace(/\\/g, '/').replace(/^\.?\//, '');
      const full = path.join(publicDir, normalized);
      if (!fs.existsSync(full)) return null;
      return { url: './' + normalized, size: fs.statSync(full).size };
    };

    // 1. Active images referenced anywhere in src/ or index.html
    const imgSet = new Set(
      [...allText.matchAll(/game-assets\/images\/[a-zA-Z0-9_./-]+\.(?:webp|png|jpg|jpeg)/g)].map((m) => m[0])
    );
    const isPriorityImg = (u) =>
      /(zone[0-9]_full_bg|pov_|drag_arena_pano|angkot_seamless_pano|img_83a4d5acd68bed|img_7fac94abf83b85|img_c5c6eeafb96271|img_f2b246821de103)/i.test(u);
    const images = [...imgSet]
      .map(toItem)
      .filter(Boolean)
      .sort((a, b) => (isPriorityImg(b.url) ? 1 : 0) - (isPriorityImg(a.url) ? 1 : 0));

    // 2. Active audio bank entries from src/systems/audio-manager.js
    const audioMgrPath = path.join(root, 'src', 'systems', 'audio-manager.js');
    const audioText = fs.existsSync(audioMgrPath) ? fs.readFileSync(audioMgrPath, 'utf8') : '';
    const audioSet = new Set(
      [...audioText.matchAll(/file:\s*'([^']+\.(?:ogg|wav|mp3))'/g)].map((m) => 'game-assets/audio/' + m[1])
    );
    const audio = [...audioSet].map(toItem).filter(Boolean);

    // 3. Only actively loaded GLB models (excludes unused legacy v17 building GLBs)
    const activeModels = [
      'game-assets/models/bang_udin.glb',
      'game-assets/models/sawit_man.glb',
      'game-assets/models/legenda_owi.glb',
      'game-assets/models/beat_drag.glb'
    ];
    const models = activeModels.map(toItem).filter(Boolean);

    const sumBytes = (arr) => arr.reduce((acc, x) => acc + x.size, 0);
    return {
      images,
      audio,
      models,
      totalFiles: images.length + audio.length + models.length,
      totalBytes: sumBytes(images) + sumBytes(audio) + sumBytes(models)
    };
  }

  return {
    name: 'kos-preload-manifest',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },
    load(id) {
      if (id === RESOLVED_ID) {
        return `export default ${JSON.stringify(buildManifest())};`;
      }
    }
  };
}

export default defineConfig({
  base: './',
  publicDir: 'public',
  server: {
    host: true,
    port: 5173,
    strictPort: false
  },
  preview: {
    host: true,
    port: 4173
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/@capacitor')) {
            return 'vendor-capacitor';
          }
        }
      }
    }
  },
  plugins: [
    kosPreloadManifestPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: [
        'icons/icon.svg',
        'icons/favicon-64.png',
        'icons/apple-touch-icon.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
        'icons/og-banner.jpg'
      ],
      manifest: {
        id: './',
        lang: 'id',
        name: 'Anak Kos Survival Simulator',
        short_name: 'Anak Kos Sim',
        description: 'Simulasi bertahan hidup anak kos Indonesia: Kamar Kos 3D, Jalan Melati 2D & Street Brawl.',
        theme_color: '#14110f',
        background_color: '#14110f',
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'landscape',
        start_url: './',
        scope: './',
        categories: ['games', 'simulation'],
        icons: [
          {
            src: './icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: './icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: './icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: './icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ]
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: ['**/game-assets/**'],
        runtimeCaching: [
          {
            urlPattern: /\/game-assets\/.*\.(?:glb|gltf|webp|png|jpg|jpeg|mp3|ogg|wav|json)(?:\?.*)?$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'game-media-assets-v2',
              expiration: {
                maxEntries: 1500,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ]
      }
    })
  ]
});
