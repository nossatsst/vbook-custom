load('config.js');

function execute(input, page) {
    try {
        if (CATALOG_SECTIONS.indexOf(input) < 0) fail('Danh mục XJDJ không được hỗ trợ.');
        if (page && page !== '1') fail('Danh mục XJDJ không có phân trang đã xác minh.');
        return Response.success(catalogCards(catalog()[input]), '');
    } catch (error) {
        return safeError(error);
    }
}
