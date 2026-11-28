load('config.js');

function execute(url) {
    try {
        var book = readBook(url);
        var genres = [];
        book.doc.select('.lb_fm a[href]').forEach(function (el) {
            if (/^\/wapsort\/\d+_1\.html$/.test(el.attr('href'))) genres.push({ title: el.text(), input: listUrl(el.attr('href')), script: 'list.js' });
        });
        return Response.success({ name: book.name, author: book.author, cover: '', description: book.description, detail: htmlEscape(book.doc.select('.lb_fm').text()) + '<br>网站未提供可靠完结状态。', url: book.url, type: 'novel', format: 'novel', locale: 'zh-CN', nsfw: true, ongoing: true, genres: genres });
    } catch (error) {
        return errorResponse(error);
    }
}
