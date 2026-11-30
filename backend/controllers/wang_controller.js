/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const wangResponse = (wangCode, wangMsg, wangData = {}) => ({
  code: wangCode,
  msg: wangMsg,
  data: wangData,
});

const wangHealth = (wangReq, wangRes) => {
  wangRes.json(wangResponse(0, '服务正常', { status: 'ok' }));
};

module.exports = { wangHealth };
