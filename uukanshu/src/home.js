function execute() {
    return Response.success([
        { title: '熱門推薦 · Đề cử', input: 'recommend', script: 'list.js' },
        { title: '最近更新 · Mới cập nhật', input: '/top/lastupdate_1.html', script: 'list.js' },
        { title: '最新入庫 · Mới thêm', input: '/top/postdate_1.html', script: 'list.js' },
        { title: '總排行榜 · Xếp hạng', input: '/top/allvisit_1.html', script: 'list.js' },
        { title: '完本小說 · Hoàn thành', input: '/quanben/', script: 'list.js' }
    ]);
}
