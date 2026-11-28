load('config.js');

function execute() {
    try {
        var doc = httpDocument(BASE_URL + '/class_1_1.html');
        var items = [];
        var seen = {};
        doc.select('.class ul li a[href]').forEach(function (el) {
            var href = listUrl(el.attr('href'));
            if (seen[href]) return;
            seen[href] = true;
            items.push({ title: el.text(), input: href, script: 'list.js' });
        });
        if (!items.length) throw new Error('Không có danh mục UU看書 công khai.');
        return Response.success(items);
    } catch (error) {
        return errorResponse(error);
    }
}
