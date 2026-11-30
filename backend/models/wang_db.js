/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
const mysql = require('mysql2/promise');

const wang_db_config = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

const wang_pool = mysql.createPool(wang_db_config);

module.exports = wang_pool;
