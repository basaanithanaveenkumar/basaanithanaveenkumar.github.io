/** Tunable settings for the hero flow animation. */
const FLOW_CONFIG = Object.freeze({
  particleCount: 1000,   // dots travelling at once
  speed: 0.13,          // share of the path covered per second
  overshoot: 0.1,       // how far past each side the path reaches, as a share of width
  spread: 0.17,         // vertical scatter on the left, as a share of height
  startHeight: 0.79,    // centre of the stream on the left, as a share of height
  endHeight: 0.75,      // centre of the stream on the right
  colors: Object.freeze(["#e60023", "#ff2d55", "#ff6a00", "#a3001a"]), // dot colours
  targetSpread: 0.17,   // height of the stream on the right, as a share of height
});

if (typeof module !== "undefined") module.exports = FLOW_CONFIG;
