/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端用户管理控制器（列表、新增、编辑、启禁用、删除）
*/
const bcrypt = require('bcryptjs');
const wang_user_model = require('../models/wang_user_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_parse_page, wang_parse_id } = require('../utils/wang_query');

const wang_username_rule = /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/;
const wang_phone_rule = /^1[3-9]\d{9}$/;

const wang_parse_text = (wang_value, wang_max) =>
  String(wang_value === undefined || wang_value === null ? '' : wang_value)
    .trim()
    .slice(0, wang_max);

const wang_parse_role = (wang_value) => (wang_value === 'admin' ? 'admin' : 'user');
const wang_parse_status = (wang_value) => (Number(wang_value) === 0 ? 0 : 1);

const wang_admin_user_list = async (wang_req, wang_res) => {
  try {
    const { page, size, offset } = wang_parse_page(wang_req.query);
    const wang_keyword = wang_parse_text(wang_req.query.kw, 50);
    const wang_data = await wang_user_model.wang_admin_user_list(offset, size, wang_keyword);
    wang_res.json(wang_ok({ page, size, total: wang_data.total, list: wang_data.list }));
  } catch (wang_error) {
    console.error('[admin/user/list]', wang_error);
    wang_res.json(wang_fail('用户列表获取失败'));
  }
};

const wang_admin_user_create = async (wang_req, wang_res) => {
  try {
    const wang_body = wang_req.body || {};
    const wang_username = wang_parse_text(wang_body.username, 20);
    const wang_password = String(wang_body.password || '').trim() || '123456';
    const wang_nickname = wang_parse_text(wang_body.nickname, 20) || wang_username;
    const wang_phone = wang_parse_text(wang_body.phone, 20);

    if (!wang_username_rule.test(wang_username)) {
      wang_res.json(wang_fail('用户名需以字母开头，3-20 位字母、数字或下划线'));
      return;
    }
    if (wang_password.length < 6 || wang_password.length > 20) {
      wang_res.json(wang_fail('密码长度需为 6-20 位'));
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
    const wang_id = await wang_user_model.wang_admin_user_create({
      username: wang_username,
      password: bcrypt.hashSync(wang_password, 10),
      nickname: wang_nickname,
      phone: wang_phone,
      role: wang_parse_role(wang_body.role),
      status: wang_parse_status(wang_body.status),
    });
    wang_res.json(wang_ok({ id: wang_id }, '新增用户成功'));
  } catch (wang_error) {
    console.error('[admin/user/create]', wang_error);
    wang_res.json(wang_fail('新增用户失败'));
  }
};

const wang_admin_user_update = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('用户 id 不合法'));
      return;
    }
    const wang_exist = await wang_user_model.wang_find_user_by_id(wang_id);
    if (!wang_exist) {
      wang_res.json(wang_fail('用户不存在'));
      return;
    }
    const wang_body = wang_req.body || {};
    const wang_nickname = wang_parse_text(wang_body.nickname, 20) || wang_exist.nickname;
    const wang_phone = wang_parse_text(wang_body.phone, 20);
    const wang_role = wang_parse_role(wang_body.role);
    const wang_status = wang_parse_status(wang_body.status);
    const wang_password = String(wang_body.password || '').trim();

    if (wang_phone && !wang_phone_rule.test(wang_phone)) {
      wang_res.json(wang_fail('手机号格式不正确'));
      return;
    }
    if (wang_password && (wang_password.length < 6 || wang_password.length > 20)) {
      wang_res.json(wang_fail('密码长度需为 6-20 位'));
      return;
    }
    if (wang_id === wang_req.wang_user.id) {
      if (wang_status === 0) {
        wang_res.json(wang_fail('不能禁用当前登录账号'));
        return;
      }
      if (wang_role !== 'admin') {
        wang_res.json(wang_fail('不能取消当前登录账号的管理员角色'));
        return;
      }
    }

    await wang_user_model.wang_admin_user_update(wang_id, {
      nickname: wang_nickname,
      phone: wang_phone,
      role: wang_role,
      status: wang_status,
      password: wang_password ? bcrypt.hashSync(wang_password, 10) : '',
    });
    wang_res.json(wang_ok({ id: wang_id }, '更新用户成功'));
  } catch (wang_error) {
    console.error('[admin/user/update]', wang_error);
    wang_res.json(wang_fail('更新用户失败'));
  }
};

const wang_admin_user_status = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('用户 id 不合法'));
      return;
    }
    const wang_status = Number((wang_req.body || {}).status) === 0 ? 0 : 1;
    if (wang_id === wang_req.wang_user.id && wang_status === 0) {
      wang_res.json(wang_fail('不能禁用当前登录账号'));
      return;
    }
    const wang_rows = await wang_user_model.wang_admin_user_set_status(wang_id, wang_status);
    if (!wang_rows) {
      wang_res.json(wang_fail('用户不存在'));
      return;
    }
    wang_res.json(wang_ok({ id: wang_id, status: wang_status }, wang_status ? '账号已启用' : '账号已禁用'));
  } catch (wang_error) {
    console.error('[admin/user/status]', wang_error);
    wang_res.json(wang_fail('修改账号状态失败'));
  }
};

const wang_admin_user_delete = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('用户 id 不合法'));
      return;
    }
    if (wang_id === wang_req.wang_user.id) {
      wang_res.json(wang_fail('不能删除当前登录账号'));
      return;
    }
    const wang_rows = await wang_user_model.wang_admin_user_delete(wang_id);
    if (!wang_rows) {
      wang_res.json(wang_fail('用户不存在'));
      return;
    }
    wang_res.json(wang_ok({ id: wang_id }, '删除用户成功'));
  } catch (wang_error) {
    console.error('[admin/user/delete]', wang_error);
    wang_res.json(wang_fail('删除用户失败，该用户可能仍有关联数据'));
  }
};

module.exports = {
  wang_admin_user_list,
  wang_admin_user_create,
  wang_admin_user_update,
  wang_admin_user_status,
  wang_admin_user_delete,
};
