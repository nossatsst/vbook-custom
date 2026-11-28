load('config.js');

function execute(url) {
    try {
        url = chapterUrl(url);
        var doc = readDocument(httpPage(url));
        var content = doc.select(".read_chapterDetail");
        var title = doc.select(".read_chapterName h1").text();
        if (!content.size() || !title) throw new Error("Không có nội dung chương công khai. Hãy kiểm tra website; extension không vượt đăng nhập hay xác minh.");
        content.select("script, style, iframe, form, button, a, noscript").remove();
        var output = [];
        content.select("p").forEach(function (el) {
            var text = el.text();
            if (text.replace(/\s/g, "")) output.push("<p>" + htmlEscape(text) + "</p>");
        });
        if (!output.length) throw new Error("Không tìm thấy đoạn văn; cấu trúc chương có thể đã thay đổi.");
        return Response.success(output.join(""), title);
    } catch (error) {
        return errorResponse(error);
    }
}
