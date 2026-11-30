/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const express = require('express');
const wang_controller = require('../controllers/wang_controller');

const wang_router = express.Router();

wang_router.get('/health', wang_controller.wang_health);

module.exports = wang_router;
