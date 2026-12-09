/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：发现页 AI 歌单推荐脚本（心情快捷标签、输入推荐、请求 /api/ai/recommend）
*/
(function () {
  var wang_input = document.getElementById('wang_ai_input');
  var wang_submit = document.getElementById('wang_ai_submit');
  var wang_chips = document.getElementById('wang_ai_chips');
  var wang_text = document.getElementById('wang_ai_text');
  var wang_source = document.getElementById('wang_ai_source');
  var wang_result = document.getElementById('wang_ai_result');
  var wang_busy = false;

  function wang_set_busy(wang_busy_flag) {
    wang_busy = wang_busy_flag;
    wang_submit.disabled = wang_busy_flag;
    wang_submit.innerHTML = wang_busy_flag
      ? '<i class="wang_icon wang_icon-star"></i>推荐中'
      : '<i class="wang_icon wang_icon-star"></i>推荐';
  }

  async function wang_recommend(wang_mood) {
    if (wang_busy) return;
    wang_set_busy(true);
    wang_text.textContent = 'AI 正在挑选歌单…';
    // 兜底超时：避免接口长时间无响应时按钮一直处于「推荐中」
    var wang_timeout = new Promise(function (resolve) {
      setTimeout(function () {
        resolve({ code: -1, msg: 'AI 推荐超时，请稍后重试', data: {} });
      }, 25000);
    });
    var wang_res = await Promise.race([
      wang_request('/ai/recommend', {
        method: 'POST',
        body: { mood: wang_mood, limit: 4 },
      }),
      wang_timeout,
    ]);
    wang_set_busy(false);

    if (wang_res.code !== 0) {
      wang_text.textContent = wang_res.msg;
      wang_toast(wang_res.msg);
      return;
    }

    console.log('[wang_ai] 推荐结果：', wang_res.data);
    wang_text.textContent = wang_res.data.text || '为你挑选了以下歌单';
    wang_source.textContent = wang_res.data.source === 'ai' ? '大模型生成' : '本地精选';
    var wang_list = wang_res.data.list || [];
    if (!wang_list.length) {
      wang_result.innerHTML = '<div class="wang_empty">暂无推荐歌单</div>';
      return;
    }
    wang_result.innerHTML = wang_list.map(wang_playlist_card_html).join('');
  }

  wang_submit.addEventListener('click', function () {
    wang_recommend(wang_input.value.trim());
  });

  wang_input.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Enter') {
      wang_event.preventDefault();
      wang_recommend(wang_input.value.trim());
    }
  });

  wang_chips.addEventListener('click', function (wang_event) {
    var wang_chip = wang_event.target.closest('.wang_ai_chip');
    if (!wang_chip) return;
    wang_input.value = wang_chip.getAttribute('data-mood') || '';
    wang_recommend(wang_input.value);
  });

  // 进入页面先给一版默认推荐，便于展示
  wang_recommend('');
})();
