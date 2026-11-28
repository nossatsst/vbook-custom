const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const context = vm.createContext({});
const root = path.join(__dirname, '../qbtr');
for (const name of ['config.js', 'gbk.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, 'src', name), 'utf8'), context);
}

test('QBTR accepts only official hosts and upgrades to HTTPS', () => {
    assert.equal(context.normalizeUrl('/tongren/10235.html'), 'https://qbtr.cc/tongren/10235.html');
    assert.equal(context.normalizeUrl('http://www.qbtr.cc/changgui/10092.html'), 'https://qbtr.cc/changgui/10092.html');
    for (const url of ['https://example.com/a', '//example.com/a', 'https://qbtr.cc.example.com/a', 'https://qbtr.cc@evil.example/a', 'javascript:alert(1)']) {
        assert.throws(() => context.normalizeUrl(url));
    }
});

test('both actual book categories and their chapter URLs are supported', () => {
    for (const category of ['tongren', 'changgui']) {
        assert.equal(context.bookUrl('/' + category + '/10235.html?from=test'), 'https://qbtr.cc/' + category + '/10235.html');
        assert.equal(context.chapterUrl('/' + category + '/10235/1.html#read'), 'https://qbtr.cc/' + category + '/10235/1.html');
        assert.equal(context.publicBookLink('/' + category + '/10235.html'), 'https://qbtr.cc/' + category + '/10235.html');
    }
    assert.throws(() => context.bookUrl('/member/1.html'));
    assert.throws(() => context.chapterUrl('/tongren/10235.html'));
    assert.throws(() => context.bookUrl('/tongren/10235/1.html'));
    assert.equal(context.publicBookLink('/member/1.html'), '');
});

test('lists restore app-stripped slashes and retain real index_N paging paths', () => {
    for (const category of ['tongren', 'changgui', 'hot']) {
        assert.equal(context.listUrl('https://qbtr.cc/' + category), 'https://qbtr.cc/' + category + '/');
        assert.equal(context.listUrl('/' + category + '/index_2.html'), 'https://qbtr.cc/' + category + '/index_2.html');
    }
    assert.throws(() => context.listUrl('/member/'));
    assert.throws(() => context.listUrl('/e/search/index.php'));
});

test('search accepts observed opaque cursors, not numeric or offsite tokens', () => {
    const cursor = 'https://qbtr.cc/e/search/result/index.php?page=1&searchid=8201791';
    assert.equal(context.searchPageUrl(cursor), cursor);
    assert.equal(context.searchPageUrl('/e/search/result/?searchid=8201791'), 'https://qbtr.cc/e/search/result/?searchid=8201791');
    for (const value of ['2', '/e/search/index.php?searchid=1', '/e/search/result/?page=1', 'https://example.com/e/search/result/?searchid=1']) {
        assert.throws(() => context.searchPageUrl(value));
    }
});

test('GBK bytes match the live Chinese search form', () => {
    assert.equal(context.encodeGbk('火影'), '%BB%F0%D3%B0');
    assert.equal(context.encodeGbk('中文'), '%D6%D0%CE%C4');
    assert.equal(context.encodeGbk('a &+=/#?'), 'a%20%26%2B%3D%2F%23%3F');
    assert.throws(() => context.encodeGbk('😀'));
});

test('search length follows the observed 30-byte GBK limit, not JS character count', () => {
    assert.equal(context.searchKeyword('中'.repeat(15)), context.encodeGbk('中'.repeat(15)));
    assert.throws(() => context.searchKeyword('中'.repeat(16)), /30 byte GBK/);
    assert.equal(context.searchKeyword('a'.repeat(30)), 'a'.repeat(30));
    assert.throws(() => context.searchKeyword('a'.repeat(31)), /30 byte GBK/);
    assert.equal(context.searchKeyword('中'.repeat(14) + 'aa'), context.encodeGbk('中'.repeat(14) + 'aa'));
    assert.equal(context.searchKeyword('&'.repeat(30)), '%26'.repeat(30));
});

test('title suffix cleanup preserves ordinary parenthesized names', () => {
    assert.equal(context.cleanBookName(' 标题(全本) '), '标题');
    assert.equal(context.cleanBookName('标题（至298章）'), '标题');
    assert.equal(context.cleanBookName('标题(1-393)'), '标题');
    assert.equal(context.cleanBookName('标题（故事）'), '标题（故事）');
    assert.equal(context.htmlEscape('<script>"&'), '&lt;script&gt;&quot;&amp;');
});

test('requests fail before parsing on HTTP failure and preserve raw GBK form body', () => {
    let received;
    context.fetch = (url, options) => {
        received = { url, options };
        return { ok: true, url, html: charset => charset };
    };
    const body = 'keyboard=%BB%F0%D3%B0&show=title&classid=0';
    const response = context.httpPage('/e/search/index.php', { method: 'POST', body });
    assert.equal(received.options.body, body);
    assert.equal(received.options.headers['Content-Type'], 'application/x-www-form-urlencoded');
    assert.equal(context.readDocument(response), 'gbk');
    context.fetch = () => ({ ok: false, status: 403 });
    assert.throws(() => context.httpPage('/'), /HTTP 403/);
    context.fetch = () => ({ ok: true, url: 'https://example.com/blocked' });
    assert.throws(() => context.httpPage('/'), /qbtr/);
});

test('manifest matches both real detail URLs and all declared files exist', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
    const regexp = new RegExp('^(?:' + manifest.metadata.regexp + ')$');
    for (const url of ['https://qbtr.cc/tongren/10235.html', 'https://qbtr.cc/changgui/10092.html']) assert.ok(regexp.test(url));
    assert.ok(!regexp.test('https://qbtr.cc/tongren/10235/1.html'));
    assert.ok(!regexp.test('https://example.com/tongren/10235.html'));
    assert.equal(manifest.metadata.nsfw, true);
    assert.equal(manifest.config.DOMAIN.default, manifest.metadata.source);
    for (const script of [...Object.values(manifest.script), 'list.js', 'config.js', 'gbk.js']) {
        assert.ok(fs.existsSync(path.join(root, 'src', script)), script);
    }
});
