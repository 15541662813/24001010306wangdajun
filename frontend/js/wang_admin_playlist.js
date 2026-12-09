/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端歌单管理脚本（分页列表、关键词搜索、新增/编辑模态框、删除）
*/
(function () {
  if (!wang_admin_init('playlist')) return;

  var wang_state = {
    page: 1,
    size: 8,
    total: 0,
    list: [],
    keyword: '',
    categories: [],
  };

  var wang_tbody = document.getElementById('wang_playlist_tbody');
  var wang_pager = document.getElementById('wang_playlist_pager');
  var wang_search = document.getElementById('wang_playlist_search');
  var wang_modal_title = document.getElementById('wang_playlist_modal_title');
  var wang_form = document.getElementById('wang_playlist_form');
  var wang_cover_select = document.getElementById('wang_playlist_cover');

  wang_cover_select.innerHTML = wang_admin_cover_options('images/wang_cover_chinese_pop.jpg');
  wang_admin_bind_modal('wang_playlist_modal');

  function wang_render_rows() {
    if (!wang_state.list.length) {
      wang_tbody.innerHTML =
        '<tr><td colspan="10"><div class="wang_admin_empty">暂无歌单数据</div></td></tr>';
      return;
    }
    wang_tbody.innerHTML = wang_state.list
      .map(function (wang_item) {
        return (
          '<tr>' +
          '<td>' + wang_item.id + '</td>' +
          '<td><img class="wang_admin_thumb" src="' + wang_admin_cover(wang_item.cover) + '" alt="' + wang_escape(wang_item.title) + '"></td>' +
          '<td><div class="wang_admin_cell_main">' + wang_escape(wang_item.title) + '</div><div class="wang_admin_cell_sub">' + wang_escape(String(wang_item.description || '').slice(0, 28)) + '</div></td>' +
          '<td>' + wang_escape(wang_item.category_name || '-') + '</td>' +
          '<td><span class="wang_admin_badge">' + wang_escape(wang_item.tags || '-') + '</span></td>' +
          '<td>' + wang_format_count(wang_item.play_count) + '</td>' +
          '<td>' + wang_format_count(wang_item.favorite_count) + '</td>' +
          '<td>' + (wang_item.song_count || 0) + '</td>' +
          '<td class="wang_admin_muted">' + wang_format_time(wang_item.created_at) + '</td>' +
          '<td><div class="wang_admin_actions">' +
          '<button class="wang_admin_link_btn" type="button" data-action="edit" data-id="' + wang_item.id + '">编辑</button>' +
          '<button class="wang_admin_link_btn wang_admin_link_btn_danger" type="button" data-action="delete" data-id="' + wang_item.id + '">删除</button>' +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  async function wang_load_list(wang_page) {
    var wang_url =
      '/playlist/list?page=' + wang_page + '&size=' + wang_state.size +
      (wang_state.keyword ? '&kw=' + encodeURIComponent(wang_state.keyword) : '');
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

  function wang_fill_categories() {
    var wang_select = document.getElementById('wang_playlist_category');
    wang_select.innerHTML = wang_state.categories
      .map(function (wang_category) {
        return '<option value="' + wang_category.id + '">' + wang_escape(wang_category.name) + '</option>';
      })
      .join('');
  }

  function wang_open_create() {
    wang_modal_title.textContent = '新增歌单';
    wang_form.reset();
    document.getElementById('wang_playlist_id').value = '';
    document.getElementById('wang_playlist_play').value = '0';
    document.getElementById('wang_playlist_fav').value = '0';
    wang_cover_select.value = 'images/wang_cover_chinese_pop.jpg';
    wang_admin_open_modal('wang_playlist_modal');
  }

  function wang_open_edit(wang_item) {
    wang_modal_title.textContent = '编辑歌单';
    document.getElementById('wang_playlist_id').value = wang_item.id;
    document.getElementById('wang_playlist_title').value = wang_item.title || '';
    document.getElementById('wang_playlist_category').value = String(wang_item.category_id || '');
    document.getElementById('wang_playlist_tags').value = wang_item.tags || '';
    document.getElementById('wang_playlist_description').value = wang_item.description || '';
    document.getElementById('wang_playlist_play').value = wang_item.play_count || 0;
    document.getElementById('wang_playlist_fav').value = wang_item.favorite_count || 0;
    wang_cover_select.value = wang_item.cover || 'images/wang_cover_chinese_pop.jpg';
    if (wang_cover_select.value !== (wang_item.cover || '')) {
      wang_cover_select.value = 'images/wang_cover_chinese_pop.jpg';
    }
    wang_admin_open_modal('wang_playlist_modal');
  }

  wang_tbody.addEventListener('click', function (wang_event) {
    var wang_btn = wang_event.target.closest('button[data-action]');
    if (!wang_btn) return;
    var wang_id = Number(wang_btn.getAttribute('data-id'));
    var wang_item = wang_state.list.find(function (wang_row) {
      return Number(wang_row.id) === wang_id;
    });
    if (!wang_item) return;

    if (wang_btn.getAttribute('data-action') === 'edit') {
      wang_open_edit(wang_item);
      return;
    }

    if (!window.confirm('确定删除歌单「' + wang_item.title + '」吗？其歌曲、评论与收藏会一并删除。')) {
      return;
    }
    wang_admin_request('/playlist/' + wang_id, { method: 'DELETE' }).then(function (wang_res) {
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

  document.getElementById('wang_playlist_add').addEventListener('click', wang_open_create);

  wang_search.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Enter') {
      wang_state.keyword = wang_search.value.trim();
      wang_load_list(1);
    }
  });

  document.getElementById('wang_playlist_search_btn').addEventListener('click', function () {
    wang_state.keyword = wang_search.value.trim();
    wang_load_list(1);
  });

  wang_form.addEventListener('submit', async function (wang_event) {
    wang_event.preventDefault();
    var wang_id = document.getElementById('wang_playlist_id').value;
    var wang_body = {
      title: document.getElementById('wang_playlist_title').value.trim(),
      cover: wang_cover_select.value,
      categoryId: Number(document.getElementById('wang_playlist_category').value) || null,
      tags: document.getElementById('wang_playlist_tags').value.trim(),
      description: document.getElementById('wang_playlist_description').value.trim(),
      playCount: Number(document.getElementById('wang_playlist_play').value) || 0,
      favoriteCount: Number(document.getElementById('wang_playlist_fav').value) || 0,
    };
    if (!wang_body.title) {
      wang_toast('请输入歌单名称');
      return;
    }
    var wang_res = wang_id
      ? await wang_admin_request('/playlist/' + wang_id, { method: 'PUT', body: wang_body })
      : await wang_admin_request('/playlist', { method: 'POST', body: wang_body });
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    wang_toast(wang_res.msg);
    wang_admin_close_modal('wang_playlist_modal');
    wang_load_list(wang_id ? wang_state.page : 1);
  });

  async function wang_init() {
    var wang_res = await wang_request('/category/list');
    if (wang_res.code === 0) {
      wang_state.categories = wang_res.data.list || [];
    }
    wang_fill_categories();
    wang_load_list(1);
  }

  wang_init();
})();
