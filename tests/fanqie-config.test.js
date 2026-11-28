const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// Only pure parsing/URL helpers run here; VBook entry points are tested on-device.
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../fanqienovel/src/config.js'), 'utf8'), context);

function state(source) {
    return context.parseInitialState('window.__INITIAL_STATE__ = ' + source + '; window.after = 1;');
}

test('SSR undefined values become null without changing strings or large IDs', () => {
    const result = state('{"id":"7069952706521236001","missing":undefined,"nested":[undefined,{"x": undefined }],"word":"undefined","quoted":"\\\"undefined\\\"","slash":"a\\\\undefined"}');
    assert.equal(result.id, '7069952706521236001');
    assert.equal(result.missing, null);
    assert.equal(result.nested[0], null);
    assert.equal(result.nested[1].x, null);
    assert.equal(result.word, 'undefined');
    assert.equal(result.quoted, '"undefined"');
    assert.equal(result.slash, 'a\\undefined');
});

test('SSR scanner ignores quoted braces and escaped quotes', () => {
    const result = state('{"text":"{ \\\" } undefined","nested":{"ok":true}}');
    assert.equal(result.text, '{ " } undefined');
    assert.equal(result.nested.ok, true);
});

test('SSR parser rejects code, comments and non-JSON identifiers', () => {
    for (const source of [
        '{"x":(globalThis.executed = true)}',
        '{"x":undefined + 1}',
        '{"x":undefinedValue}',
        '{"x":void 0}',
        '{"x":NaN}',
        '{"x":/* comment */undefined}'
    ]) {
        assert.throws(() => state(source));
    }
    assert.equal(context.executed, undefined);
});

test('SSR parser handles absent and truncated state safely', () => {
    assert.equal(context.parseInitialState('window.other = {};'), null);
    assert.equal(context.parseInitialState('window.__INITIAL_STATE__ == {};'), null);
    assert.throws(() => state('{"truncated":{'));
});

test('URL helpers retain quoted IDs and reject off-site input', () => {
    assert.equal(context.bookUrl('7069948840148732967'), 'https://fanqienovel.com/page/7069948840148732967');
    assert.equal(context.bookUrl('http://www.fanqienovel.com/page/7069948840148732967/?from=test'), 'https://fanqienovel.com/page/7069948840148732967');
    assert.throws(() => context.bookUrl('https://example.com/page/7069948840148732967'));
    assert.throws(() => context.normalizeUrl('https://fanqienovel.com.example.com/page/1'));
    assert.equal(context.pageNumber('2'), 2);
    assert.throws(() => context.pageNumber('0'));
});

test('cover URLs use HTTPS without changing signed paths or queries', () => {
    assert.equal(context.coverUrl('http://p3-reading-sign.fqnovelpic.com/a?signature=x%2Fy'), 'https://p3-reading-sign.fqnovelpic.com/a?signature=x%2Fy');
    assert.equal(context.coverUrl('//images.example.com/cover.jpg'), 'https://images.example.com/cover.jpg');
    assert.equal(context.coverUrl('javascript:alert(1)'), '');
    assert.equal(context.coverUrl(null), '');
});
