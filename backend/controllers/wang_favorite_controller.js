/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const wang_favorite_model = require('../models/wang_favorite_model');
const wang_music_model = require('../models/wang_music_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_parse_id } = require('../utils/wang_query');

// 我的收藏列表（需登录）
const wang_favorite_list = async (wang_req, wang_res) => {
  try {
    const wang_list = await wang_favorite_model.wang_get_favorites(wang_req.wang_user.id);
    wang_res.json(wang_ok({ total: wang_list.length, list: wang_list }));
  } catch (wang_error) {
    console.error('[favorite/list]', wang_error);
    wang_res.json(wang_fail('收藏列表获取失败'));
  }
};

// 收藏 / 取消收藏（需登录）：{ playlistId }
const wang_favorite_toggle = async (wang_req, wang_res) => {
  try {
    const wang_playlist_id = wang_parse_id(wang_req.body && wang_req.body.playlistId);
    if (!wang_playlist_id) {
      wang_res.json(wang_fail('歌单 id 不合法'));
      return;
    }
    const wang_playlist = await wang_music_model.wang_get_playlist_detail(wang_playlist_id);
    if (!wang_playlist) {
      wang_res.json(wang_fail('歌单不存在'));
      return;
    }
    const wang_result = await wang_favorite_model.wang_toggle_favorite(
      wang_req.wang_user.id,
      wang_playlist_id
    );
    wang_res.json(wang_ok(wang_result, wang_result.is_favorite ? '收藏成功' : '已取消收藏'));
  } catch (wang_error) {
    console.error('[favorite/toggle]', wang_error);
    wang_res.json(wang_fail('操作失败，请稍后再试'));
  }
};

module.exports = { wang_favorite_list, wang_favorite_toggle };
