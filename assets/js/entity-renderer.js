/** Draws a NeuronNetwork as a red "digital eye" on a canvas and runs the frame loop. */
class EntityRenderer {
  constructor(canvas, network, config) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.network = network;
    this.config = config;
    this.angle = 0;
    this.time = 0;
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

  /** Restarts the sequence from a freshly built network. */
  replay() {
    this.network.reset();
    this.time = 0;
    this.angle = 0;
    this.draw();
  }

  #tick(now) {
    // Clamp the gap so a background tab does not cause one huge jump.
    const seconds = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    this.time += seconds;
    this.angle += this.config.rotationSpeed * seconds;
    this.network.step(seconds);
    this.draw();
    this.frame = requestAnimationFrame((next) => this.#tick(next));
  }

  draw() {
    const ctx = this.context;
    const wide = this.width > 900;
    const cx = this.width * (wide ? 0.68 : 0.5);
    const cy = this.height * (wide ? 0.42 : 0.28);
    const intro = Math.min(1, 0.35 + this.time / 2); // the entity expands on load and replay
    const size = Math.min(this.width * (wide ? 0.26 : 0.42), this.height * (wide ? 0.36 : 0.22)) * intro;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = "lighter"; // overlapping light adds up

    const points = this.network.neurons.map((n) => this.#project(n, cx, cy, size));
    this.#drawRays(cx, cy, size);
    this.#drawLinks(points);
    this.#drawPulses(points);
    this.#drawNeurons(points);
    this.#drawCore(cx, cy, size);
  }

  /** Rotates around the vertical axis, then applies simple perspective. */
  #project(neuron, cx, cy, size) {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    const x = neuron.x * cos - neuron.z * sin;
    const depth = neuron.x * sin + neuron.z * cos;
    const scale = 2.6 / (2.6 - depth);
    return { x: cx + x * size * scale, y: cy + neuron.y * size * scale, scale, glow: neuron.glow };
  }

  #drawRays(cx, cy, size) {
    const ctx = this.context;
    ctx.lineWidth = 1;
    for (let i = 0; i < 96; i += 1) {
      const a = (i / 96) * 2 * Math.PI - this.angle * 0.6;
      const reach = size * (1.08 + 0.3 * Math.abs(Math.sin(i * 12.9 + this.time * 1.4)));
      ctx.strokeStyle = "rgba(190, 10, 30, 0.2)";
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * size * 0.3, cy + Math.sin(a) * size * 0.3);
      ctx.lineTo(cx + Math.cos(a) * reach, cy + Math.sin(a) * reach);
      ctx.stroke();
    }
  }

  #drawLinks(points) {
    const ctx = this.context;
    ctx.strokeStyle = "rgba(255, 35, 45, 0.13)";
    ctx.beginPath();
    this.network.neurons.forEach((neuron, i) => {
      for (const j of neuron.links) {
        ctx.moveTo(points[i].x, points[i].y);
        ctx.lineTo(points[j].x, points[j].y);
      }
    });
    ctx.stroke();
  }

  #drawPulses(points) {
    const ctx = this.context;
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 90, 70, 0.85)";
    for (const { from, to, progress } of this.network.pulses) {
      const a = points[from];
      const b = points[to];
      const tail = Math.max(0, progress - 0.3);
      ctx.beginPath();
      ctx.moveTo(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail);
      ctx.lineTo(a.x + (b.x - a.x) * progress, a.y + (b.y - a.y) * progress);
      ctx.stroke();
    }
  }

  #drawNeurons(points) {
    const ctx = this.context;
    for (const point of points) {
      if (point.glow > 0) {
        ctx.fillStyle = `rgba(255, 40, 40, ${0.28 * point.glow})`;
        this.#dot(point.x, point.y, 9 * point.glow * point.scale);
      }
      ctx.fillStyle = `rgba(255, ${60 + 170 * point.glow}, ${60 + 150 * point.glow}, ${0.55 + 0.45 * point.glow})`;
      this.#dot(point.x, point.y, 1.4 * point.scale);
    }
  }

  /** The pulsing iris and rotating broken rings at the centre. */
  #drawCore(cx, cy, size) {
    const ctx = this.context;
    const beat = 1 + 0.07 * Math.sin(this.time * 3);
    const radius = size * 0.34 * beat;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    glow.addColorStop(0, "rgba(0, 0, 0, 0)");
    glow.addColorStop(0.45, "rgba(120, 0, 12, 0.25)");
    glow.addColorStop(0.62, "rgba(255, 45, 45, 0.6)");
    glow.addColorStop(1, "rgba(120, 0, 12, 0)");
    ctx.fillStyle = glow;
    this.#dot(cx, cy, radius);

    ctx.strokeStyle = "rgba(255, 60, 55, 0.55)";
    [0.2, 0.28, 0.44].forEach((factor, i) => {
      const spin = this.time * (i % 2 ? -0.5 : 0.35) * (i + 1);
      for (let arc = 0; arc < 3; arc += 1) {
        const start = spin + (arc * 2 * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(cx, cy, size * factor * beat, start, start + 1.4);
        ctx.stroke();
      }
    });
  }

  #dot(x, y, radius) {
    this.context.beginPath();
    this.context.arc(x, y, radius, 0, 2 * Math.PI);
    this.context.fill();
  }
}
