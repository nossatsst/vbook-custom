load('config.js');

function execute(query, page) {
    try {
        query = textValue(query).replace(/^\s+|\s+$/g, "");
        var current = pageNumber(page);
        if (!query) throw new Error("Nhập tên truyện tiếng Trung, số sách hoặc URL /books/….");
        if (query.length > 200) throw new Error("Từ khóa quá dài; tối đa 200 ký tự.");
        if (/^\d+$/.test(query) || /^(?:https?:\/\/|\/)/i.test(query)) {
            if (current > 1) return Response.success([], "");
            var book = readBook(/^\d+$/.test(query) ? BASE_URL + "/books/" + query : query);
            return Response.success([bookCard(book)], "");
        }
        return listResponse(api("/search/books", { q: query, page: String(current), sort: "relevance" }), "items", current);
    } catch (error) {
        return errorResponse(error);
    }
}
