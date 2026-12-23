import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

// Build a mutable THREE namespace for full compatibility with legacy modules
// expecting global window.THREE, THREE.GLTFLoader, and THREE.Reflector (r128).
const ThreeCompat = Object.assign({}, THREE, {
  GLTFLoader,
  Reflector
});

window.THREE = ThreeCompat;

export { GLTFLoader, Reflector };
export default ThreeCompat;
