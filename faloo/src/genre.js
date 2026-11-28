load('config.js');

function execute() {
    try {
        var doc = httpDocument(BASE_URL + "/y_0_1.html");
        var items = [];
        var seen = {};
        doc.select('#sp a[href]').forEach(function (el) {
            var href = el.attr("href");
            if (!/\/y_\d+\.html$/.test(href)) return;
            var url = listUrl(href);
            if (seen[url]) return;
            seen[url] = true;
            items.push({ title: el.text(), input: url, script: "list.js" });
        });
        if (!items.length) throw new Error("Faloo không trả danh mục công khai.");
        return Response.success(items);
    } catch (error) {
        return errorResponse(error);
    }
}
