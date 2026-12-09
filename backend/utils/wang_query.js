/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const wang_parse_page = (wang_query) => {
  const wang_page = Math.max(1, parseInt(wang_query.page, 10) || 1);
  const wang_size = Math.min(50, Math.max(1, parseInt(wang_query.size, 10) || 10));
  return {
    page: wang_page,
    size: wang_size,
    offset: (wang_page - 1) * wang_size,
  };
};

const wang_parse_id = (wang_value) => {
  const wang_id = parseInt(wang_value, 10);
  return Number.isInteger(wang_id) && wang_id > 0 ? wang_id : 0;
};

const wang_like = (wang_keyword) => `%${String(wang_keyword).trim()}%`;

module.exports = { wang_parse_page, wang_parse_id, wang_like };
