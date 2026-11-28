load('config.js');

function execute(query, page) {
    try {
        query = textValue(query).replace(/^\s+|\s+$/g, "");
        if (!query) throw new Error("Nhập tên truyện tiếng Trung, ID hoặc URL truyện UU看書.");
        if (/^\d+$/.test(query) || /^(?:https?:\/\/|\/)/i.test(query)) {
            var url = bookUrl(/^\d+$/.test(query) ? BASE_URL + '/book/' + query + '/' : query);
            if (page && page !== '1') return Response.success([], '');
            var book = readBook(url);
            return Response.success([{ name: book.name, link: book.url, cover: book.cover, description: book.author, host: BASE_URL }], '');
        }
        var encoded = searchKeyword(query);
        var doc = page && page !== '1' ? httpDocument(searchPageUrl(page)) : httpDocument(BASE_URL + '/search', {
            method: 'POST',
            body: 'searchkey=' + encoded + '&searchtype=all'
        });
        if (doc.select('.msgbox .blockcontent').size()) throw new Error('UU看書 từ chối tìm kiếm: ' + doc.select('.msgbox .blockcontent').text());
        return Response.success(bookCards(doc), nextPage(doc, true));
    } catch (error) {
        return errorResponse(error);
    }
}
