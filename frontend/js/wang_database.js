/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
(function () {
  const wang_test_btn = document.getElementById('wang_test_btn');
  const wang_result = document.getElementById('wang_db_result');
  if (!wang_test_btn || !wang_result) return;

  wang_test_btn.addEventListener('click', async function wang_handle_test() {
    const wang_username = document.getElementById('wang_db_username').value.trim();
    const wang_password = document.getElementById('wang_db_password').value;
    wang_result.textContent = '正在测试连接...';
    wang_result.className = 'wang_result';

    try {
      const wang_response = await fetch('/api/test-db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wang_username, wang_password }),
      });
      const wang_data = await wang_response.json();
      console.log('wang database test response:', wang_data);
      if (wang_data.code === 0) {
        wang_result.textContent = '连接成功：' + wang_data.msg;
        wang_result.className = 'wang_result wang_result_success';
      } else {
        console.error('wang database test error:', wang_data.msg);
        wang_result.textContent = '连接失败：' + wang_data.msg;
        wang_result.className = 'wang_result wang_result_error';
      }
    } catch (wang_error) {
      console.error('wang request error:', wang_error);
      wang_result.textContent = '请求失败：' + wang_error.message;
      wang_result.className = 'wang_result wang_result_error';
    }
  });
})();
