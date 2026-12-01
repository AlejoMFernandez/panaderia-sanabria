/* Panadería Sanabria · moodboard V2: intro, hero, vidriera y la docena atada */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = ms => new Promise(r => setTimeout(r, ms));

/* fotos: se muestran recién cuando cargaron (mientras tanto, placeholder) */
function cargaFotos(root = document) {
  $$('img[data-foto]', root).forEach(img => {
    if (img.complete && img.naturalWidth) img.classList.add('ok');
    else img.addEventListener('load', () => img.classList.add('ok'), { once: true });
  });
}

/* ---------- intro: sello, se desata el hilo, se abre el papel ---------- */
async function intro() {
  const el = $('.intro');
  if (!html.classList.contains('con-intro') || !el) { html.classList.add('listo'); return; }
  html.classList.add('trabado');
  const celu = innerWidth < 700;
  const primera = $('[data-primera]');
  const fotoLista = primera ? (primera.complete ? Promise.resolve() : new Promise(r => { primera.onload = primera.onerror = r; })) : Promise.resolve();
  const fuentes = document.fonts ? document.fonts.ready : Promise.resolve();
  await espera(60);
  el.classList.add('estampa');
  await Promise.race([Promise.all([espera(celu ? 420 : 560), fuentes, fotoLista]), espera(celu ? 950 : 1500)]);
  el.classList.add('desata');
  await espera(celu ? 330 : 440);
  el.classList.add('abre');
  html.classList.add('listo');
  html.classList.remove('trabado');
  await espera(650);
  el.classList.add('chau');
}

/* ---------- abierto / cerrado (Mar a Sáb 7:30 a 21:00 hs · Dom 7:30 a 20:00 hs · Lun cerrado) ---------- */
function estado() {
  const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const d = ahora.getDay(), m = ahora.getHours() * 60 + ahora.getMinutes();
  const cierre = d === 0 ? 20 * 60 : 21 * 60, abre = 7 * 60 + 30;
  const abierto = d !== 1 && m >= abre && m < cierre;
  let txt;
  if (abierto) txt = `Abierto · hasta las ${d === 0 ? '20:00' : '21:00'} hs`;
  else if (d === 1 || (d === 0 && m >= cierre)) txt = 'Cerrado · abre el martes a las 7:30 hs';
  else if (m < abre) txt = 'Cerrado · abre hoy a las 7:30 hs';
  else txt = 'Cerrado · abre mañana a las 7:30 hs';
  $$('[data-estado]').forEach(e => { e.classList.toggle('cerrado', !abierto); e.querySelector('span').textContent = txt; });
}

/* ---------- scroll bloqueado para popups (iPhone) ---------- */
let scrollY0 = 0, bloqueos = 0;
function bloquear(si) {
  if (si) { if (bloqueos++ === 0) { scrollY0 = scrollY; Object.assign(document.body.style, { position: 'fixed', top: `-${scrollY0}px`, left: 0, right: 0 }); } }
  else if (bloqueos > 0 && --bloqueos === 0) { Object.assign(document.body.style, { position: '', top: '', left: '', right: '' }); scrollTo({ top: scrollY0, behavior: 'instant' }); }
}

/* ---------- menú a pantalla completa ---------- */
function menu() {
  const btn = $('.nav-sello'), m = $('#menu');
  if (!btn || !m) return;
  const abrir = si => { m.classList.toggle('abierto', si); m.setAttribute('aria-hidden', !si); btn.setAttribute('aria-expanded', si); bloquear(si); if (si) $('.menu__cerrar', m).focus(); else btn.focus({ preventScroll: true }); };
  btn.addEventListener('click', () => abrir(!m.classList.contains('abierto')));
  $('.menu__cerrar', m).addEventListener('click', () => abrir(false));
  $$('a', m).forEach(a => a.addEventListener('click', e => {
    const sec = document.querySelector(a.getAttribute('href')); if (!sec) return abrir(false);
    e.preventDefault(); abrir(false);
    requestAnimationFrame(() => { const ancla = sec.querySelector('.kicker, h2') || sec; const top = ancla.getBoundingClientRect().top + scrollY - 110; scrollTo({ top: sec.id === 'inicio' ? 0 : top, behavior: 'smooth' }); history.replaceState(null, '', a.getAttribute('href')); });
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('abierto')) abrir(false); });
}

