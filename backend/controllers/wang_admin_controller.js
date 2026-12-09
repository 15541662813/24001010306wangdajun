/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端登录与仪表盘统计控制器
*/
const bcrypt = require('bcryptjs');
const wang_user_model = require('../models/wang_user_model');
const wang_stat_model = require('../models/wang_stat_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_create_token } = require('../utils/wang_token');

const wang_public_user = (wang_user) => ({
  id: wang_user.id,
  username: wang_user.username,
  nickname: wang_user.nickname,
  avatar: wang_user.avatar,
  phone: wang_user.phone,
  role: wang_user.role,
  created_at: wang_user.created_at,
});

// 管理员登录：{ username, password }
const wang_admin_login = async (wang_req, wang_res) => {
  try {
    const wang_body = wang_req.body || {};
    const wang_username = String(wang_body.username || '').trim();
    const wang_password = String(wang_body.password || '');
    if (!wang_username || !wang_password) {
      wang_res.json(wang_fail('用户名和密码不能为空'));
      return;
    }
    const wang_user = await wang_user_model.wang_find_user_by_username(wang_username);
    if (!wang_user || !bcrypt.compareSync(wang_password, wang_user.password)) {
      wang_res.json(wang_fail('用户名或密码错误'));
      return;
    }
    if (wang_user.status !== 1) {
      wang_res.json(wang_fail('账号已被禁用，请联系管理员'));
      return;
    }
    if (wang_user.role !== 'admin') {
      wang_res.json(wang_fail('该账号不是管理员，无法登录管理后台'));
      return;
    }
    const wang_token = wang_create_token(wang_user);
    wang_res.json(wang_ok({ token: wang_token, user: wang_public_user(wang_user) }, '登录成功'));
  } catch (wang_error) {
    console.error('[admin/login]', wang_error);
    wang_res.json(wang_fail('登录失败，请稍后再试'));
  }
};

// 仪表盘统计
const wang_admin_overview = async (wang_req, wang_res) => {
  try {
    const [wang_total, wang_category_stats, wang_song_trend, wang_top_songs, wang_recent_comments] =
      await Promise.all([
        wang_stat_model.wang_get_totals(),
        wang_stat_model.wang_get_category_stats(),
        wang_stat_model.wang_get_song_trend(),
        wang_stat_model.wang_get_top_songs(),
        wang_stat_model.wang_get_recent_comments(),
      ]);
    wang_res.json(
      wang_ok({
        total: wang_total,
        category_stats: wang_category_stats,
        song_trend: wang_song_trend,
        top_songs: wang_top_songs,
        recent_comments: wang_recent_comments,
      })
    );
  } catch (wang_error) {
    console.error('[admin/stat/overview]', wang_error);
    wang_res.json(wang_fail('统计数据获取失败'));
  }
};

module.exports = { wang_admin_login, wang_admin_overview };
