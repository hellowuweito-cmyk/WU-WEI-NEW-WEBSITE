/* Wu Wei Tō — shared behaviour for every page.
   Each part runs only if its elements are on the page. */
(function () {
  var root = document.documentElement;
  var body = document.body;
  var pageKey = body.getAttribute('data-page');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var narrow = window.matchMedia('(max-width: 899px), (max-aspect-ratio: 1/1)');
  var L = window.wwtL || function (o, k) { return o[k]; };
  var T = window.wwtT || function (s) { return s; };
  function $(id) { return document.getElementById(id); }
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Layout: phones and narrow screens get the stacked layout and the Menu button
  function setMode() { root.classList.toggle('is-stacked', narrow.matches); }
  setMode();
  if (narrow.addEventListener) narrow.addEventListener('change', setMode); else window.addEventListener('resize', setMode);
  window.wwtRelayout = function () {};

  // Home: light header over the cover photo
  var cover = $('cover');
  function onCover() { root.classList.toggle('on-cover', !!cover && window.scrollY < cover.offsetHeight - 70); }
  if (cover) { onCover(); window.addEventListener('scroll', onCover, { passive: true }); window.addEventListener('resize', onCover); }

  // Old links from the single-page site (#archive, #piece-001, #shop…) lead to the new pages
  if (pageKey === 'home' && location.hash) {
    var old = location.hash.slice(1), to = null;
    if (old === 'archive') to = 'archive/';
    else if (old === 'commissions') to = 'archive/#arc-commissions';
    else if (old.indexOf('piece-') === 0) to = 'archive/' + old.slice(6) + '/';
    else if (old === 'shop' || old === 'shop-how') to = 'shop/' + (old === 'shop-how' ? '#shop-how' : '');
    else if (old === 'privacy' || old === 'terms') to = old + '/';
    else if (['about', 'ceremonies', 'courses', 'writing', 'contact'].indexOf(old) >= 0) to = (old === 'ceremonies' ? 'tea-ceremonies' : old) + '/';
    if (to) location.replace(to + location.search);
  }

  // Menu button (phones)
  var toggle = document.querySelector('.menu-toggle');
  function closeMenu() { root.classList.remove('menu-open'); if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = T('Menu'); } }
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = !root.classList.contains('menu-open');
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? T('Close') : T('Menu');
    });
    document.addEventListener('click', function (e) { if (e.target.closest('.chapters a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    narrow.addEventListener && narrow.addEventListener('change', closeMenu);
  }

  // Live time in Rome (home)
  var romeEl = $('rome-time');
  if (romeEl) {
    var tick = function () { try { romeEl.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(new Date()); } catch (e) {} };
    tick(); setInterval(tick, 20000);
  }

  // Copy the email address (contact)
  var copyBtn = $('copy-mail');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var addr = $('mail-addr').textContent;
    function done() { copyBtn.textContent = T('Copied'); setTimeout(function () { copyBtn.textContent = T('Copy'); }, 1600); }
    function select() { var r = document.createRange(); r.selectNodeContents($('mail-addr')); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    try { navigator.clipboard.writeText(addr).then(done, select); } catch (e) { select(); }
  });

  // Contact form: sends through Web3Forms when its key is set in Pages CMS (Site settings),
  // otherwise opens the visitor's e-mail app with the message ready
  (function () {
    var form = $('contact-form'), msg = $('cf-msg');
    if (!form || !msg) return;
    var params = new URLSearchParams(location.search), topic = params.get('topic');
    if (topic) Array.prototype.forEach.call(form.topic.options, function (o) { if (o.value.toLowerCase().indexOf(topic.toLowerCase()) === 0) o.selected = true; });
    function say(en) { msg.textContent = T(en); msg.hidden = false; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.botcheck.checked) return;
      var bad = Array.prototype.filter.call(form.querySelectorAll('[required]'), function (f) { return !f.value.trim() || !f.checkValidity(); });
      if (bad.length) { say('Please fill in your name, a valid e-mail address and a message.'); bad[0].focus(); return; }
      var subject = 'Wu Wei Tō · ' + form.topic.value;
      var key = window.wwtContactKey || '';
      if (!key) {
        var body = form.message.value + '\n\n' + form.name.value + ' · ' + form.email.value;
        location.href = 'mailto:hello.wuweito@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        say('Your e-mail app will open with your message ready to send.');
        return;
      }
      var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: subject, from_name: form.name.value, name: form.name.value, email: form.email.value, replyto: form.email.value, topic: form.topic.value, message: form.message.value })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res.success) throw new Error();
        form.reset(); say('Thank you. Your message has arrived; I will write back soon.');
      }).catch(function () {
        say('Something went wrong. Please write directly to hello.wuweito@gmail.com.');
      }).then(function () { btn.disabled = false; });
    });
  })();

  // Overlay helpers (the lesson and guide sheet on Courses)
  function showSheet(el, focusId) {
    el.hidden = false; el.scrollTop = 0; body.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('open'); }); });
    $(focusId).focus({ preventScroll: true });
  }
  function hideSheet(el) {
    el.classList.remove('open'); body.style.overflow = '';
    setTimeout(function () { el.hidden = true; }, calm.matches ? 0 : 350);
  }

  // Courses: each lesson or guide opens a sheet with its description and a buy button
  var product = $('product');
  if (product) {
    var productLast = null;
    var openProduct = function (card) {
      productLast = document.activeElement;
      $('product-kind').textContent = card.querySelector('.card-kind').textContent;
      $('product-title').textContent = card.querySelector('h3').textContent;
      $('product-meta').textContent = card.querySelector('.card-meta').textContent;
      var tpl = card.querySelector('template.product-detail');
      var text = $('product-text'); text.innerHTML = '';
      if (tpl) text.appendChild(tpl.content.cloneNode(true));
      var hero = $('product-hero'); hero.innerHTML = '';
      var img = card.querySelector('.card-img img'); if (img) { var c = img.cloneNode(); c.alt = ''; c.loading = 'eager'; hero.appendChild(c); }
      hero.style.background = card.getAttribute('data-hero-bg') || '';
      hero.classList.toggle('fill', card.getAttribute('data-hero-fit') === 'cover');
      var buy = $('product-buy');
      buy.href = card.getAttribute('data-buy') || '#';
      if (buy.getAttribute('href') !== '#') { buy.target = '_blank'; buy.rel = 'noopener'; } else { buy.removeAttribute('target'); }
      buy.textContent = card.getAttribute('data-buy-label') || T('Buy');
      showSheet(product, 'product-close');
    };
    var closeProduct = function () { hideSheet(product); if (productLast) productLast.focus(); };
    document.addEventListener('click', function (e) { var card = e.target.closest && e.target.closest('.card.product'); if (card) openProduct(card); });
    document.addEventListener('keydown', function (e) {
      var card = e.target.closest && e.target.closest('.card.product');
      if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openProduct(card); }
      if (e.key === 'Escape' && !product.hidden) closeProduct();
    });
    $('product-close').addEventListener('click', closeProduct);
    $('product-buy').addEventListener('click', function (e) { if (this.getAttribute('href') === '#') e.preventDefault(); });
  }

  // ---------- The Archive ----------
  function pieceNo(x, i) { return String(x.number || String(i + 1).padStart(3, '0')).trim(); }
  function slugOf(x, i) { return pieceNo(x, i).toLowerCase().replace(/[^a-z0-9-]+/g, '-'); }
  function inquireHref(x, i) {
    var subj = (window.WWT_LANG === 'ja' ? 'お問い合わせ：Piece ' : 'Inquire for Piece ') + pieceNo(x, i) + (L(x, 'title') ? ' – ' + L(x, 'title') : '');
    return 'mailto:hello.wuweito@gmail.com?subject=' + encodeURIComponent(subj);
  }
  function firstImage(x) { return (x.images || []).filter(function (i) { return i && i.image; })[0] || null; }
  function sizeOf(x) { var s = L(x, 'size'); return s ? '<p class="card-meta arc-size">' + h(s) + '</p>' : ''; }

  var archive = $('archive');
  var ARC_LIMIT = 8, arcExpanded = false, arcMode = 'all';
  function filterArchive(mode) {
    if (mode !== arcMode) { arcMode = mode; arcExpanded = false; }
    var matched = 0;
    archive.querySelectorAll('.arc-item').forEach(function (c) {
      var ok = mode === 'all' || (mode === 'available' ? c.getAttribute('data-status') === 'available' : 'cat:' + c.getAttribute('data-category') === mode);
      if (ok) matched++;
      c.hidden = !(ok && (arcExpanded || matched <= ARC_LIMIT));
    });
    archive.querySelectorAll('.arc-filter button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === mode)); });
    $('archive-empty').hidden = matched > 0;
    $('arc-more').hidden = arcExpanded || matched <= ARC_LIMIT;
  }
  function renderArchive(d) {
    var pieces = d.pieces || [];
    // "Through Tea, Making Friends" always stays on one line
    if (L(d, 'intro')) document.querySelectorAll('.arc-intro').forEach(function (n) { n.innerHTML = L(d, 'intro').replace(/Through Tea, Making Friends/g, '<span class="nowrap">Through Tea, Making Friends</span>'); });
    $('archive-grid').innerHTML = pieces.map(function (x, i) {
      var im = firstImage(x), href = 'archive/' + slugOf(x, i) + '/';
      return '<article class="arc-item" data-href="' + h(href) + '" data-status="' + h(String(x.status || '').trim().toLowerCase()) + '" data-category="' + h(String(x.category || '').trim().toLowerCase()) + '">' +
        '<a class="arc-item-img" href="' + h(href) + '" tabindex="-1" aria-hidden="true">' + (im ? '<img src="' + h(im.image) + '" alt="' + h(im.alt) + '" loading="lazy">' : '') + '</a>' +
        '<div class="arc-item-cap"><span class="card-kind">' + h(x.status) + '</span><div class="arc-title-row"><h3>' + h(L(x, 'title')) + '</h3></div>' + sizeOf(x) +
        '<div class="arc-ctas"><a class="arc-view" href="' + h(href) + '">View piece →</a><a class="arc-inquire" href="' + h(inquireHref(x, i)) + '">Inquire →</a></div></div></article>';
    }).join('');
    var cats = [];
    pieces.forEach(function (x) { var c = String(x.category || '').trim(); if (c && cats.indexOf(c) < 0) cats.push(c); });
    $('arc-filter').innerHTML = ['all', 'available'].concat(cats.map(function (c) { return 'cat:' + c.toLowerCase(); })).map(function (f, k) {
      var label = f === 'all' ? 'All pieces' : f === 'available' ? 'Available' : cats[k - 2];
      return '<button type="button" data-filter="' + h(f) + '" aria-pressed="false">' + h(label) + '</button>';
    }).join('');
    var com = archive.querySelector('.com-text');
    if (com && L(d, 'commission_text')) {
      com.querySelectorAll(':scope > p').forEach(function (n) { n.remove(); });
      var btn = com.querySelector('.button'), tmp = document.createElement('div'); tmp.innerHTML = L(d, 'commission_text');
      while (tmp.firstChild) com.insertBefore(tmp.firstChild, btn);
    }
    filterArchive(arcMode);
    if (location.hash && !renderArchive.scrolled) {
      renderArchive.scrolled = true;
      if (location.hash === '#arc-commissions' && window.wwtOpenCom) { window.wwtOpenCom(true); return; }
      var target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 60);
    }
  }
  if (archive) {
    window.wwtSetArchive = renderArchive;
    document.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (e.target.closest('#arc-more')) { arcExpanded = true; filterArchive(arcMode); return; }
      var f = e.target.closest('.arc-filter button'); if (f) { filterArchive(f.getAttribute('data-filter')); return; }
      var it = e.target.closest('.arc-item'); if (it && it.getAttribute('data-href')) location.href = it.getAttribute('data-href');
    });
  }
  // ---------- A single piece ----------
  var piece = $('piece');
  if (piece) {
    var slug = body.getAttribute('data-piece');
    var invImgs = [], invAt = 0;
    var setMain = function (src, alt) {
      var m = $('inv-main'); m.src = src; m.alt = alt || '';
      document.querySelectorAll('#inv-more button').forEach(function (b) { b.setAttribute('aria-current', String(b.getAttribute('data-src') === src)); });
      for (var k = 0; k < invImgs.length; k++) if (invImgs[k].image === src) invAt = k;
      var c = $('inv-count'); c.hidden = invImgs.length < 2; c.textContent = (invAt + 1) + ' / ' + invImgs.length;
    };
    var stepMain = function (dir) { if (invImgs.length < 2) return; invAt = (invAt + dir + invImgs.length) % invImgs.length; setMain(invImgs[invAt].image, invImgs[invAt].alt); };
    window.wwtSetArchive = function (d) {
      var pieces = d.pieces || [], i = -1;
      for (var k = 0; k < pieces.length; k++) if (slugOf(pieces[k], k) === slug) i = k;
      var x = pieces[i];
      if (!x) { $('inv-fields').innerHTML = '<div><dt>' + h(T('Piece')) + '</dt><dd id="inv-object">' + h(T('This piece is no longer in The Archive.')) + '</dd></div>'; $('inv-buy').hidden = true; $('inv-note-wrap').hidden = true; return; }
      $('inv-no').textContent = T('Piece') + ' ' + pieceNo(x, i);
      var fields = [{ label: 'Object', value: L(x, 'title') }].concat((x.fields || []).filter(function (f) { return f && !/^price$/i.test(f.label || ''); }));
      if (x.status) fields.push({ label: 'Status', value: x.status });
      $('inv-fields').innerHTML = fields.filter(function (f) { return f && L(f, 'value'); }).map(function (f, k) {
        return '<div><dt>' + h(L(f, 'label')) + '</dt><dd' + (k === 0 ? ' id="inv-object"' : '') + '>' + h(L(f, 'value')) + '</dd></div>';
      }).join('');
      $('inv-note').textContent = L(x, 'note') || '';
      $('inv-note-wrap').hidden = !L(x, 'note');
      invImgs = (x.images || []).filter(function (im) { return im && im.image; }); invAt = 0;
      $('inv-prev').hidden = $('inv-next').hidden = invImgs.length < 2;
      $('inv-count').hidden = invImgs.length < 2;
      var slots = invImgs.map(function (im) {
        return '<button type="button" data-src="' + h(im.image) + '" data-alt="' + h(im.alt) + '" aria-label="Show this photo"><figure><img src="' + h(im.image) + '" alt=""></figure></button>';
      });
      while (slots.length < 3) slots.push('<span class="inv-slot" aria-hidden="true"></span>');
      $('inv-more').innerHTML = slots.join('');
      if (invImgs.length) setMain(invImgs[0].image, invImgs[0].alt); else { $('inv-main').removeAttribute('src'); $('inv-main').alt = ''; }
      var buy = $('inv-buy');
      if (x.buy_url) { buy.href = x.buy_url; buy.target = '_blank'; buy.rel = 'noopener'; buy.textContent = x.buy_label || T('Buy'); }
      else { buy.href = inquireHref(x, i); buy.removeAttribute('target'); buy.textContent = T('Inquire'); }
      $('inv-sold-note').hidden = !/^sold$/i.test(x.status || '');
      document.title = (L(x, 'title') || 'Piece ' + pieceNo(x, i)) + ' · The Archive · Wu Wei Tō';
    };
    document.addEventListener('click', function (e) { var more = e.target.closest('#inv-more button'); if (more) setMain(more.getAttribute('data-src'), more.getAttribute('data-alt')); });
    $('inv-prev').addEventListener('click', function () { stepMain(-1); });
    $('inv-next').addEventListener('click', function () { stepMain(1); });
    document.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') stepMain(1); if (e.key === 'ArrowLeft') stepMain(-1); });
    $('inv-copy').addEventListener('click', function () {
      var btn = this;
      function done() { btn.textContent = T('Link copied'); setTimeout(function () { btn.textContent = T('Copy link'); }, 1600); }
      if (navigator.clipboard) navigator.clipboard.writeText(location.href.split('#')[0]).then(done, done); else done();
    });
  }

  // ---------- Shop ----------
  // "Join the drop list": the e-mail goes to the Kit form set in Pages CMS (Shop → Drop list)
  (function () {
    var form = $('drop-form'), msg = $('drop-msg');
    if (!form || !msg) return;
    function isJa() { return document.documentElement.lang === 'ja'; }
    function say(en, jp) { msg.textContent = isJa() ? jp : en; msg.hidden = false; }
    setTimeout(function () { if (isJa()) form.querySelector('input[type=email]').placeholder = 'メールアドレス'; }, 0);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type=email]');
      if (!input.value || !input.checkValidity()) { say('Please write a valid e-mail address.', '正しいメールアドレスをご入力ください。'); input.focus(); return; }
      var url = window.wwtDropForm || '';
      if (!/^https:\/\//.test(url)) { say('The drop list opens soon.', 'ドロップリストは近日公開予定です。'); return; }
      var body = new URLSearchParams(); body.append('email_address', input.value);
      fetch(url, { method: 'POST', body: body, mode: 'no-cors' }).then(function () {
        form.hidden = true;
        say('Thank you. Please check your inbox to confirm.', 'ありがとうございます。確認のメールをご覧ください。');
      }).catch(function () {
        // If the browser blocks the quiet request, send the form the ordinary way (Kit opens its own confirmation page)
        form.action = url; form.method = 'post'; form.target = '_blank'; form.submit();
        say('Thank you. Please check your inbox to confirm.', 'ありがとうございます。確認のメールをご覧ください。');
      });
    });
  })();

  // The Archive: "I also work on commission" is a black panel opened by the button under the pieces
  // and by "Commissioned teaware" beside the title
  (function () {
    var panel = $('arc-commissions'), btn = $('com-toggle');
    if (!panel || !btn) return;
    function set(open, scroll) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var sign = btn.querySelector('.com-sign'); if (sign) sign.textContent = open ? '−' : '+';
      if (open && scroll) setTimeout(function () { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
    }
    window.wwtOpenCom = function (scroll) { set(true, scroll); };
    btn.addEventListener('click', function () { set(panel.hidden, true); });
    document.querySelectorAll('.com-open').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); set(true, true); });
    });
    if (location.hash === '#arc-commissions') set(true, true);
  })();

  // "How the Shop works" opens and closes the black panel under the announcement
  (function () {
    var btn = $('shop-how-toggle'), panel = $('shop-how');
    if (!btn || !panel) return;
    function set(open, scroll) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var sign = btn.querySelector('.shop-how-sign'); if (sign) sign.textContent = open ? '−' : '+';
      if (open && scroll) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    btn.addEventListener('click', function () { set(panel.hidden, true); });
    if (location.hash === '#shop-how') set(true, true);
  })();
  window.wwtSetShop = function (d) {
    function set(id, v) { var el = $(id); if (el && v) el.textContent = v; }
    var st = $('shop-state'); if (st && L(d, 'closed_title')) st.innerHTML = window.wwtItalicLast ? window.wwtItalicLast(L(d, 'closed_title')) : h(L(d, 'closed_title')); set('shop-closed-text', L(d, 'closed_text')); set('shop-next', L(d, 'next_drop'));
    var how = $('shop-how-text'); if (how && L(d, 'how')) how.innerHTML = L(d, 'how');
    window.wwtDropForm = d.drop_list_form || '';
    var nx = document.querySelector('.shop-next'); if (nx) nx.hidden = !L(d, 'next_drop');
  };

  // ---------- Privacy and Terms of sale ----------
  var legal = $('legal');
  window.wwtSetLegal = function (d) {
    if (!legal) return;
    var kind = legal.getAttribute('data-legal'), x = d && d[kind];
    if (!x) return;
    if (L(x, 'title')) $('legal-title').innerHTML = window.wwtItalicLast ? window.wwtItalicLast(L(x, 'title')) : h(L(x, 'title'));
    $('legal-text').innerHTML = L(x, 'text') || '';
    $('legal-updated').textContent = L(x, 'updated') || '';
  };
})();
