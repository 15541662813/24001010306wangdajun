/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const express = require('express');
const wangController = require('../controllers/wang_controller');

const wangRouter = express.Router();

wangRouter.get('/health', wangController.wangHealth);

module.exports = wangRouter;
