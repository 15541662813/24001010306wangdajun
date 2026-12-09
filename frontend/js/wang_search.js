/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：搜索结果页脚本（关键词搜索、历史记录 localStorage、热门搜索、关键词高亮）
*/
(function () {
  var wang_history_key = 'wang_search_history';
  var wang_hot_words = ['华语流行', '深夜治愈', '古典', '电子', '民谣', '轻音乐', '摇滚', '说唱'];

  var wang_form = document.getElementById('wang_search_form');
  var wang_input = document.getElementById('wang_search_input');
  var wang_history_box = document.getElementById('wang_history_chips');
  var wang_hot_box = document.getElementById('wang_hot_chips');
  var wang_result_section = document.getElementById('wang_search_result_section');
  var wang_grid = document.getElementById('wang_search_grid');
  var wang_total_box = document.getElementById('wang_search_total');
  var wang_empty = document.getElementById('wang_search_empty');

  function wang_get_history() {
    try {
      return JSON.parse(localStorage.getItem(wang_history_key) || '[]');
    } catch (wang_error) {
      return [];
    }
  }

  function wang_save_history(wang_keyword) {
    var wang_list = wang_get_history().filter(function (wang_item) {
      return wang_item !== wang_keyword;
    });
    wang_list.unshift(wang_keyword);
    localStorage.setItem(wang_history_key, JSON.stringify(wang_list.slice(0, 10)));
    wang_render_history();
  }

  function wang_render_history() {
    var wang_list = wang_get_history();
    if (!wang_list.length) {
      wang_history_box.innerHTML = '<span class="wang_text_btn">暂无搜索历史</span>';
      return;
    }
    wang_history_box.innerHTML = wang_list
      .map(function (wang_item) {
        return '<button class="wang_chip" type="button" data-kw="' + wang_escape(wang_item) + '">' + wang_escape(wang_item) + '</button>';
      })
      .join('');
  }

  function wang_render_hot() {
    wang_hot_box.innerHTML = wang_hot_words
      .map(function (wang_item) {
        return '<button class="wang_chip" type="button" data-kw="' + wang_escape(wang_item) + '">' + wang_escape(wang_item) + '</button>';
      })
      .join('');
  }

  function wang_highlight(wang_text, wang_keyword) {
    var wang_safe = wang_escape(wang_text || '');
    if (!wang_keyword) return wang_safe;
    var wang_pattern = wang_escape(wang_keyword).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return wang_safe.replace(new RegExp(wang_pattern, 'gi'), function (wang_match) {
      return '<span class="wang_search_keyword">' + wang_match + '</span>';
    });
  }

  function wang_result_card(wang_item, wang_keyword) {
    return (
      '<a class="wang_pl_card" href="playlist-detail.html?id=' +
      wang_item.id +
      '">' +
      '<div class="wang_pl_cover">' +
      '<img src="' +
      wang_escape(wang_item.cover || 'images/wang_cover_chinese_pop.jpg') +
      '" alt="' +
      wang_escape(wang_item.title) +
      '" loading="lazy">' +
      '<span class="wang_pl_badge"><i class="wang_icon wang_icon-headphones"></i>' +
      wang_format_count(wang_item.play_count) +
      '</span>' +
      '</div>' +
      '<p class="wang_pl_title">' +
      wang_highlight(wang_item.title, wang_keyword) +
      '</p>' +
      '<p class="wang_pl_meta">' +
      wang_escape(wang_item.category_name || '歌单') +
      ' · ' +
      (wang_item.song_count || 0) +
      ' 首</p>' +
      '</a>'
    );
  }

  async function wang_do_search(wang_keyword) {
    var wang_kw = String(wang_keyword || '').trim();
    if (!wang_kw) {
      wang_toast('请输入搜索关键词');
      return;
    }
    wang_input.value = wang_kw;
    wang_result_section.hidden = false;
    wang_grid.innerHTML = '<div class="wang_empty_small wang_grid_empty">正在搜索…</div>';
    wang_empty.hidden = true;

    var wang_res = await wang_request('/playlist/search?kw=' + encodeURIComponent(wang_kw) + '&page=1&size=20');
    if (wang_res.code !== 0) {
      wang_toast(wang_res.msg);
      wang_grid.innerHTML = '';
      wang_empty.hidden = false;
      return;
    }

    var wang_list = wang_res.data.list || [];
    wang_total_box.textContent = '共 ' + wang_res.data.total + ' 个结果';
    wang_grid.innerHTML = wang_list.map(function (wang_item) {
      return wang_result_card(wang_item, wang_kw);
    }).join('');
    wang_empty.hidden = wang_list.length > 0;

    wang_save_history(wang_kw);
    var wang_url = 'search.html?kw=' + encodeURIComponent(wang_kw);
    history.replaceState(null, '', wang_url);
    wang_result_section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  wang_form.addEventListener('submit', function (wang_event) {
    wang_event.preventDefault();
    wang_do_search(wang_input.value);
  });

  wang_history_box.addEventListener('click', function (wang_event) {
    var wang_chip = wang_event.target.closest('.wang_chip');
    if (wang_chip) wang_do_search(wang_chip.getAttribute('data-kw'));
  });

  wang_hot_box.addEventListener('click', function (wang_event) {
    var wang_chip = wang_event.target.closest('.wang_chip');
    if (wang_chip) wang_do_search(wang_chip.getAttribute('data-kw'));
  });

  document.getElementById('wang_history_clear').addEventListener('click', function () {
    localStorage.removeItem(wang_history_key);
    wang_render_history();
    wang_toast('搜索历史已清空');
  });

  async function wang_init() {
    var wang_res = await wang_request('/category/list');
    if (wang_res.code === 0) {
      wang_hot_words = (wang_res.data.list || []).map(function (wang_item) {
        return wang_item.name;
      });
    }
    wang_render_hot();
    wang_render_history();

    var wang_kw = wang_qs('kw');
    if (wang_kw) {
      wang_input.value = wang_kw;
      wang_do_search(wang_kw);
    }
  }

  wang_init();
})();
