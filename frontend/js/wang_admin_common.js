/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端公共脚本（管理员鉴权、请求封装、布局初始化、分页、模态框、封面资源）
*/
(function (wang_global) {
  // 页面由 9306 后端托管时用相对路径；若通过 file:// 或其它端口预览，则直连 9306 后端
  var wang_admin_base =
    location.protocol === 'file:' || (location.port && location.port !== '9306')
      ? 'http://localhost:9306/api/admin'
      : '/api/admin';

  // ===== 管理端请求封装 =====
  async function wang_admin_request(wang_path, wang_options) {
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
      wang_response = await fetch(wang_admin_base + wang_path, {
        method: wang_opts.method || 'GET',
        headers: wang_headers,
        body: wang_opts.body !== undefined ? JSON.stringify(wang_opts.body) : undefined,
      });
    } catch (wang_error) {
      console.error('[wang_admin_api] 网络异常：', wang_path, wang_error);
      return { code: -1, msg: '网络异常，请确认后端服务已启动（端口 9306）', data: {} };
    }

    var wang_json;
    try {
      wang_json = await wang_response.json();
    } catch (wang_error) {
      console.error('[wang_admin_api] 响应解析失败：', wang_path, wang_error);
      return { code: -1, msg: '接口响应格式异常', data: {} };
    }

    console.log(
      '[wang_admin_api]',
      (wang_opts.method || 'GET') + ' ' + wang_admin_base + wang_path,
      wang_json
    );

    var wang_page = location.pathname.split('/').pop() || 'login.html';
    if (wang_json.code === 401 && wang_page !== 'login.html') {
      wang_clear_auth();
      wang_toast('登录已过期，请重新登录');
      setTimeout(function () {
        location.replace('login.html');
      }, 600);
    }
    if (wang_json.code === 403) {
      wang_toast(wang_json.msg || '仅管理员可访问');
    }
    return wang_json;
  }

  // ===== 管理员守卫 =====
  function wang_admin_guard() {
    var wang_page = location.pathname.split('/').pop() || 'login.html';
    if (wang_page === 'login.html') return true;
    var wang_token = wang_get_token();
    var wang_user = wang_get_user();
    if (!wang_token || !wang_user) {
      location.replace('login.html');
      return false;
    }
    if (wang_user.role !== 'admin') {
      wang_toast('仅管理员可访问管理后台');
      setTimeout(function () {
        location.replace('../profile.html');
      }, 900);
      return false;
    }
    return true;
  }

  // ===== 布局初始化 =====
  function wang_admin_init(wang_page_key) {
    if (!wang_admin_guard()) return false;
    document.querySelectorAll('.wang_admin_nav_item').forEach(function (wang_item) {
      var wang_active = wang_item.getAttribute('data-page') === wang_page_key;
      wang_item.classList.toggle('wang_admin_nav_item_active', wang_active);
    });
    var wang_user = wang_get_user() || {};
    document.querySelectorAll('[data-admin-name]').forEach(function (wang_el) {
      wang_el.textContent = wang_user.nickname || wang_user.username || '管理员';
    });
    document.querySelectorAll('[data-admin-logout]').forEach(function (wang_btn) {
      wang_btn.addEventListener('click', function () {
        wang_clear_auth();
        location.replace('login.html');
      });
    });
    return true;
  }

  // ===== 封面资源 =====
  var wang_admin_covers = [
    { value: 'images/wang_cover_chinese_pop.jpg', label: '华语流行封面' },
    { value: 'images/wang_cover_night_healing.jpg', label: '深夜治愈封面' },
    { value: 'images/wang_cover_classical.jpg', label: '古典音乐封面' },
    { value: 'images/wang_cover_electronic_live.jpg', label: '电子现场封面' },
    { value: 'images/wang_cover_folk.jpg', label: '民谣封面' },
    { value: 'images/wang_cover_light_music.jpg', label: '轻音乐封面' },
    { value: 'images/wang_banner_music_stage.jpg', label: '演出现场横幅' },
  ];

  function wang_admin_cover(wang_path) {
    var wang_value = String(wang_path || '');
    if (!wang_value) return '../images/wang_cover_chinese_pop.jpg';
    if (/^https?:/i.test(wang_value) || wang_value.indexOf('../') === 0) return wang_value;
    return '../' + wang_value.replace(/^\.?\//, '');
  }

  function wang_admin_cover_options(wang_selected) {
    return wang_admin_covers
      .map(function (wang_item) {
        return (
          '<option value="' +
          wang_item.value +
          '"' +
          (wang_item.value === wang_selected ? ' selected' : '') +
          '>' +
          wang_item.label +
          '</option>'
        );
      })
      .join('');
  }

  // ===== 分页 =====
  function wang_admin_render_pager(wang_box, wang_page, wang_size, wang_total, wang_on_change) {
    if (!wang_box) return;
    var wang_pages = Math.max(1, Math.ceil(wang_total / wang_size));
    wang_box.innerHTML =
      '<button type="button" data-page="' +
      (wang_page - 1) +
      '"' +
      (wang_page <= 1 ? ' disabled' : '') +
      '>上一页</button>' +
      '<span>' +
      wang_page +
      ' / ' +
      wang_pages +
      ' 页 · 共 ' +
      wang_total +
      ' 条</span>' +
      '<button type="button" data-page="' +
      (wang_page + 1) +
      '"' +
      (wang_page >= wang_pages ? ' disabled' : '') +
      '>下一页</button>';
    wang_box.querySelectorAll('button[data-page]').forEach(function (wang_btn) {
      wang_btn.addEventListener('click', function () {
        var wang_target = Number(wang_btn.getAttribute('data-page'));
        if (wang_target >= 1 && wang_target <= wang_pages) {
          wang_on_change(wang_target);
        }
      });
    });
  }

  // ===== 模态框 =====
  function wang_admin_open_modal(wang_id) {
    var wang_el = document.getElementById(wang_id);
    if (wang_el) wang_el.classList.add('wang_admin_modal_show');
  }

  function wang_admin_close_modal(wang_id) {
    var wang_el = document.getElementById(wang_id);
    if (wang_el) wang_el.classList.remove('wang_admin_modal_show');
  }

  function wang_admin_bind_modal(wang_id) {
    var wang_el = document.getElementById(wang_id);
    if (!wang_el) return;
    wang_el.querySelectorAll('[data-close]').forEach(function (wang_btn) {
      wang_btn.addEventListener('click', function () {
        wang_admin_close_modal(wang_id);
      });
    });
    wang_el.addEventListener('click', function (wang_event) {
      if (wang_event.target === wang_el) {
        wang_admin_close_modal(wang_id);
      }
    });
    document.addEventListener('keydown', function (wang_event) {
      if (wang_event.key === 'Escape') {
        wang_admin_close_modal(wang_id);
      }
    });
  }

  wang_global.wang_admin_request = wang_admin_request;
  wang_global.wang_admin_guard = wang_admin_guard;
  wang_global.wang_admin_init = wang_admin_init;
  wang_global.wang_admin_cover = wang_admin_cover;
  wang_global.wang_admin_cover_options = wang_admin_cover_options;
  wang_global.wang_admin_render_pager = wang_admin_render_pager;
  wang_global.wang_admin_open_modal = wang_admin_open_modal;
  wang_global.wang_admin_close_modal = wang_admin_close_modal;
  wang_global.wang_admin_bind_modal = wang_admin_bind_modal;
})(window);
