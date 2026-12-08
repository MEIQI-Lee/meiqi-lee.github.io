/* 神经网络粒子背景 · 全站共用 */
(function () {
  const cv = document.getElementById('net');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W, H, pts = [];
  // 海军蓝 / 黄铜金 / 祖母绿
  const PALETTE = ['30,58,95', '201,162,39', '14,122,95'];

  function resize() {
    W = cv.width = window.innerWidth;
    H = cv.height = window.innerHeight;
    const n = Math.min(100, Math.floor((W * H) / 18000));
    pts = [];
    for (let i = 0; i < n; i++) {
      pts.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() * 1.5 + .6,
        c: PALETTE[Math.floor(Math.random() * 3)]
      });
    }
  }
  window.addEventListener('resize', resize);
  resize();

  let mx = -1e4, my = -1e4;
  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
      ctx.fillStyle = `rgba(${p.c},.55)`; ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) {
          ctx.strokeStyle = `rgba(${a.c},${(1 - d / 140) * .18})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      const d = Math.hypot(p.x - mx, p.y - my);
      if (d < 180) {
        ctx.strokeStyle = `rgba(${p.c},${(1 - d / 180) * .4})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mx, my); ctx.stroke();
      }
    }
    requestAnimationFrame(loop);
  })();
})();
