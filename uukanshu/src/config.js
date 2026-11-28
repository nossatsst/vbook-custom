var BASE_URL = "https://uukanshu.cc";
try {
    if (typeof DOMAIN !== "undefined" && String(DOMAIN).replace(/\/+$/, "") === BASE_URL) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (ignored) {
}

function textValue(value) {
    return value === undefined || value === null ? "" : String(value);
}

function normalizeUrl(value) {
    var url = textValue(value).replace(/^\s+|\s+$/g, "");
    if (!url) return BASE_URL + "/";
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") url = BASE_URL + url;
    if (!/^https?:\/\/uukanshu\.cc(?:[/?#]|$)/i.test(url)) throw new Error("Chỉ hỗ trợ website chính thức uukanshu.cc.");
    return url.replace(/^https?:\/\/uukanshu\.cc/i, BASE_URL);
}

function bookUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/uukanshu\.cc\/book\/(\d+)\/?(?:[?#].*)?$/);
    if (!match) throw new Error("Cần URL truyện UU看書 dạng /book/<id>/.");
    // VBook removes a trailing slash from URL arguments; the source needs it.
    return BASE_URL + "/book/" + match[1] + "/";
}

function chapterUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/uukanshu\.cc\/book\/(\d+)\/(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error("Cần URL chương UU看書 dạng /book/<id>/<chuong>.html.");
    return BASE_URL + "/book/" + match[1] + "/" + match[2] + ".html";
}

function imageUrl(value) {
    var url = textValue(value);
    if (!url || url === BASE_URL + "/modules/article/images/nocover.jpg") return "";
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (!/^https?:\/\/image\.uukanshu\.cc\/[A-Za-z0-9_./-]+\.(?:jpg|jpeg|png|webp)(?:\?[^\s<>"']*)?$/i.test(url)) throw new Error("URL bìa UU看書 không hợp lệ.");
    return url.replace(/^http:/i, "https:");
}

function httpDocument(url, options) {
    var request = options || {};
    request.headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Referer": BASE_URL + "/"
    };
    if (request.body !== undefined) request.headers["Content-Type"] = "application/x-www-form-urlencoded";
    request.timeout = 30000;
    var response = fetch(normalizeUrl(url), request);
    if (!response || !response.ok) throw new Error("UU看書 HTTP " + (response ? response.status : "không phản hồi") + ". Hãy mở website để kiểm tra kết nối/xác minh hoặc thử lại sau.");
    if (response.url) normalizeUrl(response.url);
    var doc = response.html("utf-8");
    if (/Just a moment|Attention Required/i.test(doc.select('title').text())) throw new Error("UU看書 yêu cầu xác minh trong trình duyệt. Extension không tự vượt xác minh.");
    return doc;
}

function metaValue(doc, name) {
    return doc.select('meta[name="' + name + '"], meta[property="' + name + '"]').attr("content");
}

function htmlEscape(value) {
    return textValue(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function readBook(url) {
    url = bookUrl(url);
    var doc = httpDocument(url);
    var name = doc.select('.bookinfo h1.booktitle').text();
    var author = doc.select('.bookinfo .booktag a').first().text();
    if (!name || !author) throw new Error("UU看書 không có thông tin truyện công khai hoặc cấu trúc đã thay đổi.");
    if (metaValue(doc, 'og:book_id') !== url.match(/\/book\/(\d+)\/$/)[1]) throw new Error("UU看書 trả thông tin không khớp ID truyện.");
    var intro = doc.select('.bookintro');
    intro.select('img, script, style').remove();
    return { doc: doc, url: url, name: name, author: author, cover: imageUrl(metaValue(doc, 'og:image')), description: intro.html(), status: metaValue(doc, 'og:novel:status') };
}

function chapterHtml(content) {
    content.select('script, style, iframe, form, button, noscript, svg, object, embed, a').remove();
    // The source uses text + BR nodes, not P elements. Split only the BR separators;
    // jsoup still extracts/decodes every fragment as text before output escaping.
    var fragments = content.html().split(/<br\s*\/?\s*>/i);
    var output = [];
    for (var i = 0; i < fragments.length; i++) {
        var text = Html.parse(fragments[i]).text();
        if (text.replace(/\s/g, "")) output.push("<p>" + htmlEscape(text) + "</p>");
    }
    if (!output.length) throw new Error("UU看書 chưa cung cấp nội dung chương công khai.");
    return output.join("");
}

function listUrl(value) {
    var url = normalizeUrl(value).replace(/\/quanben$/, "/quanben/");
    if (!/^https:\/\/uukanshu\.cc\/(?:class_\d+_\d+\.html|top\/(?:allvisit|lastupdate|postdate|allvote|monthvisit|monthvote|weekvisit|weekvote|goodnum)_\d+\.html|quanben\/(?:\d+\.html)?)$/.test(url)) throw new Error("Bộ lọc danh sách UU看書 không hợp lệ.");
    return url;
}

function searchPageUrl(value) {
    var url = normalizeUrl(value);
    if (!/^https:\/\/uukanshu\.cc\/search\/[^/?#]+(?:\/\d+\.html|_\d+\.html)$/.test(url)) throw new Error("Token phân trang tìm kiếm UU看書 không hợp lệ.");
    url = url.replace(/[^\x00-\x7F]+/g, function (part) { return encodeURIComponent(part); });
    if (/%(?![0-9a-f]{2})|[\s<>"']|\\/i.test(url)) throw new Error("Token phân trang UU看書 chứa ký tự không hợp lệ.");
    return url;
}

function searchKeyword(value) {
    var encoded = encodeURIComponent(value);
    if (encoded.replace(/%[0-9A-F]{2}/gi, "x").length < 4) throw new Error("UU看書 yêu cầu ít nhất 4 byte UTF-8, thường là 2 chữ Trung hoặc 4 chữ Latin.");
    if (value.length > 100) throw new Error("Hãy tìm bằng đoạn tên ngắn hơn, tối đa 100 ký tự.");
    return encoded;
}

function bookCards(doc) {
    var result = [];
    var seen = {};
    doc.select('.bookbox').forEach(function (el) {
        var anchor = el.select('.bookname a');
        var link = bookUrl(anchor.attr('href'));
        if (!anchor.text() || seen[link]) throw new Error("UU看書 có kết quả thiếu tên hoặc trùng truyện.");
        seen[link] = true;
        result.push({
            name: anchor.text(),
            link: link,
            // Resolve the real og:image lazily: list/search HTML contains no image URLs.
            cover: link + "#script=cover.js",
            description: el.select('.bookinfo > .author').first().text().replace(/^作者\s*[:：]\s*/, "") + " · " + el.select('.cat a').text(),
            host: BASE_URL
        });
    });
    if (!result.length && doc.select('.tips span').text().indexOf('無結果') === -1) throw new Error("UU看書 không trả danh sách hợp lệ; hãy kiểm tra website.");
    return result;
}

function nextPage(doc, search) {
    var href = doc.select('#pagelink a.next[href]').attr('href');
    return href ? (search ? searchPageUrl(href) : listUrl(href)) : "";
}

function errorResponse(error) {
    return Response.error(textValue(error && error.message || error));
}
