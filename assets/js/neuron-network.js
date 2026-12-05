/**
 * Simulation of a spherical neuron cloud. Holds state only; drawing lives in
 * EntityRenderer, so this class can be tested without a browser.
 */
class NeuronNetwork {
  /**
   * @param {object} config Settings shaped like ENTITY_CONFIG.
   * @param {() => number} random Source of numbers in [0, 1), injectable for tests.
   */
  constructor(config, random = Math.random) {
    this.config = config;
    this.random = random;
    this.reset();
  }

  /** Rebuilds neurons and links and clears all activity. */
  reset() {
    this.neurons = Array.from({ length: this.config.neuronCount }, () => this.#createNeuron());
    this.neurons.forEach((neuron, index) => { neuron.links = this.#nearest(index); });
    this.pulses = [];
    this.pending = 0;
  }

  /** Fires one neuron: lights it up and sends a pulse down some of its links. */
  fire(index, chance = 1) {
    const neuron = this.neurons[index];
    neuron.glow = 1;
    for (const target of neuron.links) {
      if (this.pulses.length >= this.config.maxPulses) return;
      if (this.random() < chance) this.pulses.push({ from: index, to: target, progress: 0 });
    }
  }

  /** Advances the simulation by `seconds`. */
  step(seconds) {
    // 1. Fade every neuron.
    for (const neuron of this.neurons) {
      neuron.glow = Math.max(0, neuron.glow - this.config.glowDecay * seconds);
    }
    // 2. Move pulses and set aside the ones that arrived.
    const arrived = [];
    this.pulses = this.pulses.filter((pulse) => {
      pulse.progress += this.config.pulseSpeed * seconds;
      if (pulse.progress < 1) return true;
      arrived.push(pulse.to);
      return false;
    });
    // 3. A resting neuron fires when a pulse reaches it; a glowing one is refractory.
    for (const index of arrived) {
      if (this.neurons[index].glow < 0.2) this.fire(index, this.config.spreadChance);
    }
    // 4. Start spontaneous firings so the network never goes quiet.
    this.pending += this.config.spontaneousRate * seconds;
    for (; this.pending >= 1; this.pending -= 1) {
      this.fire(Math.floor(this.random() * this.neurons.length));
    }
  }

  /** Places a neuron in a thick spherical shell, leaving the core dark like an iris. */
  #createNeuron() {
    const radius = 0.42 + 0.58 * this.random();
    const theta = 2 * Math.PI * this.random();
    const z = 2 * this.random() - 1;
    const planar = Math.sqrt(1 - z * z) * radius;
    return { x: planar * Math.cos(theta), y: planar * Math.sin(theta), z: z * radius, glow: 0, links: [] };
  }

  /** Indices of the closest neighbours. O(n² log n) overall, fine for a few hundred, once. */
  #nearest(index) {
    const a = this.neurons[index];
    const distance = (b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
    return this.neurons
      .map((b, i) => [i, distance(b)])
      .filter(([i]) => i !== index)
      .sort((p, q) => p[1] - q[1])
      .slice(0, this.config.linksPerNeuron)
      .map(([i]) => i);
  }
}

if (typeof module !== "undefined") module.exports = NeuronNetwork;
