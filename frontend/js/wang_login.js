/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：登录页脚本（canvas 图形验证码、表单校验、登录并保存 token）
*/
(function () {
  var wang_canvas = document.getElementById('wang_captcha_canvas');
  var wang_ctx = wang_canvas.getContext('2d');
  var wang_captcha_code = '';
  var wang_form = document.getElementById('wang_login_form');
  var wang_error = document.getElementById('wang_login_error');
  var wang_submit = document.getElementById('wang_login_submit');

  function wang_random_color(wang_min, wang_max) {
    var wang_r = wang_min + Math.floor(Math.random() * (wang_max - wang_min));
    var wang_g = wang_min + Math.floor(Math.random() * (wang_max - wang_min));
    var wang_b = wang_min + Math.floor(Math.random() * (wang_max - wang_min));
    return 'rgb(' + wang_r + ',' + wang_g + ',' + wang_b + ')';
  }

  function wang_draw_captcha() {
    var wang_chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var wang_width = wang_canvas.width;
    var wang_height = wang_canvas.height;
    wang_captcha_code = '';
    wang_ctx.fillStyle = '#f1f1f4';
    wang_ctx.fillRect(0, 0, wang_width, wang_height);

    for (var wang_i = 0; wang_i < 4; wang_i++) {
      var wang_char = wang_chars[Math.floor(Math.random() * wang_chars.length)];
      wang_captcha_code += wang_char;
      wang_ctx.save();
      wang_ctx.translate(14 + wang_i * 22, wang_height / 2 + 6);
      wang_ctx.rotate((Math.random() - 0.5) * 0.5);
      wang_ctx.font = 'bold ' + (20 + Math.floor(Math.random() * 4)) + 'px Arial';
      wang_ctx.fillStyle = wang_random_color(40, 180);
      wang_ctx.fillText(wang_char, 0, 0);
      wang_ctx.restore();
    }

    for (var wang_j = 0; wang_j < 4; wang_j++) {
      wang_ctx.beginPath();
      wang_ctx.moveTo(Math.random() * wang_width, Math.random() * wang_height);
      wang_ctx.lineTo(Math.random() * wang_width, Math.random() * wang_height);
      wang_ctx.strokeStyle = wang_random_color(150, 220);
      wang_ctx.lineWidth = 1;
      wang_ctx.stroke();
    }

    for (var wang_k = 0; wang_k < 24; wang_k++) {
      wang_ctx.beginPath();
      wang_ctx.arc(Math.random() * wang_width, Math.random() * wang_height, 1, 0, Math.PI * 2);
      wang_ctx.fillStyle = wang_random_color(120, 210);
      wang_ctx.fill();
    }
    console.log('[wang_login] 验证码已刷新：' + wang_captcha_code);
  }

  function wang_show_error(wang_message) {
    wang_error.textContent = wang_message || '';
    if (wang_message) {
      console.error('[wang_login] ' + wang_message);
    }
  }

  function wang_safe_redirect() {
    var wang_redirect = wang_qs('redirect');
    if (!wang_redirect || /^https?:/i.test(wang_redirect)) return 'profile.html';
    return wang_redirect;
  }

  function wang_refresh_captcha() {
    wang_draw_captcha();
    var wang_input = document.getElementById('wang_login_captcha');
    if (wang_input) wang_input.value = '';
  }

  wang_canvas.addEventListener('click', wang_refresh_captcha);

  wang_form.addEventListener('submit', async function (wang_event) {
    wang_event.preventDefault();
    var wang_username = document.getElementById('wang_login_username').value.trim();
    var wang_password = document.getElementById('wang_login_password').value;
    var wang_captcha = document.getElementById('wang_login_captcha').value.trim();

    if (!wang_username || !wang_password) {
      wang_show_error('请输入用户名和密码');
      return;
    }
    if (!wang_captcha) {
      wang_show_error('请输入图形验证码');
      return;
    }
    if (wang_captcha.toUpperCase() !== wang_captcha_code) {
      wang_show_error('验证码不正确，请重新输入');
      wang_refresh_captcha();
      return;
    }

    wang_show_error('');
    wang_submit.disabled = true;
    wang_submit.textContent = '登录中…';

    var wang_res = await wang_request('/user/login', {
      method: 'POST',
      body: { username: wang_username, password: wang_password },
    });

    wang_submit.disabled = false;
    wang_submit.textContent = '登录';

    if (wang_res.code !== 0) {
      wang_show_error(wang_res.msg);
      wang_refresh_captcha();
      return;
    }

    wang_set_auth(wang_res.data.token, wang_res.data.user);
    wang_toast('登录成功');
    var wang_target = wang_safe_redirect();
    setTimeout(function () {
      location.href = wang_target;
    }, 500);
  });

  document.getElementById('wang_demo_fill').addEventListener('click', function () {
    document.getElementById('wang_login_username').value = 'wangdajun';
    document.getElementById('wang_login_password').value = '123456';
    document.getElementById('wang_login_captcha').value = wang_captcha_code;
    wang_show_error('');
    wang_toast('已填入演示账号');
  });

  wang_draw_captcha();

  var wang_redirect = wang_qs('redirect');
  if (wang_redirect) {
    document.getElementById('wang_login_register').href = 'register.html?redirect=' + encodeURIComponent(wang_redirect);
  }
})();
