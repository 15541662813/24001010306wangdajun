/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端仪表盘统计查询（总量、分类歌单、近 7 天新增歌曲、播放量 Top5、最新评论）
*/
const { wang_pool } = require('./wang_db');

const wang_format_date = (wang_date) => {
  const wang_d = new Date(wang_date);
  const wang_month = String(wang_d.getMonth() + 1).padStart(2, '0');
  const wang_day = String(wang_d.getDate()).padStart(2, '0');
  return wang_d.getFullYear() + '-' + wang_month + '-' + wang_day;
};

// 各表总量
const wang_get_totals = async () => {
  const [wang_rows] = await wang_pool.query(
    `SELECT
       (SELECT COUNT(*) FROM wang_user) AS user_total,
       (SELECT COUNT(*) FROM wang_playlist) AS playlist_total,
       (SELECT COUNT(*) FROM wang_song) AS song_total,
       (SELECT COUNT(*) FROM wang_comment) AS comment_total,
       (SELECT COUNT(*) FROM wang_category) AS category_total,
       (SELECT COUNT(*) FROM wang_favorite) AS favorite_total`
  );
  return wang_rows[0];
};

// 分类歌单数量
const wang_get_category_stats = async () => {
  const [wang_rows] = await wang_pool.query(
    `SELECT c.name, COUNT(p.id) AS count
       FROM wang_category c
       LEFT JOIN wang_playlist p ON p.category_id = c.id
      GROUP BY c.id, c.name
      ORDER BY c.sort ASC, c.id ASC`
  );
  return wang_rows;
};

// 近 7 天新增歌曲（以库内最新歌曲日期为截止日，保证演示数据可见）
const wang_get_song_trend = async () => {
  const [wang_anchor_rows] = await wang_pool.query(
    'SELECT DATE(MAX(created_at)) AS anchor FROM wang_song'
  );
  const wang_anchor = wang_anchor_rows[0].anchor || wang_format_date(Date.now());
  const wang_anchor_date = new Date(wang_anchor + 'T00:00:00');
  const wang_list = [];
  for (let wang_i = 6; wang_i >= 0; wang_i--) {
    const wang_day = new Date(wang_anchor_date.getTime() - wang_i * 24 * 60 * 60 * 1000);
    wang_list.push({ date: wang_format_date(wang_day), count: 0 });
  }
  const wang_start = wang_list[0].date;
  const wang_end = wang_list[wang_list.length - 1].date;

  const [wang_rows] = await wang_pool.query(
    `SELECT DATE(created_at) AS day, COUNT(*) AS count
       FROM wang_song
      WHERE DATE(created_at) BETWEEN ? AND ?
      GROUP BY DATE(created_at)`,
    [wang_start, wang_end]
  );
  wang_rows.forEach((wang_row) => {
    const wang_target = wang_list.find((wang_item) => wang_item.date === wang_row.day);
    if (wang_target) wang_target.count = wang_row.count;
  });
  return { start: wang_start, end: wang_end, list: wang_list };
};

// 播放量 Top5 歌曲
const wang_get_top_songs = async () => {
  const [wang_rows] = await wang_pool.query(
    `SELECT s.id, s.title, s.singer, s.cover, s.play_count, p.title AS playlist_title
       FROM wang_song s
       LEFT JOIN wang_playlist p ON p.id = s.playlist_id
      ORDER BY s.play_count DESC, s.id ASC
      LIMIT 5`
  );
  return wang_rows;
};

// 最新评论
const wang_get_recent_comments = async () => {
  const [wang_rows] = await wang_pool.query(
    `SELECT cm.id, cm.content, cm.like_count, cm.created_at,
            u.nickname, p.title AS playlist_title
       FROM wang_comment cm
       LEFT JOIN wang_user u ON u.id = cm.user_id
       LEFT JOIN wang_playlist p ON p.id = cm.playlist_id
      ORDER BY cm.created_at DESC, cm.id DESC
      LIMIT 5`
  );
  return wang_rows;
};

module.exports = {
  wang_get_totals,
  wang_get_category_stats,
  wang_get_song_trend,
  wang_get_top_songs,
  wang_get_recent_comments,
};
