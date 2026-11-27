load('config.js');
load('font-map.js');

function execute() {
    try {
        var result = readApi("/api/author/book/category_list/v0/", { gender: "-1" });
        if (!Array.isArray(result.data)) throw new Error("Danh sách thể loại Fanqie đã đổi định dạng.");
        var categories = [];
        var seen = {};
        for (var i = 0; i < result.data.length; i++) {
            var category = result.data[i];
            var id = textValue(category.category_id);
            if (!/^\d+$/.test(id) || !category.name || seen[id]) continue;
            seen[id] = true;
            var label = decodeFontText(category.label, result.font);
            categories.push({
                title: (label ? label + " · " : "") + decodeFontText(category.name, result.font),
                input: "category:" + id,
                script: "list.js"
            });
        }
        if (!categories.length) throw new Error("Fanqie không trả thể loại.");
        return Response.success(categories);
    } catch (error) {
        return errorResponse(error);
    }
}
