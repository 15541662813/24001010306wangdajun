/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const wang_response = (wang_code, wang_msg, wang_data = {}) => ({
  code: wang_code,
  msg: wang_msg,
  data: wang_data,
});

const wang_ok = (wang_data = {}, wang_msg = 'ok') => wang_response(0, wang_msg, wang_data);

const wang_fail = (wang_msg = '请求失败', wang_code = 1) => wang_response(wang_code, wang_msg, {});

module.exports = { wang_ok, wang_fail };
