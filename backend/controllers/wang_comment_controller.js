/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const wang_comment_model = require('../models/wang_comment_model');
const wang_music_model = require('../models/wang_music_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_parse_page, wang_parse_id } = require('../utils/wang_query');

// 歌单评论分页：?playlistId=3&page=1&size=10
const wang_comment_list = async (wang_req, wang_res) => {
  try {
    const wang_playlist_id = wang_parse_id(wang_req.query.playlistId);
    if (!wang_playlist_id) {
      wang_res.json(wang_fail('歌单 id 不合法'));
      return;
    }
    const { page, size, offset } = wang_parse_page(wang_req.query);
    const wang_result_data = await wang_comment_model.wang_get_comment_page(wang_playlist_id, offset, size);
    wang_res.json(
      wang_ok({ playlist_id: wang_playlist_id, page, size, total: wang_result_data.total, list: wang_result_data.list })
    );
  } catch (wang_error) {
    console.error('[comment/list]', wang_error);
    wang_res.json(wang_fail('评论列表获取失败'));
  }
};

// 发表评论（需登录）：{ playlistId, content }
const wang_comment_add = async (wang_req, wang_res) => {
  try {
    const wang_body = wang_req.body || {};
    const wang_playlist_id = wang_parse_id(wang_body.playlistId);
    const wang_content = String(wang_body.content || '').trim();
    if (!wang_playlist_id) {
      wang_res.json(wang_fail('歌单 id 不合法'));
      return;
    }
    if (!wang_content) {
      wang_res.json(wang_fail('评论内容不能为空'));
      return;
    }
    if (wang_content.length > 200) {
      wang_res.json(wang_fail('评论内容不能超过 200 个字符'));
      return;
    }
    const wang_playlist = await wang_music_model.wang_get_playlist_detail(wang_playlist_id);
    if (!wang_playlist) {
      wang_res.json(wang_fail('歌单不存在'));
      return;
    }
    const wang_id = await wang_comment_model.wang_add_comment(
      wang_playlist_id,
      wang_req.wang_user.id,
      wang_content
    );
    wang_res.json(wang_ok({ id: wang_id, content: wang_content }, '评论成功'));
  } catch (wang_error) {
    console.error('[comment/add]', wang_error);
    wang_res.json(wang_fail('评论失败，请稍后再试'));
  }
};

module.exports = { wang_comment_list, wang_comment_add };
