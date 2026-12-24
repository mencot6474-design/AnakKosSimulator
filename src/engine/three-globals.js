import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

// Auto-wire offline embedded WASM MeshoptDecoder on every GLTFLoader instance
// so EXT_meshopt_compression GLBs work identically across room & street loaders.
class KosGLTFLoader extends GLTFLoader {
  constructor(manager) {
    super(manager);
    if (MeshoptDecoder && MeshoptDecoder.supported) {
      this.setMeshoptDecoder(MeshoptDecoder);
    }
  }
}

// Build a mutable THREE namespace for full compatibility with legacy modules
// expecting global window.THREE, THREE.GLTFLoader, and THREE.Reflector (r128).
const ThreeCompat = Object.assign({}, THREE, {
  GLTFLoader: KosGLTFLoader,
  Reflector
});

window.THREE = ThreeCompat;

export { KosGLTFLoader as GLTFLoader, Reflector, MeshoptDecoder };
export default ThreeCompat;
