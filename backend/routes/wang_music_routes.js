/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const wang_music_controller = require('../controllers/wang_music_controller');

const wang_music_router = express.Router();

wang_music_router.get('/banner/list', wang_music_controller.wang_banner_list);
wang_music_router.get('/category/list', wang_music_controller.wang_category_list);
wang_music_router.get('/playlist/list', wang_music_controller.wang_playlist_list);
wang_music_router.get('/playlist/detail', wang_music_controller.wang_playlist_detail);
wang_music_router.get('/playlist/search', wang_music_controller.wang_playlist_search);
wang_music_router.get('/song/list', wang_music_controller.wang_song_list);
wang_music_router.get('/song/latest', wang_music_controller.wang_song_latest);
wang_music_router.get('/song/detail', wang_music_controller.wang_song_detail);

module.exports = wang_music_router;
