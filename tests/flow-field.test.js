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

test("particles stay on screen and move left to right", () => {
  const field = new FlowField(config);
  for (const particle of field.particles) {
    const start = field.position(particle, 0);
    const end = field.position(particle, 1);
    assert.ok(end.x > start.x);
    for (const point of [start, end]) assert.ok(point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1);
  }
});
