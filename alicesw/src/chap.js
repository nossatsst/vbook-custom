load('config.js');

function appendImage(output, image) {
    var src = mediaUrl(image.attr("src"));
    if (src) output.push('<p><img src="' + htmlEscape(src) + '" alt="' + htmlEscape(image.attr("alt")) + '"></p>');
}

function chapterHtml(content) {
    // Legacy imports are plain text; the current editor returns paragraph HTML.
    if (!/<\/?(?:p|div|br|img|h[1-6])(?:\s|>|\/)/i.test(content)) {
        var lines = content.split(/\r\n|\r|\n/);
        var paragraphs = [];
        for (var i = 0; i < lines.length; i++) {
            if (lines[i].replace(/\s/g, "")) paragraphs.push("<p>" + htmlEscape(lines[i]) + "</p>");
        }
        return paragraphs.join("");
    }
    var doc = Html.parse(content);
    doc.select("script, style, iframe, form, button, noscript, svg, object, embed").remove();
    var blocks = doc.select("p, h1, h2, h3, h4, h5, h6");
    var output = [];
    if (!blocks.size()) {
        doc.select("img").forEach(function (image) { appendImage(output, image); });
        var fallback = doc.text();
        if (fallback.replace(/\s/g, "")) output.push("<p>" + htmlEscape(fallback) + "</p>");
    } else {
        blocks.forEach(function (block) {
            block.select("img").forEach(function (image) { appendImage(output, image); });
            var text = block.text();
            if (text.replace(/\s/g, "")) output.push("<p>" + htmlEscape(text) + "</p>");
        });
    }
    return output.join("");
}

function execute(url) {
    try {
        var no = publicNumber(url, "chapter");
        var data = api("/chapters/" + no);
        // can_read is authoritative: never render a preview as a full chapter.
        requireReadable(data, no);
        var content = chapterHtml(textValue(data.content));
        if (!content) throw new Error("AliceSW chưa có nội dung chương để hiển thị.");
        return Response.success(content, chapterTitle(data.chapter));
    } catch (error) {
        return errorResponse(error);
    }
}
