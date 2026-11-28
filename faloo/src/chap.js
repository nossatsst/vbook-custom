load('config.js');

function execute(url) {
    try {
        var doc = httpDocument(chapterUrl(url));
        requireFreeChapter(doc);
        var content = doc.select('.noveContent');
        var title = doc.select('.c_l_title h1').text();
        if (!content.size() || !title) throw new Error("Faloo không có nội dung chương miễn phí.");
        content.select('script, style, iframe, form, button, noscript, object, embed').remove();
        var paragraphs = [];
        content.select('p').forEach(function (el) {
            var text = el.text();
            if (text.replace(/\s/g, "")) paragraphs.push("<p>" + htmlEscape(text) + "</p>");
        });
        if (!paragraphs.length) throw new Error("Faloo chưa cung cấp đoạn văn công khai cho chương này.");
        return Response.success(paragraphs.join(""), title);
    } catch (error) {
        return errorResponse(error);
    }
}
