load('config.js');
load('font-map.js');

function execute(query, page) {
    try {
        query = textValue(query).replace(/^\s+|\s+$/g, "");
        var current = pageNumber(page);
        if (!query) throw new Error("Nhập tên truyện, URL /page/… hoặc book ID Fanqie.");
        if (/^\d{15,22}$/.test(query) || /^(?:https?:\/\/|\/|www\.)/i.test(query)) {
            if (current > 1) return Response.success([], "");
            if (query.indexOf("www.") === 0) query = "https://" + query;
            var result = readBook(query);
            return Response.success([bookCard(result.data, result.font)], "");
        }
        // The live public keyword endpoint returned an empty HTTP 200 body.
        // Do not pretend that it works or return a misleading empty result list.
        throw new Error("Bản này tìm bằng URL truyện /page/… hoặc book ID. API tìm từ khóa Fanqie đang trả phản hồi rỗng khi kiểm tra; hãy tìm trên website rồi dán URL truyện vào đây.");
    } catch (error) {
        return errorResponse(error);
    }
}
