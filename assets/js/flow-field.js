/**
 * Particles that travel from a loose source cloud (left) onto a structured
 * curve (right). Works in unit coordinates and never touches the DOM.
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
      lane: random(),              // fixed place along the target curve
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
    const { spread, startHeight, endHeight, waveHeight } = this.config;
    const source = {
      x: 0.12 + 0.07 * particle.radius * Math.cos(particle.angle),
      y: startHeight + spread * particle.radius * Math.sin(particle.angle),
    };
    const target = {
      x: 0.78 + 0.14 * particle.lane,
      y: endHeight + waveHeight * Math.sin(particle.lane * 2 * Math.PI),
    };
    const eased = progress * progress * (3 - 2 * progress); // slow start and finish
    return {
      x: source.x + (target.x - source.x) * progress,
      y: source.y + (target.y - source.y) * eased,
    };
  }
}

if (typeof module !== "undefined") module.exports = FlowField;
