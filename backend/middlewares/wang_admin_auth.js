/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端鉴权中间件（校验 token 且角色必须为 admin）
*/
const { wang_verify_token } = require('../utils/wang_token');
const { wang_fail } = require('../utils/wang_result');

const wang_admin_auth = (wang_req, wang_res, wang_next) => {
  const wang_header = wang_req.headers.authorization || '';
  const wang_token = wang_header.startsWith('Bearer ') ? wang_header.slice(7).trim() : '';
  const wang_payload = wang_verify_token(wang_token);
  if (!wang_payload) {
    wang_res.json(wang_fail('未登录或登录已过期', 401));
    return;
  }
  if (wang_payload.role !== 'admin') {
    wang_res.json(wang_fail('仅管理员可访问管理后台', 403));
    return;
  }
  wang_req.wang_user = wang_payload;
  wang_next();
};

module.exports = { wang_admin_auth };
