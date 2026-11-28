load('config.js');
function execute(query, page) {
    try {
        query = String(query || "").trim();
        if (!query || query.length > 100 || /[\u0000-\u001f\u007f]/.test(query)) {
            return Response.error("请输入 1–100 个字符的搜索词。");
        }
        var url;
        var doc;
        if (page) {
            url = requireUrl(page, "search");
            doc = readDocument(url);
        } else {
            url = BASE_URL + "/wap.php?action=search";
            doc = readDocument(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Referer": BASE_URL + "/",
                    "User-Agent": "Mozilla/5.0"
                },
                // Explicit UTF-8 form bytes avoid the device bridge's object-body mismatch.
                body: "objectType=2&wd=" + encodeURIComponent(query)
            });
        }
        var items = parseItems(doc);
        if (!items.length && !/共\s*0\s*页\s*\/\s*0\s*条记录/.test(String(doc.select(".book-all-list").text()))) {
            return Response.error("搜索未返回可识别的公开结果。");
        }
        return Response.success(items, nextToken(doc, url, "search"));
    } catch (error) {
        return Response.error(String(error.message || error));
    }
}
