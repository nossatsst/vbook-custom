load('config.js');
load('gbk.js');
function execute(query, page) {
    query = String(query || "").trim();
    if (!query) return Response.success([], "");
    var encoded = gbkFormEncode(query);
    if (encoded === null) return Response.error("Search accepts GBK-representable text only");
    page = String(page || "1");
    if (!/^[1-9][0-9]*$/.test(page) || Number(page) > 1000000) return Response.error("Invalid search cursor");
    // The live GET form returns stale empty results; POST reads GBK form fields.
    var response = fetch(BASE_URL + "/modules/article/search.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=GBK",
            "Referer": BASE_URL + "/"
        },
        body: "searchkey=" + encoded + "&page=" + page
    });
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html("gbk");
    if (!doc.select(".panel-success .panel-heading").size()) return Response.error("Search response unavailable");
    var items = listItems(doc);
    var next = "";
    var href = normalizeUrl(doc.select(".pagination .next").attr("href"));
    var match = /^https:\/\/www\.po18gv\.vip\/modules\/article\/search\.php\?searchkey=([^&]+)&page=([1-9][0-9]*)$/.exec(href);
    if (items.length && match && match[1].toUpperCase() === encoded.toUpperCase() && Number(match[2]) === Number(page) + 1) next = String(match[2]);
    return Response.success(items, next);
}
