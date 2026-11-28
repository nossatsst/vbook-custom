var BASE_URL = 'https://xjdj150.com';
try {
    if (String(DOMAIN).replace(/\/+$/, '') === BASE_URL) BASE_URL = String(DOMAIN).replace(/\/+$/, '');
} catch (ignored) {
}
var SESSION_KEY = 'xjdj.session.v1';
var CATALOG_SECTIONS = ['yuanchuang', 'rebo', 'jingxuan', 'zuixin', 'suiji'];

function textValue(value) {
    return value === null || value === undefined ? '' : String(value);
}

function fail(message) {
    var error = new Error(message);
    error.xjdjSafe = true;
    throw error;
}

function normalizeUrl(value) {
    var input = textValue(value).replace(/^\s+|\s+$/g, '');
    if (input.charAt(0) === '/' && input.indexOf('//') !== 0) input = BASE_URL + input;
    if (input.indexOf('//') === 0) input = 'https:' + input;
    var match = input.match(/^https?:\/\/xjdj150\.com\/html\/#\/video\/drama\/([a-f0-9]{24})\/?$/i);
    if (!match) fail('Chỉ hỗ trợ URL tập XJDJ dạng /html/#/video/drama/<id>.');
    return BASE_URL + '/html/#/video/drama/' + match[1].toLowerCase();
}

function episodeId(value) {
    return normalizeUrl(value).match(/\/([a-f0-9]{24})$/)[1];
}

function objectId(value) {
    var id = value && value._id && value._id.$oid;
    if (typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)) fail('XJDJ trả ID không hợp lệ.');
    return id;
}

function episodeUrl(id) {
    if (typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)) fail('ID tập XJDJ không hợp lệ.');
    return BASE_URL + '/html/#/video/drama/' + id;
}

function cleanToken(value) {
    if (typeof value !== 'string') return '';
    value = value.replace(/^\s+|\s+$/g, '');
    if (!value || value === 'null' || value === 'undefined' || value.length > 16384 || /[\s\x00-\x1f\x7f<>"';]/.test(value)) return '';
    return value;
}

function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

function readSession() {
    var enabled = textValue(localConfig.getItem('session_enabled', 'false')) === 'true';
    var seed = cleanToken(localConfig.getItem('session_token', '') || '');
    if (!enabled || !seed) {
        clearSession();
        fail('Nhập token phiên mới trong cài đặt XJDJ rồi bật Dùng phiên đăng nhập. Không gửi token vào chat.');
    }
    var stored;
    try { stored = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (ignored) { stored = null; }
    var active = stored && stored.seed === seed ? cleanToken(stored.active) : '';
    return { seed: seed, active: active || seed };
}

function rotateSession(session, response, body) {
    if (!session) return;
    var active = cleanToken(textValue(response.header('x-token'))) || session.active;
    var bodyToken = body && body.data && typeof body.data === 'object' && body.data.token ? body.data.token : body && body.token;
    active = cleanToken(bodyToken) || active;
    // Settings are read-only. Retain rotation only in per-extension local storage;
    // clearing/changing the entered seed prevents reuse of the previous account.
    if (textValue(localConfig.getItem('session_enabled', 'false')) === 'true' && cleanToken(localConfig.getItem('session_token', '') || '') === session.seed) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ seed: session.seed, active: active }));
    }
}

function api(path, body, authenticated) {
    if (path !== '/v226/index/get_index_data' && path !== '/v226/user/video') fail('API XJDJ không được hỗ trợ.');
    var session = authenticated ? readSession() : null;
    var headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Origin': BASE_URL,
        'Referer': BASE_URL + '/html/',
        'User-Agent': 'Mozilla/5.0'
    };
    if (session) headers.Authorization = session.active;
    var response;
    try {
        response = fetch(BASE_URL + path, { method: 'POST', headers: headers, body: JSON.stringify(body), timeout: 30000 });
    } catch (ignored) {
        fail('Không kết nối được XJDJ. Hãy kiểm tra website rồi thử lại.');
    }
    if (!response || !response.ok) fail('XJDJ HTTP ' + (response ? String(response.status) : 'không phản hồi') + '. Hãy kiểm tra phiên đăng nhập trên website.');
    if (response.url && String(response.url) !== BASE_URL + path) fail('XJDJ chuyển hướng ngoài API đã xác minh; đã dừng.');
    var payload;
    try { payload = JSON.parse(response.text()); } catch (ignored) {
        fail('XJDJ yêu cầu đăng nhập hoặc phản hồi không hợp lệ. Hãy nhập phiên mới trong cài đặt nguồn.');
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) fail('Cấu trúc phản hồi XJDJ không hợp lệ.');
    rotateSession(session, response, payload);
    // The site's client treats only absent/empty-string error as success.
    if (payload.error !== undefined && payload.error !== '') fail('XJDJ từ chối yêu cầu. Hãy kiểm tra phiên và quyền xem trên website.');
    return payload;
}

