function execute() {
    return Response.success([
        { title: 'Mới cập nhật', input: 'zuixin', script: 'list.js' },
        { title: 'Nổi bật', input: 'rebo', script: 'list.js' },
        { title: 'Tuyển chọn', input: 'jingxuan', script: 'list.js' },
        { title: 'Nguyên tác', input: 'yuanchuang', script: 'list.js' },
        { title: 'Ngẫu nhiên', input: 'suiji', script: 'list.js' }
    ]);
}
