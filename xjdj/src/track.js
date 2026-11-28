load('config.js');

function execute(input) {
    try {
        // Refetch the selected episode and recheck its entitlement on every playback.
        return Response.success(playback(readVideo(normalizeUrl(input))));
    } catch (error) {
        return safeError(error);
    }
}
