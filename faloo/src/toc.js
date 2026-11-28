load('config.js');

function execute(url) {
    try {
        var book = readBook(url);
        var href = book.doc.select('.T-L-T-C-Box2 a[href*="/html_"]').attr("href");
        if (!href) throw new Error("Faloo không cung cấp liên kết mục lục.");
        var doc = httpDocument(catalogUrl(href, book.url));
        var prefix = book.url.replace(/\.html$/, "_");
        var result = [];
        var seen = {};
        doc.select('.c_con_list').forEach(function (list) {
            var links = list.select('a[href]');
            var paid = list.select('a.c_con_li_detail').size() > 0;
            var recognized = paid ? list.select('a.c_con_li_detail').size() : list.select('.c_con_li_detail_p a[href], .c_con_rl_d_f_detail a[href]').size();
            if (recognized !== links.size()) throw new Error("Cấu trúc quyền đọc trong mục lục Faloo đã thay đổi.");
            links.forEach(function (el) {
                var link = chapterUrl(el.attr("href"));
                if (link.indexOf(prefix) !== 0 || seen[link] || !el.text()) throw new Error("Mục lục Faloo sai truyện, trùng chương hoặc thiếu tên.");
                seen[link] = true;
                result.push({ name: el.text(), url: link, host: BASE_URL, lock: paid, pay: paid });
            });
        });
        if (!result.length) throw new Error("Không có mục lục Faloo công khai.");
        return Response.success(result);
    } catch (error) {
        return errorResponse(error);
    }
}
