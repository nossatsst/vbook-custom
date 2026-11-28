load('config.js');

function execute(url) {
    try {
        var book = readBook(url);
        var href = book.doc.select('.lb_mulu a[href*="/novel/list/"]').attr('href');
        if (!href) throw new Error('EPO18 chưa cung cấp mục lục đầy đủ.');
        var doc = httpDocument(catalogUrl(href, book.url));
        var prefix = book.url.replace(/\.html$/, '/');
        var items = [];
        var seen = {};
        doc.select('ul li a[href]').forEach(function (el) {
            if (normalizeUrl(el.attr('href')) === book.url) return;
            var link = chapterUrl(el.attr('href'));
            if (link.indexOf(prefix) !== 0 || !el.text() || seen[link]) throw new Error('Mục lục EPO18 sai truyện, trùng chương hoặc thiếu tên.');
            seen[link] = true;
            items.push({ name: el.text(), url: link, host: BASE_URL, lock: false, pay: false });
        });
        if (!items.length) throw new Error('Không có mục lục EPO18 công khai.');
        return Response.success(items);
    } catch (error) {
        return errorResponse(error);
    }
}
