/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：管理端登录脚本（管理员账号登录、token 保存、已登录自动跳转）
*/
(function () {
  var wang_existing = wang_get_user();
  if (wang_get_token() && wang_existing && wang_existing.role === 'admin') {
    location.replace('index.html');
    return;
  }

  var wang_form = document.getElementById('wang_admin_login_form');
  var wang_error = document.getElementById('wang_admin_login_error');
  var wang_submit = document.getElementById('wang_admin_login_submit');

  function wang_show_error(wang_message) {
    wang_error.textContent = wang_message || '';
    if (wang_message) console.error('[wang_admin_login] ' + wang_message);
  }

  wang_form.addEventListener('submit', async function (wang_event) {
    wang_event.preventDefault();
    var wang_username = document.getElementById('wang_admin_username').value.trim();
    var wang_password = document.getElementById('wang_admin_password').value;

    if (!wang_username || !wang_password) {
      wang_show_error('请输入用户名和密码');
      return;
    }

    wang_show_error('');
    wang_submit.disabled = true;
    wang_submit.textContent = '登录中…';

    var wang_res = await wang_admin_request('/login', {
      method: 'POST',
      body: { username: wang_username, password: wang_password },
    });

    wang_submit.disabled = false;
    wang_submit.textContent = '登录管理后台';

    if (wang_res.code !== 0) {
      wang_show_error(wang_res.msg);
      return;
    }

    wang_set_auth(wang_res.data.token, wang_res.data.user);
    wang_toast('登录成功，正在进入管理后台');
    setTimeout(function () {
      location.href = 'index.html';
    }, 600);
  });
})();
