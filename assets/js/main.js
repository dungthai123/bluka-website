/* BLUKA – tương tác & animation. Không dùng thư viện ngoài. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Chữ do JavaScript tạo ra, theo ngôn ngữ của trang
  const L = root.lang === 'en' ? {
    open: 'Open menu', close: 'Close menu', cat: 'Category',
    none: 'No suggestions on this page. Press Enter to search the whole bluka.vn store (in Vietnamese).',
    head: 'BLUKA quote request', name: 'Name', tel: 'Phone', group: 'Product group', msg: 'Details', ask: 'Please advise',
    copied: 'Copied. Open Zalo and paste to send:', copy: 'Copy the text below and send it by Zalo or email:', zalo: 'Open Zalo +84 928 930 123', mail: 'Send by email'
  } : root.lang.startsWith('zh') ? {
    open: '打开菜单', close: '关闭菜单', cat: '产品分类',
    none: '本页没有匹配的产品。按回车键可在 bluka.vn 商城中搜索（越南语）。',
    head: 'BLUKA 报价请求', name: '姓名', tel: '电话', group: '产品类别', msg: '内容', ask: '需要进一步咨询',
    copied: '内容已复制。打开 Zalo 粘贴即可发送：', copy: '请复制以下内容，通过 Zalo 或邮件发送：', zalo: '打开 Zalo +84 928 930 123', mail: '通过邮件发送'
  } : {
    open: 'Mở menu', close: 'Đóng menu', cat: 'Danh mục',
    none: 'Chưa có gợi ý trên trang này. Nhấn Enter để tìm trong toàn bộ cửa hàng bluka.vn.',
    head: 'Yêu cầu báo giá BLUKA', name: 'Họ tên', tel: 'Điện thoại', group: 'Nhóm sản phẩm', msg: 'Nội dung', ask: 'Cần tư vấn thêm',
    copied: 'Đã sao chép nội dung. Mở Zalo rồi dán để gửi:', copy: 'Sao chép nội dung dưới đây rồi gửi qua Zalo hoặc email:', zalo: 'Mở Zalo 092 893 0123', mail: 'Gửi qua email'
  };
  const clamp = v => Math.min(1, Math.max(0, v));

  /* ---------- Hiệu ứng khi vào màn hình ---------- */
  $$('ul,ol').forEach(l => [...l.children].forEach((c, i) => c.classList.contains('up2') && c.style.setProperty('--i', i)));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-n]', e.target).forEach(count);
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  $$('.up,.up2,.wipe,.c3').forEach(e => io.observe(e));
  function count(el) {
    if (calm) return;
    const end = +el.dataset.n, t0 = performance.now();
    const step = t => {
      const p = clamp((t - t0) / 1300);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Hiệu ứng theo cuộn: tiến độ trang, ảnh đầu trang, dòng quy trình ---------- */
  const prog = $('#prog'), photo = $('.c2 img'), flow = $('#flow'), head = $('#head');
  let queued = false;
  function frame() {
    queued = false;
    const vh = innerHeight;
    prog.style.transform = `scaleX(${clamp(scrollY / (root.scrollHeight - vh))})`;
    const r = flow.getBoundingClientRect();
    flow.style.setProperty('--p', calm ? 1 : clamp((vh * 0.85 - r.top) / (vh * 0.6)));
    if (!calm && scrollY < vh) photo.style.transform = `scale(${1 + scrollY / vh * 0.14})`;
  }
  const tick = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  frame();

  /* ---------- Danh mục mở rộng: rê chuột, bấm hoặc dùng bàn phím ---------- */
  const panels = $$('.panel');
  const fit = p => {
    const d = $('.pd', p);
    d.style.height = 'auto';
    p.style.setProperty('--h', d.offsetHeight + 'px');
  };
  function open(p) {
    if (p.classList.contains('on')) return;
    panels.forEach(x => {
      x.classList.toggle('on', x === p);
      $('button', x).setAttribute('aria-expanded', x === p);
    });
    fit(p);
  }
  const hover = matchMedia('(hover:hover) and (min-width:861px)');
  let wait;
  panels.forEach(p => {
    $('button', p).onclick = () => open(p);
    p.onpointerenter = () => { if (hover.matches) { clearTimeout(wait); wait = setTimeout(() => open(p), 90); } };
    p.onpointerleave = () => clearTimeout(wait);
  });
  const refit = () => fit($('.panel.on'));
  refit();
  const ro = new ResizeObserver(refit);
  panels.forEach(p => ro.observe($('.pd', p)));

  /* ---------- Lọc sản phẩm ---------- */
  $('#chips').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const run = () => {
      $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('#grid .p').forEach(p => { p.hidden = b.dataset.f && p.dataset.c !== b.dataset.f; });
    };
    document.startViewTransition && !calm ? document.startViewTransition(run) : run();
  };

  /* ---------- Menu di động + mục đang xem ---------- */
  const burger = $('#burger');
  const menu = on => {
    root.style.setProperty('--navtop', head.getBoundingClientRect().bottom + 'px');
    root.classList.toggle('menu-open', on);
    burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? L.close : L.open);
  };
  burger.onclick = () => menu(!root.classList.contains('menu-open'));
  $('#nav').onclick = e => { if (e.target.closest('a')) menu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  matchMedia('(min-width:1161px)').addEventListener('change', () => menu(false));
  const links = $$('#nav>li>a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => spy.observe($(a.hash)));

  /* ---------- Tìm kiếm: gợi ý ngay trên trang, Enter để tìm trên bluka.vn ---------- */
  const find = $('#find'), q = $('#q'), res = $('#res');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const items = [
    ...$$('#grid .p').map(p => ({ t: $('h3', p).textContent, s: $('small', p).textContent, u: p.href, i: $('img', p).src })),
    ...panels.map(p => ({ t: $('h3', p).textContent, s: L.cat, u: $('.btn', p).href, i: $('img', p).src, k: $('.pd', p).textContent }))
  ].map(o => ({ ...o, n: norm(o.t + ' ' + o.s + ' ' + (o.k || '')) }));
  function suggest() {
    const ws = norm(q.value).split(/\s+/).filter(Boolean);
    const hit = ws.length ? items.filter(o => ws.every(w => o.n.includes(w))) : items.slice(0, 6);
    res.replaceChildren(...hit.map(o => {
      const a = document.createElement('a'), im = new Image(60, 60), d = document.createElement('span'), s = document.createElement('small');
      a.href = o.u; im.src = o.i; im.alt = ''; d.textContent = o.t; s.textContent = o.s; d.append(s); a.append(im, d);
      return a;
    }));
    if (!hit.length) {
      const p = document.createElement('p');
      p.textContent = L.none;
      res.append(p);
    }
  }
  $('#openFind').onclick = () => { find.showModal(); suggest(); q.focus(); };
  $('#closeFind').onclick = () => find.close();
  q.oninput = suggest;
  q.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); find.close(); } };

  /* ---------- Báo giá: soạn sẵn nội dung để gửi Zalo / email ---------- */
  const form = $('#bao-gia'), done = $('#done'), fields = $$('input,select,textarea', form);
  const KEY = 'bluka-bao-gia-' + root.lang;
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) || '{}');
    fields.forEach(f => { if (d[f.name]) f.value = d[f.name]; });
  } catch {}
  form.oninput = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(new FormData(form)))); } catch {} };
  form.onsubmit = async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const text = `${L.head}\n${L.name}: ${d.name}\n${L.tel}: ${d.tel}\n${L.group}: ${d.cat}\n${L.msg}: ${d.msg || L.ask}`;
    let copied = false;
    try { await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(no, 600))]); copied = true; } catch {}
    const h = document.createElement('strong'), pre = document.createElement('pre'), bs = document.createElement('div');
    h.textContent = copied ? L.copied : L.copy;
    pre.textContent = text;
    bs.className = 'bs';
    [[L.zalo, 'https://zalo.me/0928930123'], [L.mail, `mailto:bluka.vn@gmail.com?subject=${encodeURIComponent(L.head + ' - ' + d.name)}&body=${encodeURIComponent(text)}`]].forEach(([t, u]) => {
      const a = document.createElement('a');
      a.className = 'btn'; a.textContent = t; a.href = u;
      if (u.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
      bs.append(a);
    });
    done.replaceChildren(h, pre, bs);
    done.hidden = false;
    done.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  };
})();
