const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const context = vm.createContext({});
const root = path.join(__dirname, '../faloo');
for (const name of ['config.js', 'gbk.js']) vm.runInContext(fs.readFileSync(path.join(root, 'src', name), 'utf8'), context);

function documentMock(scripts, gate = false) {
    return { select(selector) {
        if (selector === 'script:not([src])') return { forEach(fn) { scripts.forEach(html => fn({ html: () => html })); } };
        return { size: () => gate ? 1 : 0 };
    } };
}

test('Faloo only normalizes the official reading host', () => {
    assert.equal(context.normalizeUrl('//b.faloo.com/1484744.html'), 'https://b.faloo.com/1484744.html');
    assert.equal(context.normalizeUrl('http://b.faloo.com/1484744.html'), 'https://b.faloo.com/1484744.html');
    for (const url of ['https://example.com/a', '//u.faloo.com/login', 'https://b.faloo.com.evil.example/a', 'https://b.faloo.com@evil.example/a', 'javascript:alert(1)']) {
        assert.throws(() => context.normalizeUrl(url));
    }
});

test('book and actual catalog URLs resolve to the same canonical book', () => {
    assert.equal(context.bookUrl('/1484744.html?from=test'), 'https://b.faloo.com/1484744.html');
    assert.equal(context.bookUrl('/html_1484_1484744'), 'https://b.faloo.com/1484744.html');
    assert.equal(context.bookUrl('/html_1484_1484744/'), 'https://b.faloo.com/1484744.html');
    assert.equal(context.catalogUrl('/html_1484_1484744', '/1484744.html'), 'https://b.faloo.com/html_1484_1484744/');
    assert.throws(() => context.catalogUrl('/html_1484_1484744/', '/1.html'));
    assert.throws(() => context.bookUrl('/1484744_1.html'));
});

test('chapter URLs preserve book and public chapter numbers', () => {
    assert.equal(context.chapterUrl('/1484744_1.html#read'), 'https://b.faloo.com/1484744_1.html');
    assert.throws(() => context.chapterUrl('/1484744.html'));
    assert.throws(() => context.chapterUrl('/buy_1484744.html'));
});

test('cover URLs use only the observed official image host and preserve path', () => {
    assert.equal(context.imageUrl('http://img.faloo.com/Novel/498x705/1/1662/001662714.jpg'), 'https://img.faloo.com/Novel/498x705/1/1662/001662714.jpg');
    assert.equal(context.imageUrl(''), '');
    for (const url of ['https://example.com/a.jpg', 'https://img.faloo.com.evil.example/Novel/a.jpg', 'https://img.faloo.com/Novel/a.jpg\" onerror=\"x']) assert.throws(() => context.imageUrl(url));
});

test('chapter gate requires explicit free status and rejects VIP even with preview paragraphs', () => {
    assert.doesNotThrow(() => context.requireFreeChapter(documentMock(['is_vip=0;show_menu=1;'])));
    assert.throws(() => context.requireFreeChapter(documentMock(['is_vip=1;show_menu=1;'])), /VIP/);
    assert.throws(() => context.requireFreeChapter(documentMock(['is_vip=0;'], true)), /VIP/);
    assert.throws(() => context.requireFreeChapter(documentMock([])), /miễn phí/);
    assert.throws(() => context.requireFreeChapter(documentMock(['is_vip=2;'])), /miễn phí/);
});

test('HTTP failure stops before parsing and successful pages use GB18030', () => {
    let charset;
    context.fetch = () => ({ ok: true, url: 'https://b.faloo.com/1484744.html', html(value) { charset = value; return {}; } });
    context.httpDocument('/1484744.html');
    assert.equal(charset, 'gb18030');
    context.fetch = () => ({ ok: false, status: 403 });
    assert.throws(() => context.httpDocument('/1484744.html'), /HTTP 403/);
    context.fetch = () => ({ ok: true, url: 'https://example.com/challenge' });
    assert.throws(() => context.httpDocument('/1484744.html'), /chính thức/);
});

test('Chinese search uses verified GBK bytes and preserves actual next path', () => {
    assert.equal(context.encodeGbk('火影'), '%BB%F0%D3%B0');
    assert.equal(context.encodeGbk('a &='), 'a%20%26%3D');
    assert.equal(context.searchPageUrl('/l_0_2.html?t=1&k=火影'), 'https://b.faloo.com/l_0_2.html?t=1&k=%BB%F0%D3%B0');
    assert.equal(context.searchPageUrl('/l/0/1.html?t=1&k=%BB%F0%D3%B0'), 'https://b.faloo.com/l/0/1.html?t=1&k=%BB%F0%D3%B0');
    assert.throws(() => context.searchPageUrl('/l/0/1.html?t=1&k=%u706B%u5F71'));
    assert.throws(() => context.encodeGbk('😀'));
    assert.throws(() => context.searchPageUrl('2'));
    assert.throws(() => context.searchPageUrl('/l_0_2.html?t=2&k=abc'));
});

test('list routes permit observed library, genre landing and subcategory paths only', () => {
    for (const route of ['/y_0_1.html', '/y_0_0_0_0_6_1_1.html', '/y_44.html', '/m_44_index.html', '/l_44_69_1.html']) {
        assert.equal(context.listUrl(route), 'https://b.faloo.com' + route);
    }
    assert.throws(() => context.listUrl('/buy_1484744.html'));
    assert.throws(() => context.listUrl('/1484744_1.html'));
});

test('chapter text is escaped before becoming output HTML', () => {
    assert.equal(context.htmlEscape('<script>"&'), '&lt;script&gt;&quot;&amp;');
});

test('manifest routes detail and catalog links, not chapters or login pages', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
    const regex = new RegExp('^(?:' + manifest.metadata.regexp + ')$');
    for (const url of ['https://b.faloo.com/1484744.html', 'https://b.faloo.com/html_1484_1484744/', 'https://b.faloo.com/html_1484_1484744']) assert.ok(regex.test(url));
    assert.ok(!regex.test('https://b.faloo.com/1484744_1.html'));
    assert.ok(!regex.test('https://u.faloo.com/regist/login.aspx'));
    assert.equal(manifest.config.DOMAIN.default, manifest.metadata.source);
    for (const script of Object.values(manifest.script)) assert.ok(fs.existsSync(path.join(root, 'src', script)), script);
});
