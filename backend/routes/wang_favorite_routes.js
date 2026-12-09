/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const wang_favorite_controller = require('../controllers/wang_favorite_controller');
const { wang_auth } = require('../middlewares/wang_auth');

const wang_favorite_router = express.Router();

wang_favorite_router.get('/list', wang_auth, wang_favorite_controller.wang_favorite_list);
wang_favorite_router.post('/toggle', wang_auth, wang_favorite_controller.wang_favorite_toggle);

module.exports = wang_favorite_router;
