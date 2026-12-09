/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端评论管理控制器（列表、审核状态、删除）
*/
const wang_comment_model = require('../models/wang_comment_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_parse_page, wang_parse_id } = require('../utils/wang_query');

const wang_admin_comment_list = async (wang_req, wang_res) => {
  try {
    const { page, size, offset } = wang_parse_page(wang_req.query);
    const wang_keyword = String(wang_req.query.kw || '').trim().slice(0, 50);
    const wang_status =
      wang_req.query.status === '0' || wang_req.query.status === '1'
        ? Number(wang_req.query.status)
        : -1;
    const wang_data = await wang_comment_model.wang_admin_comment_list(
      offset,
      size,
      wang_keyword,
      wang_status
    );
    wang_res.json(wang_ok({ page, size, total: wang_data.total, list: wang_data.list }));
  } catch (wang_error) {
    console.error('[admin/comment/list]', wang_error);
    wang_res.json(wang_fail('评论列表获取失败'));
  }
};

const wang_admin_comment_status = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('评论 id 不合法'));
      return;
    }
    const wang_status = Number((wang_req.body || {}).status) === 0 ? 0 : 1;
    const wang_rows = await wang_comment_model.wang_admin_comment_set_status(wang_id, wang_status);
    if (!wang_rows) {
      wang_res.json(wang_fail('评论不存在'));
      return;
    }
    wang_res.json(wang_ok({ id: wang_id, status: wang_status }, wang_status ? '评论已显示' : '评论已隐藏'));
  } catch (wang_error) {
    console.error('[admin/comment/status]', wang_error);
    wang_res.json(wang_fail('修改评论状态失败'));
  }
};

const wang_admin_comment_delete = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('评论 id 不合法'));
      return;
    }
    const wang_rows = await wang_comment_model.wang_admin_comment_delete(wang_id);
    if (!wang_rows) {
      wang_res.json(wang_fail('评论不存在'));
      return;
    }
    wang_res.json(wang_ok({ id: wang_id }, '删除评论成功'));
  } catch (wang_error) {
    console.error('[admin/comment/delete]', wang_error);
    wang_res.json(wang_fail('删除评论失败'));
  }
};

module.exports = { wang_admin_comment_list, wang_admin_comment_status, wang_admin_comment_delete };
