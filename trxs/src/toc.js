load('config.js');

function execute(url) {
    try {
        url = bookUrl(url);
        var doc = readDocument(httpPage(url));
        var bookId = url.match(/\/(\d+)\.html$/)[1];
        var chapters = [];
        var seen = {};
        doc.select(".book_list a[href]").forEach(function (el) {
            var link = chapterUrl(el.attr("href"));
            if (link.indexOf(BASE_URL + "/tongren/" + bookId + "/") !== 0) throw new Error("Mục lục chứa chương của truyện khác.");
            if (seen[link]) return;
            var name = el.text();
            if (!name) throw new Error("Mục lục có chương thiếu tiêu đề.");
            seen[link] = true;
            chapters.push({ name: name, url: link, host: BASE_URL, lock: false, pay: false });
        });
        if (!chapters.length) throw new Error("Không có mục lục công khai. Không hỗ trợ nội dung cần thành viên hoặc đăng nhập.");
        return Response.success(chapters);
    } catch (error) {
        return errorResponse(error);
    }
}
