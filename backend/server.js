/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const wangRoutes = require('./routes/wang_routes');

const wangApp = express();
const wangPort = 9306;

wangApp.use(cors());
wangApp.use(express.json());
wangApp.use('/api', wangRoutes);
wangApp.use(express.static(path.join(__dirname, '..', 'frontend')));

wangApp.listen(wangPort, () => {
  console.log(`wang server listening on http://localhost:${wangPort}`);
});
