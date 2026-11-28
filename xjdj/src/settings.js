function execute() {
    try {
        if (String(localConfig.getItem('session_enabled', 'false') || 'false') !== 'true' || !localConfig.getItem('session_token', '')) {
            localStorage.removeItem('xjdj.session.v1');
        }
        return Response.success({
            session_enabled: {
                title: 'Dùng phiên đăng nhập XJDJ',
                subtitle: 'Chỉ xem tập được tài khoản cho phép. Tắt để bỏ phiên đang dùng trong nguồn; không đăng xuất/thu hồi phiên trên website.',
                mode: 'toggle',
                default: 'false'
            },
            session_token: {
                title: 'Token phiên MỚI — nhập tại đây, không gửi chat',
                mode: 'input',
                default: ''
            }
        });
    } catch (ignored) {
        return Response.error('Không đọc được cài đặt XJDJ. Hãy cập nhật VBook rồi thử lại.');
    }
}
