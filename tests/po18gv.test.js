"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../po18gv");
const base = "https://www.po18gv.vip";

// Selector-keyed bridge mocks: test contracts/control flow, not jsoup itself.
function node(text, attrs, children, html) {
    return { text: text || "", attrs: attrs || {}, children: children || {}, html: html === undefined ? text || "" : html };
}
function bridge(nodes) {
    nodes = nodes || [];
    return {
        size: function () { return nodes.length; },
        get: function (i) { return bridge(nodes[i] ? [nodes[i]] : []); },
        first: function () { return this.get(0); },
        last: function () { return this.get(nodes.length - 1); },
        attr: function (name) {
            for (const n of nodes) if (n.attrs[name]) return n.attrs[name];
            return "";
        },
        text: function () { return nodes.filter(function (n) { return !n.removed; }).map(function (n) { return n.text; }).join(" "); },
        html: function () { return nodes.filter(function (n) { return !n.removed; }).map(function (n) { return n.html; }).join("\n"); },
        select: function (selector) {
            let found = [];
            for (const n of nodes) {
                let matches = n.children[selector] || [];
                if (!Array.isArray(matches)) matches = [matches];
                found = found.concat(matches.filter(function (m) { return !m.removed; }));
            }
            return bridge(found);
        },
        remove: function () { for (const n of nodes) n.removed = true; }
    };
}
function doc(children) { return bridge([node("", {}, children)]); }
function response(document, status) {
    status = status || 200;
    return {
        status: status, ok: status >= 200 && status < 300,
        html: function (encoding) {
            assert.equal(encoding, "gbk");
            assert.equal(this.ok, true, "must not parse HTTP failure");
            return document;
        }
    };
}
function runtime(script, replies, extra) {
    const calls = [];
    const queue = (replies || []).slice();
    const context = vm.createContext(Object.assign({
        Response: {
            success: function (data, next) { return { code: 0, data: data, data2: next }; },
            error: function (message) { return { code: 1, data: message }; }
        },
        fetch: function (url, options) {
            calls.push({ url: url, options: options });
            assert.ok(queue.length, "unexpected network request");
            return queue.shift();
        }
    }, extra || {}));
    let source = fs.readFileSync(path.join(root, "src", script), "utf8");
    source = source.replace(/load\('([^']+)'\);/g, function (_, filename) {
        return fs.readFileSync(path.join(root, "src", filename), "utf8");
    });
    vm.runInContext(source, context, { filename: script });
    return { context: context, calls: calls, run: function () { return context.execute.apply(null, arguments); } };
}
function card(id, image) {
    const anchor = node("测试条目", { href: "/book/" + id + "/" });
    return node("", {}, {
        ".caption h4 a": anchor,
        "img": node("", { src: image || "" }),
        ".caption small": node("网站作者")
    });
}
function listing(cards, next) {
    return doc({
        ".panel-success .panel-heading": node("目录"),
        ".book-coverlist": cards,
        ".pagination .next": next ? node("", { href: next }) : []
    });
}

