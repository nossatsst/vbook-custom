load('config.js');

function execute(url) {
    try {
        var book = readBook(url);
        var doc = book.doc;
        var genres = [];
        doc.select('.C-One a[href]').forEach(function (el) {
            var raw = el.attr("href");
            if (/\/(?:m_\d+_index|l_\d+_\d+_1)\.html$/.test(raw)) genres.push({ title: el.text(), input: normalizeUrl(raw), script: "list.js" });
        });
        var status = metaValue(doc, "og:novel:status");
        return Response.success({
            name: book.name,
            author: book.author,
            cover: book.cover,
            description: doc.select(".T-L-T-C-Box1").html(),
            detail: "更新时间：" + htmlEscape(metaValue(doc, "og:novel:update_time")) + "<br>分类：" + htmlEscape(metaValue(doc, "og:novel:category")) + "<br>" + (status ? "状态：" + htmlEscape(status) : "网站未标明完结状态") + "<br>仅支持公开免费章节；VIP章节需在原站获取合法阅读权限。",
            url: book.url,
            type: "novel",
            format: "novel",
            locale: "zh-CN",
            // VBook requires a boolean; an absent upstream status defaults to ongoing.
            ongoing: !/完结|完成|全本|已完/.test(status),
            nsfw: false,
            genres: genres
        });
    } catch (error) {
        return errorResponse(error);
    }
}
