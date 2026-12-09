/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const { wang_pool } = require('./wang_db');

// 按用户名查询（含密码密文，仅登录使用）
const wang_find_user_by_username = async (wang_username) => {
  const [wang_rows] = await wang_pool.query(
    `SELECT id, username, password, nickname, avatar, phone, role, status, created_at
       FROM wang_user WHERE username = ? LIMIT 1`,
    [wang_username]
  );
  return wang_rows[0] || null;
};

// 按 id 查询（不含密码）
const wang_find_user_by_id = async (wang_id) => {
  const [wang_rows] = await wang_pool.query(
    `SELECT id, username, nickname, avatar, phone, role, status, created_at
       FROM wang_user WHERE id = ? LIMIT 1`,
    [wang_id]
  );
  return wang_rows[0] || null;
};

// 新增用户
const wang_create_user = async ({ username, password, nickname, phone }) => {
  const [wang_result] = await wang_pool.query(
    `INSERT INTO wang_user (username, password, nickname, phone, role, status)
     VALUES (?, ?, ?, ?, 'user', 1)`,
    [username, password, nickname, phone]
  );
  return wang_result.insertId;
};

// ========== 管理端：用户 CRUD ==========
const wang_admin_user_list = async (wang_offset, wang_size, wang_keyword) => {
  const wang_has_kw = !!wang_keyword;
  const wang_where = wang_has_kw ? ' WHERE username LIKE ? OR nickname LIKE ? OR phone LIKE ?' : '';
  const wang_like = `%${wang_keyword}%`;
  const wang_params = wang_has_kw ? [wang_like, wang_like, wang_like] : [];
  const [wang_rows] = await wang_pool.query(
    `SELECT id, username, nickname, avatar, phone, role, status, created_at
       FROM wang_user${wang_where}
      ORDER BY id DESC
      LIMIT ${Number(wang_size)} OFFSET ${Number(wang_offset)}`,
    wang_params
  );
  const [wang_count] = await wang_pool.query(
    `SELECT COUNT(*) AS total FROM wang_user${wang_where}`,
    wang_params
  );
  return { list: wang_rows, total: wang_count[0].total };
};

const wang_admin_user_create = async (wang_data) => {
  const [wang_result] = await wang_pool.query(
    `INSERT INTO wang_user (username, password, nickname, phone, role, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      wang_data.username,
      wang_data.password,
      wang_data.nickname,
      wang_data.phone,
      wang_data.role,
      wang_data.status,
    ]
  );
  return wang_result.insertId;
};

const wang_admin_user_update = async (wang_id, wang_data) => {
  let wang_result;
  if (wang_data.password) {
    [wang_result] = await wang_pool.query(
      `UPDATE wang_user SET nickname = ?, phone = ?, role = ?, status = ?, password = ? WHERE id = ?`,
      [wang_data.nickname, wang_data.phone, wang_data.role, wang_data.status, wang_data.password, wang_id]
    );
  } else {
    [wang_result] = await wang_pool.query(
      `UPDATE wang_user SET nickname = ?, phone = ?, role = ?, status = ? WHERE id = ?`,
      [wang_data.nickname, wang_data.phone, wang_data.role, wang_data.status, wang_id]
    );
  }
  return wang_result.affectedRows;
};

const wang_admin_user_set_status = async (wang_id, wang_status) => {
  const [wang_result] = await wang_pool.query('UPDATE wang_user SET status = ? WHERE id = ?', [
    wang_status,
    wang_id,
  ]);
  return wang_result.affectedRows;
};

const wang_admin_user_delete = async (wang_id) => {
  const [wang_result] = await wang_pool.query('DELETE FROM wang_user WHERE id = ?', [wang_id]);
  return wang_result.affectedRows;
};

module.exports = {
  wang_find_user_by_username,
  wang_find_user_by_id,
  wang_create_user,
  wang_admin_user_list,
  wang_admin_user_create,
  wang_admin_user_update,
  wang_admin_user_set_status,
  wang_admin_user_delete,
};
