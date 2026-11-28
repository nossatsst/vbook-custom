const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '../xjdj');
const source = fs.readFileSync(path.join(root, 'src/config.js'), 'utf8');
const ID = '6ae7862973d7a1f9d006b481';
const ID2 = '6aa38df4b8a1e7059a4c2ed2';
const URL = 'https://xjdj150.com/html/#/video/drama/' + ID;

function create(settings = {}, extra = {}) {
    const storage = new Map();
    const ctx = vm.createContext({
        localConfig: { getItem: (key, fallback) => settings[key] ?? fallback ?? null },
        localStorage: { getItem: key => storage.get(key) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: key => storage.delete(key) },
        Response: { success: (data, data2) => ({ code: 0, data, data2 }), error: data => ({ code: 1, data }) },
        ...extra
    });
    vm.runInContext(source, ctx);
    return { ctx, storage, settings };
}
function load(ctx, name) {
    vm.runInContext(fs.readFileSync(path.join(root, 'src', name), 'utf8').replace("load('config.js');", ''), ctx);
}
function sample(changes = {}) {
    return {
        purchased: false,
        isVipFree: false,
        book: { _id: { $oid: ID }, type: 'drama', title: 'Synthetic sample', freeFlag: false, play_url: 'https://media.example.com/sample.m3u8', source_type: 'application/x-mpegURL' },
        playlist: { data: [{ _id: { $oid: ID }, type: 'drama', title: 'Synthetic episode', free: false }] },
        ...changes
    };
}
function mockResponse(payload, header = '') {
    return { ok: true, url: 'https://xjdj150.com/v226/user/video', header: () => header, text: () => JSON.stringify(payload) };
}

test('only exact official drama episode routes are accepted', () => {
    const { ctx } = create();
    assert.equal(ctx.normalizeUrl('/html/#/video/drama/' + ID), URL);
    assert.equal(ctx.normalizeUrl(URL + '/'), URL);
    assert.equal(ctx.normalizeUrl(URL.replace('https:', 'http:')), URL);
    for (const value of [
        'https://xjdj150.com.evil.example/html/#/video/drama/' + ID,
        'https://xjdj150.com@evil.example/html/#/video/drama/' + ID,
        URL + '?token=secret', URL + '#x', URL.replace('/drama/', '/movie/'),
        URL.replace('xjdj150.com', '127.0.0.1'), URL.replace('xjdj150.com', 'xjdj150.com:443'), ID
    ]) assert.throws(() => ctx.normalizeUrl(value));
});

test('token validation does not accept headers, cookies or malformed values', () => {
    const { ctx } = create();
    assert.equal(ctx.cleanToken('  synthetic-token  '), 'synthetic-token');
    for (const value of ['', 'null', 'undefined', 'Bearer synthetic', 'token=synthetic; path=/', 'a\r\nX-Foo: injected', 1, false, 'x'.repeat(16385)]) assert.equal(ctx.cleanToken(value), '');
});

test('missing or disabled authentication fails before network and clears cached rotation', () => {
    for (const settings of [{}, { session_enabled: 'true' }, { session_enabled: 'false', session_token: 'synthetic' }]) {
        const { ctx, storage } = create(settings, { fetch: () => assert.fail('network not allowed') });
        storage.set(ctx.SESSION_KEY, '{}');
        assert.throws(() => ctx.readVideo(URL), /Nhập token/);
        assert.equal(storage.size, 0);
    }
});

test('authenticated request sends raw token only to the fixed detail endpoint', () => {
    let request;
    const { ctx } = create({ session_enabled: 'true', session_token: 'synthetic' }, { fetch: (url, options) => { request = { url, options }; return mockResponse({ data: sample() }); } });
    assert.equal(ctx.readVideo(URL).book._id.$oid, ID);
    assert.equal(request.url, 'https://xjdj150.com/v226/user/video');
    assert.equal(request.options.headers.Authorization, 'synthetic');
    assert.equal(request.options.headers.Cookie, undefined);
    assert.equal(request.options.body, JSON.stringify({ id: ID }));
    for (const endpoint of ['/v226/user/video_purchase', '/v226/user/video_preview', 'https://evil.example/']) assert.throws(() => ctx.api(endpoint, {}, true));
});

