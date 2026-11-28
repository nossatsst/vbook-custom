load('config.js');

function execute(input) {
    try {
        var url = normalizeUrl(input);
        var data = readVideo(url);
        var book = data.book;
        var title = textValue(book.title).replace(/^\s+|\s+$/g, '');
        if (!title) fail('Chi tiết XJDJ thiếu tên.');
        var episodes = playlist(data);
        return Response.success({
            name: title,
            author: '',
            cover: '',
            description: textValue(book.desc),
            detail: episodes.length + ' tập trong danh sách website. Chỉ phát tập tài khoản có quyền xem. Bản thử nghiệm: chưa xác nhận chuỗi phát trực tuyến.',
            url: url,
            type: 'video',
            format: 'series',
            ongoing: true,
            nsfw: true,
            locale: 'zh-CN'
        });
    } catch (error) {
        return safeError(error);
    }
}
