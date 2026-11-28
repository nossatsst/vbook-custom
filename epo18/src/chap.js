load('config.js');

function execute(url) {
    try {
        var doc = httpDocument(chapterUrl(url));
        var title = doc.select('#nr_title').text();
        var content = doc.select('#nr1');
        if (!title || !content.size() || content.select('input[type=password], form').size()) throw new Error('EPO18 không trả nội dung chương công khai.');
        return Response.success(chapterHtml(content), title);
    } catch (error) {
        return errorResponse(error);
    }
}
