load('config.js');

function execute(input, page) {
    try {
        input = textValue(input);
        if (input === "recommend") {
            if (page && page !== "1") return Response.success([], "");
            var home = readDocument(httpPage(BASE_URL + "/"));
            var items = [];
            home.select(".tui_book").first().select("li").forEach(function (el) {
                var link = publicBookLink(el.select("a").first().attr("href"));
                if (!link) return;
                items.push({
                    name: cleanBookName(el.select("img").attr("alt") || el.select("p a").text()),
                    link: link,
                    cover: coverUrl(el.select("img").attr("src")),
                    host: BASE_URL
                });
            });
            if (!items.length) throw new Error("Không có truyện đề cử công khai.");
            return Response.success(items, "");
        }
        var url = listUrl(input);
        if (page && page !== "1") url = listUrl(page);
        var doc = readDocument(httpPage(url));
        var rows = bookCards(doc);
        if (!doc.select(".box").size()) throw new Error("TRXS không trả trang danh sách hợp lệ.");
        return Response.success(rows, nextPage(doc, false));
    } catch (error) {
        return errorResponse(error);
    }
}
