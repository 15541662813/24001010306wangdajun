/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端评论管理脚本（分页列表、搜索、状态筛选、显示/隐藏、删除）
*/
(function () {
  if (!wang_admin_init('comment')) return;

  var wang_state = {
    page: 1,
    size: 10,
    total: 0,
    list: [],
    keyword: '',
    status: '',
  };

  var wang_tbody = document.getElementById('wang_comment_tbody');
  var wang_pager = document.getElementById('wang_comment_pager');
  var wang_search = document.getElementById('wang_comment_search');
  var wang_status = document.getElementById('wang_comment_status');

  function wang_render_rows() {
    if (!wang_state.list.length) {
      wang_tbody.innerHTML =
        '<tr><td colspan="8"><div class="wang_admin_empty">暂无评论数据</div></td></tr>';
      return;
    }
    wang_tbody.innerHTML = wang_state.list
      .map(function (wang_item) {
        var wang_badge = wang_item.status === 1
          ? '<span class="wang_admin_badge wang_admin_badge_on">正常</span>'
          : '<span class="wang_admin_badge wang_admin_badge_off">已隐藏</span>';
        return (
          '<tr>' +
          '<td>' + wang_item.id + '</td>' +
          '<td class="wang_admin_ellipsis">' + wang_escape(wang_item.playlist_title || '-') + '</td>' +
          '<td>' + wang_escape(wang_item.nickname || '匿名用户') + '</td>' +
          '<td><div class="wang_admin_ellipsis" title="' + wang_escape(wang_item.content) + '">' + wang_escape(wang_item.content) + '</div></td>' +
          '<td>' + wang_format_count(wang_item.like_count) + '</td>' +
          '<td>' + wang_badge + '</td>' +
          '<td class="wang_admin_muted">' + wang_format_time(wang_item.created_at) + '</td>' +
          '<td><div class="wang_admin_actions">' +
          '<button class="wang_admin_link_btn" type="button" data-action="toggle" data-id="' + wang_item.id + '">' +
          (wang_item.status === 1 ? '隐藏' : '显示') + '</button>' +
          '<button class="wang_admin_link_btn wang_admin_link_btn_danger" type="button" data-action="delete" data-id="' + wang_item.id + '">删除</button>' +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  async function wang_load_list(wang_page) {
    var wang_url = '/comment/list?page=' + wang_page + '&size=' + wang_state.size;
    if (wang_state.keyword) {
      wang_url += '&kw=' + encodeURIComponent(wang_state.keyword);
    }
    if (wang_state.status === '0' || wang_state.status === '1') {
      wang_url += '&status=' + wang_state.status;
    }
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

  wang_tbody.addEventListener('click', function (wang_event) {
    var wang_btn = wang_event.target.closest('button[data-action]');
    if (!wang_btn) return;
    var wang_id = Number(wang_btn.getAttribute('data-id'));
    var wang_item = wang_state.list.find(function (wang_row) {
      return Number(wang_row.id) === wang_id;
    });
    if (!wang_item) return;

    if (wang_btn.getAttribute('data-action') === 'toggle') {
      var wang_next = wang_item.status === 1 ? 0 : 1;
      wang_admin_request('/comment/' + wang_id + '/status', {
        method: 'PUT',
        body: { status: wang_next },
      }).then(function (wang_res) {
        wang_toast(wang_res.msg);
        if (wang_res.code === 0) wang_load_list(wang_state.page);
      });
      return;
    }

    if (!window.confirm('确定删除这条评论吗？')) return;
    wang_admin_request('/comment/' + wang_id, { method: 'DELETE' }).then(function (wang_res) {
      wang_toast(wang_res.msg);
      if (wang_res.code !== 0) return;
      if (wang_state.list.length === 1 && wang_state.page > 1) {
        wang_state.page -= 1;
      }
      wang_load_list(wang_state.page);
    });
  });

  function wang_do_search() {
    wang_state.keyword = wang_search.value.trim();
    wang_state.status = wang_status.value;
    wang_load_list(1);
  }

  document.getElementById('wang_comment_search_btn').addEventListener('click', wang_do_search);
  wang_search.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Enter') wang_do_search();
  });
  wang_status.addEventListener('change', wang_do_search);

  wang_load_list(1);
})();
