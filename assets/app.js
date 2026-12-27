/* TORVA · product page + catalogue
   Product data: data/products.json   ·   Settings: assets/config.js */
(function () {
  'use strict';
  var CFG = Object.assign({ whatsappNumber: '', demo: true, maxCartons: 50, maxPairsPerSize: 99 }, window.TORVA_CONFIG || {});
  var html = document.documentElement;
  var ROOT = html.getAttribute('data-root') || './';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (v, cur) { return (cur === 'USD' || !cur ? '$' : cur + ' ') + Number(v).toFixed(2); };
  var pairsWord = function (n) { return n >= 3 && n <= 10 ? 'أزواج' : n === 1 ? 'زوج' : n === 2 ? 'زوجان' : 'زوجاً'; };
  var AVAIL = { in_stock: ['متوفر', ''], low: ['كمية محدودة', 'low'], out: ['غير متوفر حالياً', 'out'] };
  var LTR = function (t) { return '\u2066' + t + '\u2069'; }; // keeps numbers/links left-to-right inside Arabic text
  var digits = String(CFG.whatsappNumber || '').replace(/\D/g, '');

  if (!CFG.demo) document.querySelectorAll('[data-demo]').forEach(function (e) { e.hidden = true; });

  function load() {
    return fetch(ROOT + 'data/products.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('products.json ' + r.status);
      return r.json();
    });
  }
  function fail(msg) {
    var m = document.querySelector('main .wrap') || document.body;
    m.innerHTML = '<div class="empty"><h1 style="font-size:22px">' + esc(msg) + '</h1><p><a href="' + ROOT + '">العودة إلى كتالوج الجملة</a></p></div>';
  }

  /* ---------- catalogue home ---------- */
  if (html.hasAttribute('data-catalog')) {
    load().then(function (all) {
      var keys = Object.keys(all);
      $('count').textContent = keys.length;
      $('grid').innerHTML = keys.length ? keys.map(function (k) {
        var p = all[k], c = p.colors[0], a = AVAIL[p.availability] || AVAIL.in_stock;
        return '<a class="pc" href="' + ROOT + 'p/' + encodeURIComponent(k) + '/">' +
          '<div class="ph"><img src="' + ROOT + esc(c.thumb || c.images[0]) + '" alt="صورة توضيحية · ' + esc(k) + '" loading="lazy" width="300" height="400">' +
          (CFG.demo ? '<span class="tag">DEMO</span>' : '') + '</div>' +
          '<div class="bd"><div class="sku mono">' + esc(k) + '</div><div>' + esc(p.name) + '</div>' +
          '<div class="meta"><span class="lat" style="font-weight:700">' + esc(p.category) + '</span> · ' + esc(p.type) + '</div>' +
          '<div class="row"><strong class="mono">' + money(p.pricePerPair, p.currency) + '</strong><span class="pill ' + a[1] + '"><i></i>' + a[0] + (CFG.demo ? ' · تجريبي' : '') + '</span></div></div></a>';
      }).join('') : '<p class="empty">لا توجد منتجات بعد.</p>';
    }).catch(function () { $('grid').innerHTML = '<p class="empty">تعذّر تحميل الكتالوج.</p>'; });
    return;
  }

  /* ---------- product page ---------- */
  var sku = (html.getAttribute('data-sku') || '').toUpperCase();
  if (!sku || sku.indexOf('{{') === 0) { var m = location.pathname.match(/\/p\/([^\/]+)/i); sku = m ? decodeURIComponent(m[1]).toUpperCase() : ''; }

  load().then(function (all) {
    var p = all[sku];
    if (!p) { document.title = 'كود غير موجود · TORVA'; fail('الكود ' + sku + ' غير موجود في الكتالوج'); return; }
    run(p);
  }).catch(function () { fail('تعذّر تحميل بيانات المنتج'); });

  function run(p) {
    var SIZES = p.sizes, CP = p.cartonPairs, cur = p.currency;
    var perSize = CP / SIZES.length; // pairs of each size in one carton
    var st = { c: 0, mode: 'carton', n: 1, q: {} };
    SIZES.forEach(function (s) { st.q[s] = Math.max(1, perSize | 0); });
    var a = AVAIL[p.availability] || AVAIL.in_stock;

    $('name').textContent = p.name;
    $('meta').innerHTML = '<span class="lat" style="font-weight:700">' + esc(p.category) + '</span> · ' + esc(p.type) + ' · كرتونة <span class="mono">' + CP + '</span> أزواج';
    $('avail').className = 'pill ' + a[1];
    $('avail').lastChild.textContent = a[0] + (CFG.demo ? ' · تجريبي' : '');
    $('pp').textContent = money(p.pricePerPair, cur);
    $('cp1').textContent = $('cp2').textContent = CP;
    $('range').textContent = SIZES[0] + '–' + SIZES[SIZES.length - 1];
    $('contact').textContent = digits ? 'WHATSAPP · +' + digits : 'WHATSAPP · DEMO CONTACT';
    $('waNote').textContent = digits
      ? 'تصل الرسالة مباشرة إلى رقم TORVA على واتساب.'
      : 'في النسخة التجريبية يفتح واتساب لتختار جهة الإرسال بنفسك، لأن الصفحة بلا رقم حقيقي. بعد الإطلاق يُضاف رقم TORVA في ملف الإعدادات فتصل الرسالة إليه مباشرة.';
    if (p.availability === 'out') { $('wa').setAttribute('aria-disabled', 'true'); }

    function gallery() {
      var col = p.colors[st.c], im = col.images;
      $('track').innerHTML = im.map(function (s, i) {
        return '<figure><img src="' + ROOT + esc(s) + '" alt="صورة توضيحية للموديل باللون ' + esc(col.name) + '، ' + (i + 1) + ' من ' + im.length + '" width="720" height="960"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '></figure>';
      }).join('');
      $('dots').innerHTML = im.map(function (_, i) { return '<span class="' + (i ? '' : 'on') + '"></span>'; }).join('');
      $('track').scrollLeft = 0;
    }
    function colors() {
      $('colors').innerHTML = p.colors.map(function (c, i) {
        return '<button class="chip" data-i="' + i + '" aria-pressed="' + (i === st.c) + '"><b style="background:' + esc(c.hex) + '"></b>' + esc(c.name) + '</button>';
      }).join('');
    }
    function sizes() {
      $('sizes').innerHTML = SIZES.map(function (s) {
        return '<div class="sz"><span>' + s + '</span><button class="plus" data-s="' + s + '" data-d="1" aria-label="زيادة مقاس ' + s + '">+</button><b>' + st.q[s] + '</b><button data-s="' + s + '" data-d="-1" aria-label="إنقاص مقاس ' + s + '">−</button></div>';
      }).join('');
    }
    function pairs() { return st.mode === 'carton' ? st.n * CP : SIZES.reduce(function (t, s) { return t + st.q[s]; }, 0); }
    function message() {
      var n = pairs(), line = st.mode === 'carton'
        ? 'كرتونة كاملة ×' + st.n + ' · مقاسات ' + LTR(SIZES[0] + '–' + SIZES[SIZES.length - 1])
        : SIZES.filter(function (s) { return st.q[s] > 0; }).map(function (s) { return LTR(s + '×' + st.q[s]); }).join(' · ');
      var shop = $('shop').value.trim() || '[اسم المحل]', city = $('city').value.trim() || '[المدينة]';
      return 'طلب جملة · TORVA\n━━━━━━━━━━\n' + sku + ' · ' + p.name + ' · ' + p.colors[st.c].name + '\n' + line + '\n= ' + n + ' ' + pairsWord(n) +
        '\n━━━━━━━━━━\nالمجموع: ' + n + ' ' + pairsWord(n) + '\nالمحل: ' + shop + ' · ' + city +
        '\nالرابط:\n' + LTR(location.origin + location.pathname.replace(/\/$/, '')) +
        (CFG.demo ? '\n(طلب تجريبي من ملف أعمال WAHAJ)' : '');
    }
    function update() {
      var n = pairs();
      $('cN').textContent = st.n; $('pairs').textContent = n; $('pw').textContent = pairsWord(n);
      $('sum').textContent = money(n * p.pricePerPair, cur);
      $('cartonBox').hidden = st.mode !== 'carton'; $('customBox').hidden = st.mode === 'carton';
      $('mCarton').setAttribute('aria-pressed', st.mode === 'carton'); $('mCustom').setAttribute('aria-pressed', st.mode !== 'carton');
      $('cMinus').disabled = st.n <= 1;
      var m = message(); $('msg').textContent = m;
      $('wa').href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(m);
      $('wa').setAttribute('aria-disabled', n < CP || p.availability === 'out' ? 'true' : 'false');
    }

    $('colors').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; st.c = +b.dataset.i; colors(); gallery(); update(); });
    $('mCarton').onclick = function () { st.mode = 'carton'; update(); };
    $('mCustom').onclick = function () { st.mode = 'custom'; update(); };
    $('cPlus').onclick = function () { st.n = Math.min(CFG.maxCartons, st.n + 1); update(); };
    $('cMinus').onclick = function () { st.n = Math.max(1, st.n - 1); update(); };
    $('sizes').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var s = +b.dataset.s;
      st.q[s] = Math.max(0, Math.min(CFG.maxPairsPerSize, st.q[s] + (+b.dataset.d))); sizes(); update();
    });
    ['shop', 'city'].forEach(function (i) { $(i).addEventListener('input', update); });
    $('copy').onclick = function () {
      var t = message(), btn = $('copy');
      var done = function (ok) { btn.textContent = ok ? 'تم النسخ' : 'انسخ يدوياً'; setTimeout(function () { btn.textContent = 'نسخ'; }, 1800); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); });
      else { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); done(ok); }
    };
    var tr = $('track');
    var go = function (d) { tr.scrollBy({ left: d * tr.clientWidth, behavior: 'smooth' }); };
    $('prev').onclick = function () { go(1); }; $('next').onclick = function () { go(-1); };
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
    tr.addEventListener('scroll', function () {
      var i = Math.round(Math.abs(tr.scrollLeft) / tr.clientWidth);
      [].forEach.call($('dots').children, function (d, k) { d.className = k === i ? 'on' : ''; });
    }, { passive: true });

    colors(); gallery(); sizes(); update();
  }
})();
