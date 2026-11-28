load('config.js');
load('gbk.js');

function execute(query, page) {
    try {
        query = textValue(query).replace(/^\s+|\s+$/g, "");
        if (!query) throw new Error("Nhập tên truyện tiếng Trung, ID hoặc URL truyện Faloo.");
        if (/^\d+$/.test(query) || /^(?:https?:\/\/|\/)/i.test(query)) {
            var url = /^\d+$/.test(query) ? BASE_URL + "/" + query + ".html" : query;
            url = bookUrl(url);
            if (page && page !== "1") return Response.success([], "");
            var book = readBook(url);
            return Response.success([{ name: book.name, link: book.url, cover: book.cover, description: book.author, host: BASE_URL }], "");
        }
        if (query.length > 100) throw new Error("Hãy tìm bằng đoạn tên ngắn hơn (tối đa 100 ký tự).");
        var search = page && page !== "1" ? searchPageUrl(page) : BASE_URL + "/l/0/1.html?t=1&k=" + encodeGbk(query);
        var doc = httpDocument(search);
        return Response.success(bookCards(doc), nextPage(doc, true));
    } catch (error) {
        return errorResponse(error);
    }
}
