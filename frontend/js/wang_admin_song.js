/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端歌曲管理脚本（分页列表、关键词搜索、歌单筛选、新增/编辑、删除）
*/
(function () {
  if (!wang_admin_init('song')) return;

  var wang_state = {
    page: 1,
    size: 8,
    total: 0,
    list: [],
    keyword: '',
    playlistId: 0,
    playlists: [],
  };

  var wang_tbody = document.getElementById('wang_song_tbody');
  var wang_pager = document.getElementById('wang_song_pager');
  var wang_search = document.getElementById('wang_song_search');
  var wang_filter = document.getElementById('wang_song_playlist_filter');
  var wang_modal_title = document.getElementById('wang_song_modal_title');
  var wang_form = document.getElementById('wang_song_form');
  var wang_cover_select = document.getElementById('wang_song_cover');
  var wang_playlist_select = document.getElementById('wang_song_playlist');

  wang_cover_select.innerHTML = wang_admin_cover_options('images/wang_cover_chinese_pop.jpg');
  wang_admin_bind_modal('wang_song_modal');

  function wang_playlist_options(wang_selected) {
    return wang_state.playlists
      .map(function (wang_item) {
        return (
          '<option value="' + wang_item.id + '"' +
          (Number(wang_selected) === Number(wang_item.id) ? ' selected' : '') +
          '>' + wang_escape(wang_item.title) + '</option>'
        );
      })
      .join('');
  }

  function wang_fill_playlists() {
    wang_filter.innerHTML =
      '<option value="0">全部歌单</option>' + wang_playlist_options(0);
    wang_playlist_select.innerHTML = wang_playlist_options(0);
  }

  function wang_render_rows() {
    if (!wang_state.list.length) {
      wang_tbody.innerHTML =
        '<tr><td colspan="9"><div class="wang_admin_empty">暂无歌曲数据</div></td></tr>';
      return;
    }
    wang_tbody.innerHTML = wang_state.list
      .map(function (wang_song) {
        return (
          '<tr>' +
          '<td>' + wang_song.id + '</td>' +
          '<td><div class="wang_admin_cell_main">' + wang_escape(wang_song.title) + '</div></td>' +
          '<td>' + wang_escape(wang_song.singer || '-') + '</td>' +
          '<td class="wang_admin_muted">' + wang_escape(wang_song.album || '-') + '</td>' +
          '<td>' + wang_escape(wang_song.playlist_title || '-') + '</td>' +
          '<td>' + wang_format_duration(wang_song.duration) + '</td>' +
          '<td>' + wang_format_count(wang_song.play_count) + '</td>' +
          '<td class="wang_admin_muted">' + wang_format_time(wang_song.created_at) + '</td>' +
          '<td><div class="wang_admin_actions">' +
          '<button class="wang_admin_link_btn" type="button" data-action="edit" data-id="' + wang_song.id + '">编辑</button>' +
          '<button class="wang_admin_link_btn wang_admin_link_btn_danger" type="button" data-action="delete" data-id="' + wang_song.id + '">删除</button>' +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  async function wang_load_list(wang_page) {
    var wang_url =
      '/song/list?page=' + wang_page + '&size=' + wang_state.size +
      (wang_state.keyword ? '&kw=' + encodeURIComponent(wang_state.keyword) : '') +
      (wang_state.playlistId ? '&playlistId=' + wang_state.playlistId : '');
    var wang_res = await wang_admin_request(wang_url);
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    wang_state.page = wang_res.data.page;
    wang_state.total = wang_res.data.total;
    wang_state.list = wang_res.data.list || [];
    wang_render_rows();
    wang_admin_render_pager(wang_pager, wang_state.page, wang_state.size, wang_state.total, function (wang_target) {
      wang_load_list(wang_target);
    });
  }

  function wang_open_create() {
    wang_modal_title.textContent = '新增歌曲';
    wang_form.reset();
    document.getElementById('wang_song_id').value = '';
    document.getElementById('wang_song_duration').value = '240';
    document.getElementById('wang_song_play').value = '0';
    wang_cover_select.value = 'images/wang_cover_chinese_pop.jpg';
    if (wang_state.playlistId) {
      wang_playlist_select.value = String(wang_state.playlistId);
    }
    wang_admin_open_modal('wang_song_modal');
  }

  function wang_open_edit(wang_song) {
    wang_modal_title.textContent = '编辑歌曲';
    document.getElementById('wang_song_id').value = wang_song.id;
    document.getElementById('wang_song_title').value = wang_song.title || '';
    document.getElementById('wang_song_singer').value = wang_song.singer || '';
    document.getElementById('wang_song_album').value = wang_song.album || '';
    document.getElementById('wang_song_duration').value = wang_song.duration || 0;
    document.getElementById('wang_song_play').value = wang_song.play_count || 0;
    wang_playlist_select.value = String(wang_song.playlist_id || '');
    wang_cover_select.value = wang_song.cover || 'images/wang_cover_chinese_pop.jpg';
    if (!wang_cover_select.value) {
      wang_cover_select.value = 'images/wang_cover_chinese_pop.jpg';
    }
    wang_admin_open_modal('wang_song_modal');
  }

  wang_tbody.addEventListener('click', function (wang_event) {
    var wang_btn = wang_event.target.closest('button[data-action]');
    if (!wang_btn) return;
    var wang_id = Number(wang_btn.getAttribute('data-id'));
    var wang_song = wang_state.list.find(function (wang_item) {
      return Number(wang_item.id) === wang_id;
    });
    if (!wang_song) return;

    if (wang_btn.getAttribute('data-action') === 'edit') {
      wang_open_edit(wang_song);
      return;
    }
    if (!window.confirm('确定删除歌曲「' + wang_song.title + '」吗？')) return;
    wang_admin_request('/song/' + wang_id, { method: 'DELETE' }).then(function (wang_res) {
      if (wang_res.code !== 0) {
        wang_toast(wang_res.msg);
        return;
      }
      wang_toast(wang_res.msg);
      if (wang_state.list.length === 1 && wang_state.page > 1) {
        wang_state.page -= 1;
      }
      wang_load_list(wang_state.page);
    });
  });

  document.getElementById('wang_song_add').addEventListener('click', wang_open_create);

  function wang_do_search() {
    wang_state.keyword = wang_search.value.trim();
    wang_state.playlistId = Number(wang_filter.value) || 0;
    wang_load_list(1);
  }

  document.getElementById('wang_song_search_btn').addEventListener('click', wang_do_search);
  wang_search.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Enter') wang_do_search();
  });
  wang_filter.addEventListener('change', wang_do_search);

  wang_form.addEventListener('submit', async function (wang_event) {
    wang_event.preventDefault();
    var wang_id = document.getElementById('wang_song_id').value;
    var wang_body = {
      title: document.getElementById('wang_song_title').value.trim(),
      singer: document.getElementById('wang_song_singer').value.trim(),
      album: document.getElementById('wang_song_album').value.trim(),
      duration: Number(document.getElementById('wang_song_duration').value) || 0,
      cover: wang_cover_select.value,
      playlistId: Number(wang_playlist_select.value) || null,
      playCount: Number(document.getElementById('wang_song_play').value) || 0,
    };
    if (!wang_body.title) {
      wang_toast('请输入歌曲名称');
      return;
    }
    if (!wang_body.playlistId) {
      wang_toast('请选择所属歌单');
      return;
    }
    var wang_res = wang_id
      ? await wang_admin_request('/song/' + wang_id, { method: 'PUT', body: wang_body })
      : await wang_admin_request('/song', { method: 'POST', body: wang_body });
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    wang_toast(wang_res.msg);
    wang_admin_close_modal('wang_song_modal');
    wang_load_list(wang_id ? wang_state.page : 1);
  });

  async function wang_init() {
    var wang_res = await wang_admin_request('/playlist/list?page=1&size=50');
    if (wang_res.code === 0) {
      wang_state.playlists = wang_res.data.list || [];
    }
    wang_fill_playlists();
    wang_load_list(1);
  }

  wang_init();
})();
