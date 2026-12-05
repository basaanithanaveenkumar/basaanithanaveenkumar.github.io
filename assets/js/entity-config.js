/** Tunable settings for the hero animation. */
const ENTITY_CONFIG = Object.freeze({
  neuronCount: 220,      // neurons in the cloud
  linksPerNeuron: 3,     // nearest neighbours each neuron connects to
  maxPulses: 140,        // upper bound on signals in flight (keeps frames cheap)
  spontaneousRate: 7,    // random firings per second
  spreadChance: 0.45,    // chance that an arriving pulse excites each next link
  pulseSpeed: 1.8,       // links travelled per second
  glowDecay: 1.6,        // how fast a fired neuron fades, per second
  rotationSpeed: 0.12,   // radians per second
});

if (typeof module !== "undefined") module.exports = ENTITY_CONFIG;
