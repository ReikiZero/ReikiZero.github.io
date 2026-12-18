(function () {
  var EMAIL = 'paulandreiangeles@gmail.com';
  var PHONE = '09083794199';
  var MASCOT_SRC = 'mascot.png';

  var css = document.createElement('style');
  css.textContent = `
  html{scroll-padding-top:90px}
  nav{position:sticky;top:10px;z-index:50;align-items:center;padding:8px 24px;border-radius:40px;background:rgba(23,26,46,.92);border:1px solid rgba(255,255,255,.14)}
  .nav-link{padding:0 10px;border-radius:30px}
  .nav-link.active{background:rgba(255,79,139,.25)}
  #loader{position:fixed;inset:0;z-index:100;background:#1b1b22;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:Outfit,sans-serif;transition:opacity .5s}
  #loader .loader-mascot,#loader img{width:190px;height:190px;object-fit:contain;background:transparent !important;padding:0 !important;border-radius:0 !important;border:0 !important;box-shadow:none !important;image-rendering:pixelated;image-rendering:crisp-edges;animation:mascotBob 1.2s ease-in-out infinite}
  #loader p{margin:0}
  #loader b{font:700 72px Syne,sans-serif;line-height:1}
  #loader div{width:240px;height:5px;background:#333}
  #loader i{display:block;height:100%;width:0;background:#ff4f8b}
  @keyframes mascotBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @media(prefers-reduced-motion:reduce){#loader .loader-mascot,#loader img{animation:none}}
  .cbox{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:32px;background:rgba(23,26,46,.92);border-radius:20px;padding:32px}
  .row{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #3a3d55;padding:12px 0;overflow-wrap:anywhere}
  .cbox input,.cbox textarea{width:100%;box-sizing:border-box;margin:4px 0 12px;padding:12px;border-radius:12px;border:1px solid #555a75;background:#22263d;color:#fff;font:inherit}
  .cbox button{cursor:pointer;font:inherit;color:#fff;background:#2c304a;border:0;border-radius:30px;padding:8px 16px}
  .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
  .cbox .chips .on,.cbox .send{background:#ff4f8b;color:#1b1b22;font-weight:600}
  .cbox .send{width:100%;padding:14px}`;
  document.head.appendChild(css);

  // 1. Loading screen
  var load = document.createElement('div');
  load.id = 'loader';
  load.innerHTML = `<img src="${MASCOT_SRC}" alt="Goofy Code pixel mascot" class="loader-mascot"><p>LOADING REI_ART GALLERY</p><b>0%</b><div><i></i></div>`;
  document.body.appendChild(load);
  var n = 0;
  var timer = setInterval(function () {
    n++;
    load.querySelector('b').textContent = n + '%';
    load.querySelector('i').style.width = n + '%';
    if (n === 100) {
      clearInterval(timer);
      load.style.opacity = 0;
      setTimeout(function () { load.remove(); }, 500);
    }
  }, 20);

  // 2. Contact section
  var box = document.getElementById('gc-Contact');
  box.innerHTML = `
  <div class="cbox">
    <div>
      <h2 style="font:700 40px/1.15 Syne,sans-serif;margin-top:0">Want a piece or coaching?</h2>
      <div class="row"><span><b>Email</b><br>${EMAIL}</span><button type="button" data-copy="${EMAIL}">Copy</button></div>
      <div class="row"><span><b>Phone (SMART)</b><br>${PHONE}</span><button type="button" data-copy="${PHONE}">Copy</button></div>
      <div class="row"><span><b>Facebook</b><br>paul andrei angeles</span></div>
    </div>
    <form>
      <h3 style="margin-top:0">Send a message</h3>
      <div class="chips"><button type="button" class="on">Buy an artwork</button><button type="button">Poster coaching</button></div>
      <label>Name<input name="name" required></label>
      <label>Email<input name="email" type="email" required></label>
      <label>Message<textarea name="message" rows="5" maxlength="1000" required></textarea></label>
      <button class="send">Send message</button>
      <p role="status"></p>
    </form>
  </div>`;

  var form = box.querySelector('form');
  var status = form.querySelector('[role=status]');
  var topic = 'Buy an artwork';
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.copy) {
      navigator.clipboard.writeText(b.dataset.copy).then(function () { b.textContent = 'Copied'; });
    }
    if (b.parentNode.className === 'chips') {
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      topic = b.textContent;
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var send = form.querySelector('.send');
    var data = Object.fromEntries(new FormData(form));
    data._subject = 'Rei_Art Gallery: ' + topic;
    send.disabled = true;
    status.textContent = 'Sending...';
    fetch('https://formsubmit.co/ajax/' + EMAIL, {
      method: 'POST',
      signal: AbortSignal.timeout(20000),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (String(r.success) !== 'true') throw new Error(r.message);
        status.textContent = 'Thanks! Your message was sent.';
        form.reset();
      })
      .catch(function (err) { status.textContent = 'Not sent (' + (err.message || err.name) + '). Please email ' + EMAIL + ' instead.'; })
      .finally(function () { send.disabled = false; });
  });

  // Inquire buttons in the gallery fill in the form
  document.querySelectorAll('.inq').forEach(function (b) {
    b.addEventListener('click', function () {
      topic = 'Buy an artwork';
      form.querySelectorAll('.chips button').forEach(function (x) { x.classList.toggle('on', x.textContent === topic); });
      form.message.value = 'I am interested in "' + b.dataset.title + '" (' + b.dataset.mode + ').';
      box.scrollIntoView();
    });
  });

  // 3. Highlight the current section in the sticky bar
  var links = document.querySelectorAll('.nav-link');
  function mark() {
    var current = links[0];
    links.forEach(function (a) {
      var t = document.querySelector(a.getAttribute('href'));
      if (t.getBoundingClientRect().top < 150) current = a;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 5) current = links[links.length - 1];
    links.forEach(function (a) { a.classList.toggle('active', a === current); });
  }
  addEventListener('scroll', mark);
  mark();
})();
