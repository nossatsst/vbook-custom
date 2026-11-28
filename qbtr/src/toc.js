load('config.js');

function execute(url) {
    try {
        url = bookUrl(url);
        var doc = readDocument(httpPage(url));
        var prefix = url.replace(/\.html$/, "/");
        var chapters = [];
        var seen = {};
        doc.select(".book_list a[href]").forEach(function (el) {
            var link = chapterUrl(el.attr("href"));
            if (link.indexOf(prefix) !== 0) throw new Error("Mục lục QBTR chứa chương của truyện khác.");
            if (!el.text() || seen[link]) throw new Error("Mục lục QBTR thiếu tên hoặc trùng chương.");
            seen[link] = true;
            chapters.push({ name: el.text(), url: link, host: BASE_URL, lock: false, pay: false });
        });
        if (!chapters.length) throw new Error("Không có mục lục công khai. Extension không vượt đăng nhập hay xác minh.");
        return Response.success(chapters);
    } catch (error) {
        return errorResponse(error);
    }
}
