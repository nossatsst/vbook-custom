var BASE_URL = "https://www.sinodan.link";
try {
    if (String(DOMAIN).replace(/\/+$/, "") === BASE_URL) {
        BASE_URL = String(DOMAIN).replace(/\/+$/, "");
    }
} catch (error) {
}

function normalizeUrl(value, kind) {
    var input = String(value || "");
    if (!input || /[\s\\?#\u0000-\u001f\u007f]/.test(input)) return "";
    var path = input;
    if (/^(?:https?:)?\/\//i.test(input)) {
        var absolute = input.match(/^(?:https?:)?\/\/www\.sinodan\.link(\/[^?#]*)?$/i);
        if (!absolute) return "";
        path = absolute[1] || "/";
    }
    if (path.charAt(0) !== "/" || path.indexOf("//") === 0) return "";
    path = path.replace(/(\.html)\/$/, "$1");
    var routes = {
        book: /^\/list\/[1-9][0-9]*\.html$/,
        toc: /^\/list\/[1-9][0-9]*(?:_[1-9][0-9]*_[1-9][0-9]*)?\.html$/,
        chapter: /^\/view\/[1-9][0-9]*\.html$/,
        catalog: /^\/book\/(?:index|17485_[1-9][0-9]*)\.html$/,
        search: /^\/search_top_(?:%[a-f0-9]{2}|[a-z0-9._~-])+_[1-9][0-9]*_[1-9][0-9]*\.html$/i
    };
    if (!routes[kind] || !routes[kind].test(path)) return "";
    return BASE_URL + path;
}

function readDocument(url, options) {
    options = options || {};
    options.timeout = 30000;
    var response = fetch(url, options);
    if (!response || !response.ok) {
        throw new Error("HTTP " + (response ? String(response.status) : "unavailable"));
    }
    // Do not parse an off-site redirect or an access/confirmation page as book data.
    if (response.url && String(response.url) !== url) {
        throw new Error("页面发生跳转，请在官方网站检查访问限制。");
    }
    var doc = response.html();
    if (!doc) throw new Error("无法读取网页。");
    return doc;
}

function requireUrl(value, kind) {
    var url = normalizeUrl(value, kind);
    if (!url) throw new Error("仅支持 www.sinodan.link 的已验证页面地址。");
    return url;
}

function parseItems(doc) {
    if (!doc.select(".book-all-list").size()) throw new Error("未找到公开书目，页面结构或访问限制可能已改变。");
    var items = [];
    var seen = {};
    doc.select(".book-all-list li").forEach(function (row) {
        var anchor = row.select("a.name[href]").first();
        var link = normalizeUrl(anchor.attr("href"), "book");
        var name = String(anchor.text()).trim();
        if (!name || !link || seen[link]) return;
        seen[link] = true;
        items.push({
            name: name,
            link: link,
            author: String(row.select("a.author").text()).trim(),
            description: String(row.select("p.info").text()).trim(),
            host: BASE_URL
        });
    });
    return items;
}

function nextToken(doc, currentUrl, kind) {
    var current = parseInt(String(doc.select(".pagelistbox strong").text()), 10);
    if (!current || current < 1) return "";
    var next = "";
    var identity = kind === "search" && normalizeUrl(currentUrl, "search") ? currentUrl.replace(/_[0-9]+\.html$/, "_") : "";
    doc.select(".pagelistbox a[href]").forEach(function (anchor) {
        if (next || String(anchor.text()).trim() !== String(current + 1)) return;
        var candidate = normalizeUrl(anchor.attr("href"), kind);
        if (!candidate || candidate === currentUrl) return;
        // Preserve the emitted GBK percent bytes; never decode/re-encode search cursors.
        if (identity && candidate.replace(/_[0-9]+\.html$/, "_") !== identity) return;
        next = candidate;
    });
    return String(next);
}

function tocRoute(value) {
    var url = requireUrl(value, "toc");
    var match = url.match(/\/list\/([1-9][0-9]*)(?:_([1-9][0-9]*)_([1-9][0-9]*))?\.html$/);
    return { url: url, book: match[1], total: match[2] ? Number(match[2]) : 0, page: match[3] ? Number(match[3]) : 1 };
}

function tocSummary(doc, input) {
    var route = tocRoute(input);
    if (!doc.select('.detail h1').size() || !doc.select('.chapter-list').size()) throw new Error('未找到小说详情或目录。');
    var options = [];
    doc.select('.mod.page option, .pagelistbox option').forEach(function (option) {
        var raw = String(option.attr('value'));
        var url = normalizeUrl(raw, 'toc');
        if (!url) throw new Error('目录分页地址无效。');
        var part = tocRoute(url);
        if (part.book !== route.book || !part.total || String(option.text()).trim() !== String(part.page)) throw new Error('目录分页与当前小说不一致。');
        // The same pager can occur above and below the TOC; validate both copies.
        if (options.length && part.page === 1) {
            if (options[0].total !== part.total) throw new Error('目录分页统计不一致。');
        }
        options.push(part);
    });
    if (options.length) {
        var pages = [];
        var total = options[0].total;
        for (var i = 0; i < options.length; i++) {
            var part = options[i];
            if (part.total !== total) throw new Error('目录分页统计不一致。');
            if (pages[part.page - 1]) {
                if (pages[part.page - 1] !== part.url) throw new Error('目录分页重复且不一致。');
                continue;
            }
            if (part.page !== pages.length + 1) throw new Error('目录分页不连续，已停止以免遗漏章节。');
            pages.push(part.url);
        }
        if (pages.length !== Math.ceil(total / 30) || route.page > pages.length || (route.total && route.total !== total)) throw new Error('目录分页数量与统计不一致。');
        var current = String(doc.select('.pagelistbox strong').first().text()).trim();
        if (!/^[1-9][0-9]*$/.test(current) || Number(current) !== route.page) throw new Error('网站返回的目录页码与请求不一致。');
        var expected = Math.min(30, total - (route.page - 1) * 30);
        return { pages: pages, total: total, page: route.page, expected: expected };
    }
    var match = String(doc.select('.mod.page').text()).match(/共\s*([0-9]+)\s*页\s*\/\s*([0-9]+)\s*条记录/);
    if (!match || Number(match[1]) !== 1 || Number(match[2]) < 1 || route.total) throw new Error('未找到完整目录统计，无法确认目录完整性。');
    return { pages: [route.url], total: Number(match[2]), page: 1, expected: Number(match[2]) };
}

function tocChapters(doc, input) {
    var summary = tocSummary(doc, input);
    var chapters = [];
    var seen = {};
    // The first widget on page one is recent updates; only the last is the ordered TOC.
    doc.select('.chapter-list').last().select('a[href]').forEach(function (anchor) {
        var link = normalizeUrl(anchor.attr('href'), 'chapter');
        var name = String(anchor.text()).trim();
        if (!name || !link || seen[link]) throw new Error('目录包含无效或重复章节。');
        seen[link] = true;
        chapters.push({ name: name, url: link, host: BASE_URL });
    });
    if (chapters.length !== summary.expected) throw new Error('目录条目与网站统计不一致，已停止以免遗漏章节。');
    return chapters;
}
