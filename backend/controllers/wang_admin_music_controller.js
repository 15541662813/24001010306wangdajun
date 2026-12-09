/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端歌单与歌曲的增删改查控制器
*/
const wang_music_model = require('../models/wang_music_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_parse_page, wang_parse_id } = require('../utils/wang_query');

const wang_parse_text = (wang_value, wang_max) =>
  String(wang_value === undefined || wang_value === null ? '' : wang_value)
    .trim()
    .slice(0, wang_max);

const wang_parse_number = (wang_value) => {
  const wang_number = parseInt(wang_value, 10);
  return Number.isInteger(wang_number) && wang_number >= 0 ? wang_number : 0;
};

const wang_parse_cover = (wang_value, wang_fallback) =>
  wang_parse_text(wang_value, 255) || wang_fallback;

// ===== 歌单 =====
const wang_admin_playlist_list = async (wang_req, wang_res) => {
  try {
    const { page, size, offset } = wang_parse_page(wang_req.query);
    const wang_keyword = wang_parse_text(wang_req.query.kw, 50);
    const wang_data = await wang_music_model.wang_admin_playlist_list(offset, size, wang_keyword);
    wang_res.json(wang_ok({ page, size, total: wang_data.total, list: wang_data.list }));
  } catch (wang_error) {
    console.error('[admin/playlist/list]', wang_error);
    wang_res.json(wang_fail('歌单列表获取失败'));
  }
};

const wang_build_playlist_data = async (wang_body, wang_creator_id) => {
  const wang_data = {
    title: wang_parse_text(wang_body.title, 100),
    cover: wang_parse_cover(wang_body.cover, 'images/wang_cover_chinese_pop.jpg'),
    description: wang_parse_text(wang_body.description, 500),
    tags: wang_parse_text(wang_body.tags, 100),
    category_id: wang_parse_id(wang_body.categoryId) || null,
    play_count: wang_parse_number(wang_body.playCount),
    favorite_count: wang_parse_number(wang_body.favoriteCount),
    creator_id: wang_creator_id || null,
  };
  if (!wang_data.title) return { error: '歌单名称不能为空' };
  if (wang_data.category_id) {
    const wang_categories = await wang_music_model.wang_get_categories();
    const wang_exists = wang_categories.some(
      (wang_item) => Number(wang_item.id) === wang_data.category_id
    );
    if (!wang_exists) return { error: '所选分类不存在' };
  }
  return { data: wang_data };
};

const wang_admin_playlist_create = async (wang_req, wang_res) => {
  try {
    const wang_result = await wang_build_playlist_data(wang_req.body || {}, wang_req.wang_user.id);
    if (wang_result.error) {
      wang_res.json(wang_fail(wang_result.error));
      return;
    }
    const wang_id = await wang_music_model.wang_admin_playlist_create(wang_result.data);
    wang_res.json(wang_ok({ id: wang_id }, '新增歌单成功'));
  } catch (wang_error) {
    console.error('[admin/playlist/create]', wang_error);
    wang_res.json(wang_fail('新增歌单失败'));
  }
};

const wang_admin_playlist_update = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('歌单 id 不合法'));
      return;
    }
    const wang_exist = await wang_music_model.wang_get_playlist_detail(wang_id);
    if (!wang_exist) {
      wang_res.json(wang_fail('歌单不存在'));
      return;
    }
    const wang_result = await wang_build_playlist_data(wang_req.body || {}, wang_exist.creator_id);
    if (wang_result.error) {
      wang_res.json(wang_fail(wang_result.error));
      return;
    }
    await wang_music_model.wang_admin_playlist_update(wang_id, wang_result.data);
    wang_res.json(wang_ok({ id: wang_id }, '更新歌单成功'));
  } catch (wang_error) {
    console.error('[admin/playlist/update]', wang_error);
    wang_res.json(wang_fail('更新歌单失败'));
  }
};

