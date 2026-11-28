const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../alicesw/src/config.js'), 'utf8');
function create(extra = {}) {
    const context = vm.createContext(extra);
    vm.runInContext(source, context);
    return context;
}
const context = create();
vm.runInContext(fs.readFileSync(path.join(__dirname, '../alicesw/src/chap.js'), 'utf8').replace("load('config.js');", ''), context);

test('AliceSW accepts official URLs and retains public numbers', () => {
    assert.equal(context.normalizeUrl('http://alicesw.com/books/603509'), 'https://www.alicesw.com/books/603509');
    assert.equal(context.publicNumber('/books/603509/?from=test', 'book'), '603509');
    assert.equal(context.publicNumber('//www.alicesw.com/read/28526819#text', 'chapter'), '28526819');
    for (const value of ['https://example.com/books/1', 'https://alicesw.com.example.com/books/1', '//example.com/a', 'https://alicesw.com@evil.example/a']) assert.throws(() => context.normalizeUrl(value));
    assert.throws(() => context.publicNumber('/read/28526819', 'book'));
});

test('media URLs stay on the site and cannot inject HTML or external requests', () => {
    assert.equal(context.mediaUrl('/api/v1/media/6053e394ab690d9d8a754fc9'), 'https://www.alicesw.com/api/v1/media/6053e394ab690d9d8a754fc9');
    assert.equal(context.mediaUrl(''), '');
    assert.throws(() => context.mediaUrl('javascript:alert(1)'));
    assert.throws(() => context.mediaUrl('/api/v1/media/a/../../auth'));
    assert.throws(() => context.mediaUrl('https://outside.example/image.jpg'));
});

test('page validation and list caps keep next tokens as strings', () => {
    assert.equal(context.pageNumber('2'), 2);
    for (const page of ['0', '-1', '1.5', 'abc', '10001']) assert.throws(() => context.pageNumber(page));
    const ctx = create({ Response: { success: (data, next) => ({ data, next }) } });
    const book = { title: 'Sample', book_no: 603509, cover_url: '', status: 'completed' };
    assert.equal(ctx.listResponse({ books: [book], page: 1, total_pages: 3, max_page: 2 }, 'books', 1).next, '2');
    assert.equal(ctx.listResponse({ books: [book], page: 2, total_pages: 3, max_page: 2 }, 'books', 2).next, '');
    assert.throws(() => ctx.listResponse({ books: [book], page: 1 }, 'books', 2));
});

test('book mapping uses book_no instead of API internal id', () => {
    const card = context.bookCard({ id: 50369, book_no: 603509, title: 'Sample', author: { pen_name: 'Author' }, status: 'completed' });
    assert.equal(card.link, 'https://www.alicesw.com/books/603509');
    assert.equal(card.description, 'Author');
    assert.equal(card.tag, '已完结');
    assert.equal(context.chapterTitle({ display_title: 'Display', title: 'Raw' }), 'Display');
});

test('book resolver follows the public-number mapping and verifies returned IDs', () => {
    const calls = [];
    const ctx = create({ fetch: url => {
        calls.push(url);
        return { ok: true, json: () => ({ code: 200, data: calls.length === 1 ? { id: 50369, book_no: 603509 } : { id: 50369, book_no: 603509, title: 'Sample' } }) };
    } });
    assert.equal(ctx.readBook('/books/603509').id, 50369);
    assert.deepEqual(calls, ['https://www.alicesw.com/api/v1/books/by-no/603509', 'https://www.alicesw.com/api/v1/books/50369']);
    const wrong = create({ fetch: () => ({ ok: true, json: () => ({ code: 200, data: { id: 50369, book_no: 1 } }) }) });
    assert.throws(() => wrong.readBook('/books/603509'));
});

test('API accepts observed success codes 0 and 200 but rejects errors', () => {
    for (const code of [0, 200]) {
        const ctx = create({ fetch: () => ({ ok: true, json: () => ({ code, data: [] }) }) });
        assert.equal(ctx.api('/categories').length, 0);
    }
    for (const response of [
        { ok: false, status: 403 },
        { ok: true, json: () => ({ code: 401, message: 'Denied' }) },
        { ok: true, json: () => { throw new Error('invalid JSON'); } }
    ]) {
        assert.throws(() => create({ fetch: () => response }).api('/categories'));
    }
});

test('read-access gate refuses previews and mismatched chapters', () => {
    const data = { chapter: { chapter_no: 28526819, is_free: true }, can_read: true, content: 'Full text' };
    context.requireReadable(data, '28526819');
    for (const can_read of [false, undefined, null, 'false', 0]) assert.throws(() => context.requireReadable({ ...data, can_read, content: 'Preview must not be rendered' }, '28526819'));
    assert.throws(() => context.requireReadable(data, '1'));
    assert.throws(() => context.requireReadable({ ...data, content: '  ' }, '28526819'));
    assert.equal(context.lockedChapter({ is_free: false, is_unlocked: false }), true);
    assert.equal(context.lockedChapter({ is_free: true }), false);
    assert.equal(context.lockedChapter({ is_free: false, is_unlocked: true }), false);
});

test('plain imported text is escaped and paragraph breaks are preserved', () => {
    assert.equal(context.chapterHtml('First <script>alert(1)</script>\n\nSecond & line'), '<p>First &lt;script&gt;alert(1)&lt;/script&gt;</p><p>Second &amp; line</p>');
    assert.equal(context.chapterHtml(' A\r\nB\rC '), '<p> A</p><p>B</p><p>C </p>');
});
