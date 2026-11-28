var BASE_URL = "https://www.alicesw.com";
try {
    if (typeof DOMAIN !== "undefined" && String(DOMAIN).replace(/\/+$/, "") === BASE_URL) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (ignored) {
}

function textValue(value) {
    return value === undefined || value === null ? "" : String(value);
}

function isTrue(value) {
    return value === true || String(value) === "1" || String(value) === "true";
}

function normalizeUrl(value) {
    var url = textValue(value).replace(/^\s+|\s+$/g, "");
    if (!url) return BASE_URL + "/";
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") url = BASE_URL + url;
    if (!/^https?:\/\/(?:www\.)?alicesw\.com(?:[/?#]|$)/i.test(url)) throw new Error("Chỉ hỗ trợ URL chính thức alicesw.com.");
    return url.replace(/^https?:\/\/(?:www\.)?alicesw\.com/i, BASE_URL);
}

function publicNumber(value, kind) {
    var url = normalizeUrl(value);
    var pattern = kind === "book" ? /^https:\/\/www\.alicesw\.com\/books\/(\d+)\/?(?:[?#].*)?$/ : /^https:\/\/www\.alicesw\.com\/read\/(\d+)\/?(?:[?#].*)?$/;
    var match = url.match(pattern);
    if (!match) throw new Error(kind === "book" ? "Cần URL truyện dạng /books/<book-no>." : "Cần URL chương dạng /read/<chapter-no>.");
    return match[1];
}

function pageNumber(value) {
    var token = textValue(value || "1");
    if (!/^[1-9]\d*$/.test(token) || Number(token) > 10000) throw new Error("Trang không hợp lệ.");
    return Number(token);
}

function api(path, params) {
    var response = fetch(BASE_URL + "/api/v1" + path, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Referer": BASE_URL + "/",
            "Accept": "application/json"
        },
        queries: params || {},
        timeout: 30000
    });
    if (!response || !response.ok) throw new Error("AliceSW HTTP " + (response ? response.status : "không phản hồi") + ". Có thể cần đăng nhập, quyền đọc hoặc thử lại sau.");
    if (response.url) normalizeUrl(response.url);
    var payload;
    try {
        payload = response.json();
    } catch (error) {
        throw new Error("AliceSW không trả JSON hợp lệ; hãy kiểm tra website hoặc xác minh thủ công.");
    }
    var code = payload && Number(payload.code);
    if (!payload || (code !== 0 && code !== 200) || payload.data === null || payload.data === undefined) {
        throw new Error("AliceSW: " + textValue(payload && (payload.message || payload.msg) || "không lấy được dữ liệu"));
    }
    return payload.data;
}

function readBook(value) {
    var no = publicNumber(value, "book");
    // Public URLs use book_no; the book/catalog API requires a different internal id.
    var resolved = api("/books/by-no/" + no);
    if (!resolved || !/^\d+$/.test(textValue(resolved.id)) || String(resolved.book_no) !== no) throw new Error("Không tìm thấy mã truyện AliceSW.");
    var book = api("/books/" + resolved.id);
    if (!book || String(book.book_no) !== no || String(book.id) !== String(resolved.id) || !book.title) throw new Error("AliceSW trả thông tin truyện không khớp URL.");
    return book;
}

function htmlEscape(value) {
    return textValue(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function mediaUrl(value) {
    if (!value) return "";
    var url = normalizeUrl(value);
    if (!/^https:\/\/www\.alicesw\.com\/api\/v1\/media\/[a-zA-Z0-9_-]+(?:[?#].*)?$/.test(url)) throw new Error("URL ảnh AliceSW chưa được hỗ trợ.");
    return url;
}

function authorName(book) {
    return textValue(book.original_author || book.author_name || (book.author && book.author.pen_name));
}

function finished(book) {
    return book.status === "completed" || isTrue(book.is_finished);
}

function bookCard(book) {
    var no = textValue(book.book_no);
    if (!/^\d+$/.test(no) || !book.title) throw new Error("Danh sách AliceSW thiếu book_no hoặc tên truyện.");
    return {
        name: textValue(book.title),
        link: BASE_URL + "/books/" + no,
        cover: mediaUrl(book.cover_url),
        description: authorName(book),
        tag: finished(book) ? "已完结" : "连载中",
        host: BASE_URL
    };
}

function listResponse(data, key, current) {
    var rows = data && data[key];
    if (!Array.isArray(rows)) throw new Error("AliceSW đổi cấu trúc danh sách truyện.");
    if (Number(data.page) !== current) throw new Error("AliceSW không trả đúng trang yêu cầu.");
    var items = [];
    var seen = {};
    for (var i = 0; i < rows.length; i++) {
        var item = bookCard(rows[i]);
        if (!seen[item.link]) items.push(item);
        seen[item.link] = true;
    }
    var limit = Math.min(Number(data.total_pages) || current, Number(data.max_page) || Number(data.total_pages) || current);
    return Response.success(items, rows.length && current < limit ? String(current + 1) : "");
}

function chapterTitle(chapter) {
    return textValue(chapter.display_title || chapter.title);
}

function lockedChapter(chapter) {
    return !isTrue(chapter.is_free) && !isTrue(chapter.is_unlocked);
}

function requireReadable(data, no) {
    if (!data || !data.chapter || String(data.chapter.chapter_no) !== String(no)) throw new Error("AliceSW trả chương không khớp URL.");
    if (!isTrue(data.can_read)) throw new Error("Chương yêu cầu đăng nhập, mua hoặc quyền đọc trên AliceSW. Extension không mở khóa nội dung.");
    if (!textValue(data.content).replace(/\s/g, "")) throw new Error("AliceSW chưa cung cấp nội dung chương.");
}

function errorResponse(error) {
    return Response.error(textValue(error && error.message || error));
}
