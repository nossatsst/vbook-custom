const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '../uukanshu');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'src/config.js'), 'utf8'), context);

test('UU看書 normalizes only its official reading host', () => {
    assert.equal(context.normalizeUrl('//uukanshu.cc/book/27265/'), 'https://uukanshu.cc/book/27265/');
    assert.equal(context.normalizeUrl('http://uukanshu.cc/book/27265'), 'https://uukanshu.cc/book/27265');
    for (const url of ['https://example.com/a', '//example.com/a', 'https://uukanshu.cc.evil.example/a', 'https://uukanshu.cc@evil.example/a', 'javascript:alert(1)']) assert.throws(() => context.normalizeUrl(url));
});

test('book URLs restore the trailing slash removed by the app', () => {
    assert.equal(context.bookUrl('/book/27265'), 'https://uukanshu.cc/book/27265/');
    assert.equal(context.bookUrl('/book/27265/?from=test'), 'https://uukanshu.cc/book/27265/');
    assert.throws(() => context.bookUrl('/book/27265/17692325.html'));
    assert.throws(() => context.bookUrl('/class_1_1.html'));
});

test('chapter routes retain book and chapter identity', () => {
    assert.equal(context.chapterUrl('/book/27265/17692325.html#read'), 'https://uukanshu.cc/book/27265/17692325.html');
    assert.throws(() => context.chapterUrl('/book/27265/'));
    assert.throws(() => context.chapterUrl('https://example.com/book/27265/17692325.html'));
});

test('cover URLs use the observed official image host', () => {
    assert.equal(context.imageUrl('http://image.uukanshu.cc/27/27265/27265s.jpg'), 'https://image.uukanshu.cc/27/27265/27265s.jpg');
    assert.equal(context.imageUrl(''), '');
    assert.equal(context.imageUrl('https://uukanshu.cc/modules/article/images/nocover.jpg'), '');
    for (const url of ['https://example.com/a.jpg', 'https://image.uukanshu.cc.evil.example/a.jpg', 'https://image.uukanshu.cc/a.jpg" onerror="x']) assert.throws(() => context.imageUrl(url));
});

test('HTTP failure prevents parsing; success uses UTF-8 and raw form bodies', () => {
    let request;
    context.fetch = (url, options) => {
        request = { url, options };
        return { ok: true, url, html(charset) { assert.equal(charset, 'utf-8'); return { select: () => ({ text: () => 'UU看書' }) }; } };
    };
    const body = 'searchkey=%E4%BF%AE%E4%BB%99&searchtype=all';
    context.httpDocument('/search', { method: 'POST', body });
    assert.equal(request.options.body, body);
    assert.equal(request.options.headers['Content-Type'], 'application/x-www-form-urlencoded');
    context.fetch = () => ({ ok: false, status: 403 });
    assert.throws(() => context.httpDocument('/'), /HTTP 403/);
    context.fetch = () => ({ ok: true, url: 'https://example.com/challenge' });
    assert.throws(() => context.httpDocument('/'), /chính thức/);
});

test('challenge pages fail instead of returning empty book data', () => {
    context.fetch = () => ({ ok: true, url: 'https://uukanshu.cc/', html: () => ({ select: () => ({ text: () => 'Just a moment...' }) }) });
    assert.throws(() => context.httpDocument('/'), /xác minh/);
});

test('BR-based chapter extraction removes executable tags and escapes visible text', () => {
    let removed;
    const content = {
        select: () => ({ remove: () => { removed = true; } }),
        html: () => 'alpha &amp; beta<br>\n<br />&lt;script&gt;visible&lt;/script&gt;<br/>last'
    };
    context.Html = { parse: value => ({ text: () => value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim() }) };
    assert.equal(context.chapterHtml(content), '<p>alpha &amp; beta</p><p>&lt;script&gt;visible&lt;/script&gt;</p><p>last</p>');
    assert.equal(removed, true);
    assert.throws(() => context.chapterHtml({ select: () => ({ remove() {} }), html: () => '<br />\n<br>' }), /công khai/);
});

test('list pagination restores completed-directory slash and permits real filters', () => {
    assert.equal(context.listUrl('https://uukanshu.cc/quanben'), 'https://uukanshu.cc/quanben/');
    for (const value of ['/class_1_2.html', '/top/allvisit_2.html', '/top/lastupdate_1.html', '/top/postdate_1.html', '/quanben/2.html']) {
        assert.equal(context.listUrl(value), 'https://uukanshu.cc' + value);
    }
    assert.throws(() => context.listUrl('/search'));
    assert.throws(() => context.listUrl('/book/27265/'));
});

