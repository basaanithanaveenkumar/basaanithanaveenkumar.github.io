/**
 * Particles that stream across the whole width, entering off the left edge
 * and leaving off the right edge. Works in unit coordinates and never touches the DOM.
 */
class FlowField {
  /**
   * @param {object} config Settings shaped like FLOW_CONFIG.
   * @param {() => number} random Source of numbers in [0, 1), injectable for tests.
   */
  constructor(config, random = Math.random) {
    this.config = config;
    this.particles = Array.from({ length: config.particleCount }, () => ({
      progress: random(),
      angle: 2 * Math.PI * random(),
      radius: Math.sqrt(random()), // square root spreads dots evenly over the disc
      lane: random(),              // fixed place within the target band
    }));
  }

  /** Advances every particle, wrapping back to the source at the end. */
  step(seconds) {
    for (const particle of this.particles) {
      particle.progress = (particle.progress + this.config.speed * seconds) % 1;
    }
  }

  /** Position of a particle at `progress`, as {x, y} shares of width and height. */
  position(particle, progress = particle.progress) {
    const { spread, startHeight, endHeight, targetSpread, overshoot } = this.config;
    const entryY = startHeight + spread * particle.radius * Math.sin(particle.angle);
    const exitY = endHeight + targetSpread * (particle.lane - 0.5);
    const eased = progress * progress * (3 - 2 * progress); // gentle bend between the two heights
    // x is linear and runs past both edges, so no dot is ever seen starting or stopping.
    return {
      x: -overshoot + (1 + 2 * overshoot) * progress,
      y: entryY + (exitY - entryY) * eased,
    };
  }
}

if (typeof module !== "undefined") module.exports = FlowField;
