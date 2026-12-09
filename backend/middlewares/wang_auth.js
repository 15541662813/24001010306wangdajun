/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const { wang_verify_token } = require('../utils/wang_token');
const { wang_fail } = require('../utils/wang_result');

// 登录校验中间件：请求头 Authorization: Bearer <token>
const wang_auth = (wang_req, wang_res, wang_next) => {
  const wang_header = wang_req.headers.authorization || '';
  const wang_token = wang_header.startsWith('Bearer ') ? wang_header.slice(7).trim() : '';
  const wang_payload = wang_verify_token(wang_token);
  if (!wang_payload) {
    wang_res.json(wang_fail('未登录或登录已过期', 401));
    return;
  }
  wang_req.wang_user = wang_payload;
  wang_next();
};

module.exports = { wang_auth };
