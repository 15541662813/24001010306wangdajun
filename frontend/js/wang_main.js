/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
(function () {
  const wang_canvas = document.getElementById('wang_canvas_bg');
  if (!wang_canvas) return;

  const wang_ctx = wang_canvas.getContext('2d');
  let wang_particles = [];
  const wang_colors = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ff9f1c'];

  function wang_resize() {
    wang_canvas.width = window.innerWidth;
    wang_canvas.height = window.innerHeight;
    wang_particles = [];
    const wang_count = Math.floor((wang_canvas.width * wang_canvas.height) / 14000);
    for (let wang_index = 0; wang_index < wang_count; wang_index++) {
      wang_particles.push({
        wang_x: Math.random() * wang_canvas.width,
        wang_y: Math.random() * wang_canvas.height,
        wang_radius: 6 + Math.random() * 14,
        wang_speed_y: 0.3 + Math.random() * 0.8,
        wang_speed_x: (Math.random() - 0.5) * 0.4,
        wang_color: wang_colors[Math.floor(Math.random() * wang_colors.length)],
      });
    }
  }

  function wang_draw() {
    wang_ctx.clearRect(0, 0, wang_canvas.width, wang_canvas.height);
    wang_particles.forEach((wang_particle) => {
      wang_ctx.beginPath();
      wang_ctx.arc(wang_particle.wang_x, wang_particle.wang_y, wang_particle.wang_radius, 0, Math.PI * 2);
      wang_ctx.fillStyle = wang_particle.wang_color;
      wang_ctx.globalAlpha = 0.45;
      wang_ctx.fill();
      wang_ctx.globalAlpha = 1;

      wang_particle.wang_y -= wang_particle.wang_speed_y;
      wang_particle.wang_x += wang_particle.wang_speed_x;
      if (wang_particle.wang_y + wang_particle.wang_radius < 0) {
        wang_particle.wang_y = wang_canvas.height + wang_particle.wang_radius;
        wang_particle.wang_x = Math.random() * wang_canvas.width;
      }
    });
    requestAnimationFrame(wang_draw);
  }

  window.addEventListener('resize', wang_resize);
  wang_resize();
  wang_draw();
})();
