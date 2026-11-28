load('config.js');
load('gbk.js');

function execute(query, page) {
    try {
        query = textValue(query).replace(/^\s+|\s+$/g, "");
        if (!query) throw new Error("Nhập tên truyện tiếng Trung hoặc URL truyện TRXS.");
        if (query.length > 100) throw new Error("Tên tìm kiếm quá dài; hãy nhập tối đa 100 ký tự.");
        if (/^(?:https?:\/\/|\/)/i.test(query)) {
            if (page && page !== "1") return Response.success([], "");
            var url = bookUrl(query);
            var book = readDocument(httpPage(url));
            var rawName = book.select(".book_info h1").text();
            if (!rawName) throw new Error("Không tìm thấy truyện công khai tại URL này.");
            return Response.success([{
                name: cleanBookName(rawName),
                link: url,
                cover: coverUrl(book.select(".book_info .pic img").attr("src")),
                description: book.select(".book_info .date a").text(),
                host: BASE_URL
            }], "");
        }
        var response;
        if (page && page !== "1") {
            var next = normalizeUrl(page);
            if (!/^https:\/\/trxs\.cc\/e\/search\/result\/(?:index\.php)?\?/.test(next) || !/[?&]searchid=\d+/.test(next)) {
                throw new Error("Token phân trang tìm kiếm không hợp lệ.");
            }
            response = httpPage(next);
        } else {
            // The site's native form expects GBK percent-encoded bytes, not UTF-8.
            response = httpPage(BASE_URL + "/e/search/indexsearch.php", {
                method: "POST",
                body: "keyboard=" + encodeGbk(query) + "&show=title&classid=0"
            });
        }
        var doc = readDocument(response);
        if (doc.select("title").text().indexOf("信息提示") !== -1) {
            if (doc.text().indexOf("没有搜索到相关的内容") !== -1) return Response.success([], "");
            throw new Error(doc.select(".main").text() || "TRXS giới hạn tìm kiếm hoặc yêu cầu xác minh. Hãy thử lại sau.");
        }
        if (doc.select("title").text().indexOf("搜索结果") === -1) throw new Error("TRXS không trả trang tìm kiếm hợp lệ.");
        return Response.success(bookCards(doc), nextPage(doc, true));
    } catch (error) {
        return errorResponse(error);
    }
}
