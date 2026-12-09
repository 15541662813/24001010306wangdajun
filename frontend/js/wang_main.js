/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：前台公共脚本（Tab 高亮、吸顶阴影、回到顶部、迷你播放条、卡片模板）
*/
(function (wang_global) {
  var wang_page = location.pathname.split('/').pop() || 'index.html';
  var wang_tab_map = {
    'index.html': 'index',
    'playlist.html': 'index',
    'playlist-detail.html': 'index',
    'ranking.html': 'ranking',
    'search.html': 'search',
    'profile.html': 'profile',
    'about.html': 'profile',
  };

  // ===== 歌单卡片模板 =====
  function wang_playlist_card_html(wang_item) {
    var wang_cover = wang_item.cover || 'images/wang_cover_chinese_pop.jpg';
    var wang_meta = wang_item.category_name || '歌单';
    return (
      '<a class="wang_pl_card" href="playlist-detail.html?id=' +
      wang_item.id +
      '">' +
      '<div class="wang_pl_cover">' +
      '<img src="' +
      wang_escape(wang_cover) +
      '" alt="' +
      wang_escape(wang_item.title) +
      '" loading="lazy">' +
      '<span class="wang_pl_badge"><i class="wang_icon wang_icon-headphones"></i>' +
      wang_format_count(wang_item.play_count) +
      '</span>' +
      '</div>' +
      '<p class="wang_pl_title">' +
      wang_escape(wang_item.title) +
      '</p>' +
      '<p class="wang_pl_meta">' +
      wang_escape(wang_meta) +
      ' · ' +
      (wang_item.song_count || 0) +
      ' 首</p>' +
      '</a>'
    );
  }

  // ===== 歌曲行模板 =====
  function wang_song_row_html(wang_song, wang_index) {
    var wang_no = String(wang_index + 1);
    var wang_sub = wang_song.singer || '';
    if (wang_sub && wang_song.album) {
      wang_sub = wang_sub + ' · ' + wang_song.album;
    }
    return (
      '<div class="wang_song_row" data-song-id="' +
      wang_song.id +
      '">' +
      '<span class="wang_song_index">' +
      (wang_no.length < 2 ? '0' + wang_no : wang_no) +
      '</span>' +
      '<div class="wang_song_main">' +
      '<p class="wang_song_title">' +
      wang_escape(wang_song.title) +
      '</p>' +
      '<p class="wang_song_sub">' +
      wang_escape(wang_sub) +
      '</p>' +
      '</div>' +
      '<span class="wang_song_duration">' +
      wang_format_duration(wang_song.duration) +
      '</span>' +
      '<button class="wang_song_play" type="button" aria-label="播放"><i class="wang_icon wang_icon-play"></i></button>' +
      '</div>'
    );
  }

  // ===== Tab 高亮 =====
  function wang_init_tabbar() {
    var wang_active = wang_tab_map[wang_page];
    if (!wang_active) return;
    document.querySelectorAll('.wang_tabbar_item').forEach(function (wang_item) {
      if (wang_item.getAttribute('data-tab') === wang_active) {
        wang_item.classList.add('wang_tabbar_item_active');
      }
    });
  }

  // ===== 页头滚动阴影 =====
  function wang_init_header_shadow() {
    var wang_headers = document.querySelectorAll('.wang_header:not(.wang_header_ghost)');
    if (!wang_headers.length) return;
    function wang_update() {
      wang_headers.forEach(function (wang_header) {
        if (window.scrollY > 8) {
          wang_header.classList.add('wang_header_scrolled');
        } else {
          wang_header.classList.remove('wang_header_scrolled');
        }
      });
    }
    window.addEventListener('scroll', wang_update, { passive: true });
    wang_update();
  }

  // ===== 回到顶部 =====
  function wang_init_backtop() {
    if (wang_page === 'player.html' || wang_page === 'login.html' || wang_page === 'register.html') return;
    var wang_app = document.querySelector('.wang_app');
    if (!wang_app) return;
    var wang_btn = document.createElement('button');
    wang_btn.type = 'button';
    wang_btn.className = 'wang_backtop';
    wang_btn.setAttribute('aria-label', '回到顶部');
    wang_btn.innerHTML = '<i class="wang_icon wang_icon-next"></i>';
    wang_app.appendChild(wang_btn);

    wang_btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener(
      'scroll',
      function () {
        if (window.scrollY > 420) {
          wang_btn.classList.add('wang_backtop_show');
        } else {
          wang_btn.classList.remove('wang_backtop_show');
        }
      },
      { passive: true }
    );
  }

  // ===== 迷你播放条 =====
  function wang_init_mini_player() {
    if (wang_page === 'player.html' || wang_page === 'login.html' || wang_page === 'register.html') return;
    var wang_song = wang_get_current_song();
    if (!wang_song || !wang_song.id) return;
    var wang_app = document.querySelector('.wang_app');
    if (!wang_app) return;

    var wang_bar = document.createElement('div');
    wang_bar.className = 'wang_mini_player';
    wang_bar.innerHTML =
      '<a class="wang_mini_link" href="player.html?id=' +
      wang_song.id +
      '">' +
      '<img class="wang_mini_cover" src="' +
      wang_escape(wang_song.cover || 'images/wang_cover_chinese_pop.jpg') +
      '" alt="' +
      wang_escape(wang_song.title || '') +
      '">' +
      '<span class="wang_mini_info">' +
      '<span class="wang_mini_title">' +
      wang_escape(wang_song.title || '') +
      '</span>' +
      '<span class="wang_mini_singer">' +
      wang_escape(wang_song.singer || '') +
      '</span>' +
      '</span>' +
      '</a>' +
      '<button class="wang_mini_btn" type="button" aria-label="进入播放页"><i class="wang_icon wang_icon-play"></i></button>' +
      '<button class="wang_mini_close" type="button" aria-label="关闭播放条">&times;</button>';
    wang_app.appendChild(wang_bar);
    wang_app.classList.add('wang_app_has_mini');

    wang_bar.querySelector('.wang_mini_btn').addEventListener('click', function () {
      location.href = 'player.html?id=' + wang_song.id;
    });

    wang_bar.querySelector('.wang_mini_close').addEventListener('click', function () {
      wang_clear_current_song();
      wang_bar.remove();
      wang_app.classList.remove('wang_app_has_mini');
      wang_toast('已关闭播放条');
    });
  }

  // ===== 旧页面 Canvas 粒子（仅存在 #wang_canvas_bg 时启用） =====
  function wang_init_particles() {
    var wang_canvas = document.getElementById('wang_canvas_bg');
    if (!wang_canvas) return;
    var wang_ctx = wang_canvas.getContext('2d');
    var wang_particles = [];
    var wang_colors = ['#ffcccc', '#ec4141', '#f5b5b5', '#e57373', '#ffabab'];

    function wang_resize() {
      wang_canvas.width = window.innerWidth;
      wang_canvas.height = window.innerHeight;
      wang_particles = [];
      var wang_count = Math.floor((wang_canvas.width * wang_canvas.height) / 16000);
      for (var wang_i = 0; wang_i < wang_count; wang_i++) {
        wang_particles.push({
          wang_x: Math.random() * wang_canvas.width,
          wang_y: Math.random() * wang_canvas.height,
          wang_radius: 6 + Math.random() * 12,
          wang_speed_y: 0.3 + Math.random() * 0.7,
          wang_speed_x: (Math.random() - 0.5) * 0.4,
          wang_color: wang_colors[Math.floor(Math.random() * wang_colors.length)],
        });
      }
    }

    function wang_draw() {
      wang_ctx.clearRect(0, 0, wang_canvas.width, wang_canvas.height);
      wang_particles.forEach(function (wang_particle) {
        wang_ctx.beginPath();
        wang_ctx.arc(wang_particle.wang_x, wang_particle.wang_y, wang_particle.wang_radius, 0, Math.PI * 2);
        wang_ctx.fillStyle = wang_particle.wang_color;
        wang_ctx.globalAlpha = 0.18;
        wang_ctx.fill();
        wang_ctx.globalAlpha = 1;

        wang_particle.wang_y -= wang_particle.wang_speed_y;
        wang_particle.wang_x += wang_particle.wang_speed_x;
        if (wang_particle.wang_y + wang_particle.wang_radius < 0) {
          wang_particle.wang_y = wang_canvas.height + wang_particle.wang_radius;
          wang_particle.wang_x = Math.random() * wang_canvas.width;
        }
      });
      requestAnimationFrame(wang_draw);
    }

    window.addEventListener('resize', wang_resize);
    wang_resize();
    wang_draw();
  }

  function wang_init() {
    wang_init_tabbar();
    wang_init_header_shadow();
    wang_init_backtop();
    wang_init_mini_player();
    wang_init_particles();
    console.log('[wang] 当前页面：' + wang_page);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wang_init);
  } else {
    wang_init();
  }

  wang_global.wang_playlist_card_html = wang_playlist_card_html;
  wang_global.wang_song_row_html = wang_song_row_html;
})(window);
