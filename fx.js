(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style');
  css.textContent = `
  body>div:not(#loader):not(#lb){position:relative;z-index:1}
  #sky{position:fixed;inset:0;z-index:0;pointer-events:none}
  #glow{position:fixed;left:0;top:0;width:360px;height:360px;margin:-180px 0 0 -180px;border-radius:50%;pointer-events:none;z-index:0;background:radial-gradient(circle,rgba(255,138,200,.28),transparent 65%);transition:opacity .3s}
  #bar{position:fixed;left:0;top:0;height:4px;width:0;z-index:60;background:linear-gradient(90deg,#ffc51f,#ff4f8b,#8ea0ff)}
  h1{background:linear-gradient(100deg,#fff 20%,#ffc51f 45%,#ff8fb1 60%,#fff 80%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 6s linear infinite}
  @keyframes shine{to{background-position:-250% 0}}
  .mascot-cta{animation:float 3.2s ease-in-out infinite}
  @keyframes float{50%{transform:translateY(-12px) rotate(3deg)}}
  svg[aria-label="Framed artwork"]{animation:float 5s ease-in-out infinite}
  .rv{opacity:0}
  .rv.in{opacity:1;animation:bloom .9s cubic-bezier(.2,.9,.3,1.2) var(--d,0s) backwards}
  @keyframes bloom{from{opacity:0;transform:translateY(50px) scale(.8);filter:blur(10px)}}
  .tilt{transition:box-shadow .3s;will-change:transform;position:relative}
  .tilt:hover{box-shadow:0 0 28px rgba(255,79,139,.55),0 0 0 1px rgba(255,143,177,.7)}
  .tilt .thumb{cursor:zoom-in;transition:transform .4s}
  .tilt:hover .thumb{transform:scale(1.04)}
  #lb{position:fixed;inset:0;z-index:90;background:rgba(10,8,25,.92);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;color:#fff;font-family:Outfit,sans-serif;padding:20px;text-align:center}
  #lb.on{display:flex;animation:fade .35s}
  @keyframes fade{from{opacity:0}}
  #lb .pic{width:min(80vw,560px);height:min(55vh,420px);border-radius:16px;box-shadow:0 0 70px rgba(255,79,139,.55);display:flex;align-items:center;justify-content:center;font:700 26px Syne,sans-serif;overflow:hidden}
  #lb .pic img{width:100%;height:100%;object-fit:contain}
  #lb button{cursor:pointer;font:inherit;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);border-radius:30px;padding:10px 22px}
  #lb .nav{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
  #lb .go{background:#ff4f8b;color:#1b1b22;font-weight:600;border:0}`;
  document.head.appendChild(css);

  // Starry, drifting particle sky that reacts to the mouse
  var cv = document.createElement('canvas');
  cv.id = 'sky';
  document.body.prepend(cv);
  var cx = cv.getContext('2d'), W, H, dots = [], mx = -999, my = -999;
  function size() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    dots = [];
    for (var i = 0; i < Math.min(90, W / 14); i++)
      dots.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, r: Math.random() * 2 + .8 });
  }
  size(); addEventListener('resize', size);
  function draw() {
    cx.clearRect(0, 0, W, H);
    dots.forEach(function (d, i) {
      if (!calm) { d.x += d.vx; d.y += d.vy; }
      if (d.x < 0 || d.x > W) d.vx *= -1;
      if (d.y < 0 || d.y > H) d.vy *= -1;
      cx.fillStyle = 'rgba(255,255,255,.75)';
      cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 7); cx.fill();
      for (var j = i + 1; j < dots.length; j++) {
        var e = dots[j], dist = Math.hypot(d.x - e.x, d.y - e.y);
        if (dist < 120) { cx.strokeStyle = 'rgba(255,200,230,' + (.35 - dist / 400) + ')'; cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(e.x, e.y); cx.stroke(); }
      }
      var m = Math.hypot(d.x - mx, d.y - my);
      if (m < 160) { cx.strokeStyle = 'rgba(255,197,31,' + (.6 - m / 300) + ')'; cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(mx, my); cx.stroke(); }
    });
    if (!calm) requestAnimationFrame(draw);
  }
  draw();

  var glow = document.createElement('div'); glow.id = 'glow'; document.body.appendChild(glow);
  var bar = document.createElement('div'); bar.id = 'bar'; document.body.appendChild(bar);
  addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; glow.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; });
  addEventListener('scroll', function () {
    var h = document.documentElement;
    bar.style.width = (scrollY / (h.scrollHeight - innerHeight || 1) * 100) + '%';
  });

  // Sections bloom in as you scroll
  var targets = document.querySelectorAll('#gc-Home > div > div, #gc-Home > div:last-child > div, #gc-Gallery h2, #gc-Gallery p, #gc-Gallery .inq, #gc-Coaching h2, #gc-Coaching p, .cbox');
  var cards = document.querySelectorAll('#gc-Gallery .inq');
  var items = [];
  cards.forEach(function (b) { items.push(b.parentNode); });
  document.querySelectorAll('#gc-Coaching div > div').forEach(function (c) { if (c.querySelector(':scope > h3')) items.push(c); });
  document.querySelectorAll('#gc-Gallery h2, #gc-Gallery > p, #gc-Coaching h2, #gc-Coaching > p, .cbox, #gc-Home > div:last-child > div').forEach(function (c) { items.push(c); });
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: .15 });
  items.forEach(function (el, i) {
    el.classList.add('rv');
    el.style.setProperty('--d', (i % 3) * .12 + 's');
    if (calm) el.classList.add('in'); else io.observe(el);
  });

  // 3D tilt on artwork cards
  if (!calm && matchMedia('(hover:hover)').matches) {
    cards.forEach(function (b) {
      var c = b.parentNode;
      c.classList.add('tilt');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(700px) rotateY(' + x * 14 + 'deg) rotateX(' + -y * 14 + 'deg) translateZ(8px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }

  // Full-screen art viewer
  var lb = document.createElement('div');
  lb.id = 'lb';
  lb.innerHTML = '<div class="pic"></div><h2 style="margin:0"></h2><p style="margin:0"></p><div class="nav"><button type="button" data-a="prev">Previous</button><button type="button" class="go" data-a="inq">Inquire about this piece</button><button type="button" data-a="next">Next</button><button type="button" data-a="close">Close</button></div>';
  document.body.appendChild(lb);
  var cur = 0, list = Array.prototype.slice.call(cards);
  function show(i) {
    cur = (i + list.length) % list.length;
    var c = list[cur].parentNode, t = c.querySelector('.thumb'), pic = lb.querySelector('.pic');
    pic.style.background = t.style.background;
    pic.innerHTML = t.innerHTML;
    lb.querySelector('h2').textContent = list[cur].dataset.title;
    lb.querySelector('p').textContent = c.querySelector('.tag').textContent + ' · ' + c.querySelector('p').textContent;
    lb.classList.add('on');
  }
  function close() { lb.classList.remove('on'); }
  list.forEach(function (b, i) {
    b.parentNode.querySelector('.thumb').addEventListener('click', function () { show(i); });
  });
  lb.addEventListener('click', function (e) {
    var a = e.target.dataset.a;
    if (a === 'prev') show(cur - 1);
    else if (a === 'next') show(cur + 1);
    else if (a === 'inq') { close(); list[cur].click(); }
    else if (a === 'close' || e.target === lb) close();
  });
  addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
