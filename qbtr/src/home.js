function execute() {
    return Response.success([
        { title: "推荐 · Đề cử", input: "recommend", script: "list.js" },
        { title: "同人 · Đồng nhân", input: "/tongren/", script: "list.js" },
        { title: "常规 · Truyện thường", input: "/changgui/", script: "list.js" },
        { title: "热门 · Phổ biến", input: "/hot/", script: "list.js" }
    ]);
}
