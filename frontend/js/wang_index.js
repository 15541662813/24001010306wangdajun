/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：发现页脚本（轮播自动播放 + 触摸滑动、分类金刚区、推荐歌单、最新音乐）
*/
(function () {
  var wang_banner_index = 0;
  var wang_banner_total = 0;
  var wang_banner_timer = null;
  var wang_song_list = [];

  var wang_track = document.getElementById('wang_banner_track');
  var wang_dots = document.getElementById('wang_banner_dots');
  var wang_quick = document.getElementById('wang_quick');
  var wang_playlist_box = document.getElementById('wang_index_playlists');
  var wang_song_box = document.getElementById('wang_index_songs');

  // ===== 轮播 =====
  function wang_slide_to(wang_index) {
    if (!wang_banner_total) return;
    wang_banner_index = (wang_index + wang_banner_total) % wang_banner_total;
    wang_track.style.transform = 'translateX(-' + wang_banner_index * 100 + '%)';
    Array.prototype.forEach.call(wang_dots.children, function (wang_dot, wang_i) {
      wang_dot.classList.toggle('wang_banner_dot_active', wang_i === wang_banner_index);
    });
  }

  function wang_start_autoplay() {
    if (wang_banner_timer) clearInterval(wang_banner_timer);
    if (wang_banner_total <= 1) return;
    wang_banner_timer = setInterval(function () {
      wang_slide_to(wang_banner_index + 1);
    }, 4000);
  }

  function wang_render_banners(wang_list) {
    if (!wang_list || !wang_list.length) {
      wang_track.innerHTML = '';
      return;
    }
    wang_banner_total = wang_list.length;
    wang_track.innerHTML = wang_list
      .map(function (wang_item) {
        var wang_link = wang_item.link || 'index.html';
        return (
          '<a class="wang_banner_slide" href="' +
          wang_escape(wang_link) +
          '">' +
          '<img src="' +
          wang_escape(wang_item.image) +
          '" alt="' +
          wang_escape(wang_item.title) +
          '">' +
          '<span class="wang_banner_title">' +
          wang_escape(wang_item.title) +
          '</span>' +
          '</a>'
        );
      })
      .join('');
    wang_dots.innerHTML = wang_list
      .map(function (wang_item, wang_i) {
        return '<span class="wang_banner_dot' + (wang_i === 0 ? ' wang_banner_dot_active' : '') + '"></span>';
      })
      .join('');
    Array.prototype.forEach.call(wang_dots.children, function (wang_dot, wang_i) {
      wang_dot.addEventListener('click', function () {
        wang_slide_to(wang_i);
        wang_start_autoplay();
      });
    });
    wang_slide_to(0);
    wang_start_autoplay();

    // 触摸滑动
    var wang_start_x = 0;
    wang_track.addEventListener(
      'touchstart',
      function (wang_event) {
        wang_start_x = wang_event.touches[0].clientX;
        if (wang_banner_timer) clearInterval(wang_banner_timer);
      },
      { passive: true }
    );
    wang_track.addEventListener(
      'touchend',
      function (wang_event) {
        var wang_end_x = wang_event.changedTouches[0].clientX;
        var wang_diff = wang_end_x - wang_start_x;
        if (Math.abs(wang_diff) > 36) {
          wang_slide_to(wang_banner_index + (wang_diff < 0 ? 1 : -1));
        }
        wang_start_autoplay();
      },
      { passive: true }
    );
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (wang_banner_timer) clearInterval(wang_banner_timer);
      } else {
        wang_start_autoplay();
      }
    });
  }

  // ===== 金刚区 =====
  function wang_render_quick(wang_list) {
    var wang_icons = [
      'wang_icon-album',
      'wang_icon-headphones',
      'wang_icon-star',
      'wang_icon-volume',
      'wang_icon-list',
      'wang_icon-heart',
      'wang_icon-play',
      'wang_icon-comment',
    ];
    wang_quick.innerHTML = wang_list
      .map(function (wang_item, wang_i) {
        return (
          '<a class="wang_quick_item" href="playlist.html?categoryId=' +
          wang_item.id +
          '">' +
          '<span class="wang_quick_icon"><i class="wang_icon ' +
          wang_icons[wang_i % wang_icons.length] +
          '"></i></span>' +
          '<span class="wang_quick_label">' +
          wang_escape(wang_item.name) +
          '</span>' +
          '</a>'
        );
      })
      .join('');
  }

  // ===== 推荐歌单 =====
  function wang_render_playlists(wang_list) {
    if (!wang_list || !wang_list.length) {
      wang_playlist_box.innerHTML = '<div class="wang_empty">暂无推荐歌单</div>';
      return;
    }
    wang_playlist_box.innerHTML = wang_list.map(wang_playlist_card_html).join('');
  }

  // ===== 最新音乐 =====
  function wang_render_songs(wang_list) {
    wang_song_list = wang_list || [];
    if (!wang_song_list.length) {
      wang_song_box.innerHTML = '<div class="wang_empty_small">暂无最新音乐</div>';
      return;
    }
    wang_song_box.innerHTML = wang_song_list.map(wang_song_row_html).join('');
  }

  function wang_play_song(wang_song) {
    if (!wang_song) return;
    wang_set_queue(wang_song_list);
    wang_set_current_song(wang_song);
    wang_push_history(wang_song);
    location.href = 'player.html?id=' + wang_song.id;
  }

  wang_song_box.addEventListener('click', function (wang_event) {
    var wang_row = wang_event.target.closest('.wang_song_row');
    if (!wang_row) return;
    var wang_id = Number(wang_row.getAttribute('data-song-id'));
    var wang_song = wang_song_list.find(function (wang_item) {
      return Number(wang_item.id) === wang_id;
    });
    wang_play_song(wang_song);
  });

  // ===== 初始化 =====
  async function wang_init() {
    const [wang_banner_res, wang_category_res, wang_playlist_res, wang_song_res] = await Promise.all([
      wang_request('/banner/list'),
      wang_request('/category/list'),
      wang_request('/playlist/list?page=1&size=6'),
      wang_request('/song/latest?limit=8'),
    ]);

    if (wang_banner_res.code === 0) {
      wang_render_banners(wang_banner_res.data.list);
    } else {
      wang_toast(wang_banner_res.msg);
    }

    if (wang_category_res.code === 0) {
      wang_render_quick(wang_category_res.data.list);
    }

    if (wang_playlist_res.code === 0) {
      wang_render_playlists(wang_playlist_res.data.list);
    }

    if (wang_song_res.code === 0) {
      wang_render_songs(wang_song_res.data.list);
    }
  }

  wang_init();
})();
