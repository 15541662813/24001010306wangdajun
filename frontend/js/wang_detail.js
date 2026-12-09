/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：歌单详情脚本（详情渲染、播放全部、收藏、评论列表与发表评论）
*/
(function () {
  var wang_id = Number(wang_qs('id')) || 0;
  var wang_playlist = null;
  var wang_songs = [];
  var wang_favorite = false;
  var wang_comment_page = 1;
  var wang_comment_size = 20;
  var wang_comment_total = 0;
  var wang_comment_loaded = 0;
  var wang_comment_loading = false;

  var wang_boxes = {
    bg: document.getElementById('wang_detail_bg'),
    cover: document.getElementById('wang_detail_cover'),
    title: document.getElementById('wang_detail_title'),
    avatar: document.getElementById('wang_detail_avatar'),
    creator: document.getElementById('wang_detail_creator'),
    tags: document.getElementById('wang_detail_tags'),
    desc: document.getElementById('wang_detail_desc'),
    stats: document.getElementById('wang_detail_stats'),
    songs: document.getElementById('wang_detail_songs'),
    songTotal: document.getElementById('wang_song_total'),
    comments: document.getElementById('wang_comment_list'),
    commentTotal: document.getElementById('wang_comment_total'),
    playAll: document.getElementById('wang_play_all'),
    favBtn: document.getElementById('wang_fav_btn'),
    commentJump: document.getElementById('wang_comment_jump'),
    commentInput: document.getElementById('wang_comment_input'),
    commentSend: document.getElementById('wang_comment_send'),
    commentMore: document.getElementById('wang_comment_more'),
  };

  function wang_render_detail() {
    var wang_title = wang_playlist.title || '歌单详情';
    var wang_cover = wang_playlist.cover || 'images/wang_cover_chinese_pop.jpg';
    var wang_creator = wang_playlist.creator_name || '网易云音乐';

    document.title = wang_title + ' - 网易云音乐（模仿项目）';
    wang_boxes.bg.style.backgroundImage = 'url("' + wang_cover + '")';
    wang_boxes.cover.src = wang_cover;
    wang_boxes.cover.alt = wang_title;
    wang_boxes.title.textContent = wang_title;
    wang_boxes.avatar.textContent = wang_creator.slice(0, 1);
    wang_boxes.creator.textContent = '由 ' + wang_creator + ' 创建';
    wang_boxes.desc.textContent = wang_playlist.description || '暂无歌单简介';
    wang_boxes.tags.innerHTML = String(wang_playlist.tags || '')
      .split(',')
      .filter(function (wang_tag) {
        return wang_tag.trim();
      })
      .map(function (wang_tag) {
        return '<span class="wang_tag">' + wang_escape(wang_tag.trim()) + '</span>';
      })
      .join('');
    wang_render_stats();
  }

  function wang_render_stats() {
    wang_boxes.stats.innerHTML =
      '<span>播放 <strong>' +
      wang_format_count(wang_playlist.play_count) +
      '</strong></span>' +
      '<span>收藏 <strong id="wang_detail_fav_count">' +
      wang_format_count(wang_playlist.favorite_count) +
      '</strong></span>' +
      '<span>评论 <strong>' +
      wang_format_count(wang_playlist.comment_count) +
      '</strong></span>';
  }

  function wang_update_fav_btn() {
    if (wang_favorite) {
      wang_boxes.favBtn.classList.add('wang_btn_fav_active');
      wang_boxes.favBtn.innerHTML = '<i class="wang_icon wang_icon-heart"></i><span>已收藏</span>';
    } else {
      wang_boxes.favBtn.classList.remove('wang_btn_fav_active');
      wang_boxes.favBtn.innerHTML = '<i class="wang_icon wang_icon-heart"></i><span>收藏</span>';
    }
  }

  function wang_render_songs() {
    wang_boxes.songTotal.textContent = wang_songs.length + ' 首';
    if (!wang_songs.length) {
      wang_boxes.songs.innerHTML = '<div class="wang_empty_small">歌单内暂无歌曲</div>';
      return;
    }
    wang_boxes.songs.innerHTML = wang_songs.map(wang_song_row_html).join('');
  }

  function wang_play_song(wang_song) {
    if (!wang_song) return;
    wang_set_queue(wang_songs);
    wang_set_current_song(wang_song);
    wang_push_history(wang_song);
    location.href = 'player.html?id=' + wang_song.id;
  }

  async function wang_check_favorite() {
    if (!wang_is_login()) return;
    var wang_res = await wang_request('/favorite/list', { redirect401: false });
    if (wang_res.code !== 0) {
      if (wang_res.code === 401) {
        wang_clear_auth();
        wang_update_fav_btn();
      }
      return;
    }
    wang_favorite = (wang_res.data.list || []).some(function (wang_item) {
      return Number(wang_item.id) === wang_id;
    });
    wang_update_fav_btn();
  }

  function wang_comment_item_html(wang_item) {
    var wang_nickname = wang_item.nickname || '匿名用户';
    return (
      '<div class="wang_comment_item">' +
      '<span class="wang_avatar_small">' +
      wang_escape(wang_nickname.slice(0, 1)) +
      '</span>' +
      '<div class="wang_comment_body">' +
      '<div class="wang_comment_head">' +
      '<span class="wang_comment_name">' +
      wang_escape(wang_nickname) +
      '</span>' +
      '<span class="wang_comment_time">' +
      wang_format_time(wang_item.created_at) +
      '</span>' +
      '</div>' +
      '<p class="wang_comment_content">' +
      wang_escape(wang_item.content) +
      '</p>' +
      '<span class="wang_comment_like"><i class="wang_icon wang_icon-heart"></i>' +
      wang_format_count(wang_item.like_count) +
      '</span>' +
      '</div>' +
      '</div>'
    );
  }

  function wang_update_more_btn() {
    wang_boxes.commentMore.hidden = wang_comment_loaded >= wang_comment_total;
  }

  async function wang_load_comments(wang_page) {
    if (wang_comment_loading) return;
    wang_comment_loading = true;
    var wang_res = await wang_request(
      '/comment/list?playlistId=' + wang_id + '&page=' + wang_page + '&size=' + wang_comment_size
    );
    wang_comment_loading = false;
    if (wang_res.code !== 0) return;
    var wang_list = wang_res.data.list || [];
    wang_comment_total = wang_res.data.total || 0;
    wang_comment_page = wang_page;
    wang_comment_loaded += wang_list.length;
    wang_boxes.commentTotal.textContent = wang_comment_total + ' 条';
    if (!wang_comment_loaded) {
      wang_boxes.comments.innerHTML = '<div class="wang_empty_small">还没有评论，来抢沙发吧</div>';
      wang_boxes.commentMore.hidden = true;
      return;
    }
    var wang_html = wang_list.map(wang_comment_item_html).join('');
    if (wang_page === 1) {
      wang_boxes.comments.innerHTML = wang_html;
    } else {
      wang_boxes.comments.insertAdjacentHTML('beforeend', wang_html);
    }
    wang_update_more_btn();
  }

  wang_boxes.songs.addEventListener('click', function (wang_event) {
    var wang_row = wang_event.target.closest('.wang_song_row');
    if (!wang_row) return;
    var wang_song_id = Number(wang_row.getAttribute('data-song-id'));
    var wang_song = wang_songs.find(function (wang_item) {
      return Number(wang_item.id) === wang_song_id;
    });
    wang_play_song(wang_song);
  });

  wang_boxes.playAll.addEventListener('click', function () {
    if (!wang_songs.length) {
      wang_toast('歌单内暂无歌曲');
      return;
    }
    wang_play_song(wang_songs[0]);
  });

  wang_boxes.favBtn.addEventListener('click', async function () {
    if (!wang_require_login('playlist-detail.html?id=' + wang_id)) return;
    var wang_res = await wang_request('/favorite/toggle', {
      method: 'POST',
      body: { playlistId: wang_id },
    });
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    wang_favorite = !!wang_res.data.is_favorite;
    wang_playlist.favorite_count = wang_res.data.favorite_count;
    wang_update_fav_btn();
    wang_render_stats();
    wang_toast(wang_res.msg);
  });

  wang_boxes.commentJump.addEventListener('click', function () {
    var wang_section = document.getElementById('wang_comment_section');
    if (wang_section) {
      wang_section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  wang_boxes.commentMore.addEventListener('click', function () {
    wang_load_comments(wang_comment_page + 1);
  });

  async function wang_send_comment() {
    var wang_content = wang_boxes.commentInput.value.trim();
    if (!wang_content) {
      wang_toast('评论内容不能为空');
      return;
    }
    if (!wang_require_login('playlist-detail.html?id=' + wang_id)) return;
    var wang_res = await wang_request('/comment/add', {
      method: 'POST',
      body: { playlistId: wang_id, content: wang_content },
    });
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    var wang_user = wang_get_user() || {};
    var wang_nickname = wang_user.nickname || wang_user.username || '我';
    var wang_empty_box = wang_boxes.comments.querySelector('.wang_empty_small');
    if (wang_empty_box) wang_empty_box.remove();
    wang_boxes.comments.insertAdjacentHTML(
      'afterbegin',
      wang_comment_item_html({
        nickname: wang_nickname,
        content: wang_content,
        like_count: 0,
        created_at: '刚刚',
      })
    );
    wang_boxes.commentInput.value = '';
    wang_comment_loaded += 1;
    wang_comment_total += 1;
    wang_playlist.comment_count = (wang_playlist.comment_count || 0) + 1;
    wang_boxes.commentTotal.textContent = wang_comment_total + ' 条';
    wang_update_more_btn();
    wang_render_stats();
    wang_toast('评论成功');
  }

  wang_boxes.commentSend.addEventListener('click', wang_send_comment);

  wang_boxes.commentInput.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Enter') {
      wang_event.preventDefault();
      wang_send_comment();
    }
  });

  document.getElementById('wang_detail_back').addEventListener('click', function () {
    if (history.length > 1) {
      history.back();
    } else {
      location.href = 'index.html';
    }
  });

  document.getElementById('wang_detail_share').addEventListener('click', function () {
    var wang_link = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(wang_link).then(function () {
        wang_toast('链接已复制');
      });
    } else {
      wang_toast('请复制浏览器地址分享');
    }
  });

  async function wang_init() {
    if (!wang_id) {
      wang_boxes.title.textContent = '歌单不存在';
      wang_toast('缺少歌单 id 参数');
      return;
    }
    var wang_res = await wang_request('/playlist/detail?id=' + wang_id);
    if (wang_res.code !== 0) {
      wang_boxes.title.textContent = '歌单不存在';
      wang_toast(wang_res.msg);
      return;
    }
    wang_playlist = wang_res.data.playlist;
    wang_playlist.comment_count = wang_res.data.comment_count || 0;
    wang_songs = wang_res.data.songs || [];
    wang_render_detail();
    wang_render_songs();
    wang_check_favorite();
    wang_load_comments(1);
  }

  wang_init();
})();
