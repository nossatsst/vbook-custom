load('config.js');
function execute(url) {
    url = bookUrl(url);
    if (!url) return Response.error("Unsupported book URL");
    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html("gbk");
    var name = metaContent(doc, "og:novel:book_name");
    var author = metaContent(doc, "og:novel:author");
    var status = metaContent(doc, "og:novel:status");
    if (!name || !author || !doc.select(".bookTitle").size()) return Response.error("Book metadata unavailable");
    var intro = doc.select("#bookIntro").first();
    intro.select("img, script, style, iframe").remove();
    var result = {
        name: name,
        author: author,
        description: String(intro.html()),
        detail: status,
        url: url,
        type: "novel",
        format: "novel",
        nsfw: true,
        locale: "zh-CN",
        genres: []
    };
    var cover = coverUrl(metaContent(doc, "og:image"));
    if (cover) result.cover = cover;
    if (status === "连载中") result.ongoing = true;
    else if (status === "已完成" || status === "已完结" || status === "完结" || status === "全本") result.ongoing = false;
    var links = doc.select('.breadcrumb a[href]');
    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var input = categoryUrl(link.attr("href"));
        if (input && String(link.text()).trim()) result.genres.push({ title: String(link.text()).trim(), input: input, script: "list.js" });
    }
    return Response.success(result);
}
