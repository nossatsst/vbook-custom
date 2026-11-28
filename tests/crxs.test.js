"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const extension = path.resolve(__dirname, "../crxs");

test("CRXS stays explicitly blocked rather than shipping guessed source", function () {
    assert.equal(fs.existsSync(path.join(extension, "plugin.json")), false);
    assert.equal(fs.existsSync(path.join(extension, "src")), false);
    const readme = fs.readFileSync(path.join(extension, "README.md"), "utf8");
    assert.match(readme, /HTTP 403/);
    assert.match(readme, /Cloudflare/);
    assert.match(readme, /not device-tested/i);
    assert.match(readme, /https:\/\/crxs\.me\//);
});
