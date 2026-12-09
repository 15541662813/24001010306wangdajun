/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
const crypto = require('crypto');

const wang_token_secret = process.env.TOKEN_SECRET || 'wang_music_local_secret';
const wang_token_expire = 7 * 24 * 60 * 60 * 1000;

const wang_sign = (wang_text) => crypto.createHmac('sha256', wang_token_secret).update(wang_text).digest('base64url');

// 生成 token：payload.signature，payload 内含用户 id、用户名、角色与过期时间
const wang_create_token = (wang_user) => {
  const wang_payload = Buffer.from(
    JSON.stringify({
      id: wang_user.id,
      username: wang_user.username,
      role: wang_user.role,
      exp: Date.now() + wang_token_expire,
    })
  ).toString('base64url');
  return `${wang_payload}.${wang_sign(wang_payload)}`;
};

// 校验 token，失败返回 null
const wang_verify_token = (wang_token) => {
  if (!wang_token || typeof wang_token !== 'string') return null;
  const wang_parts = wang_token.split('.');
  if (wang_parts.length !== 2) return null;
  if (wang_sign(wang_parts[0]) !== wang_parts[1]) return null;
  try {
    const wang_payload = JSON.parse(Buffer.from(wang_parts[0], 'base64url').toString('utf8'));
    if (!wang_payload.exp || wang_payload.exp < Date.now()) return null;
    return wang_payload;
  } catch (wang_error) {
    return null;
  }
};

module.exports = { wang_create_token, wang_verify_token };
