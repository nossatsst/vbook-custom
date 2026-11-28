var BASE_URL = "https://fanqienovel.com";
try {
    if (typeof DOMAIN !== "undefined" && String(DOMAIN).replace(/\/+$/, "") === BASE_URL) {
        BASE_URL = String(DOMAIN).replace(/\/+$/, "");
    }
} catch (ignored) {
}

function normalizeUrl(value) {
    var url = String(value || "").replace(/^\s+|\s+$/g, "");
    if (!url) return BASE_URL + "/";
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/" && url.charAt(1) !== "/") return BASE_URL + url;
    if (!/^https?:\/\/(?:www\.)?fanqienovel\.com(?:[/?#]|$)/i.test(url)) {
        throw new Error("Chỉ hỗ trợ URL chính thức fanqienovel.com.");
    }
    return url.replace(/^https?:\/\/(?:www\.)?fanqienovel\.com/i, BASE_URL);
}

function textValue(value) {
    return value === null || value === undefined ? "" : String(value);
}

function isEnabled(value) {
    return value === true || String(value) === "1" || String(value) === "true";
}

function htmlEscape(value) {
    return textValue(value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function requestPage(url) {
    var response = fetch(normalizeUrl(url), {
        headers: {
            "Referer": BASE_URL + "/",
            // Mobile SSR omits recommendations and the book's chapter list.
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        },
        timeout: 30000
    });
    if (!response || !response.ok) {
        throw new Error("Fanqie HTTP " + (response ? response.status : "không phản hồi") + ". Vui lòng thử lại sau.");
    }
    return response;
}

function responseFont(response) {
    var header = textValue(response.header("x-tt-zhal"));
    var match = header.match(/(?:^|;)\s*f=([a-zA-Z0-9]+)/);
    return match ? match[1] : "";
}

// SSR occasionally contains bare undefined values. Replace only value tokens
// outside JSON strings; JSON.parse still rejects expressions and executable code.
function parseStateObject(source) {
    var output = [];
    var quoted = false;
    var escaped = false;
    var previous = "";
    for (var i = 0; i < source.length; i++) {
        var c = source.charAt(i);
        if (quoted) {
            output.push(c);
            if (escaped) escaped = false;
            else if (c === "\\") escaped = true;
            else if (c === '"') quoted = false;
            continue;
        }
        if (c === '"') {
            quoted = true;
        } else if (c === "u" && source.substr(i, 9) === "undefined" &&
                (previous === ":" || previous === "[" || previous === ",")) {
            var end = i + 9;
            while (end < source.length && /\s/.test(source.charAt(end))) end++;
            if (/[\]},]/.test(source.charAt(end)) && end < source.length) {
                output.push("null");
                previous = "l";
                i += 8;
                continue;
            }
        }
        output.push(c);
        if (!/\s/.test(c)) previous = c;
    }
    return JSON.parse(output.join(""));
}

// Read only the data object assigned by SSR; never evaluate website JavaScript.
// Balanced scanning preserves quoted 19-digit IDs and ignores braces inside strings.
function parseInitialState(script) {
    var marker = "window.__INITIAL_STATE__";
    var start = script.indexOf(marker);
    if (start < 0) return null;
    start += marker.length;
    while (/\s/.test(script.charAt(start)) && start < script.length) start++;
    if (script.charAt(start++) !== "=") return null;
    while (/\s/.test(script.charAt(start)) && start < script.length) start++;
    if (script.charAt(start) !== "{") return null;
    var depth = 0;
    var quoted = false;
    var escaped = false;
    for (var i = start; i < script.length; i++) {
        var c = script.charAt(i);
        if (quoted) {
            if (escaped) escaped = false;
            else if (c === "\\") escaped = true;
            else if (c === '"') quoted = false;
        } else if (c === '"') {
            quoted = true;
        } else if (c === "{") {
            depth++;
        } else if (c === "}") {
            depth--;
            if (depth === 0) return parseStateObject(script.substring(start, i + 1));
        }
    }
    throw new Error("Dữ liệu trang Fanqie bị thiếu hoặc đã đổi định dạng.");
}

function readState(url) {
    var response = requestPage(url);
    var doc = response.html();
    var scripts = doc.select("script");
    var state = null;
    for (var i = 0; i < scripts.size(); i++) {
        var code = textValue(scripts.get(i).html());
        if (code.indexOf("window.__INITIAL_STATE__") !== -1) {
            state = parseInitialState(code);
            if (state) break;
        }
    }
    if (!state) {
        throw new Error("Không có dữ liệu Fanqie. Website có thể yêu cầu xác minh trong trình duyệt hoặc đã đổi cấu trúc.");
    }
    var css = textValue(state.common && state.common.css);
    var font = css.match(/\/awesome-font\/c\/([a-zA-Z0-9]+)(?:-\d+)?\.(?:woff2?|otf)/);
    return { state: state, font: font ? font[1] : responseFont(response) };
}

function queryString(params) {
    var parts = [];
    for (var key in params) {
        if (Object.prototype.hasOwnProperty.call(params, key)) {
            parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(textValue(params[key])));
        }
    }
    return parts.join("&");
}

function readApi(path, params) {
    var response = requestPage(path + "?" + queryString(params));
    var body = textValue(response.text());
    if (!body.replace(/\s/g, "")) {
        throw new Error("Fanqie trả phản hồi rỗng (có thể giới hạn truy cập). Hãy dùng URL /page/… hoặc book ID, hoặc thử lại sau.");
    }
    var data;
    try {
        data = JSON.parse(body);
    } catch (error) {
        throw new Error("Fanqie không trả JSON hợp lệ; có thể cần xác minh trên website.");
    }
    if (!data || Number(data.code) !== 0 || data.data === undefined || data.data === null) {
        throw new Error("Fanqie: " + textValue(data && (data.message || data.msg) || "không lấy được dữ liệu"));
    }
    return { data: data.data, font: responseFont(response) };
}

function pageNumber(page) {
    var token = textValue(page || "1");
    if (!/^[1-9]\d*$/.test(token) || Number(token) > 10000) throw new Error("Trang không hợp lệ.");
    return Number(token);
}

function bookUrl(input) {
    var value = textValue(input).replace(/^\s+|\s+$/g, "");
    if (/^\d{15,22}$/.test(value)) return BASE_URL + "/page/" + value;
    var normalized = normalizeUrl(value);
    var match = normalized.match(/\/page\/(\d+)(?:[/?#]|$)/);
    if (!match) throw new Error("Cần URL dạng https://fanqienovel.com/page/<book-id>.");
    return BASE_URL + "/page/" + match[1];
}

function readBook(input) {
    var url = bookUrl(input);
    var result = readState(url);
    var data = result.state.page;
    if (!data || !data.bookId || !data.bookName || String(data.bookId) !== url.split("/").pop()) {
        throw new Error("Không tìm thấy thông tin truyện công khai tại URL này.");
    }
    return { data: data, font: result.font, url: url };
}

function coverUrl(value) {
    var url = textValue(value);
    if (url.indexOf("//") === 0) return "https:" + url;
    // The site's signed image URLs also work over HTTPS with the book referrer.
    if (/^http:\/\//i.test(url)) url = "https:" + url.substring(5);
    return /^https:\/\//i.test(url) ? url : "";
}

function bookCard(book, font) {
    var id = textValue(book.bookId || book.book_id);
    var name = decodeFontText(book.bookName || book.book_name, font);
    if (!/^\d+$/.test(id) || !name) throw new Error("Dữ liệu danh sách truyện thiếu ID hoặc tiêu đề.");
    return {
        name: name,
        link: BASE_URL + "/page/" + id,
        cover: coverUrl(book.thumbUri || book.thumb_url || book.thumbUrl),
        description: decodeFontText(book.author, font),
        host: BASE_URL
    };
}

function errorResponse(error) {
    return Response.error(textValue(error && error.message || error));
}
