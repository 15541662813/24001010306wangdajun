/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const wang_routes = require('./routes/wang_routes');

const wang_app = express();
const wang_port = 9306;

wang_app.use(cors());
wang_app.use(express.json());
wang_app.use('/api', wang_routes);
wang_app.use(express.static(path.join(__dirname, '..', 'frontend')));

wang_app.listen(wang_port, () => {
  console.log(`wang server listening on http://localhost:${wang_port}`);
});
