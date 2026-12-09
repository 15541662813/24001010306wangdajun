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
  allowPublicKeyRetrieval: true,
  charset: 'utf8mb4',
  dateStrings: true,
};

const wang_pool = mysql.createPool(wang_db_config);

const wang_test_connection = async (wang_user, wang_password) => {
  const wang_connection = await mysql.createConnection({
    host: wang_db_config.host,
    user: wang_user,
    password: wang_password,
    allowPublicKeyRetrieval: true,
  });
  await wang_connection.query('SELECT 1');
  await wang_connection.end();
};

module.exports = { wang_pool, wang_test_connection };
