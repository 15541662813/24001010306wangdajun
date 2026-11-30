/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const wang_response = (wang_code, wang_msg, wang_data = {}) => ({
  code: wang_code,
  msg: wang_msg,
  data: wang_data,
});

const wang_health = (wang_req, wang_res) => {
  wang_res.json(wang_response(0, '服务正常', { status: 'ok' }));
};

module.exports = { wang_health };
