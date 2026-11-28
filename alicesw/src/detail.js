load('config.js');

function execute(url) {
    try {
        var book = readBook(url);
        var genres = [];
        if (book.category && book.category.name && /^\d+$/.test(textValue(book.category_id))) {
            genres.push({ title: textValue(book.category.name), input: "category:" + book.category_id, script: "list.js" });
        }
        return Response.success({
            name: textValue(book.title),
            author: authorName(book),
            cover: mediaUrl(book.cover_url),
            description: htmlEscape(book.synopsis).replace(/\r?\n/g, "<br>"),
            detail: "章节：" + htmlEscape(book.chapter_count) + "<br>字数：" + htmlEscape(book.word_count) + "<br>状态：" + (finished(book) ? "已完结" : "连载中"),
            url: BASE_URL + "/books/" + book.book_no,
            type: "novel",
            format: "novel",
            locale: "zh-CN",
            nsfw: isTrue(book.is_18plus) || book.content_rating === "r18" || book.content_rating === "r18g",
            ongoing: !finished(book),
            genres: genres
        });
    } catch (error) {
        return errorResponse(error);
    }
}
