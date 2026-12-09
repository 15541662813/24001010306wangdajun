/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端仪表盘脚本（统计卡、分类条形图、近 7 天新增歌曲 canvas 折线图）
*/
(function () {
  if (!wang_admin_init('index')) return;

  var wang_trend_data = null;
  var wang_resize_timer = null;

  function wang_render_totals(wang_total) {
    document.getElementById('wang_stat_user').textContent = wang_total.user_total;
    document.getElementById('wang_stat_playlist').textContent = wang_total.playlist_total;
    document.getElementById('wang_stat_song').textContent = wang_total.song_total;
    document.getElementById('wang_stat_comment').textContent = wang_total.comment_total;
  }

  function wang_render_category(wang_list) {
    var wang_box = document.getElementById('wang_chart_category');
    if (!wang_list || !wang_list.length) {
      wang_box.innerHTML = '<div class="wang_admin_empty">暂无分类数据</div>';
      return;
    }
    var wang_max = Math.max.apply(null, wang_list.map(function (wang_item) {
      return Number(wang_item.count) || 0;
    }).concat([1]));
    wang_box.innerHTML = wang_list
      .map(function (wang_item) {
        var wang_pct = Math.round(((Number(wang_item.count) || 0) / wang_max) * 100);
        return (
          '<div class="wang_admin_bar_row">' +
          '<span class="wang_admin_bar_label">' + wang_escape(wang_item.name) + '</span>' +
          '<span class="wang_admin_bar_track"><span class="wang_admin_bar_fill" data-width="' + wang_pct + '"></span></span>' +
          '<span class="wang_admin_bar_value">' + wang_item.count + '</span>' +
          '</div>'
        );
      })
      .join('');
    requestAnimationFrame(function () {
      wang_box.querySelectorAll('.wang_admin_bar_fill').forEach(function (wang_bar) {
        wang_bar.style.width = wang_bar.getAttribute('data-width') + '%';
      });
    });
  }

  function wang_draw_trend(wang_list) {
    var wang_canvas = document.getElementById('wang_chart_trend');
    var wang_rect = wang_canvas.getBoundingClientRect();
    if (!wang_rect.width || !wang_list || !wang_list.length) return;

    var wang_dpr = window.devicePixelRatio || 1;
    wang_canvas.width = Math.round(wang_rect.width * wang_dpr);
    wang_canvas.height = Math.round(wang_rect.height * wang_dpr);
    var wang_ctx = wang_canvas.getContext('2d');
    wang_ctx.setTransform(wang_dpr, 0, 0, wang_dpr, 0, 0);
    wang_ctx.clearRect(0, 0, wang_rect.width, wang_rect.height);

    var wang_pad = { left: 34, right: 16, top: 22, bottom: 28 };
    var wang_w = wang_rect.width - wang_pad.left - wang_pad.right;
    var wang_h = wang_rect.height - wang_pad.top - wang_pad.bottom;
    var wang_max = Math.max.apply(null, wang_list.map(function (wang_item) {
      return Number(wang_item.count) || 0;
    }).concat([1]));
    var wang_step = Math.max(1, Math.ceil(wang_max / 4));
    var wang_top_value = wang_step * 4;

    wang_ctx.font = '11px "PingFang SC", "Microsoft YaHei", sans-serif';
    wang_ctx.textBaseline = 'middle';
    wang_ctx.textAlign = 'right';
    for (var wang_i = 0; wang_i <= 4; wang_i++) {
      var wang_y = wang_pad.top + wang_h - (wang_h * wang_i) / 4;
      wang_ctx.beginPath();
      wang_ctx.moveTo(wang_pad.left, wang_y);
      wang_ctx.lineTo(wang_pad.left + wang_w, wang_y);
      wang_ctx.strokeStyle = '#eef0f5';
      wang_ctx.lineWidth = 1;
      wang_ctx.stroke();
      wang_ctx.fillStyle = '#9a9eae';
      wang_ctx.fillText(String(wang_step * wang_i), wang_pad.left - 8, wang_y);
    }

    var wang_points = wang_list.map(function (wang_item, wang_index) {
      var wang_x =
        wang_list.length === 1
          ? wang_pad.left + wang_w / 2
          : wang_pad.left + (wang_w * wang_index) / (wang_list.length - 1);
      var wang_value = Number(wang_item.count) || 0;
      return {
        x: wang_x,
        y: wang_pad.top + wang_h - (wang_h * wang_value) / wang_top_value,
        label: String(wang_item.date || '').slice(5),
        count: wang_value,
      };
    });

    if (wang_points.length > 1) {
      var wang_gradient = wang_ctx.createLinearGradient(0, wang_pad.top, 0, wang_pad.top + wang_h);
      wang_gradient.addColorStop(0, 'rgba(236, 65, 65, 0.28)');
      wang_gradient.addColorStop(1, 'rgba(236, 65, 65, 0.02)');
      wang_ctx.beginPath();
      wang_ctx.moveTo(wang_points[0].x, wang_pad.top + wang_h);
      wang_points.forEach(function (wang_point) {
        wang_ctx.lineTo(wang_point.x, wang_point.y);
      });
      wang_ctx.lineTo(wang_points[wang_points.length - 1].x, wang_pad.top + wang_h);
      wang_ctx.closePath();
      wang_ctx.fillStyle = wang_gradient;
      wang_ctx.fill();

      wang_ctx.beginPath();
      wang_points.forEach(function (wang_point, wang_index) {
        if (wang_index === 0) {
          wang_ctx.moveTo(wang_point.x, wang_point.y);
        } else {
          wang_ctx.lineTo(wang_point.x, wang_point.y);
        }
      });
      wang_ctx.strokeStyle = '#ec4141';
      wang_ctx.lineWidth = 2;
      wang_ctx.lineJoin = 'round';
      wang_ctx.stroke();
    }

    wang_points.forEach(function (wang_point) {
      wang_ctx.beginPath();
      wang_ctx.arc(wang_point.x, wang_point.y, 3.5, 0, Math.PI * 2);
      wang_ctx.fillStyle = '#fff';
      wang_ctx.fill();
      wang_ctx.strokeStyle = '#ec4141';
      wang_ctx.lineWidth = 2;
      wang_ctx.stroke();

      wang_ctx.fillStyle = '#9a9eae';
      wang_ctx.textAlign = 'center';
      wang_ctx.textBaseline = 'top';
      wang_ctx.font = '11px "PingFang SC", "Microsoft YaHei", sans-serif';
      wang_ctx.fillText(wang_point.label, wang_point.x, wang_pad.top + wang_h + 8);

      if (wang_point.count > 0) {
        wang_ctx.fillStyle = '#ec4141';
        wang_ctx.textBaseline = 'bottom';
        wang_ctx.font = '600 11px "PingFang SC", "Microsoft YaHei", sans-serif';
        wang_ctx.fillText(String(wang_point.count), wang_point.x, wang_point.y - 8);
      }
    });
  }

  function wang_render_top_songs(wang_list) {
    var wang_box = document.getElementById('wang_top_songs');
    if (!wang_list || !wang_list.length) {
      wang_box.innerHTML = '<div class="wang_admin_empty">暂无歌曲数据</div>';
      return;
    }
    wang_box.innerHTML = wang_list
      .map(function (wang_song, wang_index) {
        return (
          '<div class="wang_admin_mini_item">' +
          '<span class="wang_admin_mini_rank' + (wang_index < 3 ? ' wang_admin_mini_rank_top' : '') + '">' + (wang_index + 1) + '</span>' +
          '<img class="wang_admin_mini_thumb" src="' + wang_admin_cover(wang_song.cover) + '" alt="' + wang_escape(wang_song.title) + '">' +
          '<div class="wang_admin_mini_main">' +
          '<p class="wang_admin_mini_title">' + wang_escape(wang_song.title) + '</p>' +
          '<p class="wang_admin_mini_sub">' + wang_escape(wang_song.singer) + ' · ' + wang_escape(wang_song.playlist_title || '未知歌单') + '</p>' +
          '</div>' +
          '<span class="wang_admin_mini_side">' + wang_format_count(wang_song.play_count) + '</span>' +
          '</div>'
        );
      })
      .join('');
  }

  function wang_render_recent_comments(wang_list) {
    var wang_box = document.getElementById('wang_recent_comments');
    if (!wang_list || !wang_list.length) {
      wang_box.innerHTML = '<div class="wang_admin_empty">暂无评论数据</div>';
      return;
    }
    wang_box.innerHTML = wang_list
      .map(function (wang_item) {
        return (
          '<div class="wang_admin_mini_item">' +
          '<span class="wang_admin_mini_rank">' + wang_escape(String(wang_item.nickname || '匿名').slice(0, 1)) + '</span>' +
          '<div class="wang_admin_mini_main">' +
          '<p class="wang_admin_mini_title">' + wang_escape(wang_item.content) + '</p>' +
          '<p class="wang_admin_mini_sub">' + wang_escape(wang_item.nickname || '匿名') + ' · ' + wang_escape(wang_item.playlist_title || '未知歌单') + '</p>' +
          '</div>' +
          '<span class="wang_admin_mini_side">' + wang_format_time(wang_item.created_at) + '</span>' +
          '</div>'
        );
      })
      .join('');
  }

  async function wang_init() {
    var wang_res = await wang_admin_request('/stat/overview');
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    var wang_data = wang_res.data;
    wang_render_totals(wang_data.total);
    wang_render_category(wang_data.category_stats);
    wang_trend_data = wang_data.song_trend.list;
    document.getElementById('wang_trend_range').textContent =
      wang_data.song_trend.start + ' ~ ' + wang_data.song_trend.end;
    wang_draw_trend(wang_trend_data);
    wang_render_top_songs(wang_data.top_songs);
    wang_render_recent_comments(wang_data.recent_comments);
  }

  window.addEventListener('resize', function () {
    if (wang_resize_timer) clearTimeout(wang_resize_timer);
    wang_resize_timer = setTimeout(function () {
      wang_draw_trend(wang_trend_data);
    }, 160);
  });

  wang_init();
})();
