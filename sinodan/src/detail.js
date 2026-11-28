load('config.js');
function execute(url) {
    try {
        url = requireUrl(url, "book");
        var doc = readDocument(url);
        var name = String(doc.select(".detail h1").text()).trim();
        if (!name || !doc.select(".chapter-list").size()) {
            return Response.error("未找到公开小说详情或目录。");
        }
        var info = doc.select(".detail .info").first();
        var lines = String(info.html()).split(/<br\s*\/?\s*>/i);
        var author = "";
        for (var i = 0; i < lines.length; i++) {
            var line = String(Html.parse(lines[i]).text()).trim();
            if (/^作者\s*[:：]/.test(line)) {
                author = line.replace(/^作者\s*[:：]\s*/, "");
                break;
            }
        }
        var status = String(doc.select(".detail .status").text());
        return Response.success({
            name: name,
            author: author,
            description: String(doc.select(".book-intro .bd").text()).trim(),
            detail: String(info.text()).trim() + " " + status,
            url: url,
            type: "novel",
            format: "novel",
            ongoing: !/完结|完成|全本/.test(status),
            nsfw: true,
            locale: "zh-CN"
        });
    } catch (error) {
        return Response.error(String(error.message || error));
    }
}
