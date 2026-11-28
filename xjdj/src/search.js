load('config.js');

function execute(query, page) {
    try {
        if (page && page !== '1') fail('Danh mục XJDJ không có phân trang đã xác minh.');
        query = textValue(query).replace(/^\s+|\s+$/g, '');
        if (!query) return Response.success([], '');
        if (/^[a-f0-9]{24}$/.test(query)) {
            return Response.success([{ name: 'XJDJ · ' + query, link: episodeUrl(query), cover: '', description: 'Tra ID trực tiếp; cần phiên hợp lệ khi mở.', host: BASE_URL }], '');
        }
        if (/^(?:https?:\/\/|\/)/i.test(query)) {
            var url = normalizeUrl(query);
            return Response.success([{ name: 'XJDJ · ' + episodeId(url), link: url, cover: '', description: 'Tra URL trực tiếp; cần phiên hợp lệ khi mở.', host: BASE_URL }], '');
        }
        // This is explicitly a filter of the observed homepage snapshot, not site-wide search.
        if (query.length > 100) fail('Danh mục XJDJ: từ khóa tối đa 100 ký tự.');
        var data = catalog();
        var rows = [];
        for (var i = 0; i < CATALOG_SECTIONS.length; i++) rows = rows.concat(data[CATALOG_SECTIONS[i]]);
        var cards = catalogCards(rows);
        var result = [];
        for (var j = 0; j < cards.length; j++) {
            if (cards[j].name.toLowerCase().indexOf(query.toLowerCase()) !== -1) {
                cards[j].description += ' · Chỉ lọc danh mục trang chủ';
                result.push(cards[j]);
            }
        }
        return Response.success(result, '');
    } catch (error) {
        return safeError(error);
    }
}
