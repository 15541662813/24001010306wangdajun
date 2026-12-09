/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：AI 推荐所需的歌单候选数据查询
*/
const { wang_pool } = require('./wang_db');

// 推荐候选歌单（按播放量倒序，供大模型挑选或本地规则打分）
const wang_get_recommend_candidates = async (wang_limit = 30) => {
  const wang_size = Math.min(50, Math.max(1, Number(wang_limit) || 30));
  const [wang_rows] = await wang_pool.query(
    `SELECT p.id, p.title, p.cover, p.description, p.tags, p.play_count, p.favorite_count,
            c.name AS category_name,
            (SELECT COUNT(*) FROM wang_song s WHERE s.playlist_id = p.id) AS song_count
       FROM wang_playlist p
       LEFT JOIN wang_category c ON c.id = p.category_id
      ORDER BY p.play_count DESC, p.id ASC
      LIMIT ${wang_size}`
  );
  return wang_rows;
};

module.exports = { wang_get_recommend_candidates };
