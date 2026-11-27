load('config.js');
load('font-map.js');

function execute(url) {
    try {
        url = normalizeUrl(url);
        var match = url.match(/\/reader\/(\d+)(?:[/?#]|$)/);
        if (!match) throw new Error("Cần URL chương dạng /reader/<chapter-id>.");
        var result = readState(BASE_URL + "/reader/" + match[1]);
        var chapter = result.state.reader && result.state.reader.chapterData;
        if (!chapter || String(chapter.itemId) !== match[1]) {
            throw new Error("Chương không được website cung cấp công khai. Hãy kiểm tra trên Fanqie.");
        }
        if (isEnabled(chapter.isChapterLock) || Number(chapter.needPay) > 0) {
            throw new Error("Chương bị khóa hoặc yêu cầu trả phí. Extension không mở khóa nội dung.");
        }
        var content = textValue(chapter.content);
        if (!content || /data-fanqie-type\s*=\s*["']pay_tag["']/i.test(content)) {
            throw new Error("Không có toàn bộ nội dung chương công khai; có thể cần ứng dụng hoặc quyền truy cập trên Fanqie.");
        }
        // Rebuild text paragraphs, excluding executable HTML and reader/ad controls.
        var doc = Html.parse(content);
        doc.select("script, style, iframe, form, button").remove();
        var paragraphs = doc.select("p");
        var output = [];
        for (var i = 0; i < paragraphs.size(); i++) {
            var text = decodeFontText(paragraphs.get(i).text(), result.font);
            if (text.replace(/\s/g, "")) output.push("<p>" + htmlEscape(text) + "</p>");
        }
        if (!output.length) throw new Error("Không tìm thấy đoạn văn trong chương; cấu trúc website có thể đã thay đổi.");
        return Response.success(output.join(""), decodeFontText(chapter.title, result.font));
    } catch (error) {
        return errorResponse(error);
    }
}