test('search follows both observed path shapes and encodes raw Chinese cursor text', () => {
    assert.equal(context.searchPageUrl('/search/修仙_2.html'), 'https://uukanshu.cc/search/%E4%BF%AE%E4%BB%99_2.html');
    assert.equal(context.searchPageUrl('/search/%E4%BF%AE%E4%BB%99/1.html'), 'https://uukanshu.cc/search/%E4%BF%AE%E4%BB%99/1.html');
    assert.throws(() => context.searchPageUrl('2'));
    assert.throws(() => context.searchPageUrl('/search/%ZZ_2.html'));
    assert.throws(() => context.searchPageUrl('https://example.com/search/test_2.html'));
});

test('search validates actual minimum byte length without treating invalid input as no results', () => {
    assert.equal(context.searchKeyword('修仙'), '%E4%BF%AE%E4%BB%99');
    assert.equal(context.searchKeyword('abcd'), 'abcd');
    assert.throws(() => context.searchKeyword('仙'), /4 byte/);
    assert.throws(() => context.searchKeyword('abc'), /4 byte/);
});

function coverContext(response, doc) {
    const ctx = vm.createContext({});
    vm.runInContext(fs.readFileSync(path.join(root, 'src/config.js'), 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(path.join(root, 'src/cover.js'), 'utf8').replace("load('config.js');", ''), ctx);
    const calls = [];
    ctx.httpDocument = url => { calls.push({ page: url }); return doc; };
    ctx.fetch = (url, options) => { calls.push({ image: url, options }); return response; };
    return { ctx, calls };
}

const imageDoc = {
    select: () => ({ attr: () => 'https://image.uukanshu.cc/18/18893/18893s.jpg' })
};

test('list/search covers resolve lazily through the real book URL without extra page requests', () => {
    const ctx = vm.createContext({});
    vm.runInContext(fs.readFileSync(path.join(root, 'src/config.js'), 'utf8'), ctx);
    ctx.fetch = () => { throw new Error('Must not fetch detail while parsing the list'); };
    const row = {
        select: selector => selector === '.bookname a'
            ? { attr: () => '/book/18893/', text: () => 'Sample' }
            : { first() { return this; }, text: () => '' }
    };
    const doc = { select: () => [row] };
    const cards = ctx.bookCards(doc);
    assert.equal(cards[0].cover, 'https://uukanshu.cc/book/18893/#script=cover.js');
    assert.equal(cards[0].link, 'https://uukanshu.cc/book/18893/');
});

test('lazy cover script reads observed og:image and fetches it with the book referrer', () => {
    const { ctx, calls } = coverContext({
        ok: true,
        url: 'https://image.uukanshu.cc/18/18893/18893s.jpg',
        header: () => 'image/jpeg',
        base64: () => 'aW1hZ2U='
    }, imageDoc);
    assert.equal(ctx.execute('https://uukanshu.cc/book/18893'), 'aW1hZ2U=');
    assert.equal(calls[0].page, 'https://uukanshu.cc/book/18893/');
    assert.equal(calls[1].image, 'https://image.uukanshu.cc/18/18893/18893s.jpg');
    assert.equal(calls[1].options.headers.Referer, calls[0].page);
    assert.equal(calls.length, 2);
});

test('lazy covers reject off-site routes, HTTP errors, missing images and HTML challenges', () => {
    for (const response of [
        { ok: false, status: 403 },
        { ok: true, url: 'https://example.com/cover.jpg', header: () => 'image/jpeg' },
        { ok: true, header: () => 'text/html', base64: () => { throw new Error('must not parse'); } }
    ]) {
        const { ctx } = coverContext(response, imageDoc);
        assert.equal(ctx.execute('/book/18893/'), null);
    }
    const { ctx, calls } = coverContext({}, imageDoc);
    assert.equal(ctx.execute('https://example.com/book/18893/'), null);
    assert.equal(ctx.execute('/book/18893/1.html'), null);
    assert.equal(calls.length, 0);
    const missing = coverContext({}, { select: () => ({ attr: () => '' }) });
    assert.equal(missing.ctx.execute('/book/18893/'), null);
    assert.equal(missing.calls.length, 1);
});

test('manifest matches actual book URLs, never chapters or unrelated hosts', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
    const regexp = new RegExp('^(?:' + manifest.metadata.regexp + ')$');
    assert.ok(regexp.test('https://uukanshu.cc/book/27265/'));
    assert.ok(regexp.test('https://uukanshu.cc/book/27265'));
    assert.ok(!regexp.test('https://uukanshu.cc/book/27265/17692325.html'));
    assert.ok(!regexp.test('https://example.com/book/27265/'));
    assert.equal(manifest.config.DOMAIN.default, manifest.metadata.source);
    for (const file of Object.values(manifest.script)) assert.ok(fs.existsSync(path.join(root, 'src', file)), file);
});