function catalog() {
    var data = api('/v226/index/get_index_data', { type: 'drama' }, false);
    for (var i = 0; i < CATALOG_SECTIONS.length; i++) {
        if (!Array.isArray(data[CATALOG_SECTIONS[i]])) fail('Danh mục XJDJ đã thay đổi cấu trúc.');
    }
    return data;
}

function catalogCards(rows) {
    var result = [];
    var seen = {};
    for (var i = 0; i < rows.length; i++) {
        var item = rows[i];
        if (!item || item.type !== 'drama') continue;
        var id = objectId(item);
        if (seen[id]) continue;
        seen[id] = true;
        var title = textValue(item.title).replace(/^\s+|\s+$/g, '');
        if (!title) fail('Danh mục XJDJ thiếu tên.');
        result.push({ name: title, link: episodeUrl(id), cover: '', description: textValue(item.chapterCount) + ' tập · Quyền xem được kiểm tra khi mở tập', host: BASE_URL });
    }
    return result;
}

function enabledFlag(value) {
    // Wire types still need authenticated live acceptance; never trust "false"/"0".
    return value === true || value === 1;
}

function readVideo(value) {
    var id = episodeId(value);
    var response = api('/v226/user/video', { id: id }, true);
    var data = response.data;
    if (!data || !data.book || objectId(data.book) !== id || data.book.type !== 'drama') fail('Chi tiết XJDJ không khớp tập được chọn.');
    return data;
}

function requireAccess(data) {
    if (!enabledFlag(data.purchased) && !enabledFlag(data.isVipFree) && !enabledFlag(data.book && data.book.freeFlag)) {
        fail('Tập đang khóa: tài khoản chưa có quyền xem. Chỉ hỗ trợ tập miễn phí, đã mua hoặc được thuê bao cho phép; hãy xử lý quyền trên website.');
    }
}

function playlist(data) {
    var rows = data.playlist && data.playlist.data;
    if (!Array.isArray(rows) || !rows.length) fail('XJDJ chưa trả danh sách tập hợp lệ.');
    var items = [];
    var seen = {};
    var current = objectId(data.book);
    for (var i = 0; i < rows.length; i++) {
        var item = rows[i];
        var id = objectId(item);
        if (seen[id] || item.type !== 'drama') fail('Danh sách tập XJDJ không nhất quán.');
        seen[id] = true;
        var open = enabledFlag(item.purchased) || enabledFlag(item.free) || (enabledFlag(item.vipFree) && enabledFlag(data.user && data.user.is_vip));
        var title = textValue(item.title).replace(/^\s+|\s+$/g, '');
        if (!title) fail('Danh sách tập XJDJ thiếu tên.');
        items.push({ name: (i + 1) + '. ' + title + (open ? '' : ' [kiểm tra quyền xem]'), url: episodeUrl(id) });
    }
    if (!seen[current]) fail('Danh sách XJDJ không chứa tập hiện tại; không thể xác nhận mục lục.');
    return items;
}

function publicHttps(value) {
    var url = textValue(value);
    var match = url.match(/^https:\/\/([a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)(\/[^\s<>"'\\#]*)$/i);
    if (!match || match[1].indexOf('.') < 0 || /^[0-9.]+$/.test(match[1]) || /(?:^|\.)(?:localhost|local|internal|test|invalid)$/i.test(match[1]) || /(?:^|\.)\./.test(match[1]) || /[\x00-\x1f\x7f]/.test(url)) fail('Địa chỉ media XJDJ không an toàn hoặc chưa hỗ trợ.');
    return url;
}

function playback(data) {
    requireAccess(data);
    var book = data.book;
    var url = textValue(book.play_url_path) || textValue(book.play_url);
    if (url.charAt(0) === '/' && url.indexOf('//') !== 0) url = BASE_URL + url;
    url = publicHttps(url);
    var mime = textValue(book.source_type);
    var isHls = /\.m3u8(?:[?]|$)|get_play_m3u8|audio_m3u8/i.test(url) || /mpegurl/i.test(mime);
    var isMp4 = /\.mp4(?:[?]|$)/i.test(url) || /^video\/mp4$/i.test(mime);
    if (!isHls && !isMp4) fail('Định dạng phát XJDJ chưa được hỗ trợ. Không dùng bản xem thử thay cho tập đầy đủ.');
    return { type: 'native', data: url, mimeType: isMp4 ? 'video/mp4' : 'application/x-mpegURL', host: BASE_URL, headers: { 'Referer': BASE_URL + '/html/' } };
}

function safeError(error) {
    // Only our fixed messages may leave the adapter; network/JSON errors can contain secrets.
    var message = error && error.message;
    if (!error || error.xjdjSafe !== true || typeof message !== 'string') message = 'Không xử lý được XJDJ. Hãy kiểm tra website và cài đặt phiên.';
    return Response.error(message);
}
