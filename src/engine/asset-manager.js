/**
 * AssetManager — On-demand asset loading with in-memory caching & inflight deduplication.
 * Designed for Web + Android Landscape + PWA + Capacitor (low startup RAM, zero base64 bloat).
 */
class AssetManager {
  constructor() {
    /** @type {Map<string, ArrayBuffer>} */
    this.bufferCache = new Map();
    /** @type {Map<string, Promise<ArrayBuffer>>} */
    this.inflightBuffers = new Map();
    /** @type {Map<string, HTMLImageElement>} */
    this.imageCache = new Map();
    /** @type {Map<string, Promise<HTMLImageElement>>} */
    this.inflightImages = new Map();
    /** @type {Set<string>} */
    this.decodedImages = new Set();
    /** @type {Map<string, ArrayBuffer>} */
    this.audioRawCache = new Map();
    /** @type {Map<string, Promise<ArrayBuffer>>} */
    this.inflightAudio = new Map();
  }

  static normalizeKey(url) {
    if (typeof url !== 'string') return '';
    return url.trim().replace(/^\.\//, '').replace(/^\/+/, '');
  }

  static isUrlSource(src) {
    if (typeof src !== 'string') return false;
    const s = src.trim();
    return (
      s.startsWith('./') ||
      s.startsWith('../') ||
      s.startsWith('/') ||
      s.startsWith('http://') ||
      s.startsWith('https://') ||
      s.startsWith('blob:') ||
      /\.(?:glb|gltf|bin|gz)(?:\?.*)?$/i.test(s)
    );
  }

  /**
   * Load a GLB binary ArrayBuffer from a relative URL (or fallback to legacy gzipped base64).
   * Caches the decoded buffer so switching characters/scenes never re-fetches.
   * @param {string} src
   * @returns {Promise<ArrayBuffer>}
   */
  async loadGLBBuffer(src) {
    if (!src || typeof src !== 'string') {
      throw new Error('AssetManager.loadGLBBuffer: empty source');
    }

    // Legacy base64 gzip fallback (preserves backwards compatibility if any caller passes raw b64)
    if (!AssetManager.isUrlSource(src)) {
      const binStr = atob(src);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return await new Response(stream).arrayBuffer();
    }

    const key = AssetManager.normalizeKey(src);
    const cached = this.bufferCache.get(key);
    if (cached) return cached;

    const inflight = this.inflightBuffers.get(key);
    if (inflight) return inflight;

    const promise = (async () => {
      const res = await fetch(src, { cache: 'default' });
      if (!res.ok) {
        throw new Error(`Failed to fetch GLB (${res.status}): ${src}`);
      }
      let buf;
      if (/\.gz(?:\?.*)?$/i.test(src) && typeof DecompressionStream !== 'undefined') {
        const stream = res.body.pipeThrough(new DecompressionStream('gzip'));
        buf = await new Response(stream).arrayBuffer();
      } else {
        buf = await res.arrayBuffer();
      }
      this.bufferCache.set(key, buf);
      return buf;
    })();

    this.inflightBuffers.set(key, promise);
    try {
      return await promise;
    } finally {
      this.inflightBuffers.delete(key);
    }
  }

  /**
   * Synchronously get an already-loaded HTMLImageElement from memory cache.
   * @param {string} url
   * @returns {HTMLImageElement|null}
   */
  getCachedImage(url) {
    const key = AssetManager.normalizeKey(url);
    if (!key) return null;
    const cached = this.imageCache.get(key);
    if (cached && cached.complete && cached.naturalWidth > 0) return cached;
    return null;
  }

  /**
   * Preload (and optionally GPU/bitmap decode) an image URL into memory cache.
   * Deduplicates concurrent loads for the same URL.
   * @param {string} url
   * @param {{ decode?: boolean, cache?: boolean }} [opts]
   * @returns {Promise<HTMLImageElement>}
   */
  loadImage(url, opts = {}) {
    const { decode = true, cache = true } = opts;
    const key = AssetManager.normalizeKey(url);
    if (!key) return Promise.reject(new Error('AssetManager.loadImage: empty url'));

    const cached = this.imageCache.get(key);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      if (decode && !this.decodedImages.has(key) && typeof cached.decode === 'function') {
        return cached.decode().catch(() => {}).then(() => {
          this.decodedImages.add(key);
          return cached;
        });
      }
      return Promise.resolve(cached);
    }

    const inflight = this.inflightImages.get(key);
    if (inflight) return inflight;

    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = async () => {
        if (cache) this.imageCache.set(key, img);
        if (decode && typeof img.decode === 'function') {
          try {
            let decTimer = null;
            await Promise.race([
              img.decode().then(() => { this.decodedImages.add(key); }),
              new Promise((r) => { decTimer = setTimeout(r, 3500); })
            ]).finally(() => { if (decTimer) clearTimeout(decTimer); });
          } catch (_) {
            // Some browsers reject decode() on already-aborted or tiny images; onload still succeeded.
          }
        }
        resolve(img);
      };
      img.onerror = (err) => reject(err);
      img.src = url;
    });

    this.inflightImages.set(key, promise);
    promise.finally(() => this.inflightImages.delete(key));
    return promise;
  }

  /**
   * Fetch and cache a raw audio ArrayBuffer so AudioManager can decode with zero re-fetch.
   * @param {string} url
   * @returns {Promise<ArrayBuffer>}
   */
  async loadAudioBuffer(url) {
    const key = AssetManager.normalizeKey(url);
    if (!key) throw new Error('AssetManager.loadAudioBuffer: empty url');

    const cached = this.audioRawCache.get(key);
    if (cached) return cached;

    const inflight = this.inflightAudio.get(key);
    if (inflight) return inflight;

    const promise = (async () => {
      const res = await fetch(url, { cache: 'default' });
      if (!res.ok) throw new Error(`Failed to fetch audio (${res.status}): ${url}`);
      const buf = await res.arrayBuffer();
      this.audioRawCache.set(key, buf);
      return buf;
    })();

    this.inflightAudio.set(key, promise);
    try {
      return await promise;
    } finally {
      this.inflightAudio.delete(key);
    }
  }

  getCachedAudioBuffer(url) {
    const key = AssetManager.normalizeKey(url);
    if (!key) return null;
    return this.audioRawCache.get(key) || null;
  }

  evictAudioRaw(url) {
    this.audioRawCache.delete(AssetManager.normalizeKey(url));
  }

  evictGLB(url) {
    this.bufferCache.delete(AssetManager.normalizeKey(url));
  }

  evictInactiveGLBs(keepUrls = []) {
    const keepSet = new Set(keepUrls.map((u) => AssetManager.normalizeKey(u)).filter(Boolean));
    for (const k of this.bufferCache.keys()) {
      if (!keepSet.has(k)) this.bufferCache.delete(k);
    }
  }

  clearGLBCache() {
    this.bufferCache.clear();
  }

  getStats() {
    let bufferBytes = 0;
    for (const buf of this.bufferCache.values()) {
      bufferBytes += buf.byteLength;
    }
    let audioBytes = 0;
    for (const buf of this.audioRawCache.values()) {
      audioBytes += buf.byteLength;
    }
    return {
      cachedGLBs: this.bufferCache.size,
      cachedGLBMB: +(bufferBytes / 1048576).toFixed(2),
      cachedImages: this.imageCache.size,
      decodedImages: this.decodedImages.size,
      cachedAudioRaw: this.audioRawCache.size,
      cachedAudioRawMB: +(audioBytes / 1048576).toFixed(2)
    };
  }
}

const KosAssets = new AssetManager();
window.KosAssets = KosAssets;

export { AssetManager };
export default KosAssets;
