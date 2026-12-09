/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const wang_user_controller = require('../controllers/wang_user_controller');
const { wang_auth } = require('../middlewares/wang_auth');

const wang_user_router = express.Router();

wang_user_router.post('/login', wang_user_controller.wang_user_login);
wang_user_router.post('/register', wang_user_controller.wang_user_register);
wang_user_router.get('/info', wang_auth, wang_user_controller.wang_user_info);

module.exports = wang_user_router;
