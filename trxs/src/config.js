var BASE_URL = "https://trxs.cc";
try {
    if (typeof DOMAIN !== "undefined" && String(DOMAIN).replace(/\/+$/, "") === BASE_URL) {
        BASE_URL = String(DOMAIN).replace(/\/+$/, "");
    }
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
    if (!/^https?:\/\/(?:www\.)?trxs\.cc(?:[/?#]|$)/i.test(url)) {
        throw new Error("Chỉ hỗ trợ URL chính thức trxs.cc.");
    }
    return url.replace(/^https?:\/\/(?:www\.)?trxs\.cc/i, BASE_URL);
}

function bookUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/trxs\.cc\/tongren\/(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error("Cần URL truyện công khai dạng https://trxs.cc/tongren/<id>.html. Không hỗ trợ khu vực thành viên.");
    return BASE_URL + "/tongren/" + match[1] + ".html";
}

function chapterUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/trxs\.cc\/tongren\/(\d+)\/(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error("Cần URL chương công khai dạng /tongren/<id>/<chuong>.html.");
    return BASE_URL + "/tongren/" + match[1] + "/" + match[2] + ".html";
}

function httpPage(url, options) {
    var request = options || {};
    request.headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Referer": BASE_URL + "/"
    };
    if (request.body !== undefined) request.headers["Content-Type"] = "application/x-www-form-urlencoded";
    request.timeout = 30000;
    var response = fetch(normalizeUrl(url), request);
    if (!response || !response.ok) throw new Error("TRXS HTTP " + (response ? response.status : "không phản hồi") + ". Hãy thử lại sau hoặc kiểm tra website.");
    if (response.url) normalizeUrl(response.url);
    return response;
}

function readDocument(response) {
    // Search result pages can declare UTF-8 while still serving GBK Chinese bytes.
    return response.html("gbk");
}

function htmlEscape(value) {
    return textValue(value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function coverUrl(value) {
    var url = textValue(value);
    if (!url || /\/e\/data\/images\/notimg\./i.test(url)) return "";
    return normalizeUrl(url);
}

function cleanBookName(value) {
    return textValue(value).replace(/\s*[（(](?:全本|完结|完本|连载|未完结|至[^）)]*|1[-－][^）)]*)[）)]\s*$/, "").replace(/^\s+|\s+$/g, "");
}

function publicBookLink(value) {
    var url = normalizeUrl(value);
    return /^https:\/\/trxs\.cc\/tongren\/\d+\.html$/.test(url) ? url : "";
}

function bookCards(doc) {
    var result = [];
    var seen = {};
    doc.select(".bk").forEach(function (el) {
        var href = el.select("a[href]").first().attr("href");
        var link = publicBookLink(href);
        if (!link || seen[link]) return;
        var rawName = el.select("h3").text();
        var name = cleanBookName(rawName || el.select("img").attr("alt"));
        if (!name) throw new Error("TRXS có kết quả thiếu tên truyện.");
        seen[link] = true;
        var news = el.select(".booknews");
        var updated = news.select(".date").text();
        news.select("label").remove();
        var author = news.text().replace(/^作者\s*[:：]\s*/, "");
        result.push({
            name: name,
            link: link,
            cover: coverUrl(el.select(".pic img").attr("src")),
            description: author + (updated ? " · " + updated : ""),
            tag: /[（(](?:全本|完结|完本)[）)]/.test(rawName) ? "已完结" : "",
            host: BASE_URL
        });
    });
    return result;
}

function nextPage(doc, search) {
    var next = "";
    doc.select(".page a[href]").forEach(function (el) {
        if (el.text().replace(/\s/g, "") !== "下一页") return;
        var href = normalizeUrl(el.attr("href"));
        if (search) {
            if (!/^https:\/\/trxs\.cc\/e\/search\/result\/(?:index\.php)?\?/.test(href) || !/[?&]searchid=\d+/.test(href)) {
                throw new Error("Liên kết phân trang tìm kiếm TRXS đã đổi cấu trúc.");
            }
        } else if (!/^https:\/\/trxs\.cc\/(?:(?:tongren|rating)\/(?:index_\d+\.html)?|tags-\d+-\d+\.html)$/.test(href)) {
            throw new Error("Liên kết phân trang danh sách TRXS đã đổi cấu trúc.");
        }
        next = href;
    });
    return next;
}

function listUrl(value) {
    // VBook removes a trailing slash from absolute navigation arguments.
    var url = normalizeUrl(value).replace(/\/(tongren|rating)$/, "/$1/");
    if (/^https:\/\/trxs\.cc\/(?:(?:tongren|rating)\/(?:index_\d+\.html)?|tags-\d+-\d+\.html|author\/\d+\/[a-zA-Z0-9_-]+\.html)$/.test(url)) {
        return url;
    }
    throw new Error("Bộ lọc danh sách TRXS không hợp lệ.");
}

function errorResponse(error) {
    return Response.error(textValue(error && error.message || error));
}
