load('config.js');

function execute() {
    try {
        var doc = readDocument(httpPage(BASE_URL + "/"));
        var items = [];
        doc.select(".newNav a[href]").forEach(function (el) {
            var href = el.attr("href");
            if (!/^\/(tongren|changgui)\/$/.test(href)) return;
            items.push({ title: el.text(), input: normalizeUrl(href), script: "list.js" });
        });
        if (!items.length) throw new Error("Không có danh mục QBTR công khai.");
        return Response.success(items);
    } catch (error) {
        return errorResponse(error);
    }
}
