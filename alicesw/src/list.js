load('config.js');

function execute(input, page) {
    try {
        var current = pageNumber(page);
        input = textValue(input);
        var params = { page: String(current), sort_by: "last_chapter_at", sort_order: "desc" };
        if (input === "hot") params.sort_by = "hot";
        else if (input === "newest") params.sort_by = "created_at";
        else if (input === "completed") params.status = "completed";
        else if (/^category:\d+$/.test(input)) params.category_id = input.substring(9);
        else if (input !== "latest") throw new Error("Bộ lọc AliceSW không hợp lệ.");
        return listResponse(api("/books", params), "books", current);
    } catch (error) {
        return errorResponse(error);
    }
}
