var BASE_URL = "https://qbtr.cc";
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
    if (!/^https?:\/\/(?:www\.)?qbtr\.cc(?:[/?#]|$)/i.test(url)) throw new Error("Chỉ hỗ trợ URL chính thức qbtr.cc.");
    return url.replace(/^https?:\/\/(?:www\.)?qbtr\.cc/i, BASE_URL);
}

function bookUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/qbtr\.cc\/(tongren|changgui)\/(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error("Cần URL truyện QBTR dạng /tongren/<id>.html hoặc /changgui/<id>.html.");
    return BASE_URL + "/" + match[1] + "/" + match[2] + ".html";
}

function chapterUrl(value) {
    var url = normalizeUrl(value);
    var match = url.match(/^https:\/\/qbtr\.cc\/(tongren|changgui)\/(\d+)\/(\d+)\.html(?:[?#].*)?$/);
    if (!match) throw new Error("Cần URL chương QBTR dạng /tongren/<id>/<phan>.html hoặc /changgui/<id>/<phan>.html.");
    return BASE_URL + "/" + match[1] + "/" + match[2] + "/" + match[3] + ".html";
}

function listUrl(value) {
    // The app removes a trailing slash before calling URL-based list scripts.
    var url = normalizeUrl(value).replace(/\/(tongren|changgui|hot)$/, "/$1/");
    if (!/^https:\/\/qbtr\.cc\/(tongren|changgui|hot)\/(?:index_\d+\.html)?$/.test(url)) throw new Error("Bộ lọc danh sách QBTR không hợp lệ.");
    return url;
}

function searchPageUrl(value) {
    var url = normalizeUrl(value);
    if (!/^https:\/\/qbtr\.cc\/e\/search\/result\/(?:index\.php)?\?/.test(url) || !/[?&]searchid=\d+(?:&|$)/.test(url)) throw new Error("Token phân trang tìm kiếm QBTR không hợp lệ.");
    return url;
}

function searchKeyword(value) {
    // EmpireCMS on this site counts bytes: 15 common Chinese letters = 30 GBK bytes.
    var encoded = encodeGbk(value);
    var byteLength = encoded.replace(/%[0-9A-F]{2}/gi, "x").length;
    if (byteLength > 30) throw new Error("QBTR giới hạn từ khóa tối đa 30 byte GBK (thường là 15 chữ Trung). Hãy tìm bằng đoạn tên ngắn hơn hoặc URL truyện.");
    return encoded;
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
    if (!response || !response.ok) throw new Error("QBTR HTTP " + (response ? response.status : "không phản hồi") + ". Hãy thử lại sau hoặc kiểm tra website.");
    if (response.url) normalizeUrl(response.url);
    return response;
}

function readDocument(response) {
    return response.html("gbk");
}

function htmlEscape(value) {
    return textValue(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function cleanBookName(value) {
    return textValue(value).replace(/\s*[（(](?:全本|完结|完本|至[^）)]*|1[-－][^）)]*)[）)]\s*$/, "").replace(/^\s+|\s+$/g, "");
}

function publicBookLink(value) {
    var url = normalizeUrl(value);
    return /^https:\/\/qbtr\.cc\/(tongren|changgui)\/\d+\.html$/.test(url) ? url : "";
}

function bookCards(doc) {
    var result = [];
    var seen = {};
    doc.select(".bk").forEach(function (el) {
        var href = el.select("h3 a[href]").attr("href") || el.select("a[href]").first().attr("href");
        if (!href) throw new Error("QBTR có kết quả thiếu liên kết truyện.");
        var link = publicBookLink(href);
        if (!link || seen[link]) return;
        var name = cleanBookName(el.select("h3").text());
        if (!name) throw new Error("QBTR có kết quả thiếu tên truyện.");
        seen[link] = true;
        var news = el.select(".booknews");
        var date = news.select(".date").text();
        news.select("label").remove();
        result.push({
            name: name,
            link: link,
            // The current site removes cover assets; never construct guessed URLs.
            cover: "",
            description: news.text().replace(/^作者\s*[:：]\s*/, "") + (date ? " · " + date : ""),
            host: BASE_URL
        });
    });
    return result;
}

function nextPage(doc, search) {
    var next = "";
    doc.select(".page a[href]").forEach(function (el) {
        if (el.text().replace(/\s/g, "") === "下一页") next = search ? searchPageUrl(el.attr("href")) : listUrl(el.attr("href"));
    });
    return next;
}

function bookMetadata(doc) {
    var info = doc.select(".book_info .infos");
    var name = cleanBookName(info.select("h1").text());
    var author = info.select(".date span").first().text().replace(/^作者\s*[:：]\s*/, "");
    if (!name || !author) throw new Error("Không có thông tin truyện công khai. Website có thể đã đổi cấu trúc hoặc yêu cầu xác minh.");
    return { name: name, author: author, description: info.select("p").html(), date: info.select(".date").text() };
}

function errorResponse(error) {
    return Response.error(textValue(error && error.message || error));
}
