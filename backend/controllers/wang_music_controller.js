/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const wang_music_model = require('../models/wang_music_model');
const wang_comment_model = require('../models/wang_comment_model');
const { wang_ok, wang_fail } = require('../utils/wang_result');
const { wang_parse_page, wang_parse_id } = require('../utils/wang_query');

// 首页轮播
const wang_banner_list = async (wang_req, wang_res) => {
  try {
    const wang_list = await wang_music_model.wang_get_banners();
    wang_res.json(wang_ok({ total: wang_list.length, list: wang_list }));
  } catch (wang_error) {
    console.error('[banner/list]', wang_error);
    wang_res.json(wang_fail('轮播数据获取失败'));
  }
};

// 歌单分类
const wang_category_list = async (wang_req, wang_res) => {
  try {
    const wang_list = await wang_music_model.wang_get_categories();
    wang_res.json(wang_ok({ total: wang_list.length, list: wang_list }));
  } catch (wang_error) {
    console.error('[category/list]', wang_error);
    wang_res.json(wang_fail('分类数据获取失败'));
  }
};

// 歌单分页列表：?page=1&size=10&categoryId=2
const wang_playlist_list = async (wang_req, wang_res) => {
  try {
    const { page, size, offset } = wang_parse_page(wang_req.query);
    const wang_category_id = wang_parse_id(wang_req.query.categoryId);
    const wang_result_data = await wang_music_model.wang_get_playlist_page(offset, size, wang_category_id);
    wang_res.json(wang_ok({ page, size, total: wang_result_data.total, list: wang_result_data.list }));
  } catch (wang_error) {
    console.error('[playlist/list]', wang_error);
    wang_res.json(wang_fail('歌单列表获取失败'));
  }
};

// 歌单详情：?id=3（含歌曲列表与评论数）
const wang_playlist_detail = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.query.id);
    if (!wang_id) {
      wang_res.json(wang_fail('歌单 id 不合法'));
      return;
    }
    const wang_playlist = await wang_music_model.wang_get_playlist_detail(wang_id);
    if (!wang_playlist) {
      wang_res.json(wang_fail('歌单不存在'));
      return;
    }
    const wang_songs = await wang_music_model.wang_get_songs_by_playlist(wang_id);
    const wang_comment_total = await wang_comment_model.wang_count_comments(wang_id);
    wang_res.json(
      wang_ok({
        playlist: wang_playlist,
        songs: wang_songs,
        comment_count: wang_comment_total,
      })
    );
  } catch (wang_error) {
    console.error('[playlist/detail]', wang_error);
    wang_res.json(wang_fail('歌单详情获取失败'));
  }
};

// 歌单搜索：?kw=民谣&page=1&size=10
const wang_playlist_search = async (wang_req, wang_res) => {
  try {
    const wang_keyword = String(wang_req.query.kw || '').trim();
    if (!wang_keyword) {
      wang_res.json(wang_fail('搜索关键词不能为空'));
      return;
    }
    const { page, size, offset } = wang_parse_page(wang_req.query);
    const wang_result_data = await wang_music_model.wang_search_playlist_page(wang_keyword, offset, size);
    wang_res.json(
      wang_ok({ keyword: wang_keyword, page, size, total: wang_result_data.total, list: wang_result_data.list })
    );
  } catch (wang_error) {
    console.error('[playlist/search]', wang_error);
    wang_res.json(wang_fail('搜索失败'));
  }
};

// 歌单内歌曲：?playlistId=3
const wang_song_list = async (wang_req, wang_res) => {
  try {
    const wang_playlist_id = wang_parse_id(wang_req.query.playlistId);
    if (!wang_playlist_id) {
      wang_res.json(wang_fail('歌单 id 不合法'));
      return;
    }
    const wang_list = await wang_music_model.wang_get_songs_by_playlist(wang_playlist_id);
    wang_res.json(wang_ok({ playlist_id: wang_playlist_id, total: wang_list.length, list: wang_list }));
  } catch (wang_error) {
    console.error('[song/list]', wang_error);
    wang_res.json(wang_fail('歌曲列表获取失败'));
  }
};

// 最新音乐：?limit=8（默认 8，最大 50）
const wang_song_latest = async (wang_req, wang_res) => {
  try {
    const wang_limit = Math.min(50, Math.max(1, parseInt(wang_req.query.limit, 10) || 8));
    const wang_list = await wang_music_model.wang_get_latest_songs(wang_limit);
    wang_res.json(wang_ok({ total: wang_list.length, list: wang_list }));
  } catch (wang_error) {
    console.error('[song/latest]', wang_error);
    wang_res.json(wang_fail('最新音乐获取失败'));
  }
};

// 歌曲详情：?id=12
const wang_song_detail = async (wang_req, wang_res) => {
  try {
    const wang_id = wang_parse_id(wang_req.query.id);
    if (!wang_id) {
      wang_res.json(wang_fail('歌曲 id 不合法'));
      return;
    }
    const wang_song = await wang_music_model.wang_get_song_detail(wang_id);
    if (!wang_song) {
      wang_res.json(wang_fail('歌曲不存在'));
      return;
    }
    wang_res.json(wang_ok({ song: wang_song }));
  } catch (wang_error) {
    console.error('[song/detail]', wang_error);
    wang_res.json(wang_fail('歌曲详情获取失败'));
  }
};

module.exports = {
  wang_banner_list,
  wang_category_list,
  wang_playlist_list,
  wang_playlist_detail,
  wang_playlist_search,
  wang_song_list,
  wang_song_latest,
  wang_song_detail,
};
