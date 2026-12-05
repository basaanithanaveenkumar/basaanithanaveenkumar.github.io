/** Tunable settings for the hero flow animation. */
const FLOW_CONFIG = Object.freeze({
  particleCount: 520,   // dots travelling at once
  speed: 0.09,          // share of the path covered per second
  spread: 0.17,         // vertical scatter at the source, as a share of height
  startHeight: 0.80,    // centre of the source cloud, as a share of height
  endHeight: 0.74,      // centre of the target curve
  waveHeight: 0.075,    // size of the S-shaped target manifold
});

if (typeof module !== "undefined") module.exports = FLOW_CONFIG;
