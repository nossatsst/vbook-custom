load('config.js');
function execute(input, page) {
    try {
        var first = requireUrl(input || "/book/index.html", "catalog");
        var url = page ? requireUrl(page, "catalog") : first;
        var doc = readDocument(url);
        return Response.success(parseItems(doc), nextToken(doc, url, "catalog"));
    } catch (error) {
        return Response.error(String(error.message || error));
    }
}
