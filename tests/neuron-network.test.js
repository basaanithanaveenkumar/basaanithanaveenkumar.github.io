// Unit tests: node --test
const test = require("node:test");
const assert = require("node:assert");
const config = require("../assets/js/entity-config.js");
const NeuronNetwork = require("../assets/js/neuron-network.js");

test("builds the configured neurons without self links", () => {
  const network = new NeuronNetwork(config);
  assert.strictEqual(network.neurons.length, config.neuronCount);
  network.neurons.forEach((neuron, i) => {
    assert.strictEqual(neuron.links.length, config.linksPerNeuron);
    assert.ok(!neuron.links.includes(i));
  });
});

test("firing lights a neuron and sends pulses", () => {
  const network = new NeuronNetwork(config);
  network.fire(0);
  assert.strictEqual(network.neurons[0].glow, 1);
  assert.strictEqual(network.pulses.length, config.linksPerNeuron);
});

test("an arriving pulse fires its target", () => {
  const network = new NeuronNetwork({ ...config, spontaneousRate: 0 });
  network.fire(0);
  const target = network.pulses[0].to;
  network.step(1 / config.pulseSpeed);
  assert.strictEqual(network.neurons[target].glow, 1);
});

test("pulses stay bounded and reset clears them", () => {
  const network = new NeuronNetwork({ ...config, spontaneousRate: 500, spreadChance: 1 });
  for (let i = 0; i < 200; i += 1) network.step(0.05);
  assert.ok(network.pulses.length <= config.maxPulses);
  network.reset();
  assert.strictEqual(network.pulses.length, 0);
});
