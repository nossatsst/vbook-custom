load('config.js');
load('font-map.js');

function execute(url) {
    try {
        var result = readBook(url);
        var book = result.data;
        var name = decodeFontText(book.bookName, result.font);
        var author = decodeFontText(book.author || book.authorName, result.font);
        var description = decodeFontText(book.abstract, result.font);
        var genres = [];
        var categories = [];
        if (book.categoryV2) {
            try {
                categories = JSON.parse(String(book.categoryV2));
            } catch (ignored) {
            }
        }
        for (var i = 0; i < categories.length; i++) {
            var category = categories[i];
            if (!category.Name || !/^\d+$/.test(String(category.ObjectId))) continue;
            genres.push({
                title: decodeFontText(category.Name, result.font),
                input: "category:" + String(category.ObjectId),
                script: "list.js"
            });
        }
        var info = [
            "作者：" + htmlEscape(author),
            "状态：" + (String(book.creationStatus) === "0" ? "已完结" : "连载中"),
            "章节：" + htmlEscape(book.chapterTotal),
            "字数：" + htmlEscape(book.wordNumber)
        ];
        if (book.lastChapterTitle) info.push("最新章节：" + htmlEscape(decodeFontText(book.lastChapterTitle, result.font)));
        return Response.success({
            name: name,
            author: author,
            cover: coverUrl(book.thumbUrl || book.thumbUri),
            description: htmlEscape(description).replace(/\r?\n/g, "<br>"),
            detail: info.join("<br>"),
            url: result.url,
            host: BASE_URL,
            type: "novel",
            format: "novel",
            locale: "zh-CN",
            ongoing: String(book.creationStatus) !== "0",
            genres: genres
        });
    } catch (error) {
        return errorResponse(error);
    }
}
