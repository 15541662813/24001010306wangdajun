/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：歌单分类列表脚本（分类选项卡 + 分页加载 + 触底加载更多）
*/
(function () {
  var wang_grid = document.getElementById('wang_playlist_grid');
  var wang_tabs = document.getElementById('wang_category_tabs');
  var wang_more = document.getElementById('wang_load_more');
  var wang_total_box = document.getElementById('wang_playlist_total');
  var wang_empty = document.getElementById('wang_playlist_empty');

  var wang_state = {
    categoryId: Number(wang_qs('categoryId')) || 0,
    page: 1,
    size: 8,
    total: 0,
    loading: false,
    finished: false,
  };

  function wang_render_tabs(wang_list) {
    var wang_all = [{ id: 0, name: '全部' }].concat(wang_list || []);
    wang_tabs.innerHTML = wang_all
      .map(function (wang_item) {
        return (
          '<button class="wang_tab' +
          (Number(wang_item.id) === wang_state.categoryId ? ' wang_tab_active' : '') +
          '" type="button" data-id="' +
          wang_item.id +
          '">' +
          wang_escape(wang_item.name) +
          '</button>'
        );
      })
      .join('');
  }

  function wang_update_more() {
    if (wang_state.finished) {
      wang_more.textContent = '没有更多歌单了';
      wang_more.classList.add('wang_load_more_disabled');
    } else {
      wang_more.textContent = wang_state.loading ? '加载中…' : '加载更多';
      wang_more.classList.remove('wang_load_more_disabled');
    }
  }

  async function wang_load_list(wang_reset) {
    if (wang_state.loading) return;
    if (wang_reset) {
      wang_state.page = 1;
      wang_state.total = 0;
      wang_state.finished = false;
      wang_grid.innerHTML = '';
    }
    if (wang_state.finished) return;

    wang_state.loading = true;
    wang_update_more();

    var wang_url =
      '/playlist/list?page=' +
      wang_state.page +
      '&size=' +
      wang_state.size +
      (wang_state.categoryId ? '&categoryId=' + wang_state.categoryId : '');
    var wang_res = await wang_request(wang_url);

    wang_state.loading = false;

    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      wang_update_more();
      return;
    }

    var wang_list = wang_res.data.list || [];
    wang_state.total = wang_res.data.total || 0;
    wang_state.page += 1;
    wang_state.finished = wang_grid.children.length + wang_list.length >= wang_state.total;

    wang_grid.insertAdjacentHTML('beforeend', wang_list.map(wang_playlist_card_html).join(''));
    wang_total_box.textContent = '共 ' + wang_state.total + ' 个';
    wang_empty.hidden = wang_state.total > 0;
    wang_update_more();
  }

  wang_tabs.addEventListener('click', function (wang_event) {
    var wang_btn = wang_event.target.closest('.wang_tab');
    if (!wang_btn) return;
    var wang_id = Number(wang_btn.getAttribute('data-id')) || 0;
    if (wang_id === wang_state.categoryId) return;
    wang_state.categoryId = wang_id;
    Array.prototype.forEach.call(wang_tabs.children, function (wang_item) {
      wang_item.classList.toggle('wang_tab_active', Number(wang_item.getAttribute('data-id')) === wang_id);
    });
    wang_load_list(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  wang_more.addEventListener('click', function () {
    if (wang_state.finished || wang_state.loading) return;
    wang_load_list(false);
  });

  window.addEventListener(
    'scroll',
    function () {
      if (wang_state.loading || wang_state.finished) return;
      var wang_bottom = window.innerHeight + window.scrollY;
      if (wang_bottom >= document.body.offsetHeight - 220) {
        wang_load_list(false);
      }
    },
    { passive: true }
  );

  async function wang_init() {
    var wang_res = await wang_request('/category/list');
    if (wang_res.code === 0) {
      wang_render_tabs(wang_res.data.list);
    }
    wang_load_list(true);
  }

  wang_init();
})();
