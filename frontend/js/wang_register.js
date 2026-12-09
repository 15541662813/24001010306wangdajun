/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：注册页脚本（表单正则校验 + 调用注册接口 + 跳转登录）
*/
(function () {
  var wang_form = document.getElementById('wang_register_form');
  var wang_error = document.getElementById('wang_register_error');
  var wang_submit = document.getElementById('wang_register_submit');
  var wang_username_rule = /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/;
  var wang_phone_rule = /^1[3-9]\d{9}$/;

  function wang_show_error(wang_message) {
    wang_error.textContent = wang_message || '';
    if (wang_message) {
      console.error('[wang_register] ' + wang_message);
    }
  }

  wang_form.addEventListener('submit', async function (wang_event) {
    wang_event.preventDefault();
    var wang_username = document.getElementById('wang_register_username').value.trim();
    var wang_nickname = document.getElementById('wang_register_nickname').value.trim();
    var wang_phone = document.getElementById('wang_register_phone').value.trim();
    var wang_password = document.getElementById('wang_register_password').value;
    var wang_confirm = document.getElementById('wang_register_confirm').value;

    if (!wang_username_rule.test(wang_username)) {
      wang_show_error('用户名需以字母开头，3-20 位字母、数字或下划线');
      return;
    }
    if (wang_nickname.length > 20) {
      wang_show_error('昵称长度不能超过 20 个字符');
      return;
    }
    if (wang_phone && !wang_phone_rule.test(wang_phone)) {
      wang_show_error('手机号格式不正确');
      return;
    }
    if (wang_password.length < 6 || wang_password.length > 20) {
      wang_show_error('密码长度需为 6-20 位');
      return;
    }
    if (wang_password !== wang_confirm) {
      wang_show_error('两次输入的密码不一致');
      return;
    }

    wang_show_error('');
    wang_submit.disabled = true;
    wang_submit.textContent = '注册中…';

    var wang_res = await wang_request('/user/register', {
      method: 'POST',
      body: {
        username: wang_username,
        nickname: wang_nickname,
        phone: wang_phone,
        password: wang_password,
      },
    });

    wang_submit.disabled = false;
    wang_submit.textContent = '注册';

    if (wang_res.code !== 0) {
      wang_show_error(wang_res.msg);
      return;
    }

    wang_toast('注册成功，即将前往登录');
    var wang_redirect = wang_qs('redirect');
    var wang_url = 'login.html';
    if (wang_redirect && !/^https?:/i.test(wang_redirect)) {
      wang_url += '?redirect=' + encodeURIComponent(wang_redirect);
    }
    setTimeout(function () {
      location.href = wang_url;
    }, 800);
  });

  var wang_redirect = wang_qs('redirect');
  if (wang_redirect) {
    document.getElementById('wang_register_login').href =
      'login.html?redirect=' + encodeURIComponent(wang_redirect);
  }
})();
