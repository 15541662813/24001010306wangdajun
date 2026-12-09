/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const { wang_pool } = require('./wang_db');

// 当前用户收藏的歌单列表
const wang_get_favorites = async (wang_user_id) => {
  const [wang_rows] = await wang_pool.query(
    `SELECT p.id, p.title, p.cover, p.description, p.tags, p.category_id,
            p.play_count, p.favorite_count,
            c.name AS category_name, u.nickname AS creator_name,
            (SELECT COUNT(*) FROM wang_song s WHERE s.playlist_id = p.id) AS song_count,
            f.created_at AS favorite_at
       FROM wang_favorite f
       JOIN wang_playlist p ON p.id = f.playlist_id
       LEFT JOIN wang_category c ON c.id = p.category_id
       LEFT JOIN wang_user u ON u.id = p.creator_id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC, f.id DESC`,
    [wang_user_id]
  );
  return wang_rows;
};

// 是否已收藏
const wang_is_favorite = async (wang_user_id, wang_playlist_id) => {
  const [wang_rows] = await wang_pool.query(
    'SELECT id FROM wang_favorite WHERE user_id = ? AND playlist_id = ? LIMIT 1',
    [wang_user_id, wang_playlist_id]
  );
  return !!wang_rows[0];
};

// 收藏 / 取消收藏，返回最新状态与收藏数
const wang_toggle_favorite = async (wang_user_id, wang_playlist_id) => {
  const wang_exists = await wang_is_favorite(wang_user_id, wang_playlist_id);
  if (wang_exists) {
    await wang_pool.query('DELETE FROM wang_favorite WHERE user_id = ? AND playlist_id = ?', [
      wang_user_id,
      wang_playlist_id,
    ]);
    await wang_pool.query(
      'UPDATE wang_playlist SET favorite_count = IF(favorite_count > 0, favorite_count - 1, 0) WHERE id = ?',
      [wang_playlist_id]
    );
  } else {
    await wang_pool.query('INSERT INTO wang_favorite (user_id, playlist_id) VALUES (?, ?)', [
      wang_user_id,
      wang_playlist_id,
    ]);
    await wang_pool.query('UPDATE wang_playlist SET favorite_count = favorite_count + 1 WHERE id = ?', [
      wang_playlist_id,
    ]);
  }
  const [wang_rows] = await wang_pool.query(
    'SELECT favorite_count FROM wang_playlist WHERE id = ? LIMIT 1',
    [wang_playlist_id]
  );
  return {
    is_favorite: !wang_exists,
    favorite_count: wang_rows[0] ? wang_rows[0].favorite_count : 0,
  };
};

module.exports = { wang_get_favorites, wang_is_favorite, wang_toggle_favorite };
