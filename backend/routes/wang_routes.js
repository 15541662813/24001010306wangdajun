/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const express = require('express');
const wang_controller = require('../controllers/wang_controller');
const wang_music_routes = require('./wang_music_routes');
const wang_user_routes = require('./wang_user_routes');
const wang_comment_routes = require('./wang_comment_routes');
const wang_favorite_routes = require('./wang_favorite_routes');
const wang_admin_routes = require('./wang_admin_routes');
const wang_ai_routes = require('./wang_ai_routes');

const wang_router = express.Router();

wang_router.get('/health', wang_controller.wang_health);
wang_router.post('/test-db', wang_controller.wang_test_db);

// 音乐数据接口：/api/banner、/api/category、/api/playlist、/api/song
wang_router.use('/', wang_music_routes);
// 用户接口：/api/user/login、/api/user/register、/api/user/info
wang_router.use('/user', wang_user_routes);
// 评论接口：/api/comment/list、/api/comment/add
wang_router.use('/comment', wang_comment_routes);
// 收藏接口：/api/favorite/list、/api/favorite/toggle
wang_router.use('/favorite', wang_favorite_routes);
// 管理端接口：/api/admin/*
wang_router.use('/admin', wang_admin_routes);
// AI 推荐接口：/api/ai/recommend
wang_router.use('/ai', wang_ai_routes);

module.exports = wang_router;
