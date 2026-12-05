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
    this.field.particles.forEach((particle, i) => {
      const head = this.field.position(particle);
      // Every fifth dot leaves a short trail, which shows the direction of flow.
      if (i % 5 === 0) this.#trail(particle);
      const alpha = 0.25 + 0.6 * particle.progress;
      ctx.fillStyle = `rgba(213, 18, 42, ${alpha})`;
      ctx.beginPath();
      ctx.arc(head.x * this.width, head.y * this.height, 1.2 + 1.4 * particle.progress, 0, 2 * Math.PI);
      ctx.fill();
    });
  }

  /** The structured target curve that every particle settles onto. */
  #manifold() {
    const ctx = this.context;
    ctx.strokeStyle = "rgba(143, 10, 28, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let k = 0; k <= 60; k += 1) {
      const point = this.field.position({ angle: 0, radius: 0, lane: k / 60 }, 1);
      ctx.lineTo(point.x * this.width, point.y * this.height);
    }
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  #trail(particle) {
    const ctx = this.context;
    ctx.strokeStyle = "rgba(213, 18, 42, 0.16)";
    ctx.beginPath();
    for (let k = 0; k <= 8; k += 1) {
      const point = this.field.position(particle, Math.max(0, particle.progress - 0.025 * k));
      ctx.lineTo(point.x * this.width, point.y * this.height);
    }
    ctx.stroke();
  }
}
