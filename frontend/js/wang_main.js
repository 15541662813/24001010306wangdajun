/*
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
*/
(function () {
  const wangCanvas = document.getElementById('wangCanvasBg');
  if (!wangCanvas) return;

  const wangCtx = wangCanvas.getContext('2d');
  let wangParticles = [];
  const wangColors = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ff9f1c'];

  function wangResize() {
    wangCanvas.width = window.innerWidth;
    wangCanvas.height = window.innerHeight;
    wangParticles = [];
    const wangCount = Math.floor((wangCanvas.width * wangCanvas.height) / 14000);
    for (let wangIndex = 0; wangIndex < wangCount; wangIndex++) {
      wangParticles.push({
        wangX: Math.random() * wangCanvas.width,
        wangY: Math.random() * wangCanvas.height,
        wangRadius: 6 + Math.random() * 14,
        wangSpeedY: 0.3 + Math.random() * 0.8,
        wangSpeedX: (Math.random() - 0.5) * 0.4,
        wangColor: wangColors[Math.floor(Math.random() * wangColors.length)],
      });
    }
  }

  function wangDraw() {
    wangCtx.clearRect(0, 0, wangCanvas.width, wangCanvas.height);
    wangParticles.forEach((wangParticle) => {
      wangCtx.beginPath();
      wangCtx.arc(wangParticle.wangX, wangParticle.wangY, wangParticle.wangRadius, 0, Math.PI * 2);
      wangCtx.fillStyle = wangParticle.wangColor;
      wangCtx.globalAlpha = 0.45;
      wangCtx.fill();
      wangCtx.globalAlpha = 1;

      wangParticle.wangY -= wangParticle.wangSpeedY;
      wangParticle.wangX += wangParticle.wangSpeedX;
      if (wangParticle.wangY + wangParticle.wangRadius < 0) {
        wangParticle.wangY = wangCanvas.height + wangParticle.wangRadius;
        wangParticle.wangX = Math.random() * wangCanvas.width;
      }
    });
    requestAnimationFrame(wangDraw);
  }

  window.addEventListener('resize', wangResize);
  wangResize();
  wangDraw();
})();
