/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const { wang_pool } = require('./wang_db');

// 首页轮播
const wang_get_banners = async () => {
  const [wang_rows] = await wang_pool.query(
    'SELECT id, image, title, link, sort FROM wang_banner WHERE status = 1 ORDER BY sort ASC, id ASC'
  );
  return wang_rows;
};

// 歌单分类
const wang_get_categories = async () => {
  const [wang_rows] = await wang_pool.query(
    `SELECT c.id, c.name, c.sort,
            (SELECT COUNT(*) FROM wang_playlist p WHERE p.category_id = c.id) AS playlist_count
       FROM wang_category c
      ORDER BY c.sort ASC, c.id ASC`
  );
  return wang_rows;
};

const wang_playlist_fields = `
  p.id, p.title, p.cover, p.description, p.tags, p.category_id,
  p.play_count, p.favorite_count, p.created_at,
  c.name AS category_name, u.nickname AS creator_name,
  (SELECT COUNT(*) FROM wang_song s WHERE s.playlist_id = p.id) AS song_count`;

const wang_playlist_join = `
  FROM wang_playlist p
  LEFT JOIN wang_category c ON c.id = p.category_id
  LEFT JOIN wang_user u ON u.id = p.creator_id`;

// 歌单分页列表（可按分类过滤）
const wang_get_playlist_page = async (wang_offset, wang_size, wang_category_id = 0) => {
  const wang_params = [];
  let wang_where = '';
  if (wang_category_id) {
    wang_where = ' WHERE p.category_id = ?';
    wang_params.push(wang_category_id);
  }
  const [wang_rows] = await wang_pool.query(
    `SELECT ${wang_playlist_fields} ${wang_playlist_join}${wang_where}
      ORDER BY p.play_count DESC, p.id ASC
      LIMIT ${Number(wang_size)} OFFSET ${Number(wang_offset)}`,
    wang_params
  );
  const [wang_count] = await wang_pool.query(
    `SELECT COUNT(*) AS total FROM wang_playlist p${wang_where}`,
    wang_params
  );
  return { list: wang_rows, total: wang_count[0].total };
};

// 歌单详情
const wang_get_playlist_detail = async (wang_id) => {
  const [wang_rows] = await wang_pool.query(
    `SELECT ${wang_playlist_fields} ${wang_playlist_join} WHERE p.id = ? LIMIT 1`,
    [wang_id]
  );
  return wang_rows[0] || null;
};

// 歌单内歌曲
const wang_get_songs_by_playlist = async (wang_playlist_id) => {
  const [wang_rows] = await wang_pool.query(
    `SELECT id, title, singer, album, duration, cover, play_count, created_at
       FROM wang_song
      WHERE playlist_id = ?
      ORDER BY id ASC`,
    [wang_playlist_id]
  );
  return wang_rows;
};

// 歌单搜索（标题 / 标签 / 简介）
const wang_search_playlist_page = async (wang_keyword, wang_offset, wang_size) => {
  const wang_like_value = `%${wang_keyword}%`;
  const [wang_rows] = await wang_pool.query(
    `SELECT ${wang_playlist_fields} ${wang_playlist_join}
      WHERE p.title LIKE ? OR p.tags LIKE ? OR p.description LIKE ?
      ORDER BY p.play_count DESC, p.id ASC
      LIMIT ${Number(wang_size)} OFFSET ${Number(wang_offset)}`,
    [wang_like_value, wang_like_value, wang_like_value]
  );
  const [wang_count] = await wang_pool.query(
    `SELECT COUNT(*) AS total FROM wang_playlist p
      WHERE p.title LIKE ? OR p.tags LIKE ? OR p.description LIKE ?`,
    [wang_like_value, wang_like_value, wang_like_value]
  );
  return { list: wang_rows, total: wang_count[0].total };
};

// 最新音乐（首页推荐 / 排行榜，按创建时间倒序）
const wang_get_latest_songs = async (wang_limit = 8) => {
  const wang_size = Math.min(50, Math.max(1, Number(wang_limit) || 8));
  const [wang_rows] = await wang_pool.query(
    `SELECT s.id, s.title, s.singer, s.album, s.duration, s.cover, s.play_count, s.created_at,
            s.playlist_id, p.title AS playlist_title
       FROM wang_song s
       LEFT JOIN wang_playlist p ON p.id = s.playlist_id
      ORDER BY s.created_at DESC, s.id DESC
      LIMIT ${wang_size}`
  );
  return wang_rows;
};

// 歌曲详情（含所属歌单信息）
const wang_get_song_detail = async (wang_id) => {
  const [wang_rows] = await wang_pool.query(
    `SELECT s.id, s.title, s.singer, s.album, s.duration, s.cover, s.play_count, s.created_at,
            s.playlist_id, p.title AS playlist_title, p.cover AS playlist_cover
       FROM wang_song s
       LEFT JOIN wang_playlist p ON p.id = s.playlist_id
      WHERE s.id = ? LIMIT 1`,
    [wang_id]
  );
  return wang_rows[0] || null;
};

