/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const wang_db_model = require('../models/wang_db');

const wang_response = (wang_code, wang_msg, wang_data = {}) => ({
  code: wang_code,
  msg: wang_msg,
  data: wang_data,
});

const wang_health = (wang_req, wang_res) => {
  wang_res.json(wang_response(0, '服务正常', { status: 'ok' }));
};

const wang_test_db = async (wang_req, wang_res) => {
  const wang_username = wang_req.body && wang_req.body.wang_username;
  const wang_password = wang_req.body && wang_req.body.wang_password;
  if (!wang_username || !wang_password) {
    wang_res.json(wang_response(1, '用户名和密码不能为空', {}));
    return;
  }
  try {
    await wang_db_model.wang_test_connection(wang_username, wang_password);
    wang_res.json(wang_response(0, '数据库连接成功', { wang_username }));
  } catch (wang_error) {
    wang_res.json(wang_response(1, '数据库连接失败：' + wang_error.message, {}));
  }
};

module.exports = { wang_health, wang_test_db };
