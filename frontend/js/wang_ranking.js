/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：排行榜脚本（热歌榜 / 新歌榜切换、排名徽标、点击播放）
*/
(function () {
  var wang_all_songs = [];
  var wang_mode = 'hot';
  var wang_list_box = document.getElementById('wang_rank_list');
  var wang_tabs = document.getElementById('wang_rank_tabs');
  var wang_tip = document.getElementById('wang_rank_tip');

  function wang_sorted_songs() {
    var wang_list = wang_all_songs.slice();
    if (wang_mode === 'new') {
      wang_list.sort(function (wang_a, wang_b) {
        if (wang_a.created_at === wang_b.created_at) return wang_b.id - wang_a.id;
        return String(wang_b.created_at).localeCompare(String(wang_a.created_at));
      });
    } else {
      wang_list.sort(function (wang_a, wang_b) {
        if (Number(wang_a.play_count) === Number(wang_b.play_count)) return wang_b.id - wang_a.id;
        return Number(wang_b.play_count) - Number(wang_a.play_count);
      });
    }
    return wang_list;
  }

  function wang_render() {
    var wang_list = wang_sorted_songs();
    wang_tip.textContent =
      wang_mode === 'hot' ? '按播放量实时排序 · 每日更新' : '按上架时间排序 · 新歌抢先听';

    if (!wang_list.length) {
      wang_list_box.innerHTML = '<div class="wang_empty_small">榜单数据加载中…</div>';
      return;
    }

    wang_list_box.innerHTML = wang_list
      .map(function (wang_song, wang_index) {
        var wang_top = wang_index < 3 ? ' wang_rank_num_top' : '';
        return (
          '<div class="wang_rank_row" data-song-id="' +
          wang_song.id +
          '">' +
          '<span class="wang_rank_num' +
          wang_top +
          '">' +
          (wang_index + 1) +
          '</span>' +
          '<img class="wang_rank_cover" src="' +
          wang_escape(wang_song.cover || 'images/wang_cover_chinese_pop.jpg') +
          '" alt="' +
          wang_escape(wang_song.title) +
          '" loading="lazy">' +
          '<div class="wang_rank_main">' +
          '<p class="wang_rank_title">' +
          wang_escape(wang_song.title) +
          '</p>' +
          '<p class="wang_rank_sub">' +
          wang_escape(wang_song.singer || '') +
          ' · ' +
          wang_escape(wang_song.playlist_title || '未知歌单') +
          '</p>' +
          '</div>' +
          '<span class="wang_rank_play">' +
          wang_format_count(wang_song.play_count) +
          '</span>' +
          '</div>'
        );
      })
      .join('');
  }

  wang_tabs.addEventListener('click', function (wang_event) {
    var wang_btn = wang_event.target.closest('.wang_tab');
    if (!wang_btn) return;
    var wang_next_mode = wang_btn.getAttribute('data-mode');
    if (!wang_next_mode || wang_next_mode === wang_mode) return;
    wang_mode = wang_next_mode;
    Array.prototype.forEach.call(wang_tabs.children, function (wang_item) {
      wang_item.classList.toggle('wang_tab_active', wang_item.getAttribute('data-mode') === wang_mode);
    });
    wang_render();
  });

  wang_list_box.addEventListener('click', function (wang_event) {
    var wang_row = wang_event.target.closest('.wang_rank_row');
    if (!wang_row) return;
    var wang_id = Number(wang_row.getAttribute('data-song-id'));
    var wang_list = wang_sorted_songs();
    var wang_song = wang_list.find(function (wang_item) {
      return Number(wang_item.id) === wang_id;
    });
    if (!wang_song) return;
    wang_set_queue(wang_list);
    wang_set_current_song(wang_song);
    wang_push_history(wang_song);
    location.href = 'player.html?id=' + wang_song.id;
  });

  async function wang_init() {
    var wang_res = await wang_request('/song/latest?limit=50');
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    wang_all_songs = wang_res.data.list || [];
    wang_render();
  }

  wang_init();
})();
