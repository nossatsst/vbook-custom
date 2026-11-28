load('config.js');
load('gbk.js');

function execute(query, page) {
    try {
        query = textValue(query).replace(/^\s+|\s+$/g, "");
        if (!query) throw new Error("Nhập tên truyện tiếng Trung hoặc URL truyện QBTR.");
        if (/^(?:https?:\/\/|\/)/i.test(query)) {
            if (page && page !== "1") return Response.success([], "");
            var url = bookUrl(query);
            var meta = bookMetadata(readDocument(httpPage(url)));
            return Response.success([{ name: meta.name, link: url, cover: "", description: meta.author, host: BASE_URL }], "");
        }
        var encoded = searchKeyword(query);
        var response;
        if (page && page !== "1") response = httpPage(searchPageUrl(page));
        else response = httpPage(BASE_URL + "/e/search/index.php", {
            method: "POST",
            body: "keyboard=" + encoded + "&show=title&classid=0"
        });
        var doc = readDocument(response);
        if (doc.select("title").text().indexOf("信息提示") !== -1) {
            if (doc.text().indexOf("没有搜索到相关的内容") !== -1) return Response.success([], "");
            throw new Error("QBTR đang giới hạn tìm kiếm hoặc yêu cầu xác minh; hãy thử lại sau.");
        }
        if (doc.select("title").text().indexOf("搜索结果") === -1) throw new Error("QBTR không trả trang tìm kiếm hợp lệ.");
        return Response.success(bookCards(doc), nextPage(doc, true));
    } catch (error) {
        return errorResponse(error);
    }
}
