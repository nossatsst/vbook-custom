var BASE_URL = "https://www.po18gv.vip";
try {
    if (String(DOMAIN).replace(/\/+$/, "") === BASE_URL) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {
}

function normalizeUrl(value) {
    var url = String(value || "");
    if (!url) return BASE_URL + "/";
    if (/[\s\\#]/.test(url)) return "";
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    var match = /^https?:\/\/www\.po18gv\.vip(\/[^\s\\#]*)?$/i.exec(url);
    return match ? BASE_URL + (match[1] || "/") : "";
}

function bookUrl(value) {
    var url = normalizeUrl(value);
    return /^https:\/\/www\.po18gv\.vip\/book\/[1-9][0-9]*\/?$/.test(url) ? url.replace(/\/?$/, "/") : "";
}

function chapterUrl(value) {
    var url = normalizeUrl(value);
    return /^https:\/\/www\.po18gv\.vip\/book\/[1-9][0-9]*\/[1-9][0-9]*\.html$/.test(url) ? url : "";
}

function categoryUrl(value) {
    var url = normalizeUrl(value);
    return /^https:\/\/www\.po18gv\.vip\/list\/(?:[1-9]|1[0-2])(?:\/[1-9][0-9]*)?\.html$/.test(url) ? url : "";
}

function categoryId(url) {
    var match = /\/list\/([0-9]+)(?:\/[0-9]+)?\.html$/.exec(url);
    return match ? match[1] : "";
}

function categoryPage(url) {
    var match = /\/list\/[0-9]+(?:\/([0-9]+))?\.html$/.exec(url);
    return match ? Number(match[1] || "1") : 0;
}

function coverUrl(value) {
    var url = String(value || "");
    if (url.indexOf("//") === 0) url = "https:" + url;
    return /^https:\/\/img\.po18gv\.vip\/image\/[0-9/]+s\.jpg$/.test(url) ? url : "";
}

function categoryEntries(doc) {
    var panels = doc.select(".panel-success");
    var entries = [];
    var seen = {};
    for (var i = 0; i < panels.size(); i++) {
        var heading = panels.get(i).select(".panel-heading").first();
        var input = categoryUrl(heading.select("a[href]").attr("href"));
        heading.select("a").remove();
        var title = String(heading.text()).trim();
        if (input && title && !seen[input]) {
            seen[input] = true;
            entries.push({ title: title, input: input, script: "list.js" });
        }
    }
    return entries;
}

function listItems(doc) {
    var cards = doc.select(".book-coverlist");
    var items = [];
    var seen = {};
    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        var anchor = card.select(".caption h4 a").first();
        var link = bookUrl(anchor.attr("href"));
        var name = String(anchor.text()).trim();
        if (!link || !name || seen[link]) continue;
        seen[link] = true;
        var item = { name: name, link: link, host: BASE_URL };
        var cover = coverUrl(card.select("img").attr("src"));
        if (cover) item.cover = cover;
        var author = String(card.select(".caption small").text()).trim();
        if (author) item.description = author;
        items.push(item);
    }
    return items;
}

function listNext(doc, current) {
    var next = categoryUrl(doc.select(".pagination .next").attr("href"));
    if (!next || categoryId(next) !== categoryId(current)) return "";
    return categoryPage(next) === categoryPage(current) + 1 ? next : "";
}

function metaContent(doc, property) {
    return String(doc.select('meta[property="' + property + '"]').attr("content")).trim();
}
