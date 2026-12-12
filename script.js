// EDIT THESE: your enquiry email, prices and product details (current values are samples)
const EMAIL = 'sathyasiva0812@gmail.com';
const SAREES = [
  ['Peacock Blue', 12500, 'Teal blue with violet edging', 'Copper-tone zari with paisley border', 'Rich teal with closely set floral motifs and a broad copper paisley border.'],
  ['Arakku Maroon', 14800, 'Deep maroon', 'Gold-tone zari with elephant border', 'A classic maroon with small buttas, a striped pallu and a procession of elephants along the border.'],
  ['Mango Yellow', 8900, 'Mango yellow with teal', 'Gold-tone woven stripes', 'Bright mango yellow dotted with fine motifs, finished with teal and gold bands and a tassel.'],
  ['Temple Green', 16500, 'Cream with leaf green', 'Gold-tone zari medallion border', 'A soft cream body set against a vivid green border filled with woven medallions.'],
  ['Royal Purple', 13200, 'Royal purple', 'Silver-pink tone zari', 'Lustrous purple with floral buttas, wave lines and a dense floral pallu.'],
  ['Rani Pink', 15400, 'Rani pink', 'Gold-tone floral jaal', 'Festive pink covered in a trailing floral jaal with an ornate border.']
].map(([name, price, colour, zari, desc], i) => ({ name, price, colour, zari, desc, img: `images/saree-${i + 1}.jpg` }));

const $ = s => document.querySelector(s);
const money = n => '₹' + n.toLocaleString('en-IN');
const track = $('#track'), scroller = $('#scroller'), tag = $('#tag'), spot = $('#spot');
const ANGLES = [22, 16, 8, -8, -16, -22], SIZES = [.9, .95, 1, 1, .95, .9];
const mobile = matchMedia('(max-width: 760px)');
let active = -1, current = 0, busy = false, pos = [], cart = {};
try { cart = JSON.parse(localStorage.getItem('kv-bag')) || {}; } catch {}

const items = SAREES.map((s, i) => {
  const el = document.createElement('div');
  el.className = 'item';
  el.style.animationDelay = `${.2 + i * .15}s`;
  el.innerHTML = `<div class="sway" style="animation-delay:-${i}s">
    <svg class="hanger" viewBox="0 0 100 46" preserveAspectRatio="none"><path d="M50 26V14c8-2 7-12 0-12-4 0-6 3-6 6M50 26L4 44h92z"/></svg>
    <button class="cloth" aria-label="${s.name}, ${money(s.price)}"><img src="${s.img}" alt="${s.name} saree"></button></div>`;
  const btn = el.querySelector('button');
  el.querySelector('img').addEventListener('load', layout);
  btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !busy) preview(i); });
  btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) preview(i, true); });
  btn.addEventListener('click', e => {
    if (busy) return;
    // touch: first tap previews, second tap opens
    if ((e.pointerType === 'touch' || matchMedia('(hover: none)').matches) && active !== i) return preview(i, true);
    openProduct(i);
  });
  track.append(el);
  return el;
});

// Sizes every saree so the whole photo fits, with room to grow on preview
function layout() {
  const W = scroller.clientWidth, H = scroller.clientHeight, gap = mobile.matches ? 40 : 18;
  const ratios = items.map(el => { const m = el.querySelector('img'); return m.naturalWidth ? m.naturalHeight / m.naturalWidth : 1.5; });
  const maxH = Math.max(120, (H - 110) / 1.2);
  const base = mobile.matches ? W * .6 : (W - 90 - 5 * gap) / SIZES.reduce((a, b) => a + b);
  const widths = ratios.map((r, i) => Math.min(base * (mobile.matches ? 1 : SIZES[i]), maxH / r));
  const total = widths.reduce((a, b) => a + b) + 5 * gap;
  const side = mobile.matches ? (W - widths[0]) / 2 : (W - total) / 2;
  let x = side;
  pos = widths.map((w, i) => { const p = { x, w, h: w * ratios[i] }; x += w + gap; return p; });
  track.style.width = mobile.matches ? `${total + side * 2}px` : '100%';
  items.forEach((el, i) => {
    el.style.width = `${pos[i].w}px`;
    el.querySelector('.cloth').style.height = `${pos[i].h}px`;
  });
  paint();
}

function paint() {
  const grow = mobile.matches ? 1.15 : 1.2;
  const push = active < 0 ? 0 : pos[active].w * (grow - 1) / 2 + 4;
  items.forEach((el, i) => {
    const on = i === active;
    const shift = active < 0 || on ? 0 : (i < active ? -push : push);
    el.classList.toggle('active', on);
    el.style.left = `${pos[i].x + shift}px`;
    el.style.transform = `perspective(900px) rotateY(${on ? 0 : ANGLES[i]}deg) scale(${on ? grow : 1})`;
  });
  tag.style.opacity = spot.style.opacity = active < 0 ? 0 : 1;
  if (active < 0) return;
  const p = pos[active], centre = p.x + p.w / 2;
  tag.textContent = `${SAREES[active].name}  |  ${money(SAREES[active].price)}`;
  tag.style.left = spot.style.left = `${centre}px`;
  tag.style.top = `${Math.min(8 + (46 + p.h) * grow + 6, scroller.clientHeight - 36)}px`;
}

