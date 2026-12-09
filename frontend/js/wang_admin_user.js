/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端用户管理脚本（分页列表、搜索、新增/编辑、启用禁用、删除）
*/
(function () {
  if (!wang_admin_init('user')) return;

  var wang_me = wang_get_user() || {};
  var wang_state = {
    page: 1,
    size: 8,
    total: 0,
    list: [],
    keyword: '',
  };

  var wang_tbody = document.getElementById('wang_user_tbody');
  var wang_pager = document.getElementById('wang_user_pager');
  var wang_search = document.getElementById('wang_user_search');
  var wang_modal_title = document.getElementById('wang_user_modal_title');
  var wang_form = document.getElementById('wang_user_form');

  wang_admin_bind_modal('wang_user_modal');

  function wang_render_rows() {
    if (!wang_state.list.length) {
      wang_tbody.innerHTML =
        '<tr><td colspan="8"><div class="wang_admin_empty">暂无用户数据</div></td></tr>';
      return;
    }
    wang_tbody.innerHTML = wang_state.list
      .map(function (wang_user) {
        var wang_is_self = Number(wang_user.id) === Number(wang_me.id);
        var wang_status_badge = wang_user.status === 1
          ? '<span class="wang_admin_badge wang_admin_badge_on">正常</span>'
          : '<span class="wang_admin_badge wang_admin_badge_off">已禁用</span>';
        var wang_role_badge = wang_user.role === 'admin'
          ? '<span class="wang_admin_badge wang_admin_badge_role">管理员</span>'
          : '<span class="wang_admin_badge">普通用户</span>';
        var wang_actions = wang_is_self
          ? '<span class="wang_admin_muted">当前账号</span>'
          : '<button class="wang_admin_link_btn" type="button" data-action="toggle" data-id="' + wang_user.id + '">' +
            (wang_user.status === 1 ? '禁用' : '启用') + '</button>' +
            '<button class="wang_admin_link_btn wang_admin_link_btn_danger" type="button" data-action="delete" data-id="' + wang_user.id + '">删除</button>';

        return (
          '<tr>' +
          '<td>' + wang_user.id + '</td>' +
          '<td><div class="wang_admin_cell_main">' + wang_escape(wang_user.username) + '</div></td>' +
          '<td>' + wang_escape(wang_user.nickname || '-') + '</td>' +
          '<td>' + wang_escape(wang_user.phone || '-') + '</td>' +
          '<td>' + wang_role_badge + '</td>' +
          '<td>' + wang_status_badge + '</td>' +
          '<td class="wang_admin_muted">' + wang_format_time(wang_user.created_at) + '</td>' +
          '<td><div class="wang_admin_actions">' +
          '<button class="wang_admin_link_btn" type="button" data-action="edit" data-id="' + wang_user.id + '">编辑</button>' +
          wang_actions +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  async function wang_load_list(wang_page) {
    var wang_url =
      '/user/list?page=' + wang_page + '&size=' + wang_state.size +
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

  function wang_open_create() {
    wang_modal_title.textContent = '新增用户';
    wang_form.reset();
    document.getElementById('wang_user_id').value = '';
    var wang_username = document.getElementById('wang_user_username');
    wang_username.disabled = false;
    wang_username.placeholder = '字母开头，3-20 位';
    document.getElementById('wang_user_password').placeholder = '留空默认 123456';
    wang_admin_open_modal('wang_user_modal');
  }

  function wang_open_edit(wang_user) {
    wang_modal_title.textContent = '编辑用户';
    document.getElementById('wang_user_id').value = wang_user.id;
    var wang_username = document.getElementById('wang_user_username');
    wang_username.value = wang_user.username || '';
    wang_username.disabled = true;
    document.getElementById('wang_user_nickname').value = wang_user.nickname || '';
    document.getElementById('wang_user_phone').value = wang_user.phone || '';
    document.getElementById('wang_user_password').value = '';
    document.getElementById('wang_user_password').placeholder = '留空则不修改密码';
    document.getElementById('wang_user_role').value = wang_user.role || 'user';
    document.getElementById('wang_user_status').value = String(wang_user.status);
    wang_admin_open_modal('wang_user_modal');
  }

  wang_tbody.addEventListener('click', function (wang_event) {
    var wang_btn = wang_event.target.closest('button[data-action]');
    if (!wang_btn) return;
    var wang_id = Number(wang_btn.getAttribute('data-id'));
    var wang_user = wang_state.list.find(function (wang_item) {
      return Number(wang_item.id) === wang_id;
    });
    if (!wang_user) return;

    var wang_action = wang_btn.getAttribute('data-action');
    if (wang_action === 'edit') {
      wang_open_edit(wang_user);
      return;
    }
    if (wang_action === 'toggle') {
      var wang_next = wang_user.status === 1 ? 0 : 1;
      wang_admin_request('/user/' + wang_id + '/status', {
        method: 'PUT',
        body: { status: wang_next },
      }).then(function (wang_res) {
        wang_toast(wang_res.msg);
        if (wang_res.code === 0) wang_load_list(wang_state.page);
      });
      return;
    }
    if (wang_action === 'delete') {
      if (!window.confirm('确定删除用户「' + wang_user.username + '」吗？其评论与收藏会一并删除。')) {
        return;
      }
      wang_admin_request('/user/' + wang_id, { method: 'DELETE' }).then(function (wang_res) {
        wang_toast(wang_res.msg);
        if (wang_res.code !== 0) return;
        if (wang_state.list.length === 1 && wang_state.page > 1) {
          wang_state.page -= 1;
        }
        wang_load_list(wang_state.page);
      });
    }
  });

  document.getElementById('wang_user_add').addEventListener('click', wang_open_create);

  function wang_do_search() {
    wang_state.keyword = wang_search.value.trim();
    wang_load_list(1);
  }

  document.getElementById('wang_user_search_btn').addEventListener('click', wang_do_search);
  wang_search.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Enter') wang_do_search();
  });

  wang_form.addEventListener('submit', async function (wang_event) {
    wang_event.preventDefault();
    var wang_id = document.getElementById('wang_user_id').value;
    var wang_body = {
      username: document.getElementById('wang_user_username').value.trim(),
      nickname: document.getElementById('wang_user_nickname').value.trim(),
      phone: document.getElementById('wang_user_phone').value.trim(),
      password: document.getElementById('wang_user_password').value,
      role: document.getElementById('wang_user_role').value,
      status: Number(document.getElementById('wang_user_status').value),
    };
    if (!wang_id && !/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(wang_body.username)) {
      wang_toast('用户名需以字母开头，3-20 位字母、数字或下划线');
      return;
    }
    if (wang_body.password && (wang_body.password.length < 6 || wang_body.password.length > 20)) {
      wang_toast('密码长度需为 6-20 位');
      return;
    }
    var wang_res = wang_id
      ? await wang_admin_request('/user/' + wang_id, { method: 'PUT', body: wang_body })
      : await wang_admin_request('/user', { method: 'POST', body: wang_body });
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      return;
    }
    wang_toast(wang_res.msg);
    wang_admin_close_modal('wang_user_modal');
    wang_load_list(wang_id ? wang_state.page : 1);
  });

  wang_load_list(1);
})();
