load('config.js');

function execute(url) {
    try {
        var book = readBook(url);
        return Response.success({
            name: book.name,
            author: book.author,
            cover: book.cover,
            description: book.description,
            detail: htmlEscape(book.doc.select('.booktag').text()) + "<br>" + htmlEscape(book.doc.select('.booktime').text()) + "<br>章節：" + book.doc.select('#list-chapterAll dd a[href]').size(),
            url: book.url,
            type: "novel",
            format: "novel",
            locale: "zh-TW",
            ongoing: !/完結|完本|完成|全本/.test(book.status),
            nsfw: false
        });
    } catch (error) {
        return errorResponse(error);
    }
}
