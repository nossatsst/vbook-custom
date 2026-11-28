load('config.js');

function execute(input, page) {
    try {
        input = textValue(input);
        if (input === "recommend") {
            if (page && page !== "1") return Response.success([], "");
            var doc = readDocument(httpPage(BASE_URL + "/"));
            var items = [];
            var seen = {};
            doc.select(".tui_book").first().select("li").forEach(function (el) {
                var link = publicBookLink(el.select("a").first().attr("href"));
                if (!link || seen[link]) return;
                var name = cleanBookName(el.select("p a").text() || el.select("img").attr("alt"));
                if (!name) throw new Error("Đề cử QBTR thiếu tên truyện.");
                seen[link] = true;
                items.push({ name: name, link: link, cover: "", host: BASE_URL });
            });
            if (!items.length) throw new Error("Không có danh sách đề cử QBTR.");
            return Response.success(items, "");
        }
        var url = listUrl(input);
        if (page && page !== "1") url = listUrl(page);
        var result = readDocument(httpPage(url));
        if (!result.select(".box").size()) throw new Error("QBTR không trả trang danh sách hợp lệ.");
        return Response.success(bookCards(result), nextPage(result, false));
    } catch (error) {
        return errorResponse(error);
    }
}
