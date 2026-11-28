load('config.js');

function execute(query, page) {
    try {
        query = textValue(query).replace(/^\s+|\s+$/g, '');
        if (!query) throw new Error('Nhập tên tiếng Trung hoặc URL truyện EPO18.');
        if (/^(?:https?:\/\/|\/)/i.test(query)) {
            var url = bookUrl(query);
            if (page && page !== '1') return Response.success([], '');
            var book = readBook(url);
            return Response.success([{ name: book.name, link: book.url, cover: '', description: book.author, host: BASE_URL }], '');
        }
        if (query.length > 100) throw new Error('Từ khóa tối đa 100 ký tự.');
        var offset = searchOffset(page);
        var key = 'epo18.search.v1';
        var cached = null;
        try {
            cached = JSON.parse(textValue(cacheStorage.getItem(key)));
        } catch (ignored) {
        }
        var now = new Date().getTime();
        if (!cached || cached.query !== query || !Array.isArray(cached.items) || now - Number(cached.time) > 900000) {
            // This site sends the entire result set; its visual next links are '#'.
            var doc = httpDocument(BASE_URL + '/s.php', { method: 'POST', body: 'type=articlename&s=' + encodeURIComponent(query) });
            cached = { query: query, time: now, items: bookCards(doc, true) };
            try {
                cacheStorage.setItem(key, JSON.stringify(cached));
            } catch (ignoredSave) {
            }
        }
        return searchSlice(cached.items, offset);
    } catch (error) {
        return errorResponse(error);
    }
}
