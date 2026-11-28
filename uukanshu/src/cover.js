load('config.js');

function execute(input) {
    try {
        var url = bookUrl(input);
        var doc = httpDocument(url);
        var cover = imageUrl(metaValue(doc, 'og:image'));
        if (!cover) return null;
        var response = fetch(cover, {
            headers: {
                'Referer': url,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
            },
            timeout: 30000
        });
        if (!response || !response.ok) return null;
        if (response.url) imageUrl(response.url);
        var type = String(response.header('Content-Type') || '').toLowerCase();
        if (!/^image\/(?:jpeg|png|webp)(?:;|$)/.test(type)) return null;
        return response.base64();
    } catch (error) {
        return null;
    }
}
