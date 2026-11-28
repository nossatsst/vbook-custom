const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const root = path.join(__dirname, '../epo18');
const context = vm.createContext({ Response: { success(data, data2) { return { code: 0, data, data2 }; } } });
vm.runInContext(fs.readFileSync(path.join(root, 'src/config.js'), 'utf8'), context);

test('EPO18 restricts requests to the user-selected official host', () => {
    assert.equal(context.normalizeUrl('/novel/36436.html'), 'https://wap.epo18.com/novel/36436.html');
    assert.equal(context.normalizeUrl('http://wap.epo18.com/novel/36436.html'), 'https://wap.epo18.com/novel/36436.html');
    for (const value of ['https://example.com/a', 'https://wap.epo18.com.evil.example/a', 'https://wap.epo18.com@evil.example/a', 'javascript:alert(1)']) assert.throws(() => context.normalizeUrl(value));
});

test('book chapter and full catalog routes retain identity', () => {
    assert.equal(context.bookUrl('/novel/36436.html?q=1'), 'https://wap.epo18.com/novel/36436.html');
    assert.equal(context.chapterUrl('/novel/36436/4241476.html#read'), 'https://wap.epo18.com/novel/36436/4241476.html');
    assert.equal(context.catalogUrl('/novel/list/36436/1.html', '/novel/36436.html'), 'https://wap.epo18.com/novel/list/36436/1.html');
    assert.throws(() => context.catalogUrl('/novel/list/36436/1.html', '/novel/1.html'));
    assert.throws(() => context.bookUrl('/novel/36436/4241476.html'));
    assert.throws(() => context.chapterUrl('/novel/36436.html'));
});

test('list pagination accepts only actual category paths', () => {
    assert.equal(context.listUrl('/wapsort/16_2.html'), 'https://wap.epo18.com/wapsort/16_2.html');
    assert.throws(() => context.listUrl('/login.php'));
    assert.throws(() => context.listUrl('#'));
});

test('local search cursor is aligned and final page terminates', () => {
    assert.equal(context.searchOffset(''), 0);
    assert.equal(context.searchOffset('offset:20'), 20);
    assert.throws(() => context.searchOffset('2'));
    assert.throws(() => context.searchOffset('offset:21'));
    const items = Array.from({ length: 43 }, (_, i) => i);
    const second = context.searchSlice(items, 20);
    assert.equal(second.data.length, 20);
    assert.equal(second.data2, 'offset:40');
    const last = context.searchSlice(items, 40);
    assert.equal(last.data.length, 3);
    assert.equal(last.data2, '');
});

test('HTTP failures are not parsed and requests retain UTF8 form body', () => {
    let options;
    context.fetch = (url, opts) => {
        options = opts;
        return { ok: true, url, html(charset) { assert.equal(charset, 'utf-8'); return {}; } };
    };
    context.httpDocument('/s.php', { method: 'POST', body: 'type=articlename&s=%E9%83%BD%E5%B8%82' });
    assert.equal(options.headers['Content-Type'], 'application/x-www-form-urlencoded');
    context.fetch = () => ({ ok: false, status: 403 });
    assert.throws(() => context.httpDocument('/'), /HTTP 403/);
});

test('text output escapes HTML rather than executing downloaded markup', () => {
    assert.equal(context.htmlEscape('<script>"&'), '&lt;script&gt;&quot;&amp;');
});

test('manifest is NSFW and full URL matching excludes chapters', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
    const regexp = new RegExp('^(?:' + manifest.metadata.regexp + ')$');
    assert.equal(manifest.metadata.nsfw, true);
    assert.equal(manifest.config.DOMAIN.default, manifest.metadata.source);
    assert.ok(regexp.test('https://wap.epo18.com/novel/36436.html'));
    assert.ok(!regexp.test('https://wap.epo18.com/novel/36436/4241476.html'));
    for (const file of Object.values(manifest.script)) assert.ok(fs.existsSync(path.join(root, 'src', file)), file);
});
