/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：AI 歌单推荐服务（调用大模型生成推荐语与歌单 id，失败或未配置时按标签/热度降级）
*/
const http = require('http');
const https = require('https');
const wang_ai_model = require('../models/wang_ai_model');

// 环境变量中的模型配置（密钥只存在于 backend/.env，不进入前端）
const wang_get_config = () => ({
  key: String(process.env.AI_API_KEY || '').trim(),
  baseUrl: String(process.env.AI_BASE_URL || 'https://api.deepseek.com/v1').trim().replace(/\/+$/, ''),
  model: String(process.env.AI_MODEL || 'deepseek-chat').trim(),
  timeout: Math.min(20000, Math.max(3000, parseInt(process.env.AI_TIMEOUT, 10) || 8000)),
});

// 拆分关键词（中文按标点/空格切分，便于与歌单标签做匹配）
const wang_split_words = (wang_text) =>
  String(wang_text || '')
    .toLowerCase()
    .split(/[\s,，、。;；/|·]+/)
    .map((wang_word) => wang_word.trim())
    .filter(Boolean);

// 本地规则打分：标签/标题命中关键词加分，播放量作为次级权重
const wang_rule_recommend = (wang_candidates, wang_mood, wang_limit) => {
  const wang_words = wang_split_words(wang_mood);
  const wang_mood_text = String(wang_mood || '').toLowerCase();
  const wang_scored = wang_candidates.map((wang_item, wang_index) => {
    const wang_title = String(wang_item.title || '').toLowerCase();
    const wang_tags = String(wang_item.tags || '').toLowerCase();
    const wang_desc = String(wang_item.description || '').toLowerCase();
    const wang_category = String(wang_item.category_name || '').toLowerCase();
    let wang_score = 0;
    if (wang_words.length) {
      wang_words.forEach((wang_word) => {
        if (wang_tags.indexOf(wang_word) !== -1) wang_score += 15;
        if (wang_title.indexOf(wang_word) !== -1) wang_score += 12;
        if (wang_category.indexOf(wang_word) !== -1) wang_score += 8;
        if (wang_desc.indexOf(wang_word) !== -1) wang_score += 2;
      });
      // 反向匹配：用户描述里包含歌单标签（如「运动燃脂」命中标签「运动」）
      wang_tags.split(/[\s,，、;；/|]+/).forEach((wang_tag) => {
        if (wang_tag.length >= 2 && wang_mood_text.indexOf(wang_tag) !== -1) wang_score += 15;
      });
      if (wang_category.length >= 2 && wang_mood_text.indexOf(wang_category) !== -1) wang_score += 10;
    }
    // 播放量归一化后作为兜底权重，保证结果不会过于随机
    wang_score += Number(wang_item.play_count || 0) / 100000;
    return { wang_item, wang_index, wang_score };
  });

  wang_scored.sort((wang_a, wang_b) => {
    if (wang_b.wang_score !== wang_a.wang_score) return wang_b.wang_score - wang_a.wang_score;
    return wang_a.wang_index - wang_b.wang_index;
  });

  const wang_list = wang_scored.slice(0, wang_limit).map((wang_row) => wang_row.wang_item);
  const wang_text = wang_mood
    ? '根据你此刻「' + wang_mood + '」的状态，为你挑了 ' + wang_list.length + ' 张歌单，先从第一张听起吧。'
    : '为你精选了 ' + wang_list.length + ' 张高热度歌单，点开任意一张开始今天的聆听。';
  return { source: 'rule', text: wang_text, list: wang_list };
};

// 通用 JSON POST（使用 Node 内置 http/https，避免额外依赖）
const wang_post_json = (wang_url, wang_headers, wang_body, wang_timeout) =>
  new Promise((resolve, reject) => {
    const wang_target = new URL(wang_url);
    const wang_client = wang_target.protocol === 'http:' ? http : https;
    const wang_payload = JSON.stringify(wang_body);
    const wang_req = wang_client.request(
      {
        hostname: wang_target.hostname,
        port: wang_target.port || (wang_target.protocol === 'http:' ? 80 : 443),
        path: wang_target.pathname + wang_target.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(wang_payload),
          ...wang_headers,
        },
      },
      (wang_res) => {
        let wang_raw = '';
        wang_res.setEncoding('utf8');
        wang_res.on('data', (wang_chunk) => {
          wang_raw += wang_chunk;
        });
        wang_res.on('end', () => {
          if (wang_res.statusCode < 200 || wang_res.statusCode >= 300) {
            reject(new Error('大模型接口返回状态码 ' + wang_res.statusCode));
            return;
          }
          try {
            resolve(JSON.parse(wang_raw));
          } catch (wang_error) {
            reject(new Error('大模型返回内容不是合法 JSON'));
          }
        });
      }
    );
    wang_req.setTimeout(wang_timeout, () => {
      wang_req.destroy(new Error('大模型请求超时'));
    });
    wang_req.on('error', reject);
    wang_req.write(wang_payload);
    wang_req.end();
  });

