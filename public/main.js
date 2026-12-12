(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* thanh trên đổi bóng khi cuộn */
  const top = $('#top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* hiệu ứng xuất hiện khi cuộn tới */
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach((el, i) => {
      if (el.getBoundingClientRect().top > innerHeight * .92) {
        el.classList.add('wait');
        el.style.transitionDelay = (i % 4) * 60 + 'ms';
        io.observe(el);
      }
    });
  }

  /* đồng hồ đo 72% và thanh 4/5 ở hero */
  const gauge = $('.f-gauge'), bar = $('.f-bar'), count = $('.count');
  requestAnimationFrame(() => setTimeout(() => {
    gauge.classList.add('go'); bar.classList.add('go');
    if (reduced) return;
    const to = +count.dataset.to, t0 = performance.now(), d = 1400;
    const step = now => {
      const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3);
      count.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, 250));

  /* tính năng: bấm từng mục để đổi màn hình điện thoại (máy tính) */
  const feats = $$('.feat'), stage = $('#feat-screen'), stageImg = $('#feat-screen img');
  const desktop = matchMedia('(min-width: 921px)');
  const select = btn => {
    if (btn.classList.contains('on')) return;
    feats.forEach(b => { const on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const src = btn.dataset.img, alt = btn.dataset.alt;
    if (stageImg.getAttribute('src') === src) { stageImg.alt = alt; return; }
    stage.classList.add('swap');
    setTimeout(() => {
      stageImg.src = src; stageImg.alt = alt;
      const done = () => stage.classList.remove('swap');
      stageImg.complete ? done() : stageImg.addEventListener('load', done, { once: true });
    }, reduced ? 0 : 220);
  };
  feats.forEach(b => {
    b.addEventListener('click', () => { if (desktop.matches) select(b); });
    b.addEventListener('mouseenter', () => { if (desktop.matches && matchMedia('(hover:hover)').matches) select(b); });
  });
  /* tải trước ảnh các màn hình */
  [...new Set(feats.map(b => b.dataset.img))].forEach(s => { const i = new Image(); i.src = s; });

  /* đánh dấu mục đang xem trên thanh điều hướng */
  const navLinks = $$('.nav a'), bLinks = $$('.bnav a');
  const ids = ['trang-chu', 'gioi-thieu', 'tinh-nang', 'loi-ich', 'phan-hoi', 'hoi-dap', 've-chung-toi', 'gop-y'];
  const bMap = { 'trang-chu': 'trang-chu', 'gioi-thieu': 'trang-chu', 'tinh-nang': 'tinh-nang', 'loi-ich': 'tinh-nang', 'phan-hoi': 'phan-hoi', 'hoi-dap': 'phan-hoi', 've-chung-toi': 've-chung-toi', 'gop-y': 'gop-y' };
  const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
  const markActive = () => {
    const y = innerHeight * .35;
    let cur = secs[0].id;
    for (const s of secs) if (s.getBoundingClientRect().top <= y) cur = s.id;
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
    bLinks.forEach(a => a.classList.toggle('on', a.dataset.s === bMap[cur]));
  };
  addEventListener('scroll', markActive, { passive: true });
  markActive();

  /* hỏi đáp: mở một câu thì đóng các câu khác */
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) $$('.faq details').forEach(o => { if (o !== d) o.open = false; });
  }));

  /* form góp ý: gửi qua Netlify Forms, không tải lại trang */
  const form = $('#gopyForm'), msg = $('#formMsg');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]'), label = btn.querySelector('span');
    btn.disabled = true; label.textContent = 'Đang gửi…'; msg.hidden = true;
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      msg.className = 'form-msg ok';
      msg.textContent = 'Cảm ơn bạn! Nhóm AIMAZING đã nhận được góp ý.';
    } catch (err) {
      msg.className = 'form-msg err';
      msg.textContent = 'Chưa gửi được góp ý. Bạn kiểm tra kết nối mạng rồi thử lại nhé.';
    } finally {
      msg.hidden = false; btn.disabled = false; label.textContent = 'Gửi góp ý';
    }
  });
})();
