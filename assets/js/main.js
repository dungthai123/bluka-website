/* BLUKA – tương tác & animation. Không dùng thư viện ngoài. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Chữ do JavaScript tạo ra, theo ngôn ngữ của trang
  const L = root.lang === 'en' ? {
    play: 'Resume slideshow', pause: 'Pause slideshow', open: 'Open menu', close: 'Close menu', cat: 'Category',
    none: 'No suggestions on this page. Press Enter to search the whole bluka.vn store (in Vietnamese).',
    head: 'BLUKA quote request', name: 'Name', tel: 'Phone', group: 'Product group', msg: 'Details', ask: 'Please advise',
    copied: 'Copied. Open Zalo and paste to send:', copy: 'Copy the text below and send it by Zalo or email:', zalo: 'Open Zalo +84 928 930 123', mail: 'Send by email'
  } : root.lang.startsWith('zh') ? {
    play: '继续轮播', pause: '暂停轮播', open: '打开菜单', close: '关闭菜单', cat: '产品分类',
    none: '本页没有匹配的产品。按回车键可在 bluka.vn 商城中搜索（越南语）。',
    head: 'BLUKA 报价请求', name: '姓名', tel: '电话', group: '产品类别', msg: '内容', ask: '需要进一步咨询',
    copied: '内容已复制。打开 Zalo 粘贴即可发送：', copy: '请复制以下内容，通过 Zalo 或邮件发送：', zalo: '打开 Zalo +84 928 930 123', mail: '通过邮件发送'
  } : {
    play: 'Tiếp tục trình chiếu', pause: 'Tạm dừng trình chiếu', open: 'Mở menu', close: 'Đóng menu', cat: 'Danh mục',
    none: 'Chưa có gợi ý trên trang này. Nhấn Enter để tìm trong toàn bộ cửa hàng bluka.vn.',
    head: 'Yêu cầu báo giá BLUKA', name: 'Họ tên', tel: 'Điện thoại', group: 'Nhóm sản phẩm', msg: 'Nội dung', ask: 'Cần tư vấn thêm',
    copied: 'Đã sao chép nội dung. Mở Zalo rồi dán để gửi:', copy: 'Sao chép nội dung dưới đây rồi gửi qua Zalo hoặc email:', zalo: 'Mở Zalo 092 893 0123', mail: 'Gửi qua email'
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Tiêu đề hiện từng chữ cái theo cuộn ---------- */
  const splits = calm ? [] : $$('.split').map(el => {
    const label = el.innerText.replace(/\s+/g, ' ').trim();
    const letters = [];
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.data.split(/(\s+)/).forEach(w => {
          if (!w.trim()) return w && f.append(' ');
          const box = document.createElement('span');
          box.className = 'w';
          [...w].forEach(c => {
            const l = document.createElement('span');
            l.className = 'l';
            l.textContent = c;
            letters.push({ l, t: Math.random() * 0.65 });
            box.append(l);
          });
          f.append(box);
        });
        n.replaceWith(f);
      } else if (n.nodeName !== 'BR') walk(n);
    });
    walk(el);
    // Trình đọc màn hình và công cụ tìm kiếm vẫn đọc được cả câu
    const vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    vis.append(...el.childNodes);
    const sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = label;
    el.append(sr, vis);
    return { el, letters, last: -1 };
  });

  /* ---------- Mọi hiệu ứng gắn với cuộn chạy trong một khung hình ---------- */
  const head = $('#head'), toTop = $('#toTop'), ring = $('.pg circle');
  const par = calm ? [] : $$('[data-par]').map(el => ({ el, k: +el.dataset.par }));
  const spin = $('[data-spin]');
  const outlines = calm ? [] : $$('.outline');
  outlines.forEach(o => $$('path,circle', o).forEach(p => { p.style.strokeDasharray = 1; }));
  let lastY = scrollY, queued = false;

  function frame() {
    queued = false;
    const y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
    head.classList.toggle('solid', y > 60);
    if (Math.abs(y - lastY) > 6) {
      head.classList.toggle('up', y > lastY && y > vh * 0.9 && !root.classList.contains('menu-open') && !head.contains(document.activeElement));
      lastY = y;
    }
    toTop.classList.toggle('on', y > vh * 0.6);
    ring.style.strokeDashoffset = 138 * (1 - clamp(y / max));

    splits.forEach(s => {
      const r = s.el.getBoundingClientRect();
      const p = clamp((vh * 0.98 - r.top) / (vh * 0.42));
      if (p === s.last) return;
      s.last = p;
      s.letters.forEach(({ l, t }) => {
        const o = clamp((p - t) / 0.35);
        l.style.opacity = o;
        l.style.transform = o < 1 ? `translateY(${(1 - o) * 0.35}em)` : '';
      });
    });
    if (innerWidth > 760) par.forEach(({ el, k }) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom > -200 && r.top < vh + 200) el.style.transform = `translateY(${((r.top + r.height / 2) - vh / 2) * k}px)`;
    });
    if (spin && !calm) {
      const r = spin.parentElement.getBoundingClientRect();
      if (r.bottom > -300 && r.top < vh + 300) spin.style.transform = `rotate(${clamp((vh - r.bottom) / vh, -0.5, 1) * 28 - 14}deg)`;
    }
    outlines.forEach(o => {
      const r = o.parentElement.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * 1.3));
      $$('path,circle', o).forEach(e => { e.style.strokeDashoffset = 1 - p; });
    });
  }
  const tick = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  frame();

  /* ---------- Hiện dần khi vào màn hình ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-n]', e.target).forEach(count);
    io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.pic.cur').forEach(e => io.observe(e));

  function count(el) {
    if (calm) return;
    const end = +el.dataset.n, t0 = performance.now();
    const step = t => {
      const p = clamp((t - t0) / 1400);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Slider đầu trang ---------- */
  const hero = $('.hero'), slides = $$('.slide'), dots = $$('#dots button:not(.pp)'), pp = $('#pp');
  let cur = 0;
  slides.forEach((s, k) => { s.inert = k > 0; });
  function go(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('on', k === cur);
      s.inert = k !== cur;
      k === cur ? s.removeAttribute('aria-hidden') : s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => {
      d.classList.toggle('on', k === cur);
      k === cur ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current');
    });
  }
  dots.forEach((d, k) => {
    d.onclick = () => go(k);
    // Vòng tròn chạy hết thì sang slide kế tiếp, nên tạm dừng vòng = tạm dừng slider
    $('svg', d).addEventListener('animationend', () => go(cur + 1));
  });
  pp.onclick = () => {
    const off = hero.classList.toggle('paused');
    pp.setAttribute('aria-label', off ? L.play : L.pause);
    $('path', pp).setAttribute('d', off ? 'M8 5l11 7-11 7z' : 'M7 5h3v14H7zM14 5h3v14h-3z');
  };
  let x0 = null;
  hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- Tab dùng chung cho danh mục, giá trị, mua hàng ---------- */
  $$('[data-tabs]').forEach(sec => {
    const list = $('[role=tablist]', sec), tabs = $$('[role=tab]', sec);
    const panels = tabs.map(t => $('#' + t.getAttribute('aria-controls')));
    const pics = $$('.box .img img', sec);
    let at = 0, timer;
    function pick(i, focus) {
      at = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', k === at);
        t.tabIndex = k === at ? 0 : -1;
        panels[k].hidden = k !== at;
        panels[k].classList.toggle('in', k === at);
        pics[k]?.classList.toggle('on', k === at);
      });
      const t = tabs[at];
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
      if (focus) t.focus();
    }
    const stop = () => clearInterval(timer);
    tabs.forEach((t, k) => { t.onclick = () => { stop(); auto.disconnect(); pick(k); }; });
    list.onkeydown = e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault(); stop(); auto.disconnect(); pick(at + d, true);
    };
    // Danh mục tự chuyển khi đang nhìn thấy; dừng hẳn khi người dùng chạm vào
    const auto = new IntersectionObserver(([e]) => {
      stop();
      if (e.isIntersecting && sec.dataset.tabs === 'auto' && !calm) timer = setInterval(() => pick(at + 1), 6000);
    }, { threshold: 0.45 });
    auto.observe(sec);
    if (sec.dataset.tabs === 'auto') ['pointerenter', 'focusin', 'touchstart'].forEach(ev => sec.addEventListener(ev, () => { stop(); auto.disconnect(); }, { passive: true, once: true }));
  });

  /* ---------- Lọc sản phẩm ---------- */
  $('#chips').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const run = () => {
      $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('#grid .p').forEach(p => { p.classList.add('in'); p.hidden = b.dataset.f && p.dataset.c !== b.dataset.f; });
    };
    document.startViewTransition && !calm ? document.startViewTransition(run) : run();
  };

  /* ---------- Tin tức ---------- */
  const rail = $('#rail');
  const slide = d => rail.scrollBy({ left: d * (rail.firstElementChild.offsetWidth + 27), behavior: calm ? 'auto' : 'smooth' });
  $('#nPrev').onclick = () => slide(-1);
  $('#nNext').onclick = () => slide(1);

  /* ---------- Menu di động + mục đang xem ---------- */
  const burger = $('#burger');
  const menu = on => {
    root.classList.toggle('menu-open', on);
    burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? L.close : L.open);
  };
  burger.onclick = () => menu(!root.classList.contains('menu-open'));
  $('#nav').onclick = e => { if (e.target.closest('a')) menu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  matchMedia('(min-width:1301px)').addEventListener('change', () => menu(false));

  const links = $$('#nav>li>a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const t = $(a.hash); t && spy.observe(t); });

  /* ---------- Tìm kiếm: gợi ý ngay trên trang, Enter để tìm trên bluka.vn ---------- */
  const find = $('#find'), q = $('#q'), res = $('#res');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const items = [
    ...$$('#grid .p').map(p => ({ t: $('h3', p).textContent, s: $('small', p).textContent, u: p.href, i: $('img', p).src })),
    ...$$('.pane').map(p => ({ t: $('h3', p).textContent, s: L.cat, u: $('.more', p).href, i: $('.card img', p).src, k: $('.card p', p).textContent + $('.tags', p).textContent }))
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
      a.className = 'btn light'; a.textContent = t; a.href = u;
      if (u.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
      bs.append(a);
    });
    done.replaceChildren(h, pre, bs);
    done.hidden = false;
    done.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  };

  /* ---------- Con trỏ ---------- */
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const c = document.createElement('div');
    c.className = 'cursor';
    document.body.append(c);
    let x = 0, y = 0, cx = 0, cy = 0, on = false;
    const move = () => {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      c.style.transform = `translate(${cx}px,${cy}px)`;
      on = Math.abs(x - cx) + Math.abs(y - cy) > 0.3;
      if (on) requestAnimationFrame(move);
    };
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      c.style.opacity = 1;
      c.classList.toggle('big', !!e.target.closest?.('a,button,summary'));
      if (!on) { on = true; requestAnimationFrame(move); }
    }, { passive: true });
    root.addEventListener('pointerleave', () => { c.style.opacity = 0; });
  }
})();