// 从模型回复中提取 JSON（兼容 ```json 包裹或前后多余说明）
const wang_extract_json = (wang_text) => {
  const wang_match = String(wang_text || '').match(/\{[\s\S]*\}/);
  if (!wang_match) return null;
  try {
    return JSON.parse(wang_match[0]);
  } catch (wang_error) {
    return null;
  }
};

// 调用大模型：返回 { text, ids } 或抛出异常
const wang_call_llm = async (wang_candidates, wang_mood, wang_limit) => {
  const wang_config = wang_get_config();
  const wang_brief = wang_candidates.map((wang_item) => ({
    id: wang_item.id,
    title: wang_item.title,
    category: wang_item.category_name || '',
    tags: wang_item.tags || '',
    description: String(wang_item.description || '').slice(0, 60),
    play_count: wang_item.play_count,
  }));

  const wang_system =
    '你是网易云音乐的歌单推荐助手。只能从候选歌单中选择，禁止编造 id。' +
    '请只输出 JSON，格式：{"text":"不超过60字的推荐语","ids":[歌单id数组]}，不要输出其它内容。';
  const wang_user =
    '用户此刻的心情或需求：' + (wang_mood || '没有特别说明，请推荐热门歌单') + '\n' +
    '需要推荐 ' + wang_limit + ' 张歌单。\n候选歌单：' + JSON.stringify(wang_brief);

  const wang_data = await wang_post_json(
    wang_config.baseUrl + '/chat/completions',
    { Authorization: 'Bearer ' + wang_config.key },
    {
      model: wang_config.model,
      temperature: 0.5,
      messages: [
        { role: 'system', content: wang_system },
        { role: 'user', content: wang_user },
      ],
    },
    wang_config.timeout
  );

  const wang_content =
    wang_data && wang_data.choices && wang_data.choices[0] && wang_data.choices[0].message
      ? wang_data.choices[0].message.content
      : '';
  const wang_parsed = wang_extract_json(wang_content);
  if (!wang_parsed) throw new Error('大模型回复无法解析为 JSON');
  return { text: String(wang_parsed.text || '').trim(), ids: wang_parsed.ids || [] };
};

// AI 歌单推荐主入口
const wang_recommend = async (wang_mood, wang_limit) => {
  const wang_candidates = await wang_ai_model.wang_get_recommend_candidates(30);
  if (!wang_candidates.length) {
    return { source: 'rule', text: '暂无可推荐的歌单，请稍后再试。', list: [] };
  }

  const wang_config = wang_get_config();
  if (!wang_config.key) {
    console.log('[ai/recommend] 未配置 AI_API_KEY，使用本地规则推荐');
    return wang_rule_recommend(wang_candidates, wang_mood, wang_limit);
  }

  try {
    const wang_result = await wang_call_llm(wang_candidates, wang_mood, wang_limit);
    const wang_map = new Map(wang_candidates.map((wang_item) => [Number(wang_item.id), wang_item]));
    const wang_list = [];
    (wang_result.ids || []).forEach((wang_id) => {
      const wang_item = wang_map.get(Number(wang_id));
      if (wang_item && !wang_list.some((wang_row) => Number(wang_row.id) === Number(wang_id))) {
        wang_list.push(wang_item);
      }
    });
    if (!wang_list.length) throw new Error('大模型未返回有效歌单 id');
    console.log('[ai/recommend] 大模型推荐成功，歌单 id：' + wang_list.map((wang_item) => wang_item.id).join(','));
    return {
      source: 'ai',
      text: wang_result.text || '根据你的心情为你挑了几张歌单，希望你喜欢。',
      list: wang_list.slice(0, wang_limit),
    };
  } catch (wang_error) {
    console.warn('[ai/recommend] 大模型调用失败，降级为本地推荐：' + wang_error.message);
    return wang_rule_recommend(wang_candidates, wang_mood, wang_limit);
  }
};

module.exports = { wang_recommend };
