function execute() {
    return Response.success([
        { title: "全部书目", input: "/book/index.html", script: "list.js" }
    ]);
}
