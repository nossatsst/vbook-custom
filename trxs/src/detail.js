load('config.js');

function execute(url) {
    try {
        url = bookUrl(url);
        var doc = readDocument(httpPage(url));
        var info = doc.select(".book_info .infos");
        var rawName = info.select("h1").text();
        var author = info.select(".date a").text();
        if (!rawName || !author) throw new Error("Không tìm thấy thông tin truyện công khai; website có thể đã đổi cấu trúc.");
        var authorUrl = info.select(".date a").attr("href");
        var genres = [];
        if (authorUrl) genres.push({ title: "作者 · " + author, input: normalizeUrl(authorUrl), script: "list.js" });
        return Response.success({
            name: cleanBookName(rawName),
            author: author,
            cover: coverUrl(doc.select(".book_info .pic img").attr("src")),
            description: info.select("p").html(),
            detail: htmlEscape(info.select(".date").text()) + "<br>章节：" + doc.select(".book_list a").size(),
            url: url,
            type: "novel",
            format: "novel",
            locale: "zh-CN",
            ongoing: !/[（(](?:全本|完结|完本)[）)]/.test(rawName),
            genres: genres
        });
    } catch (error) {
        return errorResponse(error);
    }
}
