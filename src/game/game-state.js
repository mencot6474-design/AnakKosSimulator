/**
 * Shared Game Runtime State Registry (G).
 * Holds cross-module references (Three.js scene/camera/renderer, survival sim,
 * charCtrl, street/brawl/POV states, and shared helpers) so all 12 domain modules
 * communicate cleanly without a monolithic closure.
 */
export const G = {};

window.KosState = G;
export default G;
