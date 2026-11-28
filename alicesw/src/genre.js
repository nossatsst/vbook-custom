load('config.js');

function execute() {
    try {
        var rows = api("/categories");
        if (!Array.isArray(rows)) throw new Error("AliceSW không trả danh sách thể loại.");
        var items = [];
        var seen = {};
        for (var i = 0; i < rows.length; i++) {
            var row = rows[i];
            var id = textValue(row.id);
            if (!isTrue(row.is_active) || !/^\d+$/.test(id) || !row.name || seen[id]) continue;
            seen[id] = true;
            items.push({ title: textValue(row.name), input: "category:" + id, script: "list.js" });
        }
        if (!items.length) throw new Error("AliceSW không có thể loại đang hoạt động.");
        return Response.success(items);
    } catch (error) {
        return errorResponse(error);
    }
}
