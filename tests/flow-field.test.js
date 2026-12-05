// Unit tests: node --test
const test = require("node:test");
const assert = require("node:assert");
const config = require("../assets/js/flow-config.js");
const FlowField = require("../assets/js/flow-field.js");

test("creates the configured particles", () => {
  assert.strictEqual(new FlowField(config).particles.length, config.particleCount);
});

test("progress wraps around", () => {
  const field = new FlowField(config);
  field.step(1000);
  assert.ok(field.particles.every((p) => p.progress >= 0 && p.progress < 1));
});

test("particles cross the whole width from left to right", () => {
  const field = new FlowField(config);
  for (const particle of field.particles) {
    const start = field.position(particle, 0);
    const end = field.position(particle, 1);
    assert.ok(start.x < 0 && end.x > 1);
    for (const point of [start, end]) assert.ok(point.y >= 0 && point.y <= 1);
  }
});

test("horizontal speed is constant, so dots never slow to a stop", () => {
  const field = new FlowField(config);
  const [particle] = field.particles;
  const x = (progress) => field.position(particle, progress).x;
  assert.ok(Math.abs((x(1) - x(0.9)) - (x(0.5) - x(0.4))) < 1e-9);
});
