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

    const cached = this.bufferCache.get(src);
    if (cached) return cached;

    const inflight = this.inflightBuffers.get(src);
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
      this.bufferCache.set(src, buf);
      return buf;
    })();

    this.inflightBuffers.set(src, promise);
    try {
      return await promise;
    } finally {
      this.inflightBuffers.delete(src);
    }
  }

  /**
   * Preload an image URL into memory cache.
   * @param {string} url
   * @returns {Promise<HTMLImageElement>}
   */
  loadImage(url) {
    const cached = this.imageCache.get(url);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      return Promise.resolve(cached);
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        this.imageCache.set(url, img);
        resolve(img);
      };
      img.onerror = (err) => reject(err);
      img.src = url;
    });
  }

  evictGLB(url) {
    this.bufferCache.delete(url);
  }

  clearGLBCache() {
    this.bufferCache.clear();
  }

  getStats() {
    let bufferBytes = 0;
    for (const buf of this.bufferCache.values()) {
      bufferBytes += buf.byteLength;
    }
    return {
      cachedGLBs: this.bufferCache.size,
      cachedGLBMB: +(bufferBytes / 1048576).toFixed(2),
      cachedImages: this.imageCache.size
    };
  }
}

const KosAssets = new AssetManager();
window.KosAssets = KosAssets;

export { AssetManager };
export default KosAssets;
