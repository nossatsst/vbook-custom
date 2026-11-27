load('config.js');
load('font-map.js');

function execute(url) {
    try {
        var result = readBook(url);
        var book = result.data;
        var volumes = book.chapterListWithVolume;
        if (!Array.isArray(volumes)) throw new Error("Fanqie không trả mục lục công khai.");
        var chapters = [];
        var seen = {};
        // itemIds is newest-first; the volume arrays are the reader's actual order.
        for (var i = 0; i < volumes.length; i++) {
            if (!Array.isArray(volumes[i])) throw new Error("Cấu trúc mục lục Fanqie đã thay đổi.");
            for (var j = 0; j < volumes[i].length; j++) {
                var chapter = volumes[i][j];
                var id = textValue(chapter.itemId);
                if (!/^\d+$/.test(id) || !chapter.title) throw new Error("Mục lục có chương thiếu ID hoặc tiêu đề.");
                if (seen[id]) continue;
                seen[id] = true;
                chapters.push({
                    name: decodeFontText(chapter.title, result.font),
                    url: BASE_URL + "/reader/" + id,
                    host: BASE_URL,
                    description: decodeFontText(chapter.volume_name, result.font),
                    lock: isEnabled(chapter.isChapterLock),
                    pay: Number(chapter.needPay) > 0
                });
            }
        }
        if (!chapters.length) throw new Error("Truyện chưa có chương đọc công khai.");
        if (Number(book.chapterTotal) > chapters.length) {
            throw new Error("Website chỉ trả " + chapters.length + "/" + book.chapterTotal + " chương. Không trả mục lục thiếu như thể đã đầy đủ.");
        }
        return Response.success(chapters);
    } catch (error) {
        return errorResponse(error);
    }
}
