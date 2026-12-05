// Integration checks on the static page: node --test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

test("ids are unique and in-page links resolve", () => {
  assert.strictEqual(new Set(ids).size, ids.length);
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(target), target);
});

test("local assets exist", () => {
  for (const [, file] of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});

test("every training tab has a panel", () => {
  for (const stage of ["pre", "mid", "post"]) assert.ok(ids.includes(`panel-${stage}`));
});
