/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：「我的」页面脚本（登录态渲染、我的收藏、最近播放、清除缓存、管理后台入口）
*/
(function () {
  var wang_guest = document.getElementById('wang_profile_guest');
  var wang_user_box = document.getElementById('wang_profile_user');
  var wang_avatar = document.getElementById('wang_profile_avatar');
  var wang_nickname = document.getElementById('wang_profile_nickname');
  var wang_username = document.getElementById('wang_profile_username');
  var wang_fav_box = document.getElementById('wang_profile_favorites');
  var wang_fav_empty = document.getElementById('wang_profile_fav_empty');
  var wang_fav_count = document.getElementById('wang_profile_fav_count');
  var wang_history_box = document.getElementById('wang_profile_history');
  var wang_history_empty = document.getElementById('wang_profile_history_empty');
  var wang_history_total = document.getElementById('wang_profile_history_total');
  var wang_play_count = document.getElementById('wang_profile_play_count');

  function wang_render_user(wang_user) {
    wang_guest.hidden = true;
    wang_user_box.hidden = false;
    var wang_name = wang_user.nickname || wang_user.username || '音乐用户';
    wang_avatar.textContent = String(wang_name).slice(0, 1);
    wang_nickname.textContent = wang_name;
    wang_username.textContent = '@' + (wang_user.username || '') + (wang_user.role === 'admin' ? ' · 管理员' : '');
  }

  function wang_render_guest() {
    wang_guest.hidden = false;
    wang_user_box.hidden = true;
  }

  function wang_render_history() {
    var wang_list = wang_get_history();
    wang_play_count.textContent = String(wang_list.length);
    wang_history_total.textContent = wang_list.length ? '共 ' + wang_list.length + ' 首' : '';
    if (!wang_list.length) {
      wang_history_box.innerHTML = '';
      wang_history_empty.hidden = false;
      return;
    }
    wang_history_empty.hidden = true;
    wang_history_box.innerHTML = wang_list
      .map(function (wang_song) {
        return (
          '<a class="wang_hcard" href="player.html?id=' +
          wang_song.id +
          '">' +
          '<img class="wang_hcard_cover" src="' +
          wang_escape(wang_song.cover || 'images/wang_cover_chinese_pop.jpg') +
          '" alt="' +
          wang_escape(wang_song.title) +
          '" loading="lazy">' +
          '<p class="wang_hcard_title">' +
          wang_escape(wang_song.title) +
          '</p>' +
          '</a>'
        );
      })
      .join('');
  }

  async function wang_load_favorites() {
    var wang_res = await wang_request('/favorite/list', { redirect401: false });
    if (wang_res.code !== 0) {
      wang_clear_auth();
      wang_render_guest();
      return;
    }
    var wang_list = wang_res.data.list || [];
    wang_fav_count.textContent = String(wang_res.data.total || wang_list.length);
    if (!wang_list.length) {
      wang_fav_box.innerHTML = '';
      wang_fav_empty.hidden = false;
      return;
    }
    wang_fav_empty.hidden = true;
    wang_fav_box.innerHTML = wang_list
      .map(function (wang_item) {
        return (
          '<a class="wang_hcard" href="playlist-detail.html?id=' +
          wang_item.id +
          '">' +
          '<img class="wang_hcard_cover" src="' +
          wang_escape(wang_item.cover || 'images/wang_cover_chinese_pop.jpg') +
          '" alt="' +
          wang_escape(wang_item.title) +
          '" loading="lazy">' +
          '<p class="wang_hcard_title">' +
          wang_escape(wang_item.title) +
          '</p>' +
          '</a>'
        );
      })
      .join('');
  }

  async function wang_init_user() {
    if (!wang_is_login()) {
      wang_render_guest();
      wang_empty_favorite();
      return;
    }
    var wang_res = await wang_request('/user/info', { redirect401: false });
    if (wang_res.code !== 0) {
      if (wang_res.code === 401) wang_clear_auth();
      wang_render_guest();
      wang_empty_favorite();
      return;
    }
    wang_render_user(wang_res.data.user);
    wang_load_favorites();
  }

  function wang_empty_favorite() {
    wang_fav_box.innerHTML = '';
    wang_fav_empty.hidden = false;
    wang_fav_count.textContent = '0';
  }

  document.getElementById('wang_profile_logout').addEventListener('click', function () {
    wang_clear_auth();
    wang_toast('已退出登录');
    setTimeout(function () {
      location.reload();
    }, 600);
  });

  document.getElementById('wang_setting_admin').addEventListener('click', function () {
    if (!wang_get_token()) {
      location.href = 'login.html?redirect=' + encodeURIComponent('admin/index.html');
      return;
    }
    var wang_user = wang_get_user();
    if (!wang_user || wang_user.role !== 'admin') {
      wang_toast('仅管理员可进入管理后台');
      return;
    }
    location.href = 'admin/index.html';
  });

  document.getElementById('wang_setting_account').addEventListener('click', function () {
    wang_toast('账号与安全功能开发中');
  });

  var wang_notify_switch = document.getElementById('wang_switch_notify');
  function wang_render_notify() {
    var wang_on = localStorage.getItem('wang_notify') !== '0';
    wang_notify_switch.classList.toggle('wang_switch_on', wang_on);
  }
  document.getElementById('wang_setting_notify').addEventListener('click', function () {
    var wang_next = localStorage.getItem('wang_notify') === '0' ? '1' : '0';
    localStorage.setItem('wang_notify', wang_next);
    wang_render_notify();
    wang_toast(wang_next === '1' ? '已开启消息通知' : '已关闭消息通知');
  });

  document.getElementById('wang_setting_clear').addEventListener('click', function () {
    localStorage.removeItem('wang_search_history');
    localStorage.removeItem('wang_play_history');
    localStorage.removeItem('wang_current_song');
    localStorage.removeItem('wang_play_queue');
    wang_render_history();
    wang_play_count.textContent = '0';
    wang_toast('缓存已清除');
  });

  wang_render_notify();
  wang_render_history();
  wang_init_user();
})();
