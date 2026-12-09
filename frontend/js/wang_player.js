/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：播放页脚本（唱片旋转、模拟进度、上下曲、播放模式、歌词滚动、音量）
*/
(function () {
  var wang_id = Number(wang_qs('id')) || 0;
  var wang_current = null;
  var wang_queue = [];
  var wang_index = -1;
  var wang_time = 0;
  var wang_duration = 0;
  var wang_timer = null;
  var wang_playing = false;
  var wang_mode = localStorage.getItem('wang_play_mode') || 'repeat';
  var wang_lyric = [];
  var wang_lyric_index = 0;

  var wang_el = {
    bg: document.getElementById('wang_player_bg'),
    cover: document.getElementById('wang_player_cover'),
    disc: document.getElementById('wang_player_disc'),
    title: document.getElementById('wang_player_title'),
    singer: document.getElementById('wang_player_singer'),
    playlist: document.getElementById('wang_player_playlist'),
    lyric: document.getElementById('wang_player_lyric'),
    progress: document.getElementById('wang_player_progress'),
    current: document.getElementById('wang_player_current'),
    duration: document.getElementById('wang_player_duration'),
    playBtn: document.getElementById('wang_player_play'),
    prevBtn: document.getElementById('wang_player_prev'),
    nextBtn: document.getElementById('wang_player_next'),
    modeBtn: document.getElementById('wang_player_mode'),
    listBtn: document.getElementById('wang_player_list'),
    volume: document.getElementById('wang_player_volume'),
    empty: document.getElementById('wang_player_empty'),
    content: document.getElementById('wang_player_content'),
  };

  function wang_build_lyric(wang_song) {
    var wang_texts = [
      wang_song.title + ' · ' + (wang_song.singer || ''),
      '夜色落在安静的窗台',
      '耳机里循环着熟悉的旋律',
      '把心事折成纸飞机',
      '让晚风替我去远方',
      '音乐响起的那一刻',
      '所有烦恼都被按下暂停',
      '我们在旋律里相遇',
      '愿这首歌陪你到天亮',
    ];
    var wang_total = Math.max(30, wang_duration || 200);
    return wang_texts.map(function (wang_text, wang_i) {
      return {
        time: Math.floor((wang_total * wang_i) / wang_texts.length),
        text: wang_text,
      };
    });
  }

  function wang_render_lyric() {
    var wang_prev = wang_lyric_index > 0 ? wang_lyric[wang_lyric_index - 1].text : '';
    var wang_now = wang_lyric[wang_lyric_index] ? wang_lyric[wang_lyric_index].text : '';
    var wang_next =
      wang_lyric_index < wang_lyric.length - 1 ? wang_lyric[wang_lyric_index + 1].text : '';
    var wang_texts = [wang_prev, wang_now, wang_next];
    wang_el.lyric.innerHTML = wang_texts
      .map(function (wang_text, wang_i) {
        var wang_class = 'wang_lyric_line';
        if (!wang_text) {
          wang_class += ' wang_lyric_line_empty';
          wang_text = ' ';
        }
        if (wang_i === 1) {
          wang_class += ' wang_lyric_line_active';
        }
        return '<p class="' + wang_class + '">' + wang_escape(wang_text) + '</p>';
      })
      .join('');
  }

  function wang_update_progress() {
    wang_el.progress.max = String(wang_duration || 0);
    wang_el.progress.value = String(wang_time);
    wang_el.current.textContent = wang_format_duration(wang_time);
    wang_el.duration.textContent = wang_format_duration(wang_duration);
  }

  function wang_update_lyric_index() {
    var wang_next_index = 0;
    for (var wang_i = 0; wang_i < wang_lyric.length; wang_i++) {
      if (wang_time >= wang_lyric[wang_i].time) {
        wang_next_index = wang_i;
      }
    }
    if (wang_next_index !== wang_lyric_index) {
      wang_lyric_index = wang_next_index;
      wang_render_lyric();
    }
  }

  function wang_set_playing(wang_play) {
    wang_playing = wang_play;
    wang_el.playBtn.innerHTML = '<i class="wang_icon wang_icon-' + (wang_play ? 'pause' : 'play') + '"></i>';
    wang_el.disc.style.animationPlayState = wang_play ? 'running' : 'paused';
    if (wang_play) {
      if (!wang_timer) wang_timer = setInterval(wang_tick, 1000);
    } else if (wang_timer) {
      clearInterval(wang_timer);
      wang_timer = null;
    }
  }

  function wang_tick() {
    wang_time += 1;
    if (wang_time >= wang_duration) {
      wang_time = 0;
      if (wang_mode === 'shuffle') {
        wang_change_song(0, true);
        return;
      }
      wang_update_progress();
      wang_update_lyric_index();
      return;
    }
    wang_update_progress();
    wang_update_lyric_index();
  }

  function wang_apply_song(wang_song) {
    if (!wang_song) return;
    wang_current = wang_song;
    wang_duration = Number(wang_song.duration) || 0;
    wang_time = 0;
    wang_lyric_index = 0;

    var wang_cover = wang_song.cover || 'images/wang_cover_chinese_pop.jpg';
    wang_el.bg.style.backgroundImage = 'url("' + wang_cover + '")';
    wang_el.cover.src = wang_cover;
    wang_el.cover.alt = wang_song.title || '歌曲封面';
    wang_el.title.textContent = wang_song.title || '未知歌曲';
    wang_el.singer.textContent = wang_song.singer || '未知歌手';
    wang_el.playlist.textContent = wang_song.playlist_title || '网易云音乐';
    document.title = (wang_song.title || '播放') + ' - 网易云音乐（模仿项目）';

    wang_lyric = wang_build_lyric(wang_song);
    wang_render_lyric();
    wang_update_progress();

    wang_set_current_song(wang_song);
    wang_push_history(wang_song);
  }

  function wang_change_song(wang_offset, wang_random) {
    if (!wang_queue.length) return;
    if (wang_random) {
      var wang_pool = wang_queue.filter(function (wang_item) {
        return Number(wang_item.id) !== Number(wang_current.id);
      });
      var wang_pick = wang_pool[Math.floor(Math.random() * wang_pool.length)] || wang_queue[0];
      wang_index = wang_queue.indexOf(wang_pick);
    } else {
      wang_index = (wang_index + wang_offset + wang_queue.length) % wang_queue.length;
    }
    wang_apply_song(wang_queue[wang_index]);
    wang_set_playing(true);
  }

  async function wang_load_song(wang_song_id) {
    var wang_res = await wang_request('/song/detail?id=' + wang_song_id);
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      wang_el.content.hidden = true;
      wang_el.empty.hidden = false;
      return;
    }
    var wang_song = wang_res.data.song;
    wang_el.content.hidden = false;
    wang_el.empty.hidden = true;

    wang_queue = wang_get_queue();
    var wang_in_queue = wang_queue.some(function (wang_item) {
      return Number(wang_item.id) === Number(wang_song.id);
    });
    if (!wang_in_queue) {
      wang_queue = [wang_song];
      if (wang_song.playlist_id) {
        var wang_list_res = await wang_request('/song/list?playlistId=' + wang_song.playlist_id);
        if (wang_list_res.code === 0 && (wang_list_res.data.list || []).length) {
          wang_queue = wang_list_res.data.list;
          wang_queue.forEach(function (wang_item) {
            wang_item.playlist_id = wang_song.playlist_id;
            wang_item.playlist_title = wang_song.playlist_title;
          });
        }
      }
      wang_set_queue(wang_queue);
    }

    wang_index = wang_queue.findIndex(function (wang_item) {
      return Number(wang_item.id) === Number(wang_song.id);
    });
    wang_apply_song(wang_song);
    wang_set_playing(true);
  }

  wang_el.playBtn.addEventListener('click', function () {
    if (!wang_current) return;
    wang_set_playing(!wang_playing);
  });

  // 点击唱片切换播放/暂停
  wang_el.disc.addEventListener('click', function () {
    if (!wang_current) return;
    wang_set_playing(!wang_playing);
  });

  // 空格键切换播放/暂停
  document.addEventListener('keydown', function (wang_event) {
    if (wang_event.code !== 'Space') return;
    var wang_tag = (wang_event.target.tagName || '').toLowerCase();
    if (wang_tag === 'input' || wang_tag === 'textarea' || wang_tag === 'button') return;
    if (!wang_current) return;
    wang_event.preventDefault();
    wang_set_playing(!wang_playing);
  });

  wang_el.prevBtn.addEventListener('click', function () {
    wang_change_song(-1, false);
  });

  wang_el.nextBtn.addEventListener('click', function () {
    wang_change_song(1, false);
  });

  wang_el.modeBtn.addEventListener('click', function () {
    wang_mode = wang_mode === 'repeat' ? 'shuffle' : 'repeat';
    localStorage.setItem('wang_play_mode', wang_mode);
    wang_el.modeBtn.innerHTML =
      '<i class="wang_icon wang_icon-' + (wang_mode === 'shuffle' ? 'shuffle' : 'repeat') + '"></i>';
    wang_toast(wang_mode === 'shuffle' ? '随机播放' : '列表循环');
  });

  wang_el.progress.addEventListener('input', function () {
    wang_time = Number(wang_el.progress.value) || 0;
    wang_update_progress();
    wang_update_lyric_index();
  });

  wang_el.volume.addEventListener('input', function () {
    localStorage.setItem('wang_play_volume', wang_el.volume.value);
  });

  wang_el.listBtn.addEventListener('click', function () {
    if (wang_current && wang_current.playlist_id) {
      location.href = 'playlist-detail.html?id=' + wang_current.playlist_id;
    } else {
      wang_toast('播放队列共 ' + wang_queue.length + ' 首');
    }
  });

  document.getElementById('wang_player_back').addEventListener('click', function () {
    if (history.length > 1) {
      history.back();
    } else {
      location.href = 'index.html';
    }
  });

  document.getElementById('wang_player_share').addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(function () {
        wang_toast('链接已复制');
      });
    } else {
      wang_toast('请复制浏览器地址分享');
    }
  });

  function wang_init() {
    wang_el.modeBtn.innerHTML =
      '<i class="wang_icon wang_icon-' + (wang_mode === 'shuffle' ? 'shuffle' : 'repeat') + '"></i>';
    var wang_volume = localStorage.getItem('wang_play_volume');
    if (wang_volume !== null) {
      wang_el.volume.value = wang_volume;
    }

    if (!wang_id) {
      var wang_last = wang_get_current_song();
      if (!wang_last) {
        wang_el.content.hidden = true;
        wang_el.empty.hidden = false;
        return;
      }
      wang_id = Number(wang_last.id);
    }
    wang_load_song(wang_id);
  }

  wang_init();
})();