// ========== 管理端：歌单 CRUD ==========
const wang_admin_playlist_list = async (wang_offset, wang_size, wang_keyword) => {
  const wang_has_kw = !!wang_keyword;
  const wang_where = wang_has_kw ? ' WHERE p.title LIKE ? OR p.tags LIKE ? OR p.description LIKE ?' : '';
  const wang_like = `%${wang_keyword}%`;
  const wang_params = wang_has_kw ? [wang_like, wang_like, wang_like] : [];
  const [wang_rows] = await wang_pool.query(
    `SELECT ${wang_playlist_fields} ${wang_playlist_join}${wang_where}
      ORDER BY p.id DESC
      LIMIT ${Number(wang_size)} OFFSET ${Number(wang_offset)}`,
    wang_params
  );
  const [wang_count] = await wang_pool.query(
    `SELECT COUNT(*) AS total FROM wang_playlist p${wang_where}`,
    wang_params
  );
  return { list: wang_rows, total: wang_count[0].total };
};

const wang_admin_playlist_create = async (wang_data) => {
  const [wang_result] = await wang_pool.query(
    `INSERT INTO wang_playlist
       (title, cover, description, tags, category_id, play_count, favorite_count, creator_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      wang_data.title,
      wang_data.cover,
      wang_data.description,
      wang_data.tags,
      wang_data.category_id,
      wang_data.play_count,
      wang_data.favorite_count,
      wang_data.creator_id,
    ]
  );
  return wang_result.insertId;
};

const wang_admin_playlist_update = async (wang_id, wang_data) => {
  const [wang_result] = await wang_pool.query(
    `UPDATE wang_playlist
        SET title = ?, cover = ?, description = ?, tags = ?, category_id = ?,
            play_count = ?, favorite_count = ?
      WHERE id = ?`,
    [
      wang_data.title,
      wang_data.cover,
      wang_data.description,
      wang_data.tags,
      wang_data.category_id,
      wang_data.play_count,
      wang_data.favorite_count,
      wang_id,
    ]
  );
  return wang_result.affectedRows;
};

const wang_admin_playlist_delete = async (wang_id) => {
  const [wang_result] = await wang_pool.query('DELETE FROM wang_playlist WHERE id = ?', [wang_id]);
  return wang_result.affectedRows;
};

// ========== 管理端：歌曲 CRUD ==========
const wang_admin_song_list = async (wang_offset, wang_size, wang_keyword, wang_playlist_id) => {
  const wang_conditions = [];
  const wang_params = [];
  if (wang_keyword) {
    wang_conditions.push('(s.title LIKE ? OR s.singer LIKE ? OR s.album LIKE ?)');
    const wang_like = `%${wang_keyword}%`;
    wang_params.push(wang_like, wang_like, wang_like);
  }
  if (wang_playlist_id) {
    wang_conditions.push('s.playlist_id = ?');
    wang_params.push(wang_playlist_id);
  }
  const wang_where = wang_conditions.length ? ' WHERE ' + wang_conditions.join(' AND ') : '';
  const [wang_rows] = await wang_pool.query(
    `SELECT s.id, s.title, s.singer, s.album, s.duration, s.cover, s.playlist_id,
            s.play_count, s.created_at, p.title AS playlist_title
       FROM wang_song s
       LEFT JOIN wang_playlist p ON p.id = s.playlist_id
       ${wang_where}
      ORDER BY s.id DESC
      LIMIT ${Number(wang_size)} OFFSET ${Number(wang_offset)}`,
    wang_params
  );
  const [wang_count] = await wang_pool.query(
    `SELECT COUNT(*) AS total FROM wang_song s${wang_where}`,
    wang_params
  );
  return { list: wang_rows, total: wang_count[0].total };
};

const wang_admin_song_create = async (wang_data) => {
  const [wang_result] = await wang_pool.query(
    `INSERT INTO wang_song
       (title, singer, album, duration, cover, playlist_id, play_count)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      wang_data.title,
      wang_data.singer,
      wang_data.album,
      wang_data.duration,
      wang_data.cover,
      wang_data.playlist_id,
      wang_data.play_count,
    ]
  );
  return wang_result.insertId;
};

const wang_admin_song_update = async (wang_id, wang_data) => {
  const [wang_result] = await wang_pool.query(
    `UPDATE wang_song
        SET title = ?, singer = ?, album = ?, duration = ?, cover = ?, playlist_id = ?, play_count = ?
      WHERE id = ?`,
    [
      wang_data.title,
      wang_data.singer,
      wang_data.album,
      wang_data.duration,
      wang_data.cover,
      wang_data.playlist_id,
      wang_data.play_count,
      wang_id,
    ]
  );
  return wang_result.affectedRows;
};

const wang_admin_song_delete = async (wang_id) => {
  const [wang_result] = await wang_pool.query('DELETE FROM wang_song WHERE id = ?', [wang_id]);
  return wang_result.affectedRows;
};

module.exports = {
  wang_get_banners,
  wang_get_categories,
  wang_get_playlist_page,
  wang_get_playlist_detail,
  wang_get_songs_by_playlist,
  wang_search_playlist_page,
  wang_get_latest_songs,
  wang_get_song_detail,
  wang_admin_playlist_list,
  wang_admin_playlist_create,
  wang_admin_playlist_update,
  wang_admin_playlist_delete,
  wang_admin_song_list,
  wang_admin_song_create,
  wang_admin_song_update,
  wang_admin_song_delete,
};
