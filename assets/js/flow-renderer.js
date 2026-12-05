/** Draws a FlowField on a canvas and runs the frame loop. */
class FlowRenderer {
  constructor(canvas, field) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.field = field;
    this.frame = null;
    this.last = 0;
  }

  /** Matches the backing store to the element size, capped at 2x for performance. */
  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = this.width * ratio;
    this.canvas.height = this.height * ratio;
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.draw();
  }

  start() {
    if (this.frame !== null) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((now) => this.#tick(now));
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  #tick(now) {
    // Clamp the gap so a background tab does not cause one huge jump.
    this.field.step(Math.min((now - this.last) / 1000, 0.05));
    this.last = now;
    this.draw();
    this.frame = requestAnimationFrame((next) => this.#tick(next));
  }

  draw() {
    const ctx = this.context;
    ctx.clearRect(0, 0, this.width, this.height);
    this.#manifold();
    const { colors } = this.field.config;
    const narrow = this.width < 700;
    this.field.particles.forEach((particle, i) => {
      if (narrow && i % 2 === 1) return; // half the dots on phones, so they do not clump
      const color = colors[i % colors.length];
      const head = this.field.position(particle);
      const size = (1.8 + 2.4 * particle.progress) * (narrow ? 0.7 : 1);
      // Every third dot leaves a comet trail, which shows the direction of flow.
      if (i % 3 === 0) this.#trail(particle, color);
      // Every twelfth dot gets a halo so that bright "signals" stand out.
      if (i % 12 === 0) this.#dot(head, size * 3.2, color, 0.18);
      this.#dot(head, size, color, 0.55 + 0.45 * particle.progress);
    });
    ctx.globalAlpha = 1;
  }

  #dot(point, radius, color, alpha) {
    const ctx = this.context;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(point.x * this.width, point.y * this.height, radius, 0, 2 * Math.PI);
    ctx.fill();
  }

  /** The structured target curve, drawn with a glow and a light sweeping along it. */
  #manifold() {
    const ctx = this.context;
    const at = (lane) => this.field.position({ angle: 0, radius: 0, lane }, 1);
    ctx.globalAlpha = 1;
    ctx.lineCap = "round";
    ctx.shadowColor = "#ff2d55";
    ctx.shadowBlur = 22;
    ctx.strokeStyle = "#d5122a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let k = 0; k <= 60; k += 1) {
      const point = at(k / 60);
      ctx.lineTo(point.x * this.width, point.y * this.height);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    this.#dot(at((this.field.particles[0].progress * 3) % 1), 9, "#ff6a00", 1);
  }

  #trail(particle, color) {
    const ctx = this.context;
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k <= 8; k += 1) {
      const point = this.field.position(particle, Math.max(0, particle.progress - 0.018 * k));
      ctx.lineTo(point.x * this.width, point.y * this.height);
    }
    ctx.stroke();
  }
}
