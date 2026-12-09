/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：前台统一接口封装（fetch + token 注入 + 401 拦截）与通用工具函数
*/
(function (wang_global) {
  // 页面由 9306 后端托管时用相对路径；若通过 file:// 或其它端口预览，则直连 9306 后端
  var wang_api_base =
    location.protocol === 'file:' || (location.port && location.port !== '9306')
      ? 'http://localhost:9306/api'
      : '/api';
  var wang_token_key = 'wang_token';
  var wang_user_key = 'wang_user';
  var wang_queue_key = 'wang_play_queue';
  var wang_current_key = 'wang_current_song';
  var wang_history_key = 'wang_play_history';

  // ===== 登录态 =====
  function wang_get_token() {
    return localStorage.getItem(wang_token_key) || '';
  }

  function wang_get_user() {
    try {
      return JSON.parse(localStorage.getItem(wang_user_key) || 'null');
    } catch (wang_error) {
      return null;
    }
  }

  function wang_set_auth(wang_token, wang_user) {
    localStorage.setItem(wang_token_key, wang_token || '');
    localStorage.setItem(wang_user_key, JSON.stringify(wang_user || null));
  }

  function wang_clear_auth() {
    localStorage.removeItem(wang_token_key);
    localStorage.removeItem(wang_user_key);
  }

  function wang_is_login() {
    return !!wang_get_token();
  }

  // ===== 请求封装 =====
  async function wang_request(wang_path, wang_options) {
    var wang_opts = wang_options || {};
    var wang_headers = Object.assign({}, wang_opts.headers || {});
    if (wang_opts.body !== undefined) {
      wang_headers['Content-Type'] = 'application/json';
    }
    var wang_token = wang_get_token();
    if (wang_token) {
      wang_headers['Authorization'] = 'Bearer ' + wang_token;
    }

    var wang_response;
    try {
      wang_response = await fetch(wang_api_base + wang_path, {
        method: wang_opts.method || 'GET',
        headers: wang_headers,
        body: wang_opts.body !== undefined ? JSON.stringify(wang_opts.body) : undefined,
      });
    } catch (wang_error) {
      console.error('[wang_api] 网络异常：', wang_path, wang_error);
      return { code: -1, msg: '网络异常，请确认后端服务已启动（端口 9306）', data: {} };
    }

    var wang_json;
    try {
      wang_json = await wang_response.json();
    } catch (wang_error) {
      console.error('[wang_api] 响应解析失败：', wang_path, wang_error);
      return { code: -1, msg: '接口响应格式异常', data: {} };
    }

    console.log('[wang_api]', (wang_opts.method || 'GET') + ' ' + wang_api_base + wang_path, wang_json);

    if (wang_json.code === 401 && wang_opts.redirect401 !== false) {
      wang_clear_auth();
      var wang_page = location.pathname.split('/').pop() || 'index.html';
      if (wang_page !== 'login.html' && wang_page !== 'register.html') {
        var wang_redirect = location.pathname.split('/').pop() + location.search;
        wang_toast('登录已过期，请重新登录');
        setTimeout(function () {
          location.href = 'login.html?redirect=' + encodeURIComponent(wang_redirect);
        }, 600);
      }
    }
    return wang_json;
  }

  // ===== 格式化工具 =====
  function wang_format_count(wang_num) {
    var wang_value = Number(wang_num) || 0;
    if (wang_value >= 100000000) {
      return (wang_value / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    }
    if (wang_value >= 10000) {
      return (wang_value / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    }
    return String(wang_value);
  }

  function wang_format_duration(wang_seconds) {
    var wang_total = Math.max(0, Math.floor(Number(wang_seconds) || 0));
    var wang_minute = Math.floor(wang_total / 60);
    var wang_second = wang_total % 60;
    return (wang_minute < 10 ? '0' : '') + wang_minute + ':' + (wang_second < 10 ? '0' : '') + wang_second;
  }

  function wang_format_time(wang_time) {
    var wang_text = String(wang_time || '');
    var wang_match = wang_text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (wang_match) {
      return wang_match[2] + '-' + wang_match[3] + ' ' + wang_match[4] + ':' + wang_match[5];
    }
    return wang_text;
  }

  function wang_escape(wang_text) {
    return String(wang_text === undefined || wang_text === null ? '' : wang_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function wang_qs(wang_name) {
    var wang_params = new URLSearchParams(location.search);
    return wang_params.get(wang_name) || '';
  }

  // ===== Toast =====
  var wang_toast_timer = null;
  function wang_toast(wang_message) {
    var wang_box = document.getElementById('wang_global_toast');
    if (!wang_box) {
      wang_box = document.createElement('div');
      wang_box.id = 'wang_global_toast';
      wang_box.className = 'wang_toast';
      document.body.appendChild(wang_box);
    }
    wang_box.textContent = wang_message;
    wang_box.classList.add('wang_toast_show');
    if (wang_toast_timer) {
      clearTimeout(wang_toast_timer);
    }
    wang_toast_timer = setTimeout(function () {
      wang_box.classList.remove('wang_toast_show');
    }, 1800);
  }

  // ===== 播放队列 / 最近播放（localStorage） =====
  function wang_set_queue(wang_list) {
    localStorage.setItem(wang_queue_key, JSON.stringify((wang_list || []).slice(0, 100)));
  }

  function wang_get_queue() {
    try {
      return JSON.parse(localStorage.getItem(wang_queue_key) || '[]');
    } catch (wang_error) {
      return [];
    }
  }

  function wang_set_current_song(wang_song) {
    if (!wang_song) return;
    localStorage.setItem(wang_current_key, JSON.stringify(wang_song));
  }

  // 清除当前播放（关闭迷你播放条时使用）
  function wang_clear_current_song() {
    localStorage.removeItem(wang_current_key);
  }

  function wang_get_current_song() {
    try {
      return JSON.parse(localStorage.getItem(wang_current_key) || 'null');
    } catch (wang_error) {
      return null;
    }
  }

  function wang_push_history(wang_song) {
    if (!wang_song || !wang_song.id) return;
    var wang_list = wang_get_history().filter(function (wang_item) {
      return wang_item.id !== wang_song.id;
    });
    wang_list.unshift({
      id: wang_song.id,
      title: wang_song.title,
      singer: wang_song.singer,
      cover: wang_song.cover,
      playlist_id: wang_song.playlist_id,
    });
    localStorage.setItem(wang_history_key, JSON.stringify(wang_list.slice(0, 20)));
  }

  function wang_get_history() {
    try {
      return JSON.parse(localStorage.getItem(wang_history_key) || '[]');
    } catch (wang_error) {
      return [];
    }
  }

  function wang_require_login(wang_redirect) {
    if (wang_is_login()) return true;
    var wang_back = wang_redirect || location.pathname.split('/').pop() + location.search;
    location.href = 'login.html?redirect=' + encodeURIComponent(wang_back);
    return false;
  }

  wang_global.wang_request = wang_request;
  wang_global.wang_get_token = wang_get_token;
  wang_global.wang_get_user = wang_get_user;
  wang_global.wang_set_auth = wang_set_auth;
  wang_global.wang_clear_auth = wang_clear_auth;
  wang_global.wang_is_login = wang_is_login;
  wang_global.wang_format_count = wang_format_count;
  wang_global.wang_format_duration = wang_format_duration;
  wang_global.wang_format_time = wang_format_time;
  wang_global.wang_escape = wang_escape;
  wang_global.wang_qs = wang_qs;
  wang_global.wang_toast = wang_toast;
  wang_global.wang_set_queue = wang_set_queue;
  wang_global.wang_get_queue = wang_get_queue;
  wang_global.wang_set_current_song = wang_set_current_song;
  wang_global.wang_clear_current_song = wang_clear_current_song;
  wang_global.wang_get_current_song = wang_get_current_song;
  wang_global.wang_push_history = wang_push_history;
  wang_global.wang_get_history = wang_get_history;
  wang_global.wang_require_login = wang_require_login;
})(window);
