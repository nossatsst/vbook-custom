load('config.js');
function execute(input) {
    try {
        var url = requireUrl(input, 'book');
        var doc = readDocument(url);
        var summary = tocSummary(doc, url);
        tocChapters(doc, url);
        return Response.success(summary.pages);
    } catch (error) {
        return Response.error(String(error.message || error));
    }
}
