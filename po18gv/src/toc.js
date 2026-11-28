load('config.js');
function execute(url) {
    url = bookUrl(url);
    if (!url) return Response.error("Unsupported book URL");
    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html("gbk");
    // The first chapter list is a reverse-ordered latest-chapters widget.
    var list = doc.select(".panel-chapterlist").last();
    var links = list.select("dd a[href]");
    var chapters = [];
    var seen = {};
    for (var i = 0; i < links.size(); i++) {
        var anchor = links.get(i);
        var target = chapterUrl(anchor.attr("href"));
        var name = String(anchor.text()).trim();
        if (!target || target.indexOf(url) !== 0 || !name || seen[target]) continue;
        seen[target] = true;
        chapters.push({ name: name, url: target, host: BASE_URL });
    }
    if (!chapters.length) return Response.error("Public chapter list unavailable");
    return Response.success(chapters);
}
