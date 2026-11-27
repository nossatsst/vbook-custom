function execute() {
    return Response.success([
        { title: "Đề cử · Nam", input: "home:boyList", script: "list.js" },
        { title: "Đề cử · Nữ", input: "home:girlList", script: "list.js" },
        { title: "Mới cập nhật", input: "home:updateList", script: "list.js" },
        { title: "Kho truyện · Phổ biến", input: "library:hot", script: "list.js" },
        { title: "Kho truyện · Mới nhất", input: "library:new", script: "list.js" },
        { title: "Truyện hoàn thành", input: "library:complete", script: "list.js" }
    ]);
}