/* ---------- la vidriera: tortas con su ficha fija ---------- */
const TORTAS = [
  { id: 'redvelvet', nom: 'Red velvet', foto: 't-redvelvet', txt: 'Capas de bizcocho rojo con crema batida y frutillas enteras arriba.' },
  { id: 'frutillas', nom: 'Chocolate y frutillas', foto: 't-frutillas', txt: 'Crema de chocolate en copos, frutillas frescas y un macaron de corona.' },
  { id: 'selva', nom: 'Selva negra', foto: 't-selva', txt: 'Chocolate, crema y cerezas, con los costados cubiertos de virutas.' },
  { id: 'tiramisu', nom: 'Tiramisú', foto: 't-tiramisu', txt: 'Capas de crema y bizcocho con café, cacao arriba y frutillas.' },
  { id: 'blanca', nom: 'Bombón blanco', foto: 't-blanca', txt: 'Cubierta de chocolate blanco con hilos de chocolate y crocante arriba.' },
  { id: 'cupcakes', nom: 'Cupcakes con flores', foto: 't-cupcakes', txt: 'Cupcakes de chocolate con merengue y flores secas, por docena o media.' },
];
function vidriera() {
  const g = $('.giratorio'); if (!g) return;
  const fotos = $('.giratorio__fotos', g), blonda = $('.giratorio__blonda', g), plato = $('.giratorio__plato', g);
  const cart = $('.cartelito'), nom = $('.cartelito__nom'), txt = $('.cartelito__txt'), puntos = $('.puntos'), cta = $('.hero-a__acciones [data-encargar-torta]');
  const attrs = t => `src="img/${t.foto}-640.webp" srcset="img/${t.foto}-640.webp 640w, img/${t.foto}-1000.webp 1000w"`;
  fotos.innerHTML = TORTAS.map((t, i) => `<img ${i === 0 ? 'data-foto data-primera fetchpriority="high" ' + attrs(t) : ''} decoding="async" width="1000" height="1000"
    sizes="(min-width: 900px) 600px, 86vw" alt="${t.nom}" class="${i === 0 ? 'activa' : ''}">`).join('');
  const preparar = k => { const im = $$('img', fotos)[(k + TORTAS.length) % TORTAS.length]; if (im.getAttribute('src')) return; const t = TORTAS[(k + TORTAS.length) % TORTAS.length];
    im.srcset = `img/${t.foto}-640.webp 640w, img/${t.foto}-1000.webp 1000w`; im.src = `img/${t.foto}-640.webp`; im.addEventListener('load', () => im.classList.add('ok'), { once: true }); };
  addEventListener('load', () => setTimeout(() => { preparar(1); preparar(-1); }, 1200), { once: true });
  puntos.innerHTML = TORTAS.map((_, i) => `<i class="${i === 0 ? 'si' : ''}"></i>`).join('');
  cargaFotos(fotos);
  let i = 0, rot = 0, auto = null;
  const ir = (n, dir = 1) => {
    i = (n + TORTAS.length) % TORTAS.length; rot += dir * 60;
    preparar(i); preparar(i + 1); preparar(i - 1);
    blonda.style.setProperty('--rot', rot + 'deg');
    $$('img', fotos).forEach((im, k) => im.classList.toggle('activa', k === i));
    $$('i', puntos).forEach((p, k) => p.classList.toggle('si', k === i));
    const t = TORTAS[i];
    nom.textContent = t.nom; txt.textContent = t.txt; cta.dataset.encargarTorta = t.id;
    cart.classList.remove('cambia'); void cart.offsetWidth; cart.classList.add('cambia');
  };
  const parar = () => { clearInterval(auto); auto = null; };
  $$('[data-giro]').forEach(b => b.addEventListener('click', () => { parar(); const d = +b.dataset.giro; ir(i + d, d); }));
  // arrastrar el plato (dedo o mouse) para girar
  let x0 = null;
  plato.addEventListener('pointerdown', e => { x0 = e.clientX; plato.classList.add('arrastra'); });
  addEventListener('pointerup', e => {
    if (x0 === null) return; const dx = e.clientX - x0; x0 = null; plato.classList.remove('arrastra');
    if (Math.abs(dx) > 36) { parar(); const d = dx < 0 ? 1 : -1; ir(i + d, d); }
    else if (e.target.closest('.giratorio__plato')) { parar(); ir(i + 1, 1); }
  });
  addEventListener('pointercancel', () => { x0 = null; plato.classList.remove('arrastra'); });
  plato.addEventListener('dragstart', e => e.preventDefault());
  // gira solo mientras el hero está a la vista
  if (!reduce) {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && auto === null && !g.dataset.tocado) auto = setInterval(() => ir(i + 1, 1), 4800);
      else if (!e.isIntersecting) parar();
    }, { threshold: .4 });
    io.observe(g);
    g.addEventListener('pointerdown', () => { g.dataset.tocado = 1; });
    $$('[data-giro]').forEach(b => b.addEventListener('click', () => { g.dataset.tocado = 1; }));
  }
}

