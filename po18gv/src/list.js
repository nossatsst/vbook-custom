load('config.js');
function execute(input, page) {
    var first = categoryUrl(input);
    if (!first) return Response.error("Unsupported category URL");
    var url = page ? categoryUrl(page) : first;
    if (!url || categoryId(url) !== categoryId(first)) return Response.error("Invalid category cursor");
    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html("gbk");
    if (!doc.select(".panel-success .panel-heading").size()) return Response.error("Category page unavailable");
    var items = listItems(doc);
    return Response.success(items, items.length ? listNext(doc, url) : "");
}
