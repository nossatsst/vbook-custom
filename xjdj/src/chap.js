load('config.js');

function execute(input) {
    try {
        var url = normalizeUrl(input);
        var data = readVideo(url);
        requireAccess(data);
        // Pass only episode identity, not the session or an expiring media URL.
        return Response.success([{ title: 'XJDJ · Nguồn chính thức', data: url }]);
    } catch (error) {
        return safeError(error);
    }
}