/* ---------- WOW: la docena atada ---------- */
const FACTURAS = [
  { id: 'donachoco', nom: 'Dona de chocolate', pl: 'donas de chocolate', foto: 'f-donachoco' },
  { id: 'palmera', nom: 'Palmerita', pl: 'palmeritas', foto: 'f-palmera' },
  { id: 'bola', nom: 'Bola de fraile', pl: 'bolas de fraile', foto: 'f-bola' },
  { id: 'donaazucar', nom: 'Dona azucarada', pl: 'donas azucaradas', foto: 'f-donaazucar' },
  { id: 'hojaldre', nom: 'Flor de hojaldre', pl: 'flores de hojaldre', foto: 'f-hojaldre' },
  { id: 'trenza', nom: 'Trenza con chocolate', pl: 'trenzas con chocolate', foto: 'f-trenza' },
];
function docena() {
  const raiz = $('.docena'); if (!raiz) return;
  const izq = $('.mostrador--izq', raiz), der = $('.mostrador--der', raiz);
  const chip = f => `<button class="factura" type="button" data-id="${f.id}" aria-label="Sumar ${f.nom}">
      <span class="factura__foto"><img data-foto loading="lazy" decoding="async" width="320" height="320" src="img/${f.foto}-320.webp" alt=""></span>
      <span class="factura__nom">${f.nom}</span><span class="factura__n" aria-hidden="true">0</span></button>`;
  izq.innerHTML = FACTURAS.slice(0, 3).map(chip).join('');
  der.innerHTML = FACTURAS.slice(3).map(chip).join('');
  cargaFotos(raiz);
  const caja = $('.bandeja-caja', raiz), bandeja = $('.bandeja', raiz), huecos = $('.huecos', raiz);
  const rot = { img: $('.bandeja__rotulo img', raiz), nom: $('.bandeja__rotulo strong', raiz), sub: $('.bandeja__rotulo small', raiz), cuenta: $('.bandeja__cuenta', raiz) };
  const btnEnc = $('[data-encargar]', raiz), btnDesatar = $('[data-desatar]', raiz);
  huecos.innerHTML = Array.from({ length: 12 }, (_, i) => `<div class="hueco" data-i="${i}"></div>`).join('');
  let total = 12, items = [], atada = false;

  const pintar = () => {
    const celu = innerWidth < 900;
    huecos.style.setProperty('--cols', total === 12 ? 4 : 3);
    huecos.style.setProperty('--cols-m', 3);
    $$('.hueco', huecos).forEach((h, i) => h.classList.toggle('fuera', i >= total));
    FACTURAS.forEach(f => { const n = items.filter(x => x === f.id).length, b = $(`.factura[data-id="${f.id}"] .factura__n`, raiz); b.textContent = n; b.classList.toggle('si', n > 0); });
    rot.cuenta.textContent = `${items.length}/${total}`;
    const falta = total - items.length;
    btnEnc.disabled = falta > 0;
    btnEnc.querySelector('span').textContent = falta === total ? `Elegí ${total}` : falta > 0 ? `Faltan ${falta}` : (total === 12 ? 'Encargar la docena' : 'Encargar la media docena');
    btnDesatar.style.visibility = items.length ? 'visible' : 'hidden';
    $$('.factura', raiz).forEach(b => b.disabled = atada || falta === 0);
  };
  const rotulo = f => {
    if (!f) { rot.img.hidden = true; rot.nom.textContent = 'Tocá una factura'; rot.sub.textContent = matchMedia('(hover: hover)').matches ? 'o arrastrala a la bandeja' : 'y cae en la bandeja'; return; }
    rot.img.hidden = false; rot.img.src = `img/${f.foto}-320.webp`; rot.nom.textContent = f.nom; rot.sub.textContent = 'x unidad · precio a confirmar';
  };
  const ponerEnHueco = (id, desde) => {
    const i = items.length, f = FACTURAS.find(x => x.id === id), h = $$('.hueco', huecos)[i];
    items.push(id);
    h.innerHTML = `<button type="button" aria-label="Sacar ${f.nom}"><img src="img/${f.foto}-320.webp" alt=""></button>`;
    const b = h.firstElementChild;
    if (desde && !reduce) {
      const a = desde.getBoundingClientRect(), z = h.getBoundingClientRect();
      const dx = a.left + a.width / 2 - (z.left + z.width / 2), dy = a.top + a.height / 2 - (z.top + z.height / 2), sc = a.width / z.width;
      b.style.pointerEvents = 'none';
      b.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sc})` }, { transform: `translate(${dx * .4}px,${Math.min(dy, 0) * .4 - 60}px) scale(${(sc + 1) / 2})`, offset: .45 },
        { transform: 'translate(0,0) scale(1)', offset: .82 }, { transform: 'translate(0,-6px) scale(1.04,.96)', offset: .9 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.4,1)' }).finished.then(() => b.style.pointerEvents = '');
    }
  };
  const reordenar = () => { $$('.hueco', huecos).forEach(h => h.innerHTML = ''); const viejos = items; items = []; viejos.forEach(id => ponerEnHueco(id)); };
  const sumar = (id, desde) => {
    if (atada || items.length >= total) return;
    ponerEnHueco(id, desde);
    rotulo(FACTURAS.find(x => x.id === id));
    pintar();
    if (items.length === total) setTimeout(atar, 650);
  };
  const atar = () => {
    atada = true; caja.classList.add('atada'); pintar();
    rot.nom.textContent = total === 12 ? 'Tu docena, atada' : 'Tu media docena, atada';
    rot.sub.textContent = 'lista para encargar'; rot.img.hidden = true;
    const cuenta = {}; items.forEach(id => cuenta[id] = (cuenta[id] || 0) + 1);
    $('.envoltorio__etq strong', raiz).textContent = total === 12 ? 'Docena Sanabria' : 'Media docena Sanabria';
    $('.envoltorio__etq small', raiz).textContent = Object.entries(cuenta).map(([id, n]) => { const f = FACTURAS.find(x => x.id === id); return `${n} ${n > 1 ? f.pl : f.nom.toLowerCase()}`; }).join(' · ');
  };
  const desatar = () => { atada = false; caja.classList.remove('atada'); items = []; reordenar(); rotulo(null); pintar(); };

  // tocar o arrastrar una factura
  let drag = null;
  raiz.addEventListener('pointerdown', e => {
    const b = e.target.closest('.factura'); if (!b || b.disabled) return;
    drag = { b, x: e.clientX, y: e.clientY, id: b.dataset.id, g: null };
    b.setPointerCapture(e.pointerId);
  });
  raiz.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.g && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
      drag.g = document.createElement('div'); drag.g.className = 'fantasma';
      drag.g.style.setProperty('--f', drag.b.querySelector('.factura__foto').offsetWidth + 'px');
      drag.g.innerHTML = `<img src="${drag.b.querySelector('img').src}" alt="">`; document.body.append(drag.g);
    }
    if (drag.g) {
      drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
      const r = bandeja.getBoundingClientRect();
      bandeja.classList.toggle('apunta', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom);
    }
  });
  const soltar = e => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.g) {
      const encima = bandeja.classList.contains('apunta'); bandeja.classList.remove('apunta');
      if (encima) sumar(d.id, d.g);
      d.g.remove();
    } else if (e.type === 'pointerup') sumar(d.id, d.b.querySelector('.factura__foto'));
  };
  raiz.addEventListener('pointerup', soltar);
  raiz.addEventListener('pointercancel', soltar);
  raiz.addEventListener('keydown', e => { const b = e.target.closest('.factura'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sumar(b.dataset.id, b.querySelector('.factura__foto')); } });
  raiz.addEventListener('click', e => { if (e.target.closest('.factura')) e.preventDefault(); });
  // sacar una de la bandeja
  huecos.addEventListener('click', e => {
    const h = e.target.closest('.hueco'); if (!h || atada || !h.firstElementChild) return;
    items.splice(+h.dataset.i, 1); reordenar(); rotulo(null); pintar();
  });
  // docena / media docena
  $$('.modo button', raiz).forEach(b => b.addEventListener('click', () => {
    $$('.modo button', raiz).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    total = +b.dataset.total; atada = false; caja.classList.remove('atada');
    items = items.slice(0, total); reordenar(); rotulo(null); pintar();
    if (items.length === total) setTimeout(atar, 300);
  }));
  btnDesatar.addEventListener('click', desatar);
  btnEnc.addEventListener('click', () => {
    const k = window.kitSanabria; if (!k?.carrito || !atada) return;
    const nota = $('.envoltorio__etq small', raiz).textContent;
    k.carrito.agregar(total === 12 ? 'docena' : 'media-docena', 1, { nota });
    k.carrito.abrir();
    setTimeout(desatar, 600);
  });
  rotulo(null); pintar();
  addEventListener('resize', pintar, { passive: true });
}

/* ---------- entradas al scrollear ---------- */
function entradas() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .04, rootMargin: '0px 0px -4% 0px' });
  $$('.rv, .rv-sube, .subr, .rv-papel').forEach(el => io.observe(el));
  // llegando al final, se muestra todo lo que falte
  addEventListener('scroll', () => {
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 400) $$('.rv:not(.visto), .rv-sube:not(.visto), .rv-papel:not(.visto), .subr:not(.visto)').forEach(el => { el.classList.add('visto'); io.unobserve(el); });
  }, { passive: true });
}

cargaFotos();
estado(); setInterval(estado, 60000);
menu(); vidriera(); docena(); entradas(); riel();
intro();
pill();
arrancarKit();

/* ---------- tortas: riel que se arrastra con el mouse ---------- */
function riel() {
  const caja = $('.riel-caja'); if (!caja) return;
  const panel = () => $('.kit-carta__panel', caja);
  let x0 = 0, s0 = 0, abajo = false, movio = false;
  caja.addEventListener('pointerdown', e => { const p = panel(); if (!p || e.pointerType !== 'mouse' || e.target.closest('button')) return; abajo = true; movio = false; x0 = e.clientX; s0 = p.scrollLeft; });
  addEventListener('pointermove', e => { if (!abajo) return; const p = panel(), dx = e.clientX - x0; if (Math.abs(dx) > 6) { movio = true; p.classList.add('arrastrando'); } p.scrollLeft = s0 - dx; });
  addEventListener('pointerup', () => { if (!abajo) return; abajo = false; const p = panel(); p?.classList.remove('arrastrando'); });
  caja.addEventListener('click', e => { if (movio) { e.stopPropagation(); e.preventDefault(); movio = false; } }, true);
  caja.addEventListener('dragstart', e => e.preventDefault());
  const flechas = $$('[data-riel]', caja);
  const pintar = () => { const p = panel(); if (!p) return; flechas[0].disabled = p.scrollLeft < 8; flechas[1].disabled = p.scrollLeft + p.clientWidth > p.scrollWidth - 8; };
  flechas.forEach(b => b.addEventListener('click', () => { const p = panel(); if (!p) return; const card = $('.tc', p); p.scrollBy({ left: +b.dataset.riel * ((card?.offsetWidth || 260) + 28) * (innerWidth < 900 ? 1 : 2), behavior: 'smooth' }); }));
  document.addEventListener('kit:carta', e => { if (!caja.contains(e.detail.el)) return; const p = panel(); p?.addEventListener('scroll', () => requestAnimationFrame(pintar), { passive: true }); pintar(); });
  addEventListener('resize', pintar, { passive: true });
}

/* ---------- la píldora del panel no tapa el hero ni la docena en el celu ---------- */
function pill() {
  const zonas = $$('.hero-a, .docena'); const vis = new Set();
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); html.classList.toggle('ocultar-pill', innerWidth < 900 && vis.size > 0); }, { threshold: .05 });
  zonas.forEach(z => io.observe(z));
}

/* ---------- el kit: carta, paquete y panel ---------- */
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mini = f => f ? f.replace('-640.webp', '-240.webp') : '';
async function arrancarKit() {
  let kit;
  await new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
  try {
    const { initKit } = await import('../kit/kit.js?v=1');
    kit = await initKit({
      config: 'cliente.json',
      carrito: { fab: false, label: 'Tu paquete' },
      imagenes: { lqip: 'img/lqip.json' },
      cartas: {
        'carta-tortas': { itemClass: 'tc', template: (p, ctx) => `
          <div class="tc__blonda"><img src="${esc(ctx.asset(p.foto))}" width="640" height="640" loading="lazy" decoding="async" alt="${esc(p.nombre)}"></div>
          <h3 class="tc__nom">${esc(p.nombre)}</h3><p class="tc__desc">${esc(p.descripcion)}</p>
          <div class="tc__pie"><span class="tc__precio">${ctx.money(ctx.precio ? ctx.precio(p) : p.precio) || 'A confirmar'} · 48 hs</span><div data-kit-qty="${esc(p.id)}"></div></div>` },
        'carta-todo': { itemClass: 'fila', filtro: p => !['docena', 'media-docena'].includes(p.id), template: (p, ctx) => `
          <img class="fila__mini${p.foto ? '' : ' fila__mini--sello'}" src="${p.foto ? esc(mini(ctx.asset(p.foto))) : 'img/sello.svg'}" width="52" height="52" loading="lazy" decoding="async" alt="">
          <div><h3 class="fila__nom">${esc(p.nombre)}</h3><span class="fila__precio fila__precio--m">${ctx.money(ctx.precio ? ctx.precio(p) : p.precio) || 'A confirmar'}</span></div>
          <div class="fila__lado">${ctx.money(ctx.precio ? ctx.precio(p) : p.precio) ? `<span class="fila__precio">${ctx.money(ctx.precio ? ctx.precio(p) : p.precio)}</span>` : ''}<div data-kit-qty="${esc(p.id)}"></div></div>` },
      },
    });
  } catch (err) { console.error('[sanabria] kit', err); return; }
  window.kitSanabria = kit;
  // la cuenta de la etiqueta "Tu paquete"
  const cuenta = $('[data-cuenta]'), tag = $('.nav-tag');
  const contar = (lineas = []) => { const n = lineas.reduce((a, l) => a + (l.cant || 0), 0); cuenta.textContent = n; tag.setAttribute('aria-label', `Ver tu paquete: ${n} productos`); };
  document.addEventListener('kit:carrito', e => { contar(e.detail.lineas); if (e.detail.delta > 0) { tag.classList.remove('salta'); void tag.offsetWidth; tag.classList.add('salta'); } });
  kit.carrito.listo?.then(() => contar(kit.carrito.lineas)).catch(() => {});
  // hero: encargar la torta que se ve
  $$('[data-encargar-torta]').forEach(b => b.addEventListener('click', () => { kit.carrito.agregar(b.dataset.encargarTorta, 1); kit.carrito.abrir(); }));
}
// la carta: títulos de sección y foto al pasar el mouse (desktop)
document.addEventListener('kit:carta', e => {
  const el = e.detail.el; if (el.id !== 'carta-todo') return;
  $$('.kit-carta__panel', el).forEach(p => {
    const cat = e.detail.categorias.find(c => p.querySelector(`[data-cat="${c.id}"]`));
    if (cat && !p.querySelector('.vid-cat')) p.insertAdjacentHTML('afterbegin', `<h3 class="vid-cat">${esc(cat.nombre)}</h3>`);
  });
  $$('.kit-item.fila', el).forEach(it => { it.classList.toggle('tiene-foto', !!it.dataset.photo); it.classList.toggle('sin-foto', !it.querySelector('.fila__mini')); });
  const caja = $('.pizarra__foto'); if (!caja) return;
  const img = $('img', caja), nom = $('.pizarra__foto-nom', caja), desc = $('.pizarra__foto-desc', caja);
  let raf = 0;
  el.onpointerover = ev => {
    const it = ev.target.closest('.kit-item.fila'); if (!it || !it.dataset.photo || raf) return;
    raf = requestAnimationFrame(() => { raf = 0;
      const p = e.detail.productos.find(x => x.id === it.dataset.id); if (!p) return;
      const src = mini(it.dataset.photo); if (img.getAttribute('src') !== src) img.src = src;
      nom.textContent = p.nombre; desc.textContent = p.descripcion || ''; });
  };
});
