'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

const root = path.resolve(__dirname, '../sinodan');
const src = path.join(root, 'src');
const base = 'https://www.sinodan.link';
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
const fixtures = process.env.SINODAN_FIXTURES ? JSON.parse(process.env.SINODAN_FIXTURES) : null;

// Structural DOM shim only: this does not claim jsoup/Rhino/phone acceptance.
// Python reads untrusted downloaded HTML as data, in isolated mode; no page JS runs.
const parser = [
    'import sys,json,pathlib',
    'from bs4 import BeautifulSoup,Tag',
    'raw=pathlib.Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else sys.stdin.buffer.read()',
    'soup=BeautifulSoup(raw,"html.parser")',
    'def tree(n):',
    ' return {"tag":n.name,"attrs":dict(n.attrs),"text":n.get_text(" ",strip=True),"html":n.decode_contents(),"children":[tree(c) for c in n.children if isinstance(c,Tag)]}',
    'print(json.dumps(tree(soup),ensure_ascii=True))'
].join('\n');
function parseHtml(html, file) {
    const result = spawnSync(process.env.PYTHON || 'python', ['-I', '-c', parser].concat(file ? [file] : []), {
        input: file ? undefined : html,
        encoding: 'utf8',
        maxBuffer: 32 * 1024 * 1024,
        cwd: root
    });
    if (result.status !== 0) throw new Error('Isolated HTML parser failed (requires Python + beautifulsoup4).');
    return wrap([JSON.parse(result.stdout)]);
}
function descendants(node) {
    let result = [];
    for (const child of node.children || []) result = result.concat(child, descendants(child));
    return result;
}
function matches(node, token) {
    const tag = token.match(/^[a-z][a-z0-9-]*/i);
    if (tag && node.tag !== tag[0]) return false;
    const id = token.match(/#([\w-]+)/);
    if (id && node.attrs.id !== id[1]) return false;
    for (const m of token.matchAll(/\.([\w-]+)/g)) {
        const classes = node.attrs.class || [];
        if (!classes.includes(m[1])) return false;
    }
    for (const m of token.matchAll(/\[([\w-]+)\]/g)) {
        if (!(m[1] in node.attrs)) return false;
    }
    return true;
}
function wrap(nodes) {
    return {
        select(selector) {
            const found = [];
            for (const group of selector.split(',')) {
                let level = nodes;
                for (const token of group.trim().split(/\s+/)) {
                    level = level.flatMap(descendants).filter(n => matches(n, token));
                }
                for (const node of level) if (!found.includes(node)) found.push(node);
            }
            return wrap(found);
        },
        size() { return nodes.length; },
        first() { return wrap(nodes.slice(0, 1)); },
        last() { return wrap(nodes.slice(-1)); },
        text() { return nodes.map(n => n.text).join(' '); },
        html() { return nodes.map(n => n.html).join('\n'); },
        attr(name) { return String(nodes.length ? nodes[0].attrs[name] || '' : ''); },
        forEach(callback) { nodes.forEach(n => callback(wrap([n]))); },
        remove() {
            // Fixture content contains no removed nodes; sanitization is checked separately.
            assert.equal(nodes.length, 0, 'Unexpected sanitizer node requires a richer local DOM shim.');
        }
    };
}
function runtime(filename, replies, domain) {
    const calls = [];
    const queue = (replies || []).slice();
    const context = vm.createContext({
        DOMAIN: domain === undefined ? base : domain,
        Response: {
            success(data, data2) { return { code: 0, data, data2 }; },
            error(data) { return { code: 1, data }; }
        },
        Html: { parse(html) { return parseHtml(html); } },
        fetch(url, options) {
            calls.push({ url, options });
            assert.ok(queue.length, 'Unexpected network request in local test.');
            const reply = queue.shift();
            return {
                ok: reply.ok !== false,
                status: reply.status || 200,
                url: reply.url || url,
                html() {
                    assert.notEqual(reply.ok, false, 'Must not parse a failed HTTP response.');
                    return reply.doc;
                }
            };
        }
    });
    let source = fs.readFileSync(path.join(src, filename), 'utf8');
    source = source.replace(/load\('([^']+)'\);/g, function (_, name) {
        assert.equal(name, 'config.js');
        const shared = fs.readFileSync(path.join(src, name), 'utf8');
        assert.ok(!/\bload\s*\(/.test(shared), 'Shared source must not recursively load.');
        return shared;
    });
    vm.runInContext(source, context, { filename });
    return { context, calls, execute() { return context.execute.apply(null, arguments); } };
}
function run(filename, args, doc, extra) {
    const env = runtime(filename, [Object.assign({ doc }, extra || {})]);
    return { result: env.execute.apply(null, args), calls: env.calls };
}
const sample = {
    list: '<div class="book-all-list"><li><a class="name" href="/list/19936.html">测试书目</a><p class="info">结构样本</p></li></div><div class="pagelistbox"><strong>1</strong><a href="/book/17485_2.html">2</a></div>',
    search: '<div class="book-all-list"><li><a class="name" href="/list/19936.html">测试书目</a></li></div><div class="pagelistbox"><strong>1</strong><a href="/search_top_%C8%FD_272_2.html">2</a></div>',
    book: '<div class="detail"><h1>测试书目</h1><p class="info">作者：测试作者<br>类型：其他<br>字数：10</p><span class="status">连载中</span></div><div class="book-intro"><div class="bd">结构简介</div></div><div class="chapter-list"><a href="/view/767547.html">3</a><a href="/view/767417.html">2</a><a href="/view/767265.html">1</a></div><div class="chapter-list"><a href="/view/767265.html">1</a><a href="/view/767417.html">2</a><a href="/view/767547.html">3</a></div><div class="mod page">共 1 页/3条记录</div>',
    chapter: '<h1 class="page-title">结构章节</h1><div id="nr1">段落一<br><br>段落二</div>'
};

