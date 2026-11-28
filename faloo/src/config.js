var BASE_URL = "https://b.faloo.com";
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
    if (!/^https?:\/\/b\.faloo\.com(?:[/?#]|$)/i.test(url)) throw new Error("Chỉ hỗ trợ website chính thức b.faloo.com.");
    return url.replace(/^https?:\/\/b\.faloo\.com/i, BASE_URL);
}

function bookUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/b\.faloo\.com\/(\d+)\.html(?:[?#].*)?$/);
    if (match) return BASE_URL + "/" + match[1] + ".html";
    match = url.match(/^https:\/\/b\.faloo\.com\/html_\d+_(\d+)\/?(?:[?#].*)?$/);
    if (match) return BASE_URL + "/" + match[1] + ".html";
    throw new Error("Cần URL truyện Faloo dạng https://b.faloo.com/<id>.html.");
}

function chapterUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/b\.faloo\.com\/(\d+)_(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error("Cần URL chương Faloo dạng /<id>_<chuong>.html.");
    return BASE_URL + "/" + match[1] + "_" + match[2] + ".html";
}

function catalogUrl(value, book) {
    var url = normalizeUrl(value).replace(/\/(html_\d+_\d+)$/, "/$1/");
    var match = url.match(/^https:\/\/b\.faloo\.com\/html_\d+_(\d+)\/$/);
    if (!match || bookUrl(book) !== BASE_URL + "/" + match[1] + ".html") throw new Error("Mục lục Faloo không khớp truyện.");
    return url;
}

function imageUrl(value) {
    var url = textValue(value);
    if (!url) return "";
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (!/^https?:\/\/img\.faloo\.com\/Novel\/[A-Za-z0-9_./-]+\.(?:jpg|jpeg|png|webp)(?:\?[^\s<>"']*)?$/i.test(url)) throw new Error("URL bìa Faloo không hợp lệ.");
    return url.replace(/^http:/i, "https:");
}

function httpDocument(url) {
    var response = fetch(normalizeUrl(url), {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Referer": BASE_URL + "/"
        },
        timeout: 30000
    });
    if (!response || !response.ok) throw new Error("Faloo HTTP " + (response ? response.status : "không phản hồi") + ". Hãy kiểm tra website hoặc thử lại sau.");
    if (response.url) normalizeUrl(response.url);
    // GB2312 is declared, but some names use the wider GBK/GB18030 repertoire.
    return response.html("gb18030");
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
    var name = doc.select("#novelName").text();
    var author = metaValue(doc, "og:novel:author");
    if (!name || !author) throw new Error("Faloo không trả thông tin truyện công khai; website có thể đổi cấu trúc hoặc yêu cầu xác minh.");
    var canonical = metaValue(doc, "og:url");
    if (canonical && bookUrl(canonical) !== url) throw new Error("Faloo trả truyện không khớp URL.");
    return { doc: doc, url: url, name: name, author: author, cover: imageUrl(metaValue(doc, "og:image")) };
}

function requireFreeChapter(doc) {
    var flag = "";
    doc.select("script:not([src])").forEach(function (el) {
        // Read the site's literal access flag as data; never evaluate site scripts.
        var match = textValue(el.html()).match(/\bis_vip\s*=\s*([01])\s*;/);
        if (match) flag = match[1];
    });
    if (flag === "1" || doc.select('.noveContent .c_c1, .noveContent a[href*="login.aspx"], .noveContent #setAutoBuy').size()) {
        throw new Error("Chương VIP yêu cầu đăng nhập và quyền đọc trên Faloo. Nguồn này chỉ đọc chương miễn phí công khai, không mở khóa hoặc trả bản xem trước.");
    }
    if (flag !== "0") throw new Error("Không xác nhận được chương miễn phí; Faloo có thể đã đổi cấu trúc hoặc yêu cầu xác minh.");
}

function listUrl(value) {
    var url = normalizeUrl(value);
    if (!/^https:\/\/b\.faloo\.com\/(?:y_\d+(?:_\d+)*|m_\d+_index|l_\d+_\d+_\d+)\.html$/.test(url)) throw new Error("Bộ lọc danh sách Faloo không hợp lệ.");
    return url;
}

function searchPageUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^(https:\/\/b\.faloo\.com\/(?:l_0_\d+|l\/0\/\d+)\.html)\?t=1&k=([^&#]+)$/);
    if (!match) throw new Error("Token phân trang tìm kiếm Faloo không hợp lệ.");
    // Preserve existing byte escapes; encode only raw Chinese in the emitted cursor.
    // Legacy %uXXXX requests fail in VBook's HTTP client, while GBK works on the same endpoint.
    var encoded = match[2].replace(/[^\x00-\x7F]+/g, function (part) { return encodeGbk(part); });
    if (!/^(?:[A-Za-z0-9@*_+./-]|%[0-9A-Fa-f]{2})+$/.test(encoded)) throw new Error("Từ khóa trong token Faloo không hợp lệ.");
    return match[1] + "?t=1&k=" + encoded;
}

function bookCards(doc) {
    var result = [];
    var seen = {};
    doc.select('#BookContent .TwoBox02_02').forEach(function (el) {
        var anchor = el.select('.TwoBox02_08 h1 a');
        var link = bookUrl(anchor.attr("href"));
        var name = anchor.text();
        if (!name || seen[link]) throw new Error("Kết quả Faloo thiếu tên hoặc trùng truyện.");
        seen[link] = true;
        var image = el.select('.TwoBox02_03 img');
        var author = el.select('.TwoBox02_09 a[href*="t=2"]').text();
        result.push({ name: name, link: link, cover: imageUrl(image.attr("data-original") || image.attr("src")), description: author + " · " + el.select('.fontSize14andHui').text(), host: BASE_URL });
    });
    if (!result.length && !doc.select('#BookContent .no').size()) throw new Error("Faloo không trả danh sách hợp lệ; website có thể yêu cầu xác minh.");
    return result;
}

function nextPage(doc, search) {
    var next = "";
    doc.select('.pageliste_body a[href]').forEach(function (el) {
        if (el.text().replace(/\s/g, "") === "下一页") next = search ? searchPageUrl(el.attr("href")) : listUrl(el.attr("href"));
    });
    return next;
}

function listDocument(url) {
    var doc = httpDocument(listUrl(url));
    var landing = url.match(/\/m_(\d+)_index\.html$/);
    if (!landing) return doc;
    var target = "";
    doc.select('a[href]').forEach(function (el) {
        if (/书库$/.test(el.text()) && new RegExp("/y_" + landing[1] + "(?:_\\d+)*\\.html$").test(el.attr("href"))) target = listUrl(el.attr("href"));
    });
    if (!target) throw new Error("Faloo không có liên kết thư viện cho danh mục này.");
    return httpDocument(target);
}

function errorResponse(error) {
    return Response.error(textValue(error && error.message || error));
}
