function execute() {
    return Response.success([
        { title: "最新 · Mới cập nhật", input: "latest", script: "list.js" },
        { title: "热门 · Phổ biến", input: "hot", script: "list.js" },
        { title: "新书 · Sách mới", input: "newest", script: "list.js" },
        { title: "完结 · Hoàn thành", input: "completed", script: "list.js" }
    ]);
}
