load('config.js');

function execute() {
    try {
        var doc = httpDocument(BASE_URL + '/');
        var items = [];
        var seen = {};
        doc.select('.sort a[href]').forEach(function (el) {
            if (!/^\/wapsort\/\d+_1\.html$/.test(el.attr('href'))) return;
            var url = listUrl(el.attr('href'));
            if (seen[url]) return;
            seen[url] = true;
            items.push({ title: el.text(), input: url, script: 'list.js' });
        });
        if (!items.length) throw new Error('Không có danh mục EPO18 công khai.');
        return Response.success(items);
    } catch (error) {
        return errorResponse(error);
    }
}
