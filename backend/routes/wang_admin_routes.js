/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端路由（登录、仪表盘统计、歌单/歌曲/用户/评论管理）
*/
const express = require('express');
const wang_admin_controller = require('../controllers/wang_admin_controller');
const wang_admin_music_controller = require('../controllers/wang_admin_music_controller');
const wang_admin_user_controller = require('../controllers/wang_admin_user_controller');
const wang_admin_comment_controller = require('../controllers/wang_admin_comment_controller');
const { wang_admin_auth } = require('../middlewares/wang_admin_auth');

const wang_admin_router = express.Router();

// 管理员登录（无需 token）
wang_admin_router.post('/login', wang_admin_controller.wang_admin_login);

// 以下接口均需管理员 token
wang_admin_router.use(wang_admin_auth);

// 仪表盘
wang_admin_router.get('/stat/overview', wang_admin_controller.wang_admin_overview);

// 歌单管理
wang_admin_router.get('/playlist/list', wang_admin_music_controller.wang_admin_playlist_list);
wang_admin_router.post('/playlist', wang_admin_music_controller.wang_admin_playlist_create);
wang_admin_router.put('/playlist/:id', wang_admin_music_controller.wang_admin_playlist_update);
wang_admin_router.delete('/playlist/:id', wang_admin_music_controller.wang_admin_playlist_delete);

// 歌曲管理
wang_admin_router.get('/song/list', wang_admin_music_controller.wang_admin_song_list);
wang_admin_router.post('/song', wang_admin_music_controller.wang_admin_song_create);
wang_admin_router.put('/song/:id', wang_admin_music_controller.wang_admin_song_update);
wang_admin_router.delete('/song/:id', wang_admin_music_controller.wang_admin_song_delete);

// 用户管理
wang_admin_router.get('/user/list', wang_admin_user_controller.wang_admin_user_list);
wang_admin_router.post('/user', wang_admin_user_controller.wang_admin_user_create);
wang_admin_router.put('/user/:id/status', wang_admin_user_controller.wang_admin_user_status);
wang_admin_router.put('/user/:id', wang_admin_user_controller.wang_admin_user_update);
wang_admin_router.delete('/user/:id', wang_admin_user_controller.wang_admin_user_delete);

// 评论管理
wang_admin_router.get('/comment/list', wang_admin_comment_controller.wang_admin_comment_list);
wang_admin_router.put('/comment/:id/status', wang_admin_comment_controller.wang_admin_comment_status);
wang_admin_router.delete('/comment/:id', wang_admin_comment_controller.wang_admin_comment_delete);

module.exports = wang_admin_router;