test("manifest exposes only observed entries and strict detail routing", function () {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "plugin.json"), "utf8"));
    assert.equal(manifest.metadata.nsfw, true);
    assert.equal(manifest.config.DOMAIN.default, manifest.metadata.source);
    assert.equal(manifest.config.thread_num, 1);
    assert.ok(manifest.config.delay >= 1500);
    const pattern = new RegExp(manifest.metadata.regexp);
    assert.ok(pattern.test(base + "/book/125905/"));
    for (const url of [base, base + "/book/125905/30233680.html", "https://evil.test/book/1/", "https://www.po18gv.vip.evil.test/book/1/"]) assert.equal(pattern.test(url), false);
    for (const filename of Object.values(manifest.script)) assert.ok(fs.existsSync(path.join(root, "src", filename)));
    for (const filename of ["page.js", "explore.js", "comments.js", "similar.js"]) assert.equal(fs.existsSync(path.join(root, "src", filename)), false);
    for (const filename of fs.readdirSync(path.join(root, "src"))) {
        const source = fs.readFileSync(path.join(root, "src", filename), "utf8");
        assert.doesNotMatch(source, /=>|`|\?\.|\?\?|\b(?:async|await|Java|Packages)\b/);
        assert.doesNotMatch(source, /SELECTOR_|site\.com/);
        new vm.Script(source, { filename: filename });
    }
});

test("normalization rejects off-host, traversal, query and malformed URL inputs", function () {
    const c = runtime("config.js", [], { DOMAIN: "https://evil.test" }).context;
    assert.equal(c.BASE_URL, base);
    assert.equal(c.bookUrl("http://www.po18gv.vip/book/125905"), base + "/book/125905/");
    assert.equal(c.bookUrl("//www.po18gv.vip/book/125905/"), base + "/book/125905/");
    for (const input of ["https://evil.test/book/1/", "https://www.po18gv.vip.evil.test/book/1/", "https://www.po18gv.vip@evil.test/book/1/", "/book/1/../2/", "/book/1/?x=1", "/book/1/#x", "/book/0/", "javascript:alert(1)", "/book\\1/", "https://po18gv.vip/book/1/"]) assert.equal(c.bookUrl(input), "");
    assert.equal(c.categoryUrl("/list/13.html"), "");
    assert.equal(c.coverUrl("https://evil.test/image/1s.jpg"), "");
    assert.equal(c.coverUrl("//img.po18gv.vip/image//125/125905/125905s.jpg"), "https://img.po18gv.vip/image//125/125905/125905s.jpg");
});

test("GBK encoder handles Chinese, punctuation and rejects unrepresentable text", function () {
    const c = runtime("gbk.js").context;
    assert.equal(c.gbkFormEncode("重生"), "%D6%D8%C9%FA");
    assert.equal(c.gbkFormEncode("中文小说"), "%D6%D0%CE%C4%D0%A1%CB%B5");
    assert.equal(c.gbkFormEncode("不存在vbook987654"), "%B2%BB%B4%E6%D4%DAvbook987654");
    assert.equal(c.gbkFormEncode(" A&+%"), "+A%26%2B%25");
    assert.equal(c.gbkFormEncode(String.fromCodePoint(0x1f600)), null);
});

test("detail uses exact website author/status and only real cover metadata", function () {
    const metadata = { "og:novel:book_name": "测试条目", "og:novel:author": "网站原作者", "og:novel:status": "连载中", "og:image": "https://img.po18gv.vip/image//125/125905/125905s.jpg" };
    const children = { ".bookTitle": node("测试条目"), "#bookIntro": node("简介", {}, {}, "<p>简介</p>"), ".breadcrumb a[href]": [node("重生", { href: "/list/10.html" }), node("external", { href: "https://evil.test/list/1.html" })] };
    for (const key of Object.keys(metadata)) children['meta[property="' + key + '"]'] = node("", { content: metadata[key] });
    const r = runtime("detail.js", [response(doc(children))]);
    const result = r.run(base + "/book/125905");
    assert.equal(result.code, 0);
    assert.equal(result.data.author, "网站原作者");
    assert.equal(result.data.detail, "连载中");
    assert.equal(result.data.ongoing, true);
    assert.equal(result.data.nsfw, true);
    assert.equal(result.data.url, base + "/book/125905/");
    assert.equal(result.data.genres.length, 1);
    assert.equal(result.data.genres[0].script, "list.js");
    assert.equal(result.data.description, "<p>简介</p>");
    children['meta[property="og:novel:status"]'].attrs.content = "已完成";
    assert.equal(runtime("detail.js", [response(doc(children))]).run("/book/125905/").data.ongoing, false);
    children['meta[property="og:novel:status"]'].attrs.content = "未说明";
    children['meta[property="og:image"]'].attrs.content = "";
    const unknown = runtime("detail.js", [response(doc(children))]).run("/book/125905/").data;
    assert.equal(Object.hasOwn(unknown, "ongoing"), false);
    assert.equal(Object.hasOwn(unknown, "cover"), false);
});

test("TOC ignores reverse latest widget, deduplicates and rejects other books", function () {
    const latest = node("", {}, { "dd a[href]": node("最新", { href: "/book/125905/30233696.html" }) });
    const all = node("", {}, { "dd a[href]": [node("第一章", { href: "/book/125905/30233680.html" }), node("duplicate", { href: "/book/125905/30233680.html" }), node("第二章", { href: "/book/125905/30233681.html" }), node("other", { href: "/book/123/30233682.html" })] });
    const r = runtime("toc.js", [response(doc({ ".panel-chapterlist": [latest, all] }))]);
    const result = r.run("/book/125905");
    assert.equal(result.data.length, 2);
    assert.equal(result.data[0].url, base + "/book/125905/30233680.html");
    assert.equal(result.data[1].name, "第二章");
});

test("chapter only returns public content and errors on empty body", function () {
    const result = runtime("chap.js", [response(doc({ "#htmlContent": node("公开正文", {}, {}, "<p>公开正文</p>"), ".readTitle": node("第一章") }))]).run("/book/125905/30233680.html");
    assert.equal(result.data, "<p>公开正文</p>");
    assert.equal(result.data2, "第一章");
    assert.equal(runtime("chap.js", [response(doc({}))]).run("/book/125905/30233680.html").code, 1);
});

test("home and genre emit genuine category inputs with list.js", function () {
    for (const script of ["home.js", "genre.js"]) {
        const heading = node("玄幻", {}, { "a[href]": node("More+", { href: "/list/1.html" }), "a": node("More+") });
        const result = runtime(script, [response(doc({ ".panel-success": node("", {}, { ".panel-heading": heading }) }))]).run();
        assert.equal(result.data.length, 1);
        assert.equal(result.data[0].title, "玄幻");
        assert.equal(result.data[0].input, base + "/list/1.html");
        assert.equal(result.data[0].script, "list.js");
    }
});

test("category paging uses observed next URL and stops cross-category/repeated cursors", function () {
    const r = runtime("list.js", [response(listing([card(125872), card(125872), card(109089)], base + "/list/1/2.html")), response(listing([card(125505)], base + "/list/1/3.html"))]);
    const first = r.run("/list/1.html", "");
    assert.equal(first.data.length, 2);
    assert.equal(Object.hasOwn(first.data[0], "cover"), false);
    assert.equal(first.data2, base + "/list/1/2.html");
    const second = r.run("/list/1.html", first.data2);
    assert.equal(second.data2, base + "/list/1/3.html");
    assert.equal(r.calls[1].url, first.data2);
    for (const next of [base + "/list/2/2.html", base + "/list/1.html", "https://evil.test/list/1/2.html"]) assert.equal(runtime("list.js", [response(listing([card(1)], next))]).run("/list/1.html", "").data2, "");
    assert.equal(runtime("list.js").run("/list/1.html", "/list/2/2.html").code, 1);
});

test("Chinese POST search chains string page tokens and empty result ends paging", function () {
    const r = runtime("search.js", [response(listing([card(77242)], "/modules/article/search.php?searchkey=%D6%D8%C9%FA&page=2")), response(listing([card(124745)], "/modules/article/search.php?searchkey=%D6%D8%C9%FA&page=3")), response(listing([], ""))]);
    const first = r.run("重生", "");
    assert.equal(first.data2, "2");
    assert.equal(r.calls[0].options.method, "POST");
    assert.equal(r.calls[0].options.body, "searchkey=%D6%D8%C9%FA&page=1");
    const second = r.run("重生", first.data2);
    assert.equal(second.data2, "3");
    assert.equal(r.calls[1].options.body, "searchkey=%D6%D8%C9%FA&page=2");
    const empty = r.run("不存在vbook987654", "");
    assert.equal(empty.data.length, 0);
    assert.equal(empty.data2, "");
    const noFetch = runtime("search.js");
    assert.equal(noFetch.run("", "").data2, "");
    assert.equal(noFetch.run("重生", "https://evil.test/").code, 1);
    assert.equal(noFetch.run(String.fromCodePoint(0x1f600), "").code, 1);
    assert.equal(noFetch.calls.length, 0);
});

test("search rejects mismatched, off-host and repeated next markers", function () {
    for (const href of ["/modules/article/search.php?searchkey=other&page=2", "/modules/article/search.php?searchkey=%D6%D8%C9%FA&page=1", "https://evil.test/modules/article/search.php?searchkey=%D6%D8%C9%FA&page=2"]) {
        const result = runtime("search.js", [response(listing([card(1)], href))]).run("重生", "");
        assert.equal(result.data2, "");
    }
});

test("all fetching entrypoints handle HTTP failures before HTML parsing", function () {
    const cases = [ ["home.js"], ["genre.js"], ["detail.js", "/book/125905"], ["toc.js", "/book/125905"], ["chap.js", "/book/125905/30233680.html"], ["list.js", "/list/1.html", ""], ["search.js", "重生", ""] ];
    for (const args of cases) {
        const r = runtime(args[0], [response(null, 403)]);
        const result = r.run.apply(null, args.slice(1));
        assert.equal(result.code, 1, args[0]);
        assert.equal(result.data, "HTTP 403");
    }
});

test("detail, TOC and chapter reject bad routes before fetching", function () {
    for (const script of ["detail.js", "toc.js", "chap.js"]) {
        const r = runtime(script);
        assert.equal(r.run("https://evil.test/book/1/").code, 1);
        assert.equal(r.calls.length, 0);
    }
});
