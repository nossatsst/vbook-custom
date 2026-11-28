load('config.js');

function execute(input) {
    try {
        var data = readVideo(normalizeUrl(input));
        return Response.success(playlist(data));
    } catch (error) {
        return safeError(error);
    }
}
