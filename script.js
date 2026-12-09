const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/HYPGS7F95N';
const TG_LINK = 'https://t.me/MikchailR';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 30);
  addEventListener('scroll', fb, { passive: true }); fb();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ===== цепочка камней: e = 0 напряжение (оранжевый, смещены), 1 расслаблено (бирюзовый, ровно) =====
  const HOT = [242, 107, 58], SAND = [217, 161, 92], CALM = [42, 140, 138];
  const mix = (a, b, t) => a.map((c, i) => Math.round(c + (b[i] - c) * t));
  const colorAt = e => e < .5 ? mix(HOT, SAND, e * 2) : mix(SAND, CALM, (e - .5) * 2);
  const N = 9;
  const rnd = seed => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function makeChain(svg) {
    const cord = svgEl('path', { fill: 'none', stroke: '#B8C9CA', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-dasharray': '2 7' });
    svg.append(cord);
    const stones = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const rx = 38 + t * 40, ry = 18 + t * 3;
      const yRel = 44 + i * 46.5;
      const yTense = 230 + (yRel - 230) * 0.74 + (rnd(i + 2) - .5) * 14;
      const dir = i % 2 ? 1 : -1;
      const xTense = 160 + dir * (16 + rnd(i + 9) * 24);
      const rot = dir * (8 + rnd(i + 5) * 16);
      const el = svgEl('ellipse', { class: 's', rx, ry });
      const hl = svgEl('ellipse', { rx: rx * .45, ry: ry * .22, fill: 'rgba(255,255,255,.35)' });
      svg.append(el, hl);
      stones.push({ el, hl, rx, ry, yRel, yTense, xTense, rot, e: 0, target: 0, seed: i, y: yRel });
    }
    const draw = (time, jitter = true) => {
      let d = '';
      stones.forEach((s, i) => {
        const e = ease(clamp(s.e)), k = 1 - e;
        const jx = jitter && k > .02 ? Math.sin(time * 9 + s.seed * 1.9) * 1.4 * k : 0;
        const x = 160 + (s.xTense - 160) * k + jx;
        const y = s.yRel + (s.yTense - s.yRel) * k;
        const r = s.rot * k;
        s.y = y;
        const c = colorAt(e);
        s.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})`);
        s.el.setAttribute('ry', (s.ry * (1 + .22 * k)).toFixed(1));
        s.el.setAttribute('fill', `rgb(${c})`);
        s.hl.setAttribute('transform', `translate(${(x - s.rx * .2).toFixed(1)} ${(y - s.ry * .45).toFixed(1)}) rotate(${r.toFixed(1)})`);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      });
      cord.setAttribute('d', d);
    };
    return { stones, draw };
  }

  // hero: камни расслабляются под пальцем и медленно напрягаются обратно
  safe(() => {
    const fig = $('#spine'), svg = $('#spineSvg'), cap = $('#spineCap'); if (!svg) return;
    const ch = makeChain(svg);
    if (reduce) { ch.stones.forEach(s => { s.e = .85; }); ch.draw(0, false); return; }
    let vis = true, touched = false, sweep = -1;
    new IntersectionObserver(en => { vis = en[0].isIntersecting; }, { rootMargin: '60px' }).observe(fig);
    const hit = ev => {
      const r = svg.getBoundingClientRect(), py = (ev.clientY - r.top) / r.height * 460;
      touched = true; sweep = -1;
      ch.stones.forEach(s => { const near = clamp(1 - Math.abs(py - s.y) / 70); if (near > 0) s.e = Math.max(s.e, near); s.target = Math.max(s.target, near); });
      cap.textContent = 'Напряжение уходит под руками';
    };
    svg.addEventListener('pointermove', hit);
    svg.addEventListener('pointerdown', ev => {
      hit(ev); ch.stones.forEach(s => { s.e = Math.max(s.e, .9); });
    });
    setTimeout(() => { if (!touched) sweep = 0; }, 1100);
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (vis) {
        if (sweep >= 0) { sweep += dt * 5; ch.stones.forEach((s, i) => { if (sweep > i + .2 && s.e < .6) s.e = Math.min(1, s.e + dt * 3.5); }); if (sweep > N + 2) sweep = -1; }
        ch.stones.forEach(s => { s.e = Math.max(0, s.e - dt * .22); });
        ch.draw(now / 1000);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  // сцена приёма: прогресс скролла двигает камни
  safe(() => {
    const sec = $('#visit'), svg = $('#visitSvg'); if (!sec || !svg) return;
    const ch = makeChain(svg), steps = $$('#steps li'), tag = $('#visitTag');
    const TAGS = ['Зажато', 'Ищем зоны', 'Сеанс идёт', 'Легче'];
    let vis = false, lastSt = -1;
    new IntersectionObserver(en => { vis = en[0].isIntersecting; if (vis) upd(); }, { rootMargin: '100px' }).observe(sec);
    const upd = () => {
      const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight;
      const p = clamp(-r.top / Math.max(1, total));
      ch.stones.forEach((s, i) => { s.e = reduce ? 1 : clamp((p - .30 - i * .045) / .22); });
      ch.draw(0, false);
      const st = reduce ? 3 : clamp(Math.floor(p * 4.2), 0, 3);
      if (st !== lastSt) { lastSt = st; steps.forEach((li, i) => li.classList.toggle('on', i === st)); tag.textContent = TAGS[st]; }
    };
    addEventListener('scroll', () => { if (vis) requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd);
    upd();
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Услуга: ' + payload.service + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    const tgText = 'Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment;
    const tgLink = TG_LINK + '?text=' + encodeURIComponent(tgText);
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Михаил свяжется с вами.'; form.reset();
    } catch (err) {
      console.warn(err);
      msg.textContent = 'Заявка не ушла автоматически. Отправьте её одним касанием в Telegram: ';
      const a = document.createElement('a'); a.href = tgLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'отправить в Telegram';
      msg.append(a, '. Текст уже готов, останется нажать «Отправить».');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
