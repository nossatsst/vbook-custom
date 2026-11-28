load('config.js');

function execute(url) {
    try {
        var doc = httpDocument(chapterUrl(url));
        var title = doc.select('.book.read h1').text();
        var content = doc.select('.readcotent');
        if (!title || !content.size()) throw new Error("UU看書 không trả nội dung chương công khai; website có thể yêu cầu xác minh.");
        return Response.success(chapterHtml(content), title);
    } catch (error) {
        return errorResponse(error);
    }
}
