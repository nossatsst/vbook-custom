load('config.js');

function execute(url) {
    try {
        url = bookUrl(url);
        var doc = readDocument(httpPage(url));
        var meta = bookMetadata(doc);
        var category = url.indexOf("/changgui/") !== -1 ? "changgui" : "tongren";
        return Response.success({
            name: meta.name,
            author: meta.author,
            cover: "",
            description: meta.description,
            detail: htmlEscape(meta.date) + "<br>章节：" + doc.select(".book_list a").size() + "<br>全本同人小说网",
            url: url,
            type: "novel",
            format: "novel",
            locale: "zh-CN",
            // The site identifies its published collection as full/completed novels.
            ongoing: false,
            nsfw: true,
            genres: [{ title: category === "changgui" ? "常规小说" : "同人小说", input: BASE_URL + "/" + category + "/", script: "list.js" }]
        });
    } catch (error) {
        return errorResponse(error);
    }
}
