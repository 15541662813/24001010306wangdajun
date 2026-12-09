/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：AI 歌单推荐接口控制器
*/
const wang_ai_service = require('../services/wang_ai_service');
const { wang_ok, wang_fail } = require('../utils/wang_result');

// POST /api/ai/recommend：{ mood: '想听点轻松的', limit: 4 }
const wang_ai_recommend = async (wang_req, wang_res) => {
  try {
    const wang_body = wang_req.body || {};
    const wang_mood = String(wang_body.mood || '').trim().slice(0, 50);
    const wang_limit = Math.min(6, Math.max(1, parseInt(wang_body.limit, 10) || 4));
    const wang_result = await wang_ai_service.wang_recommend(wang_mood, wang_limit);
    wang_res.json(
      wang_ok({
        mood: wang_mood,
        source: wang_result.source,
        text: wang_result.text,
        total: wang_result.list.length,
        list: wang_result.list,
      })
    );
  } catch (wang_error) {
    console.error('[ai/recommend]', wang_error);
    wang_res.json(wang_fail('AI 推荐失败，请稍后再试'));
  }
};

module.exports = { wang_ai_recommend };
