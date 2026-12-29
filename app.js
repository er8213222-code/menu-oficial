(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- abierto o cerrado, con la hora de Zacapu ---------- */
  const estado = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = +p.hour;
    const ayer = (d + 6) % 7;
    if (h < 1 && ayer !== 3) return { d: ayer, abierto: true, a: 'Abierto', b: 'Cerramos a la 1 a.m.' };
    if (d === 3) return { d, a: 'Hoy descansamos', b: 'Abrimos el jueves a las 6 p.m.' };
    if (h >= 18) return { d, abierto: true, a: 'Abierto', b: 'Hoy hasta la 1 a.m.' };
    return { d, a: 'Hoy abrimos a las 6', b: 'Hasta la 1 a.m.' };
  };
  const pinta = () => {
    const e = estado();
    $$('.letrero').forEach(l => { l.classList.toggle('abierto', !!e.abierto); if ($('b', l).textContent !== e.a) $('b', l).textContent = e.a; if ($('span', l).textContent !== e.b) $('span', l).textContent = e.b; });
    $$('.v-estado').forEach(x => x.textContent = e.abierto ? 'Estamos abiertos ahora. Cerramos a la 1 a.m.' : e.d === 3 ? 'Hoy descansamos. Abrimos el jueves a las 6 p.m.' : 'Hoy abrimos de 6 p.m. a 1 a.m.');
    $$('.horario tr').forEach(r => r.classList.toggle('hoy', +r.dataset.dia === e.d));
  };
  pinta(); setInterval(pinta, 60000);

  /* ---------- mi lista ---------- */
  let L = {}; try { L = JSON.parse(localStorage.taconazo || '{}') } catch (_) {}
  const barra = $('.mi-lista'), dlg = $('.lista-d'), dicho = $('.dicho'); let td;
  const guarda = () => { try { localStorage.taconazo = JSON.stringify(L) } catch (_) {} dibuja(); };
  const dibuja = () => {
    // el precio siempre sale del menú actual si está en la página
    const k = Object.keys(L), n = k.reduce((s, x) => s + L[x].c, 0), t = k.reduce((s, x) => s + L[x].c * L[x].p, 0);
    barra.hidden = !n; document.body.classList.toggle('con-lista', !!n);
    $('.lista-n').textContent = n === 1 ? '1 cosa' : `${n} cosas`; $('.lista-t').textContent = `$${t}`;
    $('ul', dlg).replaceChildren(...k.map(x => {
      const li = document.createElement('li'), a = document.createElement('span'), c = document.createElement('div'), p = document.createElement('span');
      a.textContent = x; p.textContent = `$${L[x].c * L[x].p}`; c.className = 'cant';
      const b = (s, m, l) => { const q = document.createElement('button'); q.type = 'button'; q.textContent = s; q.setAttribute('aria-label', `${l} ${x}`); q.onclick = () => { L[x].c += m; if (L[x].c < 1) delete L[x]; guarda(); }; return q; };
      const nn = document.createElement('span'); nn.textContent = L[x].c;
      c.append(b('−', -1, 'Quitar'), nn, b('+', 1, 'Agregar')); li.append(a, c, p); return li;
    }));
    $('.lista-total').textContent = n ? `Total aproximado: $${t}` : 'Tu lista está vacía. Agrega algo del menú.';
  };
  const mete = (n, p) => {
    L[n] = { c: (L[n]?.c || 0) + 1, p }; guarda();
    dicho.textContent = `${n}, en tu lista`; dicho.classList.add('va'); clearTimeout(td); td = setTimeout(() => dicho.classList.remove('va'), 1700);
    $$('.taquero').forEach(t => { t.classList.remove('salta'); void t.offsetWidth; t.classList.add('salta'); });
  };
  // si un precio cambió desde la última visita, se actualiza
  $$('.mas').forEach(b => { if (L[b.dataset.n]) L[b.dataset.n].p = +b.dataset.p; b.onclick = () => { mete(b.dataset.n, +b.dataset.p); b.classList.add('listo'); setTimeout(() => b.classList.remove('listo'), 600); }; });
  $('.lista-abre').onclick = () => dlg.showModal();
  $('.cierra', dlg).onclick = () => dlg.close();
  $('.vacia', dlg).onclick = () => { L = {}; guarda(); dlg.close(); };
  dlg.addEventListener('click', e => e.target === dlg && dlg.close());
  dibuja();

  /* ---------- ¿qué se te antoja? ---------- */
  const f = $('.pide-form');
  if (f) {
    const Q = { tacos: ['Un taco de', 'Taco'], mulitas: ['Una mulita de', 'Mulita'], tortas: ['Una torta de', 'Torta'], quesadillas: ['Una quesadilla de', 'Quesadilla'], burritos: ['Un burrito de', 'Burrito'] };
    const P = { tacos: 17, mulitas: 24, tortas: 45, quesadillas: 40, burritos: 37 };
    const precioActual = () => {
      const q = f.que.value, c = f.carne.value.toLowerCase();
      const normal = { tacos: 17, mulitas: 24, tortas: 45, quesadillas: 40, burritos: 37 };
      const tripa = { tacos: 18, mulitas: 26, tortas: 50, quesadillas: 45, burritos: 39 };
      return (c === 'tripa' ? tripa : normal)[q];
    };
    const pon = (el, t) => { if (el.textContent === t) return; el.textContent = t; el.classList.remove('cambia'); void el.offsetWidth; el.classList.add('cambia'); };
    const cambia = () => {
      const q = f.que.value, c = f.carne.value.toLowerCase();
      pon($('.f1', f), Q[q][0]); pon($('.f2', f), c); $('.pide-pre', f).textContent = precioActual();
      const nuevo = $(`.pide-foto [data-de="${q}"]`), va = $('.pide-foto .va');
      if (nuevo !== va) { $$('.pide-foto .fue').forEach(x => x.classList.remove('fue')); va.classList.replace('va', 'fue'); void nuevo.offsetWidth; nuevo.classList.add('va'); }
    };
    f.onchange = cambia; cambia();
    f.onsubmit = e => { e.preventDefault(); mete(`${Q[f.que.value][1]} de ${f.carne.value.toLowerCase()}`, precioActual()); };
  }

  /* ---------- riel que se jala con el mouse ---------- */
  $$('.riel').forEach(r => {
    let x0, s0, v = 0, ux, raf;
    r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = ux = e.clientX; s0 = r.scrollLeft; v = 0; cancelAnimationFrame(raf); });
    addEventListener('pointermove', e => { if (x0 == null) return; if (Math.abs(e.clientX - x0) > 5) r.classList.add('jala'); r.scrollLeft = s0 - (e.clientX - x0); v = ux - e.clientX; ux = e.clientX; });
    addEventListener('pointerup', () => { if (x0 == null) return; x0 = null; const sigue = () => { v *= .94; r.scrollLeft += v; Math.abs(v) > .6 ? raf = requestAnimationFrame(sigue) : r.classList.remove('jala'); }; calma ? r.classList.remove('jala') : sigue(); });
    r.addEventListener('dragstart', e => e.preventDefault());
  });

  /* ---------- pestañas del menú ---------- */
  const tabs = $$('.tabs a');
  if (tabs.length) {
    const caja = $('.tabs div'); let ya;
    const mira = () => {
      const y = 260; let a = tabs[0]; for (const t of tabs) if ($(t.hash).getBoundingClientRect().top <= y) a = t;
      if (a === ya) return; ya = a; tabs.forEach(t => { t.classList.toggle('aqui', t === a); t === a ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
      caja.scrollTo({ left: a.offsetLeft - caja.clientWidth / 2 + a.offsetWidth / 2, behavior: calma ? 'auto' : 'smooth' });
    };
    addEventListener('scroll', mira, { passive: true }); mira();
  }

  /* ---------- fotos en grande ---------- */
  const v = $('.visor');
  if (v) {
    $$('[data-g]').forEach(b => b.onclick = () => { const i = $('img', v); i.src = `assets/img/${b.dataset.g}.webp`; i.alt = $('img', b).alt; v.showModal(); });
    $('button', v).onclick = () => v.close(); v.addEventListener('click', e => e.target === v && v.close());
  }

  if (calma) return;

  /* ---------- profundidad con el cursor ---------- */
  const po = $('.portada');
  if (po && matchMedia('(pointer: fine)').matches) po.addEventListener('pointermove', e => po.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3)), { passive: true });

  /* ---------- vapor ---------- */
  $$('.vapor').forEach(c => {
    const g = c.getContext('2d'), N = innerWidth < 700 ? 12 : 20; let W, H, on = false, ult = 0;
    const s = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
    const mide = () => { W = c.width = c.clientWidth; H = c.height = c.clientHeight; };
    const B = Array.from({ length: N }, (_, i) => ({ t: i / N, x: .2 + Math.random() * .6, f: Math.random() * 6.3, v: .15 + Math.random() * .1 }));
    const pinta = ms => {
      if (!on) return; const dt = Math.min(.05, (ms - ult) / 1000); ult = ms; g.clearRect(0, 0, W, H);
      for (const b of B) {
        b.t += dt * b.v; if (b.t > 1) { b.t = 0; b.x = .2 + Math.random() * .6; }
        const r = W * (.05 + b.t * .13), y = H * .98 - b.t * (H * .98 - r * 1.55), x = W * b.x + Math.sin(b.t * 5 + b.f) * W * .05 * b.t;
        g.globalAlpha = Math.sin(b.t * Math.PI) * .5; g.save(); g.translate(x, y); g.rotate(Math.sin(b.f + b.t * 4) * .5); g.drawImage(s, -r * .55, -r * 1.5, r * 1.1, r * 3); g.restore();
      }
      requestAnimationFrame(pinta);
    };
    new ResizeObserver(mide).observe(c); mide();
    new IntersectionObserver(([e]) => { const a = on; on = e.isIntersecting; if (on && !a) { ult = performance.now(); requestAnimationFrame(pinta); } }).observe(c);
  });
})();
