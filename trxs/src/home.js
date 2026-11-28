function execute() {
    return Response.success([
        { title: "推荐 · Đề cử", input: "recommend", script: "list.js" },
        { title: "最新 · Mới cập nhật", input: "/tongren/", script: "list.js" },
        { title: "全本 · Hoàn thành", input: "/tags-150-0.html", script: "list.js" },
        { title: "连载 · Đang ra", input: "/tags-151-0.html", script: "list.js" },
        { title: "高分 · Điểm cao", input: "/rating/", script: "list.js" }
    ]);
}