function preview(i, scroll) {
  active = current = i;
  paint();
  if (scroll && mobile.matches) scroller.scrollTo({ left: pos[i].x + pos[i].w / 2 - scroller.clientWidth / 2, behavior: 'smooth' });
}
const step = d => preview(active < 0 ? (d > 0 ? 0 : 5) : (active + d + 6) % 6, true);
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
scroller.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !busy && !$('#product').open) { active = -1; paint(); } });
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

function openProduct(i) {
  preview(i);
  const s = SAREES[i];
  $('#pImg').src = s.img;
  $('#pImg').alt = `${s.name} saree`;
  $('#pName').textContent = s.name;
  $('#pPrice').textContent = money(s.price);
  $('#pDesc').textContent = s.desc;
  $('#pFacts').innerHTML = [['Colour', s.colour], ['Fabric', 'Kanchipuram silk'], ['Zari', s.zari], ['Length', '5.5 m saree, 0.8 m blouse piece']]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('#product').showModal();
}

$('#add').onclick = async () => {
  if (busy) return;
  busy = true;
  const i = current;
  $('#product').close();
  preview(i, true);
  await new Promise(r => setTimeout(r, 750)); // let the saree settle front-facing
  const img = items[i].querySelector('img');
  const a = img.getBoundingClientRect(), b = $('#shopBag').getBoundingClientRect();
  const fly = img.cloneNode();
  fly.className = 'flyer';
  Object.assign(fly.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(fly);
  img.style.visibility = 'hidden';
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top - (a.top + a.height / 2);
  const small = b.width * .6 / a.width;
  await fly.animate([
    { transform: 'none' },
    { transform: `translate(${dx}px, ${dy - 60}px) scale(${small})`, offset: .7 },
    { transform: `translate(${dx}px, ${dy + b.height * .55}px) scale(${small * .6})` }
  ], { duration: 1200, easing: 'ease-in-out', fill: 'forwards' }).finished;
  fly.remove();
  $('#shopBag').animate([{ scale: 1 }, { scale: '1.12 .9' }, { scale: '.96 1.05' }, { scale: 1 }], 500);
  cart[i] = (cart[i] || 0) + 1;
  renderCart();
  toast('Saree added to your bag.');
  img.style.visibility = '';
  busy = false;
};

function renderCart() {
  try { localStorage.setItem('kv-bag', JSON.stringify(cart)); } catch {}
  const rows = Object.entries(cart);
  $('#count').textContent = rows.reduce((n, [, q]) => n + q, 0);
  $('#subtotal').textContent = money(rows.reduce((n, [i, q]) => n + SAREES[i].price * q, 0));
  $('#enquire').disabled = !rows.length;
  $('#lines').innerHTML = rows.map(([i, q]) => `<div class="line" data-id="${i}">
    <img src="${SAREES[i].img}" alt="">
    <div><b>${SAREES[i].name}</b><br>${money(SAREES[i].price)}<br>
    <button data-act="less" aria-label="Decrease quantity">−</button><button data-act="more" aria-label="Increase quantity">+</button>
    Qty ${q}<button data-act="remove">Remove</button></div></div>`).join('') || '<p>Your bag is empty. Choose a saree from the rail to add it.</p>';
}
$('#lines').onclick = e => {
  const act = e.target.dataset.act;
  if (!act) return;
  const id = e.target.closest('.line').dataset.id;
  cart[id] += act === 'more' ? 1 : -1;
  if (act === 'remove' || cart[id] < 1) delete cart[id];
  renderCart();
};

let timer;
function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => $('#toast').classList.remove('show'), 2800);
}

$('#bagIcon').onclick = $('#shopBag').onclick = () => $('#cart').showModal();
$('#enquire').onclick = () => { $('#cart').close(); $('#enquiry').showModal(); };
$('#form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const list = Object.entries(cart).map(([i, q]) => `${SAREES[i].name} x ${q} (${money(SAREES[i].price)} each)`).join('\n');
  const body = `Name: ${f.get('name')}\nPhone: ${f.get('phone')}\n\n${list}\nSubtotal: ${$('#subtotal').textContent}\n\n${f.get('msg')}`;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Saree enquiry')}&body=${encodeURIComponent(body)}`;
  $('#enquiry').close();
  toast('Press send in your email app to finish.');
};
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target === d || e.target.closest('.close')) d.close();
}));
document.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => {
  if (b.dataset.nav === 'story') return $('#story').showModal();
  if (b.dataset.nav === 'collection') return preview(2, true);
  active = -1; paint();
  scroller.scrollTo({ left: 0, behavior: 'smooth' });
});

new ResizeObserver(layout).observe(scroller);
renderCart();