const wang_admin_playlist_delete = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('歌单 id 不合法'));
      return;
    }
    const wang_rows = await wang_music_model.wang_admin_playlist_delete(wang_id);
    if (!wang_rows) {
      wang_res.json(wang_fail('歌单不存在'));
      return;
    }
    wang_res.json(wang_ok({ id: wang_id }, '删除歌单成功'));
  } catch (wang_error) {
    console.error('[admin/playlist/delete]', wang_error);
    wang_res.json(wang_fail('删除歌单失败'));
  }
};

// ===== 歌曲 =====
const wang_admin_song_list = async (wang_req, wang_res) => {
  try {
    const { page, size, offset } = wang_parse_page(wang_req.query);
    const wang_keyword = wang_parse_text(wang_req.query.kw, 50);
    const wang_playlist_id = wang_parse_id(wang_req.query.playlistId);
    const wang_data = await wang_music_model.wang_admin_song_list(
      offset,
      size,
      wang_keyword,
      wang_playlist_id
    );
    wang_res.json(wang_ok({ page, size, total: wang_data.total, list: wang_data.list }));
  } catch (wang_error) {
    console.error('[admin/song/list]', wang_error);
    wang_res.json(wang_fail('歌曲列表获取失败'));
  }
};

const wang_build_song_data = async (wang_body) => {
  const wang_data = {
    title: wang_parse_text(wang_body.title, 100),
    singer: wang_parse_text(wang_body.singer, 50),
    album: wang_parse_text(wang_body.album, 100),
    duration: wang_parse_number(wang_body.duration),
    cover: wang_parse_cover(wang_body.cover, 'images/wang_cover_chinese_pop.jpg'),
    playlist_id: wang_parse_id(wang_body.playlistId) || null,
    play_count: wang_parse_number(wang_body.playCount),
  };
  if (!wang_data.title) return { error: '歌曲名称不能为空' };
  if (!wang_data.playlist_id) return { error: '请选择所属歌单' };
  const wang_playlist = await wang_music_model.wang_get_playlist_detail(wang_data.playlist_id);
  if (!wang_playlist) return { error: '所属歌单不存在' };
  return { data: wang_data };
};

const wang_admin_song_create = async (wang_req, wang_res) => {
  try {
    const wang_result = await wang_build_song_data(wang_req.body || {});
    if (wang_result.error) {
      wang_res.json(wang_fail(wang_result.error));
      return;
    }
    const wang_id = await wang_music_model.wang_admin_song_create(wang_result.data);
    wang_res.json(wang_ok({ id: wang_id }, '新增歌曲成功'));
  } catch (wang_error) {
    console.error('[admin/song/create]', wang_error);
    wang_res.json(wang_fail('新增歌曲失败'));
  }
};

const wang_admin_song_update = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('歌曲 id 不合法'));
      return;
    }
    const wang_exist = await wang_music_model.wang_get_song_detail(wang_id);
    if (!wang_exist) {
      wang_res.json(wang_fail('歌曲不存在'));
      return;
    }
    const wang_result = await wang_build_song_data(wang_req.body || {});
    if (wang_result.error) {
      wang_res.json(wang_fail(wang_result.error));
      return;
    }
    await wang_music_model.wang_admin_song_update(wang_id, wang_result.data);
    wang_res.json(wang_ok({ id: wang_id }, '更新歌曲成功'));
  } catch (wang_error) {
    console.error('[admin/song/update]', wang_error);
    wang_res.json(wang_fail('更新歌曲失败'));
  }
};

const wang_admin_song_delete = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.params.id);
    if (!wang_id) {
      wang_res.json(wang_fail('歌曲 id 不合法'));
      return;
    }
    const wang_rows = await wang_music_model.wang_admin_song_delete(wang_id);
    if (!wang_rows) {
      wang_res.json(wang_fail('歌曲不存在'));
      return;
    }
    wang_res.json(wang_ok({ id: wang_id }, '删除歌曲成功'));
  } catch (wang_error) {
    console.error('[admin/song/delete]', wang_error);
    wang_res.json(wang_fail('删除歌曲失败'));
  }
};

module.exports = {
  wang_admin_playlist_list,
  wang_admin_playlist_create,
  wang_admin_playlist_update,
  wang_admin_playlist_delete,
  wang_admin_song_list,
  wang_admin_song_create,
  wang_admin_song_update,
  wang_admin_song_delete,
};
