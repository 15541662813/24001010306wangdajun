/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const { wang_pool } = require('./wang_db');

// 歌单评论分页
const wang_get_comment_page = async (wang_playlist_id, wang_offset, wang_size) => {
  const [wang_rows] = await wang_pool.query(
    `SELECT cm.id, cm.content, cm.like_count, cm.created_at,
            u.nickname, u.avatar
       FROM wang_comment cm
       LEFT JOIN wang_user u ON u.id = cm.user_id
      WHERE cm.playlist_id = ? AND cm.status = 1
      ORDER BY cm.created_at DESC, cm.id DESC
      LIMIT ${Number(wang_size)} OFFSET ${Number(wang_offset)}`,
    [wang_playlist_id]
  );
  const [wang_count] = await wang_pool.query(
    'SELECT COUNT(*) AS total FROM wang_comment WHERE playlist_id = ? AND status = 1',
    [wang_playlist_id]
  );
  return { list: wang_rows, total: wang_count[0].total };
};

// 歌单评论总数
const wang_count_comments = async (wang_playlist_id) => {
  const [wang_rows] = await wang_pool.query(
    'SELECT COUNT(*) AS total FROM wang_comment WHERE playlist_id = ? AND status = 1',
    [wang_playlist_id]
  );
  return wang_rows[0].total;
};

// 新增评论
const wang_add_comment = async (wang_playlist_id, wang_user_id, wang_content) => {
  const [wang_result] = await wang_pool.query(
    `INSERT INTO wang_comment (playlist_id, user_id, content, like_count, status)
     VALUES (?, ?, ?, 0, 1)`,
    [wang_playlist_id, wang_user_id, wang_content]
  );
  return wang_result.insertId;
};

// ========== 管理端：评论管理 ==========
const wang_admin_comment_list = async (wang_offset, wang_size, wang_keyword, wang_status) => {
  const wang_conditions = [];
  const wang_params = [];
  if (wang_keyword) {
    wang_conditions.push('(cm.content LIKE ? OR u.nickname LIKE ? OR p.title LIKE ?)');
    const wang_like = `%${wang_keyword}%`;
    wang_params.push(wang_like, wang_like, wang_like);
  }
  if (wang_status === 0 || wang_status === 1) {
    wang_conditions.push('cm.status = ?');
    wang_params.push(wang_status);
  }
  const wang_where = wang_conditions.length ? ' WHERE ' + wang_conditions.join(' AND ') : '';
  const [wang_rows] = await wang_pool.query(
    `SELECT cm.id, cm.playlist_id, cm.user_id, cm.content, cm.like_count, cm.status, cm.created_at,
            u.nickname, p.title AS playlist_title
       FROM wang_comment cm
       LEFT JOIN wang_user u ON u.id = cm.user_id
       LEFT JOIN wang_playlist p ON p.id = cm.playlist_id
       ${wang_where}
      ORDER BY cm.id DESC
      LIMIT ${Number(wang_size)} OFFSET ${Number(wang_offset)}`,
    wang_params
  );
  const [wang_count] = await wang_pool.query(
    `SELECT COUNT(*) AS total
       FROM wang_comment cm
       LEFT JOIN wang_user u ON u.id = cm.user_id
       LEFT JOIN wang_playlist p ON p.id = cm.playlist_id
       ${wang_where}`,
    wang_params
  );
  return { list: wang_rows, total: wang_count[0].total };
};

const wang_admin_comment_set_status = async (wang_id, wang_status) => {
  const [wang_result] = await wang_pool.query('UPDATE wang_comment SET status = ? WHERE id = ?', [
    wang_status,
    wang_id,
  ]);
  return wang_result.affectedRows;
};

const wang_admin_comment_delete = async (wang_id) => {
  const [wang_result] = await wang_pool.query('DELETE FROM wang_comment WHERE id = ?', [wang_id]);
  return wang_result.affectedRows;
};

module.exports = {
  wang_get_comment_page,
  wang_count_comments,
  wang_add_comment,
  wang_admin_comment_list,
  wang_admin_comment_set_status,
  wang_admin_comment_delete,
};
