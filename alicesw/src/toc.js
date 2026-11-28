load('config.js');

function execute(url) {
    try {
        var book = readBook(url);
        var rows = api("/books/" + book.id + "/chapters");
        if (!Array.isArray(rows)) throw new Error("AliceSW không trả mục lục đúng định dạng.");
        var chapters = [];
        var seen = {};
        // Keep the API's volume/order sequence; IDs are public numbers, not order keys.
        for (var i = 0; i < rows.length; i++) {
            var row = rows[i];
            var no = textValue(row.chapter_no);
            var name = chapterTitle(row);
            if (!/^\d+$/.test(no) || !name || seen[no]) throw new Error("Mục lục AliceSW thiếu mã, tiêu đề hoặc bị trùng chương.");
            seen[no] = true;
            chapters.push({
                name: name,
                url: BASE_URL + "/read/" + no,
                host: BASE_URL,
                lock: lockedChapter(row),
                pay: !isTrue(row.is_free) && Number(row.unlock_price) > 0
            });
        }
        if (!chapters.length) throw new Error("Truyện chưa có chương được công bố.");
        if (Number(book.chapter_count) > chapters.length) throw new Error("AliceSW chỉ trả " + chapters.length + "/" + book.chapter_count + " chương; không trả mục lục thiếu như thể đầy đủ.");
        return Response.success(chapters);
    } catch (error) {
        return errorResponse(error);
    }
}
