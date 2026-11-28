'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const root = path.resolve(__dirname, '../cool18');

test('Cool18 records the age-gate blocker without a fake adapter package', function () {
    const doc = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
    assert.ok(doc.includes('https://www.cool18.com/'));
    assert.ok(doc.includes('index.php?isok=true'));
    assert.ok(doc.includes('not followed'));
    assert.ok(doc.includes('unconfirmed'));
    assert.equal(fs.existsSync(path.join(root, 'plugin.json')), false);
    assert.equal(fs.existsSync(path.join(root, 'src')), false);
    assert.equal(fs.existsSync(path.join(root, 'plugin.zip')), false);
});
test('optional saved evidence contains only the age-confirmation entry and exit links', {
    skip: !process.env.COOL18_GATE_FIXTURE
}, function () {
    const script = [
        'import sys,pathlib,json',
        'from bs4 import BeautifulSoup',
        'raw=pathlib.Path(sys.argv[1]).read_bytes()',
        's=BeautifulSoup(raw,"html.parser")',
        'print(json.dumps({"bytes":len(raw),"links":[a.get("href") for a in s.select("a[href]")],"gate":bool(s.select("main .alert .allow_button"))}))'
    ].join('\n');
    const result = spawnSync(process.env.PYTHON || 'python', ['-I', '-c', script, path.resolve(process.env.COOL18_GATE_FIXTURE)], {
        cwd: root, encoding: 'utf8'
    });
    assert.equal(result.status, 0, 'Isolated parser failed (requires beautifulsoup4).');
    const data = JSON.parse(result.stdout);
    assert.equal(data.bytes, 1430);
    assert.equal(data.gate, true);
    assert.deepEqual(data.links, ['index.php?isok=true', 'https://www.vava8.com']);
});
test.todo('Cool18 adapter runtime acceptance is blocked by the unentered explicit age gate');
