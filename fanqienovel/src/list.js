load('config.js');
load('font-map.js');

function execute(input, page) {
    try {
        input = textValue(input);
        var current = pageNumber(page);
        var rows;
        var font;
        var next = "";
        if (/^home:(boyList|girlList|updateList)$/.test(input)) {
            if (current > 1) return Response.success([], "");
            var home = readState(BASE_URL + "/");
            rows = home.state.home && home.state.home[input.substring(5)];
            font = home.font;
        } else {
            if (!/^library:(hot|new|complete)$/.test(input) && !/^category:\d+$/.test(input)) {
                throw new Error("Bộ lọc danh sách không hợp lệ.");
            }
            var params = {
                page_count: "18",
                page_index: String(current - 1),
                gender: "-1",
                category_id: input.indexOf("category:") === 0 ? input.substring(9) : "-1",
                creation_status: input === "library:complete" ? "0" : "-1",
                word_count: "-1",
                book_type: "-1",
                sort: input === "library:new" ? "1" : "0"
            };
            var result = readApi("/api/author/library/book_list/v0/", params);
            rows = result.data.book_list;
            font = result.font;
            // The website caps its library at 99 pages of 18 results.
            if (isEnabled(result.data.has_more) && current < 99) next = String(current + 1);
        }
        if (!Array.isArray(rows)) throw new Error("Fanqie không trả danh sách truyện đúng định dạng.");
        if (!rows.length) return Response.success([], "");
        var items = [];
        var seen = {};
        for (var i = 0; i < rows.length; i++) {
            var item = bookCard(rows[i], font);
            if (seen[item.link]) continue;
            seen[item.link] = true;
            if (input === "home:updateList") item.description = decodeFontText(rows[i].title, font);
            if (rows[i].creation_status !== undefined) {
                item.tag = String(rows[i].creation_status) === "0" ? "已完结" : "连载中";
            }
            items.push(item);
        }
        return Response.success(items, next);
    } catch (error) {
        return errorResponse(error);
    }
}
