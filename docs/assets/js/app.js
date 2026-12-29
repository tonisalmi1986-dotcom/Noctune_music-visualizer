(() => {
  const $ = (s) => document.querySelector(s);
  $('#year').textContent = new Date().getFullYear();
  const dialog = $('#noticeDialog');
  const showNotice = () => dialog.showModal();
  $('#signInBtn').addEventListener('click', () => { window.location.href = 'pages/login.html'; });
  $('#joinBtn').addEventListener('click', () => { window.location.href = 'pages/login.html?mode=signup'; });
  $('#dialogClose').addEventListener('click', () => dialog.close());
  $('#dialogOk').addEventListener('click', () => dialog.close());
  $('#menuToggle').addEventListener('click', () => $('.desktop-nav').classList.toggle('open'));
  document.querySelectorAll('.desktop-nav a').forEach(a => a.addEventListener('click', () => $('.desktop-nav').classList.remove('open')));
  // Lightweight ambient particles; respects reduced-motion preferences.
  const canvas = $('#particles'), ctx = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, points = [];
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
    points = Array.from({length: Math.min(65, Math.floor(innerWidth / 20))}, () => ({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.16,vy:(Math.random()-.5)*.16,r:Math.random()*1.5+.3}));
  }
  function draw() {
    ctx.clearRect(0,0,w,h);
    points.forEach(p => {
      if (!reduceMotion) { p.x += p.vx; p.y += p.vy; if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1; }
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(127,210,245,.45)';ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  addEventListener('resize', resize, {passive:true}); resize(); draw();
})();