test('standalone manifest, direct imports and ES5-compatible source surface', function () {
    assert.equal(manifest.metadata.source, base);
    assert.equal(manifest.config.DOMAIN.default, base);
    assert.equal(manifest.metadata.type, 'novel');
    assert.equal(manifest.metadata.nsfw, true);
    assert.equal(manifest.config.thread_num, 1);
    assert.ok(manifest.config.delay >= 1500);
    assert.ok(new RegExp('^(?:' + manifest.metadata.regexp + ')$').test(base + '/list/19936.html'));
    assert.ok(!new RegExp('^(?:' + manifest.metadata.regexp + ')$').test(base + '.evil/list/19936.html'));
    assert.deepEqual(fs.readdirSync(src).sort(), ['chap.js', 'config.js', 'detail.js', 'home.js', 'list.js', 'page.js', 'search.js', 'toc.js']);
    assert.equal(manifest.script.page, 'page.js');
    for (const file of fs.readdirSync(src)) {
        const source = fs.readFileSync(path.join(src, file), 'utf8');
        new vm.Script(source, { filename: file });
        assert.ok(!/(?:=>|`|\?\.|\?\?|\b(?:const|let|async|await)\b|\.flat(?:Map)?\s*\(|SELECTOR_|site\.com)/.test(source), file);
        assert.equal((source.match(/function execute\(/g) || []).length, file === 'config.js' ? 0 : 1);
    }
    for (const file of Object.values(manifest.script)) assert.ok(fs.existsSync(path.join(src, file)));
});
test('strict official hosts and route-specific validation, no arbitrary DOMAIN', function () {
    const ctx = runtime('config.js', [], 'https://evil.invalid').context;
    assert.equal(ctx.BASE_URL, base);
    for (const value of ['/list/19936.html', base + '/list/19936.html', '//www.sinodan.link/list/19936.html', 'http://www.sinodan.link/list/19936.html/']) {
        assert.equal(ctx.normalizeUrl(value, 'book'), base + '/list/19936.html');
    }
    for (const value of ['', '/list/0.html', '/view/767265.html', 'https://sinodan.link/list/19936.html', 'https://www.sinodan.link.evil/list/19936.html', 'https://evil.invalid/list/19936.html', 'https://user@www.sinodan.link/list/19936.html', 'https://www.sinodan.link:443/list/19936.html', '/list/../19936.html', '/list/%31.html', '/list/19936.html?x=1', '/list/19936.html#x', '/list/19936.html\n', '/list\\19936.html']) {
        assert.equal(ctx.normalizeUrl(value, 'book'), '', 'Reject unsupported route/host');
    }
    assert.equal(ctx.normalizeUrl('/search_top_%C8%FD_272_2.html', 'search'), base + '/search_top_%C8%FD_272_2.html');
});
test('home dynamically references the separate list contract', function () {
    const result = runtime('home.js').execute();
    assert.equal(result.code, 0);
    assert.equal(result.data.length, 1);
    assert.equal(result.data[0].script, 'list.js');
    assert.equal(result.data[0].input, '/book/index.html');
});
test('list and Chinese search return string tokens without re-encoding emitted bytes', function () {
    const list = run('list.js', ['/book/index.html', ''], parseHtml(sample.list));
    assert.equal(list.result.code, 0);
    assert.equal(list.result.data.length, 1);
    assert.equal(list.result.data2, base + '/book/17485_2.html');
    const search = run('search.js', ['三', ''], parseHtml(sample.search));
    assert.equal(search.result.code, 0);
    assert.equal(search.calls[0].url, base + '/wap.php?action=search');
    assert.equal(search.calls[0].options.method, 'POST');
    assert.equal(search.calls[0].options.headers['Content-Type'], 'application/x-www-form-urlencoded');
    assert.equal(search.calls[0].options.body, 'objectType=2&wd=%E4%B8%89');
    assert.equal(search.result.data2, base + '/search_top_%C8%FD_272_2.html');
    const second = run('search.js', ['三', search.result.data2], parseHtml('<div class="book-all-list"><li><a class="name" href="/list/3325.html">测试</a></li></div><div class="pagelistbox"><strong>2</strong><a href="/search_top_%C8%FD_272_3.html">3</a></div>'));
    assert.equal(second.calls[0].url, search.result.data2);
    assert.equal(second.result.data2, base + '/search_top_%C8%FD_272_3.html');
});
test('zero search is success; arbitrary page tokens fail before fetch', function () {
    const empty = run('search.js', ['西游记', ''], parseHtml('<div class="book-all-list">共 0 页/0条记录</div>'));
    assert.equal(empty.result.code, 0);
    assert.equal(empty.result.data.length, 0);
    assert.equal(empty.result.data2, '');
    for (const [file, args] of [['search.js', ['三', '2']], ['list.js', ['/book/index.html', 'https://evil.invalid/book/17485_2.html']], ['chap.js', ['https://evil.invalid/view/1.html']], ['detail.js', ['/view/767265.html']], ['toc.js', ['/list/0.html']]]) {
        const env = runtime(file);
        assert.equal(env.execute.apply(null, args).code, 1);
        assert.equal(env.calls.length, 0);
    }
});
test('HTTP failures and unexpected redirects are not parsed', function () {
    assert.equal(run('detail.js', ['/list/19936.html'], null, { ok: false, status: 403 }).result.code, 1);
    assert.equal(run('chap.js', ['/view/767265.html'], null, { url: 'https://evil.invalid/' }).result.code, 1);
    assert.equal(run('list.js', ['/book/index.html', ''], parseHtml('<form>Login</form>')).result.code, 1);
});
test('detail metadata and ordered complete TOC, not the recent-update widget', function () {
    const doc = parseHtml(sample.book);
    const detail = run('detail.js', ['/list/19936.html'], doc).result;
    assert.equal(detail.code, 0);
    assert.equal(detail.data.author, '测试作者');
    assert.equal(detail.data.nsfw, true);
    assert.equal(detail.data.ongoing, true);
    assert.ok(!('cover' in detail.data));
    const toc = run('toc.js', ['/list/19936.html'], doc).result;
    assert.equal(toc.code, 0);
    assert.deepEqual(Array.from(toc.data, x => x.url), [767265, 767417, 767547].map(id => base + '/view/' + id + '.html'));
});
test('unknown pagination and truncated TOC fail rather than silently truncating', function () {
    for (const html of [sample.book.replace('共 1 页', '共 2 页'), sample.book.replace('/3条记录', '/4条记录'), sample.book.replace('共 1 页/3条记录', '')]) {
        assert.equal(run('toc.js', ['/list/19936.html'], parseHtml(html)).result.code, 1);
        assert.equal(run('page.js', ['/list/19936.html'], parseHtml(html)).result.code, 1);
    }
});

function pagedBook(book, total, current, actualCount) {
    const pages = Math.ceil(total / 30);
    const count = actualCount === undefined ? Math.min(30, total - (current - 1) * 30) : actualCount;
    let html = '<div class="detail"><h1>Synthetic book</h1></div>';
    if (current === 1) html += '<div class="chapter-list"><a href="/view/9.html">Recent only</a></div>';
    html += '<div class="chapter-list">';
    for (let i = 0; i < count; i++) {
        const id = 1000 + (current - 1) * 30 + i;
        html += '<a href="/view/' + id + '.html">Synthetic ' + id + '</a>';
    }
    html += '</div><div class="mod page"><div class="pagelistbox"><strong>' + current + '</strong><select>';
    for (let page = 1; page <= pages; page++) html += '<option value="/list/' + book + '_' + total + '_' + page + '.html">' + page + '</option>';
    return html + '</select></div></div>';
}

test('one-page discovery still returns one absolute URL and the same ordered chapters', function () {
    const doc = parseHtml(sample.book);
    const result = run('page.js', ['/list/19936.html'], doc).result;
    assert.equal(result.code, 0);
    assert.deepEqual(Array.from(result.data), [base + '/list/19936.html']);
    const toc = run('toc.js', [result.data[0]], doc).result;
    assert.equal(toc.data.length, 3);
});

test('multi-page TOC discovery uses every actual option URL in order and correct book identity', function () {
    const first = parseHtml(pagedBook('24318', 48, 1));
    const result = run('page.js', ['/list/24318.html'], first).result;
    assert.equal(result.code, 0);
    assert.deepEqual(Array.from(result.data), [base + '/list/24318_48_1.html', base + '/list/24318_48_2.html']);
    const a = run('toc.js', [result.data[0]], first).result;
    const b = run('toc.js', [result.data[1]], parseHtml(pagedBook('24318', 48, 2))).result;
    assert.equal(a.code, 0); assert.equal(b.code, 0);
    assert.equal(a.data.length, 30); assert.equal(b.data.length, 18);
    const all = Array.from(a.data).concat(Array.from(b.data));
    assert.equal(new Set(all.map(x => x.url)).size, 48);
    assert.deepEqual(all.map(x => x.url), Array.from({ length: 48 }, (_, i) => base + '/view/' + (1000 + i) + '.html'));
    const many = run('page.js', ['/list/25027.html'], parseHtml(pagedBook('25027', 190, 1))).result;
    assert.equal(many.code, 0); assert.equal(many.data.length, 7);
    assert.equal(many.data[6], base + '/list/25027_190_7.html');
});

test('pagination rejects foreign books, changed totals, missing options, invalid and wrong page identities', function () {
    const first = pagedBook('24318', 48, 1);
    for (const html of [
        first.replace('24318_48_2', '19936_48_2'),
        first.replace('24318_48_2', '24318_49_2'),
        first.replace('<option value="/list/24318_48_2.html">2</option>', ''),
        first.replace('/list/24318_48_2.html', 'https://evil.invalid/list/24318_48_2.html'),
        first.replace('24318_48_2', '24318_48_3'),
        first.replace('<strong>1</strong>', '<strong>2</strong>'),
        first.replace('<strong>1</strong>', ''),
        first.replace('<option value="/list/24318_48_2.html">2', '<option value="/list/24318_48_2.html">3')
    ]) assert.equal(run('page.js', ['/list/24318.html'], parseHtml(html)).result.code, 1);
    for (const input of ['/list/24318_49_1.html', '/list/24318_48_3.html', '/list/19936_48_1.html']) assert.equal(run('toc.js', [input], parseHtml(first)).result.code, 1);
});

test('each page count is enforced; duplicate or invalid chapter links cannot mask truncation', function () {
    for (const [input, html] of [
        ['/list/24318_48_1.html', pagedBook('24318', 48, 1, 29)],
        ['/list/24318_48_2.html', pagedBook('24318', 48, 2, 17)],
        ['/list/24318_48_2.html', pagedBook('24318', 48, 2, 19)],
        ['/list/24318_48_1.html', pagedBook('24318', 48, 1).replace('/view/1001.html', '/view/1000.html')],
        ['/list/24318_48_1.html', pagedBook('24318', 48, 1).replace('/view/1001.html', 'https://evil.invalid/view/1001.html')]
    ]) assert.equal(run('toc.js', [input], parseHtml(html)).result.code, 1);
});

test('TOC page URLs are not accepted as book details and invalid page routes never fetch', function () {
    const ctx = runtime('config.js').context;
    assert.equal(ctx.normalizeUrl('/list/24318_48_2.html', 'toc'), base + '/list/24318_48_2.html');
    assert.equal(ctx.normalizeUrl('/list/24318_48_2.html', 'book'), '');
    for (const input of ['/list/24318_0_1.html', '/list/24318_48_0.html', '/list/24318_48_2.html?x=1', '/list/24318_48_2.html#x', '/list/24318_48_2.html/../a', '//evil.invalid/list/24318_48_2.html']) {
        const env = runtime('toc.js');
        assert.equal(env.execute(input).code, 1);
        assert.equal(env.calls.length, 0);
    }
});
test('chapter returns only the observed body with paragraph breaks and title', function () {
    const result = run('chap.js', ['/view/767265.html'], parseHtml(sample.chapter)).result;
    assert.equal(result.code, 0);
    assert.ok(result.data.includes('<br'));
    assert.equal(result.data2, '结构章节');
    assert.equal(run('chap.js', ['/view/767265.html'], parseHtml('<h1>Unavailable</h1>')).result.code, 1);
});
test('optional saved live evidence: full list/search/detail/TOC/read chains, structural output only', { skip: !fixtures }, function () {
    function doc(label) {
        assert.ok(fixtures[label], 'Missing live fixture label: ' + label);
        return parseHtml('', path.resolve(fixtures[label], 'payload.html'));
    }
    const c1 = run('list.js', ['/book/index.html', ''], doc('catalog')).result;
    const c2 = run('list.js', ['/book/index.html', c1.data2], doc('catalog2')).result;
    assert.equal(c1.code, 0); assert.equal(c2.code, 0);
    assert.equal(c1.data.length, 30); assert.equal(c2.data.length, 30);
    assert.equal(c1.data2, base + '/book/17485_2.html');
    assert.equal(c2.data2, base + '/book/17485_3.html');
    const search = run('search.js', ['三国', ''], doc('search')).result;
    assert.equal(search.code, 0); assert.equal(search.data.length, 11); assert.equal(search.data2, '');
    const s1 = run('search.js', ['三', ''], doc('searchMany')).result;
    const s2 = run('search.js', ['三', s1.data2], doc('search2')).result;
    assert.equal(s1.code, 0); assert.equal(s2.code, 0);
    assert.equal(s1.data.length, 20); assert.equal(s2.data.length, 20);
    assert.equal(s1.data2, base + '/search_top_%C8%FD_272_2.html');
    assert.equal(s2.data2, base + '/search_top_%C8%FD_272_3.html');
    assert.equal(s2.data.filter(x => s1.data.some(y => y.link === x.link)).length, 0);
    const book = base + '/list/19936.html';
    const detail = run('detail.js', [book], doc('detail')).result;
    assert.equal(detail.code, 0); assert.ok(detail.data.name.length > 0); assert.ok(detail.data.author.length > 0);
    const toc = run('toc.js', [book], doc('detail')).result;
    assert.equal(toc.code, 0); assert.equal(toc.data.length, 3);
    assert.equal(toc.data[0].url, base + '/view/767265.html');
    const chapterDoc = doc('chapter');
    const chapter = run('chap.js', [toc.data[0].url], chapterDoc).result;
    assert.equal(chapter.code, 0);
    assert.ok(chapter.data === chapterDoc.select('#nr1').html().trim(), 'Body differs from source container.');
    assert.ok(chapter.data.length > 6000);
    assert.equal(chapterDoc.select('#nr1 br').size(), 186);
    assert.ok(chapter.data2.length > 0);
    const larger = run('toc.js', [base + '/list/3325.html'], doc('larger')).result;
    assert.equal(larger.code, 0); assert.equal(larger.data.length, 22);
    const zero = run('search.js', ['西游记', ''], doc('zero')).result;
    assert.equal(zero.code, 0); assert.equal(zero.data.length, 0); assert.equal(zero.data2, '');
});
