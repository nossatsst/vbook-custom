load('config.js');
function execute(input) {
    try {
        var url = requireUrl(input, 'toc');
        return Response.success(tocChapters(readDocument(url), url));
    } catch (error) {
        return Response.error(String(error.message || error));
    }
}
