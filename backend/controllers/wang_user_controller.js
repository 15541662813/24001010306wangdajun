/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const bcrypt = require('bcryptjs');
const wang_user_model = require('../models/wang_user_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_create_token } = require('../utils/wang_token');

const wang_username_rule = /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/;
const wang_phone_rule = /^1[3-9]\d{9}$/;

const wang_public_user = (wang_user) => ({
  id: wang_user.id,
  username: wang_user.username,
  nickname: wang_user.nickname,
  avatar: wang_user.avatar,
  phone: wang_user.phone,
  role: wang_user.role,
  created_at: wang_user.created_at,
});

// 登录：{ username, password }
const wang_user_login = async (wang_req, wang_res) => {
  try {
    const wang_username = String((wang_req.body && wang_req.body.username) || '').trim();
    const wang_password = String((wang_req.body && wang_req.body.password) || '');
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
    const wang_token = wang_create_token(wang_user);
    wang_res.json(wang_ok({ token: wang_token, user: wang_public_user(wang_user) }, '登录成功'));
  } catch (wang_error) {
    console.error('[user/login]', wang_error);
    wang_res.json(wang_fail('登录失败，请稍后再试'));
  }
};

// 注册：{ username, password, nickname?, phone? }
const wang_user_register = async (wang_req, wang_res) => {
  try {
    const wang_body = wang_req.body || {};
    const wang_username = String(wang_body.username || '').trim();
    const wang_password = String(wang_body.password || '');
    const wang_nickname = String(wang_body.nickname || '').trim() || wang_username;
    const wang_phone = String(wang_body.phone || '').trim();

    if (!wang_username_rule.test(wang_username)) {
      wang_res.json(wang_fail('用户名需以字母开头，3-20 位字母、数字或下划线'));
      return;
    }
    if (wang_password.length < 6 || wang_password.length > 20) {
      wang_res.json(wang_fail('密码长度需为 6-20 位'));
      return;
    }
    if (wang_nickname.length > 20) {
      wang_res.json(wang_fail('昵称长度不能超过 20 个字符'));
      return;
    }
    if (wang_phone && !wang_phone_rule.test(wang_phone)) {
      wang_res.json(wang_fail('手机号格式不正确'));
      return;
    }

    const wang_exists = await wang_user_model.wang_find_user_by_username(wang_username);
    if (wang_exists) {
      wang_res.json(wang_fail('用户名已被注册'));
      return;
    }

    const wang_hash = bcrypt.hashSync(wang_password, 10);
    const wang_new_id = await wang_user_model.wang_create_user({
      username: wang_username,
      password: wang_hash,
      nickname: wang_nickname,
      phone: wang_phone,
    });
    wang_res.json(wang_ok({ id: wang_new_id, username: wang_username }, '注册成功'));
  } catch (wang_error) {
    console.error('[user/register]', wang_error);
    wang_res.json(wang_fail('注册失败，请稍后再试'));
  }
};

// 当前登录用户信息（需 token）
const wang_user_info = async (wang_req, wang_res) => {
  try {
    const wang_user = await wang_user_model.wang_find_user_by_id(wang_req.wang_user.id);
    if (!wang_user || wang_user.status !== 1) {
      wang_res.json(wang_fail('用户不存在或已被禁用', 401));
      return;
    }
    wang_res.json(wang_ok({ user: wang_public_user(wang_user) }));
  } catch (wang_error) {
    console.error('[user/info]', wang_error);
    wang_res.json(wang_fail('用户信息获取失败'));
  }
};

module.exports = { wang_user_login, wang_user_register, wang_user_info };
