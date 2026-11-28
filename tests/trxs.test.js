const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const context = vm.createContext({});
for (const name of ['config.js', 'gbk.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../trxs/src', name), 'utf8'), context);
}

test('TRXS normalizes only official site URLs', () => {
    assert.equal(context.normalizeUrl('/tongren/6201.html'), 'https://trxs.cc/tongren/6201.html');
    assert.equal(context.normalizeUrl('http://www.trxs.cc/tongren/6201.html'), 'https://trxs.cc/tongren/6201.html');
    for (const url of ['https://example.com/tongren/1.html', '//example.com/a', 'https://trxs.cc.example.com/a', 'https://trxs.cc@evil.example/a', 'javascript:alert(1)']) {
        assert.throws(() => context.normalizeUrl(url));
    }
});

test('public book and chapter routes do not open the member zone', () => {
    assert.equal(context.bookUrl('/tongren/6201.html?from=test'), 'https://trxs.cc/tongren/6201.html');
    assert.equal(context.chapterUrl('/tongren/6201/1.html#read'), 'https://trxs.cc/tongren/6201/1.html');
    assert.equal(context.publicBookLink('/member/12751.html'), '');
    assert.throws(() => context.bookUrl('/member/12751.html'));
    assert.throws(() => context.chapterUrl('/member/12751/1.html'));
    assert.throws(() => context.bookUrl('/tongren/6201/1.html'));
});

test('list routes restore app-stripped slashes and allow observed paging paths', () => {
    assert.equal(context.listUrl('https://trxs.cc/tongren'), 'https://trxs.cc/tongren/');
    assert.equal(context.listUrl('https://trxs.cc/rating'), 'https://trxs.cc/rating/');
    for (const value of ['/tongren/index_2.html', '/rating/index_2.html', '/tags-150-1.html', '/author/5326/qilvsanzhijiao.html']) {
        assert.equal(context.listUrl(value), 'https://trxs.cc' + value);
    }
    assert.throws(() => context.listUrl('/member/'));
    assert.throws(() => context.listUrl('/e/search/index.php'));
});

test('name cleanup removes site status suffix but keeps the book name', () => {
    assert.equal(context.cleanBookName('人在木叶，战场收尸十年(全本)'), '人在木叶，战场收尸十年');
    assert.equal(context.cleanBookName('标题(1-393)'), '标题');
    assert.equal(context.cleanBookName('标题（至298章）'), '标题');
    assert.equal(context.cleanBookName('标题（故事）'), '标题（故事）');
});

test('GBK form encoding matches actual Chinese search bytes', () => {
    assert.equal(context.encodeGbk('人在木叶'), '%C8%CB%D4%DA%C4%BE%D2%B6');
    assert.equal(context.encodeGbk('火影'), '%BB%F0%D3%B0');
    assert.equal(context.encodeGbk('中文'), '%D6%D0%CE%C4');
    assert.equal(context.encodeGbk('a &+=/#?'), 'a%20%26%2B%3D%2F%23%3F');
    assert.throws(() => context.encodeGbk('😀'));
});

test('site placeholder covers are omitted and descriptions are escaped', () => {
    assert.equal(context.coverUrl('/e/data/images/notimg.gif'), '');
    assert.equal(context.coverUrl('/d/file/a.jpg'), 'https://trxs.cc/d/file/a.jpg');
    assert.equal(context.htmlEscape('<script>"&'), '&lt;script&gt;&quot;&amp;');
});
