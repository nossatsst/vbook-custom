load('config.js');

function execute(input, page) {
    try {
        if (input === 'recommend') {
            if (page && page !== '1') return Response.success([], '');
            var doc = httpDocument(BASE_URL + '/');
            var items = [];
            var seen = {};
            doc.select('#fengtui .item').forEach(function (el) {
                var anchor = el.select('dt a');
                var link = bookUrl(anchor.attr('href'));
                if (!anchor.text() || seen[link]) throw new Error('Đề cử UU看書 thiếu tên hoặc trùng truyện.');
                seen[link] = true;
                items.push({ name: anchor.text(), link: link, cover: imageUrl(el.select('.image img').attr('src')), description: el.select('dt span').text(), host: BASE_URL });
            });
            if (!items.length) throw new Error('UU看書 không có danh sách đề cử công khai.');
            return Response.success(items, '');
        }
        var url = listUrl(input);
        if (page && page !== '1') url = listUrl(page);
        var result = httpDocument(url);
        return Response.success(bookCards(result), nextPage(result, false));
    } catch (error) {
        return errorResponse(error);
    }
}
