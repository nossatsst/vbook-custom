load('config.js');

function execute(input, page) {
    try {
        var url = listUrl(input);
        if (page && page !== '1') url = listUrl(page);
        var doc = httpDocument(url);
        return Response.success(bookCards(doc, false), nextListPage(doc));
    } catch (error) {
        return errorResponse(error);
    }
}
