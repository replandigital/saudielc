/* السعودية للأجهزة: سلة ومفضلة وإتمام طلب تجريبي. لا يتم إرسال أي بيانات؛ الطلبات تُحفظ في المتصفح فقط. */
{
const D = window.SE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CUT = id => id.startsWith('http') ? 'class="cut" ' : '';
const IMG = (id, w = 600) => { if (id.startsWith('http')) return id; const m = innerWidth <= 640; return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${m ? Math.min(w, 800) : Math.min(w, 1600)}&q=${m ? 60 : 75}`; };
const sar = n => (Math.round(n * 100) / 100).toLocaleString('en-US', {maximumFractionDigits: 2}) + ' ر.س';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('se_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('se_' + k, JSON.stringify(v)); } catch (e) {} }};
const P = D.items.map(([id, cat, brand, name, price, old, img, rate, rev, flag]) => ({id, cat, brand, name, price, old, img, rate, rev, flag}));
const byId = id => P.find(p => p.id === id);
const catName = id => D.cats.find(c => c.id === id)?.n || '';
let cart = store.get('cart', {}), wish = store.get('wish', []), orders = store.get('orders', []), promo = store.get('promo', '');
let filter = {cat: '', q: '', sort: ''};

$$('img[data-src]').forEach(im => { im.src = IMG(im.dataset.src, +im.dataset.w || 600); im.loading = 'lazy'; });
let tt; const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('is-on'), 2400); };
const stars = r => `<span class="stars" role="img" aria-label="التقييم ${r} من 5">${[1, 2, 3, 4, 5].map(i => `<svg class="ic ${i <= Math.round(r) ? 'on' : ''}"><use href="#i-star"/></svg>`).join('')}</span>`;

/* ---------- render ---------- */
$('#catGrid').innerHTML = D.cats.map(c => `<button class="cat" data-cat="${c.id}"><span class="cimg"><img ${CUT(c.img)}src="${IMG(c.img, 400)}" alt="" loading="lazy"></span><b>${c.n}</b><small>${P.filter(p => p.cat === c.id).length} منتج</small></button>`).join('');
$('#brandRow').innerHTML = D.brands.map(b => `<button class="brand" data-brand="${b}">${b}</button>`).join('');
$('#ftCats').innerHTML = D.cats.map(c => `<a href="#shop" data-cat="${c.id}">${c.n}</a>`).join('');
$('#blogGrid').innerHTML = D.posts.map(([t, s, img, m]) => `<article class="post"><img src="${IMG(img, 600)}" alt="" loading="lazy"><div><small>${m} قراءة</small><h3>${t}</h3><p>${s}</p><button class="more" data-post>اقرأ المزيد <svg class="ic"><use href="#i-arrow"/></svg></button></div></article>`).join('');

const card = p => `<article class="pc">
  <div class="pc-img"><img ${CUT(p.img)}src="${IMG(p.img, 500)}" alt="" loading="lazy">${p.old ? `<span class="off">-${Math.round((1 - p.price / p.old) * 100)}%</span>` : ''}${p.flag === 'best' ? '<span class="bs">الأكثر مبيعاً</span>' : ''}
    <button class="wbtn ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="أضف للمفضلة" aria-pressed="${wish.includes(p.id)}"><svg class="ic"><use href="#i-heart"/></svg></button></div>
  <div class="pc-b"><small class="br">${p.brand}</small><h3>${p.name}</h3>
    <div class="rt">${stars(p.rate)}<small>${p.rate} (${p.rev.toLocaleString('en-US')})</small></div>
    <div class="pr"><b>${sar(p.price)}</b>${p.old ? `<s>${sar(p.old)}</s>` : ''}</div>
    <small class="tm">أو 4 دفعات ${sar(p.price / 4)} بدون فوائد</small>
    <button class="btn btn-g btn-full btn-sm" data-add="${p.id}"><svg class="ic"><use href="#i-cart"/></svg>أضف للسلة</button></div></article>`;

const renderShop = () => {
  $('#chips').innerHTML = [['', 'الكل'], ...D.cats.map(c => [c.id, c.n])].map(([v, n]) => `<button class="chip ${filter.cat === v ? 'is-on' : ''}" data-chip="${v}">${n}</button>`).join('') + (filter.q ? `<button class="chip chip-x" data-clearq>"${esc(filter.q)}" <svg class="ic"><use href="#i-x"/></svg></button>` : '');
  const q = filter.q.toLowerCase();
  let list = P.filter(p => (!filter.cat || p.cat === filter.cat) && (!q || (p.name + p.brand + catName(p.cat)).toLowerCase().includes(q)));
  if (!filter.cat && !q && !filter.sort) list.sort((a, b) => (b.flag === 'best') - (a.flag === 'best') || b.rev - a.rev);
  if (filter.sort === 'low') list.sort((a, b) => a.price - b.price);
  if (filter.sort === 'high') list.sort((a, b) => b.price - a.price);
  if (filter.sort === 'rate') list.sort((a, b) => b.rate - a.rate);
  $('#pgrid').innerHTML = list.map(card).join(''); $('#empty').hidden = !!list.length;
  $('#shopCount').textContent = `${list.length} منتج${filter.cat ? ' في ' + catName(filter.cat) : ''}`;
};
$('#sort').onchange = e => { filter.sort = e.target.value; renderShop(); };
$('#hsearch').onsubmit = e => { e.preventDefault(); filter.q = $('#hq').value.trim(); filter.cat = ''; renderShop(); $('#shop').scrollIntoView({behavior: 'smooth'}); };

/* ---------- cart math ---------- */
const lines = () => Object.entries(cart).map(([id, q]) => ({p: byId(id), q})).filter(l => l.p);
const totals = (cod) => {
  const sub = lines().reduce((s, l) => s + l.p.price * l.q, 0);
  const disc = D.promo[promo] ? sub * D.promo[promo] : 0;
  const ship = sub === 0 || sub - disc >= D.freeShipOver ? 0 : D.shipFee;
  const fee = cod ? D.codFee : 0;
  const total = sub - disc + ship + fee;
  return {sub, disc, ship, fee, total, vat: total - total / 1.15};
};
const sync = () => {
  store.set('cart', cart); store.set('wish', wish); store.set('promo', promo);
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  $('#cartBadge').textContent = n; $('#cartBadge').classList.toggle('is-on', n > 0);
  $('#wishBadge').textContent = wish.length; $('#wishBadge').classList.toggle('is-on', wish.length > 0);
  $('#cartTot').textContent = sar(totals().total);
};

/* ---------- sheet ---------- */
const sheet = $('#sheet'), scrim = $('#scrim'); let lastFocus, view = '';
const open = (html, v) => { lastFocus = lastFocus || document.activeElement; view = v; sheet.innerHTML = html; sheet.classList.add('is-open'); scrim.classList.add('is-open'); document.body.classList.add('lock'); sheet.scrollTop = 0; setTimeout(() => sheet.querySelector('button,input')?.focus(), 50); };
const close = () => { sheet.classList.remove('is-open'); scrim.classList.remove('is-open'); document.body.classList.remove('lock'); view = ''; lastFocus?.focus?.(); lastFocus = null; };
scrim.onclick = close; document.addEventListener('keydown', e => e.key === 'Escape' && close());
const head = (t, s = '') => `<div class="sh-h"><div><h3>${t}</h3>${s ? `<small>${s}</small>` : ''}</div><button class="ibtn" data-close aria-label="إغلاق"><svg class="ic"><use href="#i-x"/></svg></button></div>`;
const sumHtml = t => `<div class="sum"><div><span>المجموع الفرعي</span><b>${sar(t.sub)}</b></div>${t.disc ? `<div class="ok"><span>خصم (${promo})</span><b>-${sar(t.disc)}</b></div>` : ''}<div><span>الشحن</span><b>${t.ship ? sar(t.ship) : 'مجاني'}</b></div>${t.fee ? `<div><span>رسوم الدفع عند الاستلام</span><b>${sar(t.fee)}</b></div>` : ''}<div class="grand"><span>الإجمالي</span><b>${sar(t.total)}</b></div><small class="dim">يشمل ضريبة القيمة المضافة ${sar(t.vat)}</small></div>`;

const openCart = () => {
  const L = lines(), t = totals();
  if (!L.length) return open(head('سلة التسوق') + `<div class="sh-body blank"><svg class="ic"><use href="#i-cart"/></svg><b>سلتك فاضية</b><p class="dim">أضف منتجاتك المفضلة وابدأ التسوق.</p><button class="btn btn-g" data-close data-go="shop">تسوّق الآن</button></div>`, 'cart');
  const left = D.freeShipOver - (t.sub - t.disc);
  open(head('سلة التسوق', `${L.reduce((a, l) => a + l.q, 0)} منتجات`) + `<div class="sh-body">
    <div class="ship-bar"><span>${left > 0 ? `أضف ${sar(left)} للحصول على شحن مجاني` : '🎉 مبروك! حصلت على شحن مجاني'}</span><i style="--w:${Math.min(100, (t.sub - t.disc) / D.freeShipOver * 100)}%"></i></div>
    ${L.map(({p, q}) => `<div class="cl"><img src="${IMG(p.img, 200)}" alt=""><div><b>${p.name}</b><small>${sar(p.price)}</small>
      <div class="qty"><button data-q="${p.id}" data-d="-1" aria-label="إنقاص">−</button><b>${q}</b><button data-q="${p.id}" data-d="1" aria-label="زيادة">+</button></div></div>
      <div class="lr"><b>${sar(p.price * q)}</b><button class="ibtn" data-rm="${p.id}" aria-label="حذف"><svg class="ic"><use href="#i-trash"/></svg></button></div></div>`).join('')}
    <form class="promo-f" id="promoF"><input id="promoIn" placeholder="كود الخصم (جرّب SAUDI10)" value="${esc(promo)}" aria-label="كود الخصم"><button class="btn btn-o btn-sm">تطبيق</button></form>
    ${sumHtml(t)}</div>
    <div class="sh-foot"><button class="btn btn-g btn-full" data-checkout>إتمام الطلب · ${sar(t.total)}</button></div>`, 'cart');
  $('#promoF').onsubmit = e => { e.preventDefault(); const c = $('#promoIn').value.trim().toUpperCase(); if (!c) { promo = ''; } else if (D.promo[c]) { promo = c; toast(`تم تطبيق الكود ${c}`); } else { toast('كود الخصم غير صحيح'); return; } sync(); openCart(); };
};
const openWish = () => {
  const L = wish.map(byId).filter(Boolean);
  open(head('المفضلة', `${L.length} منتج`) + (L.length ? `<div class="sh-body">${L.map(p => `<div class="cl"><img src="${IMG(p.img, 200)}" alt=""><div><b>${p.name}</b><small>${sar(p.price)}</small></div><div class="lr"><button class="btn btn-g btn-sm" data-add="${p.id}">للسلة</button><button class="ibtn" data-wish="${p.id}" aria-label="إزالة"><svg class="ic"><use href="#i-trash"/></svg></button></div></div>`).join('')}</div>`
    : `<div class="sh-body blank"><svg class="ic"><use href="#i-heart"/></svg><b>ما عندك منتجات مفضلة</b><p class="dim">اضغط على القلب في أي منتج لحفظه هنا.</p></div>`), 'wish');
};

const openCheckout = () => {
  const prof = store.get('profile', {});
  open(head('إتمام الطلب', 'نسخة تجريبية: لن يتم خصم أي مبلغ') + `<form class="sh-body" id="coForm" novalidate>
    <h4>بيانات التوصيل</h4>
    <label class="fl"><span>الاسم الكامل *</span><input id="cName" value="${esc(prof.name || '')}" autocomplete="name"></label>
    <div class="row2"><label class="fl"><span>رقم الجوال *</span><input id="cPhone" type="tel" dir="ltr" placeholder="05xxxxxxxx" value="${esc(prof.phone || '')}" autocomplete="tel"></label>
      <label class="fl"><span>المدينة *</span><select id="cCity">${D.cities.map(c => `<option ${c === prof.city ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
    <div class="row2"><label class="fl"><span>الحي *</span><input id="cDist" value="${esc(prof.dist || '')}"></label><label class="fl"><span>الشارع ورقم المبنى</span><input id="cStreet" value="${esc(prof.street || '')}"></label></div>
    <label class="fl"><span>العنوان الوطني المختصر (اختياري)</span><input id="cNat" dir="ltr" placeholder="RRRD2929" maxlength="8"></label>
    <h4>طريقة الدفع</h4>
    <div class="pays">
      <label class="pay"><input type="radio" name="pay" value="cod" checked><span><b>الدفع عند الاستلام</b><small>نقداً أو بالشبكة عند المندوب · رسوم ${D.codFee} ر.س</small></span></label>
      <label class="pay dis"><input type="radio" name="pay" value="mada" disabled><span><b>مدى / فيزا / ماستركارد</b><small>غير متاح في النسخة التجريبية</small></span></label>
      <label class="pay dis"><input type="radio" name="pay" value="apple" disabled><span><b>Apple Pay · STC Pay</b><small>غير متاح في النسخة التجريبية</small></span></label>
      <label class="pay dis"><input type="radio" name="pay" value="tamara" disabled><span><b>تمارا · قسّطها على 4 دفعات</b><small>غير متاح في النسخة التجريبية</small></span></label>
    </div>
    <div id="coSum">${sumHtml(totals(true))}</div><p class="msg" id="coOut" role="alert"></p></form>
    <div class="sh-foot"><button class="btn btn-g btn-full" form="coForm">تأكيد الطلب · ${sar(totals(true).total)}</button></div>`, 'co');
  $('#coForm').onsubmit = e => {
    e.preventDefault(); const o = $('#coOut');
    const name = $('#cName').value.trim(), ph = $('#cPhone').value.replace(/\D/g, '').replace(/^966/, '0'), dist = $('#cDist').value.trim();
    const err = name.length < 3 ? 'أدخل الاسم الكامل' : !/^05\d{8}$/.test(ph) ? 'رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام' : dist.length < 2 ? 'أدخل اسم الحي' : '';
    if (err) { o.className = 'msg is-err'; o.textContent = err; return; }
    const city = $('#cCity').value; store.set('profile', {name, phone: ph, city, dist, street: $('#cStreet').value.trim()});
    const t = totals(true), d = new Date(); const far = !['الرياض', 'جدة', 'الدمام', 'الخبر', 'مكة المكرمة'].includes(city);
    const eta = new Date(d.getTime() + (far ? 3 : 1) * 864e5);
    const ord = {no: 'SE' + String(Date.now()).slice(-8), at: Date.now(), items: lines().map(({p, q}) => [p.id, q]), total: t.total, city, dist, name, phone: ph, eta: eta.toISOString().slice(0, 10)};
    orders.unshift(ord); store.set('orders', orders); cart = {}; promo = ''; sync(); renderShop();
    open(head('تم استلام طلبك ✅', `رقم الطلب ${ord.no}`) + `<div class="sh-body done"><div class="ok-ic"><svg class="ic"><use href="#i-check"/></svg></div>
      <h3>شكراً ${esc(name.split(' ')[0])}!</h3><p class="dim">بنتواصل معك على <span dir="ltr">${ph}</span> لتأكيد الطلب. التوصيل المتوقع إلى ${city} قبل ${eta.toLocaleDateString('ar-SA', {weekday: 'long', day: 'numeric', month: 'long'})}.</p>
      <div class="sum"><div><span>رقم الطلب</span><b dir="ltr">${ord.no}</b></div><div><span>طريقة الدفع</span><b>عند الاستلام</b></div><div class="grand"><span>المبلغ المطلوب</span><b>${sar(ord.total)}</b></div></div>
      <p class="dim sm">نسخة تجريبية: الطلب محفوظ على جهازك فقط ولم يُرسل لأي جهة.</p></div>
      <div class="sh-foot two"><button class="btn btn-o" data-open="orders">طلباتي</button><button class="btn btn-g" data-close>متابعة التسوق</button></div>`, 'done');
  };
};
const openOrders = () => open(head('طلباتي') + (orders.length ? `<div class="sh-body">${orders.map(o => `<div class="ord"><div><b dir="ltr">${o.no}</b><small>${new Date(o.at).toLocaleDateString('ar-SA')} · ${o.items.reduce((a, i) => a + i[1], 0)} منتجات · ${o.city}</small></div><div><b>${sar(o.total)}</b><small class="st">قيد التجهيز</small></div></div>`).join('')}</div>` : `<div class="sh-body blank"><svg class="ic"><use href="#i-cart"/></svg><b>ما عندك طلبات بعد</b></div>`), 'orders');

const openProduct = id => {
  const p = byId(id); if (!p) return;
  open(head(p.brand, catName(p.cat)) + `<div class="sh-body"><img class="pd-img" src="${IMG(p.img, 900)}" alt=""><h3 class="pd-t">${p.name}</h3>
    <div class="rt">${stars(p.rate)}<small>${p.rate} · ${p.rev.toLocaleString('en-US')} تقييم</small></div>
    <div class="pr big"><b>${sar(p.price)}</b>${p.old ? `<s>${sar(p.old)}</s><span class="off s">وفّر ${sar(p.old - p.price)}</span>` : ''}</div>
    <ul class="pd-l"><li><svg class="ic"><use href="#i-shield"/></svg>ضمان الوكيل المعتمد سنتين</li><li><svg class="ic"><use href="#i-truck"/></svg>توصيل 1–3 أيام · مجاني فوق 299 ر.س</li><li><svg class="ic"><use href="#i-return"/></svg>إرجاع مجاني خلال 7 أيام</li><li><svg class="ic"><use href="#i-check"/></svg>متوفر في المخزون</li></ul></div>
    <div class="sh-foot two"><button class="btn btn-o" data-wish="${p.id}">${wish.includes(p.id) ? 'في المفضلة ♥' : 'أضف للمفضلة'}</button><button class="btn btn-g" data-add="${p.id}">أضف للسلة</button></div>`, 'prod');
};

/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target, g = s => t.closest(s);
  if (g('[data-close]')) { const go = g('[data-close]').dataset.go; close(); if (go) $('#' + go).scrollIntoView({behavior: 'smooth'}); return; }
  if (g('[data-add]')) { const id = g('[data-add]').dataset.add; cart[id] = (cart[id] || 0) + 1; sync(); toast('تمت الإضافة للسلة ✓'); if (view === 'cart' || view === 'wish' || view === 'prod') openCart(); return; }
  if (g('[data-wish]')) { const id = g('[data-wish]').dataset.wish, k = wish.indexOf(id); k > -1 ? wish.splice(k, 1) : wish.push(id); sync(); toast(k > -1 ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة للمفضلة ♥'); renderShop(); if (view === 'wish') openWish(); if (view === 'prod') openProduct(id); return; }
  if (g('[data-q]')) { const b = g('[data-q]'), id = b.dataset.q; cart[id] = (cart[id] || 0) + +b.dataset.d; if (cart[id] <= 0) delete cart[id]; sync(); openCart(); return; }
  if (g('[data-rm]')) { delete cart[g('[data-rm]').dataset.rm]; sync(); openCart(); return; }
  if (g('[data-checkout]')) { openCheckout(); return; }
  const op = g('[data-open]'); if (op) { setMenu(false); ({cart: openCart, wish: openWish, orders: openOrders})[op.dataset.open](); return; }
  const ct = g('[data-cat]'); if (ct) { e.preventDefault(); filter = {cat: ct.dataset.cat, q: '', sort: filter.sort}; renderShop(); $('#shop').scrollIntoView({behavior: 'smooth'}); return; }
  const br = g('[data-brand]'); if (br) { filter = {cat: '', q: br.dataset.brand, sort: ''}; $('#hq').value = br.dataset.brand; renderShop(); $('#shop').scrollIntoView({behavior: 'smooth'}); return; }
  const ch = g('[data-chip]'); if (ch) { filter.cat = ch.dataset.chip; renderShop(); return; }
  if (g('[data-clearq]')) { filter.q = ''; $('#hq').value = ''; renderShop(); return; }
  if (g('[data-post]')) { toast('المقال الكامل قريباً'); return; }
  const pc = g('.pc'); if (pc && !g('button')) { openProduct(pc.querySelector('[data-add]').dataset.add); return; }
});

$('#newsForm').onsubmit = e => { e.preventDefault(); const v = $('#nEmail').value.trim(), o = $('#nOut'); const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); o.className = 'msg ' + (ok ? 'is-ok' : 'is-err'); o.textContent = ok ? 'تم الاشتراك! كود خصمك: WELCOME5' : 'أدخل بريد إلكتروني صحيح'; if (ok) e.target.reset(); };

/* ---------- menu / misc ---------- */
$('#mnav').innerHTML = $('#nav').innerHTML + '<button data-open="orders">طلباتي</button>';
const drawer = $('#drawer'), ovl = $('#ovl');
function setMenu(on) { drawer.classList.toggle('is-open', on); ovl.classList.toggle('is-open', on); drawer.setAttribute('aria-hidden', !on); }
$('#burger').onclick = () => setMenu(true); ovl.onclick = () => setMenu(false);
drawer.addEventListener('click', e => { if (e.target.closest('a,[data-close-menu]')) setMenu(false); });
const wa = 'https://wa.me/966500000000?text=' + encodeURIComponent('السلام عليكم، عندي استفسار عن منتج');
Object.assign($('#waFloat'), {href: wa, target: '_blank', rel: 'noopener'});
addEventListener('scroll', () => $('#hd').classList.toggle('is-stuck', scrollY > 40), {passive: true});
$('#yr').textContent = new Date().getFullYear();
renderShop(); sync();
}