test('HTTP failures, redirects and malformed JSON never disclose server payload', () => {
    for (const response of [
        { ok: false, status: 403, text: () => assert.fail('must not parse') },
        { ok: true, url: 'https://evil.example/auth', text: () => assert.fail('must not parse') },
        { ok: true, url: 'https://xjdj150.com/v226/user/video', text: () => 'synthetic-secret-token?' }
    ]) {
        const { ctx } = create({ session_enabled: 'true', session_token: 'synthetic' }, { fetch: () => response });
        load(ctx, 'detail.js');
        const result = ctx.execute(URL);
        assert.equal(result.code, 1);
        assert.ok(!result.data.includes('synthetic-secret'));
    }
});

test('only absent or empty application error is accepted', () => {
    for (const error of [null, false, 0, 'server secret', true]) {
        const { ctx } = create({ session_enabled: 'true', session_token: 'synthetic' }, { fetch: () => mockResponse({ error, data: sample() }) });
        assert.throws(() => ctx.readVideo(URL), /từ chối/);
    }
});

test('response token rotation follows header then body and is scoped to the entered seed', () => {
    const { ctx, storage, settings } = create({ session_enabled: 'true', session_token: 'seed-synthetic' });
    ctx.fetch = () => mockResponse({ data: { ...sample(), token: 'body-rotated' }, token: 'root-ignored' }, 'header-rotated');
    ctx.readVideo(URL);
    assert.equal(ctx.readSession().active, 'body-rotated');
    assert.equal(JSON.parse(storage.get(ctx.SESSION_KEY)).seed, 'seed-synthetic');
    settings.session_token = 'different-account';
    assert.equal(ctx.readSession().active, 'different-account');
    settings.session_enabled = 'false';
    assert.throws(() => ctx.readSession());
    assert.equal(storage.size, 0);
});

test('invalid selected body token does not override valid header rotation', () => {
    const { ctx } = create({ session_enabled: 'true', session_token: 'seed-synthetic' });
    ctx.fetch = () => mockResponse({ data: { ...sample(), token: 'null' }, token: 'root-ignored' }, 'header-rotated');
    ctx.readVideo(URL);
    assert.equal(ctx.readSession().active, 'header-rotated');
});

test('mismatched episode identity or content type is rejected', () => {
    for (const book of [{ _id: { $oid: ID2 }, type: 'drama' }, { _id: { $oid: ID }, type: 'movie' }]) {
        const { ctx } = create({ session_enabled: 'true', session_token: 'synthetic' }, { fetch: () => mockResponse({ data: sample({ book }) }) });
        assert.throws(() => ctx.readVideo(URL), /không khớp/);
    }
});

test('only server-confirmed free, purchased or effective VIP access enables playback', () => {
    const { ctx } = create();
    for (const data of [sample({ purchased: true }), sample({ isVipFree: true }), sample({ book: { ...sample().book, freeFlag: true } }), sample({ purchased: 1 })]) assert.doesNotThrow(() => ctx.requireAccess(data));
    for (const data of [sample(), sample({ purchased: 'false' }), sample({ purchased: '0' }), sample({ purchased: 'true' }), sample({ user: { is_vip: true }, book: { ...sample().book, vipFree: true, price: 0 } })]) assert.throws(() => ctx.requireAccess(data), /Tập đang khóa/);
});

test('playlist preserves episode identities and never trusts display order for access', () => {
    const { ctx } = create();
    const data = sample();
    data.playlist.data.unshift({ _id: { $oid: ID2 }, type: 'drama', title: 'Synthetic other', free: true });
    const result = ctx.playlist(data);
    assert.equal(result[0].url, URL.replace(ID, ID2));
    assert.equal(result[1].url, URL);
    assert.match(result[1].name, /kiểm tra quyền/);
    assert.throws(() => ctx.requireAccess(data));
    data.playlist.data.push(data.playlist.data[0]);
    assert.throws(() => ctx.playlist(data), /không nhất quán/);
});

test('missing, empty and current-episode-omitting playlists fail instead of faking a TOC', () => {
    const { ctx } = create();
    for (const playlist of [null, {}, { data: [] }, { data: [{ _id: { $oid: ID2 }, type: 'drama', title: 'Synthetic other' }] }]) assert.throws(() => ctx.playlist(sample({ playlist })));
});

test('native playback prefers same-origin play_url_path and never forwards credentials', () => {
    const { ctx } = create();
    const data = sample({ purchased: true });
    data.book.play_url_path = '/v226/index/get_play_m3u8?id=synthetic';
    const result = ctx.playback(data);
    assert.equal(result.type, 'native');
    assert.equal(result.data, 'https://xjdj150.com' + data.book.play_url_path);
    assert.equal(result.headers.Authorization, undefined);
    assert.equal(result.headers.Cookie, undefined);
    assert.equal(result.mimeType, 'application/x-mpegURL');
});

