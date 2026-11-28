load('config.js');

function execute(input, page) {
    try {
        var url = listUrl(input);
        if (page && page !== "1") url = listUrl(page);
        var doc = listDocument(url);
        return Response.success(bookCards(doc), nextPage(doc, false));
    } catch (error) {
        return errorResponse(error);
    }
}
