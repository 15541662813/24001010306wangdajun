/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：AI 相关路由（/api/ai/recommend）
*/
const express = require('express');
const wang_ai_controller = require('../controllers/wang_ai_controller');

const wang_ai_router = express.Router();

wang_ai_router.post('/recommend', wang_ai_controller.wang_ai_recommend);

module.exports = wang_ai_router;