test('media is obtained only from an authorized detail response, not track arguments', () => {
    const { ctx } = create({}, { fetch: () => assert.fail('No network allowed') });
    load(ctx, 'track.js');
    for (const arg of ['https://media.example.com/direct.mp4', '{"data":"https://media.example.com/direct.mp4"}']) assert.equal(ctx.execute(arg).code, 1);
});

test('unsafe and unsupported media targets are refused', () => {
    const { ctx } = create();
    for (const url of ['http://media.example.com/a.mp4', '//media.example.com/a.mp4', 'https://127.0.0.1/a.mp4', 'https://localhost/a.mp4', 'https://media.example.com@evil.example/a.mp4', 'https://media.example.com:8443/a.mp4', 'javascript:alert(1)', 'https://media.example.com/a.mp4\r\nX: y']) {
        const data = sample({ purchased: true });
        data.book.play_url = url;
        assert.throws(() => ctx.playback(data));
    }
});

test('chap passes only episode identity, track re-fetches and rechecks a revoked entitlement', () => {
    let calls = 0;
    const { ctx } = create({ session_enabled: 'true', session_token: 'synthetic' }, { fetch: () => { calls++; return mockResponse({ data: sample({ purchased: calls === 1 }) }); } });
    load(ctx, 'chap.js');
    const result = ctx.execute(URL);
    assert.equal(result.code, 0);
    assert.equal(result.data[0].data, URL);
    assert.ok(!JSON.stringify(result).includes('synthetic'));
    load(ctx, 'track.js');
    const track = ctx.execute(result.data[0].data);
    assert.equal(track.code, 1);
    assert.match(track.data, /Tập đang khóa/);
    assert.equal(calls, 2);
});

test('unexpected exceptions are redacted even when their text starts like a safe error', () => {
    const { ctx } = create();
    for (const error of [new Error('XJDJ secret synthetic-token'), new Error('fetch Authorization: synthetic')]) assert.ok(!ctx.safeError(error).data.includes('synthetic'));
});

test('settings schema never returns or defaults to a stored token', () => {
    const { ctx } = create({ session_token: 'synthetic-private', session_enabled: 'true' });
    load(ctx, 'settings.js');
    const schema = ctx.execute();
    assert.equal(schema.data.session_token.default, '');
    assert.equal(schema.data.session_enabled.default, 'false');
    assert.ok(!JSON.stringify(schema).includes('synthetic-private'));
});

test('public catalog never reads or sends the stored session token', () => {
    const payload = {};
    for (const key of ['yuanchuang', 'rebo', 'jingxuan', 'zuixin', 'suiji']) payload[key] = [{ _id: { $oid: ID }, type: 'drama', title: 'Synthetic sample', chapterCount: 2 }];
    const { ctx } = create({ session_enabled: 'true', session_token: 'synthetic-private' }, { fetch: (url, options) => {
        assert.equal(options.headers.Authorization, undefined);
        assert.equal(url, 'https://xjdj150.com/v226/index/get_index_data');
        return { ok: true, url, header: () => '', text: () => JSON.stringify(payload) };
    } });
    assert.equal(ctx.catalogCards(ctx.catalog().zuixin).length, 1);
    load(ctx, 'list.js');
    assert.equal(ctx.execute('zuixin', '').data2, '');
    assert.equal(ctx.execute('zuixin', '2').code, 1);
});

test('manifest and retained scripts have no template selectors or purchase/preview calls', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
    assert.equal(manifest.metadata.nsfw, true);
    assert.equal(manifest.script.config, 'settings.js');
    assert.ok(new RegExp('^(?:' + manifest.metadata.regexp + ')$').test(URL));
    assert.equal(manifest.config.DOMAIN.default, manifest.metadata.source);
    for (const file of Object.values(manifest.script).concat(['list.js'])) assert.ok(fs.existsSync(path.join(root, 'src', file)));
    const files = fs.readdirSync(path.join(root, 'src'));
    assert.equal(files.length, 10);
    for (const file of files) {
        const content = fs.readFileSync(path.join(root, 'src', file), 'utf8');
        assert.doesNotMatch(content, /SELECTOR_|site\.com|video_purchase|video_preview|console\.log|Log\.log|=>|\basync\b|\bawait\b/);
    }
});
