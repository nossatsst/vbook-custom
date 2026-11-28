var BASE_URL = 'https://wap.epo18.com';
try {
    if (typeof DOMAIN !== 'undefined' && String(DOMAIN).replace(/\/+$/, '') === BASE_URL) BASE_URL = String(DOMAIN).replace(/\/+$/, '');
} catch (ignored) {
}

function textValue(value) {
    return value === undefined || value === null ? '' : String(value);
}

function normalizeUrl(value) {
    var url = textValue(value).replace(/^\s+|\s+$/g, '');
    if (!url) return BASE_URL + '/';
    if (url.indexOf('//') === 0) url = 'https:' + url;
    if (url.charAt(0) === '/') url = BASE_URL + url;
    if (!/^https?:\/\/wap\.epo18\.com(?:[/?#]|$)/i.test(url)) throw new Error('Chỉ hỗ trợ website chính thức wap.epo18.com.');
    return url.replace(/^https?:\/\/wap\.epo18\.com/i, BASE_URL);
}

function bookUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/wap\.epo18\.com\/novel\/(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error('Cần URL truyện EPO18 dạng /novel/<id>.html.');
    return BASE_URL + '/novel/' + match[1] + '.html';
}

function chapterUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/wap\.epo18\.com\/novel\/(\d+)\/(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error('Cần URL chương EPO18 dạng /novel/<id>/<chuong>.html.');
    return BASE_URL + '/novel/' + match[1] + '/' + match[2] + '.html';
}

function catalogUrl(value, book) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/wap\.epo18\.com\/novel\/list\/(\d+)\/1\.html$/);
    if (!match || bookUrl(book) !== BASE_URL + '/novel/' + match[1] + '.html') throw new Error('Mục lục EPO18 không khớp truyện.');
    return url;
}

function listUrl(value) {
    var url = normalizeUrl(value);
    if (!/^https:\/\/wap\.epo18\.com\/wapsort\/\d+_\d+\.html$/.test(url)) throw new Error('Bộ lọc danh sách EPO18 không hợp lệ.');
    return url;
}

function httpDocument(url, options) {
    var request = options || {};
    request.headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Referer': BASE_URL + '/'
    };
    if (request.body !== undefined) request.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    request.timeout = 30000;
    var response = fetch(normalizeUrl(url), request);
    if (!response || !response.ok) throw new Error('EPO18 HTTP ' + (response ? response.status : 'không phản hồi') + '. Hãy kiểm tra website hoặc thử lại sau.');
    if (response.url) normalizeUrl(response.url);
    return response.html('utf-8');
}

function htmlEscape(value) {
    return textValue(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function readBook(url) {
    url = bookUrl(url);
    var doc = httpDocument(url);
    var name = doc.select('title').text().replace(/_[^_]+_PO18.*$/, '');
    var author = doc.select('.lb_fm h2').text();
    if (!doc.select('#novelMain').size() || !name || !author) throw new Error('Không có thông tin EPO18 công khai hoặc cấu trúc đã thay đổi.');
    var intro = doc.select('.lb_jj + div > div');
    intro.select('script, style, iframe, form').remove();
    return { doc: doc, name: name, author: author, url: url, description: intro.html() };
}

function bookCards(doc, search) {
    var items = [];
    var seen = {};
    var empty = false;
    doc.select('.common-bookele').forEach(function (el) {
        var anchor = el.select(search ? 'a.articlename' : 'h3 a');
        if (!anchor.size()) {
            if (el.text().indexOf('无结果') !== -1) empty = true;
            else throw new Error('Kết quả EPO18 thiếu liên kết truyện.');
            return;
        }
        var url = bookUrl(anchor.attr('href'));
        if (!anchor.text()) throw new Error('Kết quả EPO18 thiếu tên.');
        if (seen[url]) return;
        seen[url] = true;
        items.push({ name: anchor.text(), link: url, cover: '', description: el.select('p').first().text().replace(/^作者\s*[:：]\s*/, ''), host: BASE_URL });
    });
    if (!items.length && !empty) throw new Error('EPO18 không trả danh sách hợp lệ.');
    return items;
}

function nextListPage(doc) {
    var next = '';
    doc.select('#page a[href]').forEach(function (el) {
        if (el.text().replace(/\s/g, '') === '下一页' && el.attr('href') !== '#') next = listUrl(el.attr('href'));
    });
    return next;
}

function searchOffset(page) {
    if (!page || page === '1') return 0;
    if (!/^offset:[0-9]+$/.test(page)) throw new Error('Token tìm kiếm EPO18 không hợp lệ.');
    var offset = Number(page.substring(7));
    if (offset < 20 || offset % 20 !== 0 || offset > 1000000) throw new Error('Token tìm kiếm EPO18 không hợp lệ.');
    return offset;
}

function searchSlice(items, offset) {
    return Response.success(items.slice(offset, offset + 20), offset + 20 < items.length ? 'offset:' + (offset + 20) : '');
}

function chapterHtml(content) {
    content.select('script, style, iframe, form, button, noscript, svg, object, embed').remove();
    var parts = content.html().split(/<br\s*\/?\s*>/i);
    var output = [];
    for (var i = 0; i < parts.length; i++) {
        var text = Html.parse(parts[i]).text();
        if (text.replace(/\s/g, '')) output.push('<p>' + htmlEscape(text) + '</p>');
    }
    if (!output.length) throw new Error('Không có nội dung chương EPO18 công khai.');
    return output.join('');
}

function errorResponse(error) {
    return Response.error(textValue(error && error.message || error));
}
