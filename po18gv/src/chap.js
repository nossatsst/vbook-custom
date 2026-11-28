load('config.js');
function execute(url) {
    url = chapterUrl(url);
    if (!url) return Response.error("Unsupported chapter URL");
    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html("gbk");
    var content = doc.select("#htmlContent").first();
    content.select("script, style, iframe, ins").remove();
    if (!String(content.text()).trim()) return Response.error("Public chapter content unavailable");
    return Response.success(String(content.html()), String(doc.select(".readTitle").text()).trim());
}
