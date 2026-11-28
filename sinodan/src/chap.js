load('config.js');
function execute(url) {
    try {
        url = requireUrl(url, "chapter");
        var doc = readDocument(url);
        var body = doc.select("#nr1").first();
        if (!body.text()) return Response.error("未找到公开章节正文，可能有访问限制或页面已改变。");
        body.select("script,style,iframe,form,object,embed").remove();
        var content = String(body.html()).trim();
        var title = String(doc.select("h1.page-title").text()).trim();
        return Response.success(content, title);
    } catch (error) {
        return Response.error(String(error.message || error));
    }
}
