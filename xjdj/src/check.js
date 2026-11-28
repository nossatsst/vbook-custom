load('config.js');

function execute() {
    try {
        readSession();
        var data = readVideo(episodeUrl('6ae7862973d7a1f9d006b481'));
        var episodes = playlist(data);
        var allowed = enabledFlag(data.purchased) || enabledFlag(data.isVipFree) || enabledFlag(data.book.freeFlag);
        var message = 'Phiên được API chấp nhận. Danh sách: ' + episodes.length + ' tập. ';
        if (!allowed) return Response.success(message + 'Tập mẫu chưa có quyền xem; giữ nguyên khóa. Chưa xác minh phát video.');
        playback(data);
        return Response.success(message + 'Tập mẫu có quyền xem và trả địa chỉ HLS/MP4. Hãy mở tập để kiểm tra phát thực tế; chưa xác nhận phát thành công.');
    } catch (error) {
        return safeError(error);
    }
}
