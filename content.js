/* Wu Wei Tō — reads the texts and images edited in Pages CMS (folder content/)
   and writes them into the page. If a file cannot be read, the text already
   written in index.html stays as it is. */
(function () {
  var L = window.wwtL || function (o, k) { return o[k]; };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load(name) {
    return fetch('content/' + name + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(name); return r.json(); });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function pos(p) { return p ? ' style="object-position:' + esc(p) + '"' : ''; }
  function cerSlug(c, i) {
    var s = String(c.slug || c.title || ('ceremony-' + (i + 1))).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return s || 'ceremony-' + (i + 1);
  }
  // Titles: the last word in italic, as in every page title (Leaves in a Bowl Tea <em>Ceremony</em>)
  function italicLast(t) {
    t = String(t || '').trim();
    var i = t.lastIndexOf(' ');
    return i < 0 ? (/^[\x00-\u024f]+$/.test(t) ? '<em>' + esc(t) + '</em>' : esc(t)) : esc(t.slice(0, i + 1)) + '<em>' + esc(t.slice(i + 1)) + '</em>';
  }
  window.wwtItalicLast = italicLast;
  function relayout() { if (window.wwtRelayout) window.wwtRelayout(); }

  var renderers = {
    about: function (d) {
      // The Studies and training page shows the About portrait on the left, unless it has its own photo (Studies and training → Main photo)
      var bh0 = $('#bio-hero-img');
      if (bh0 && d.portrait && !bh0.getAttribute('data-own')) { bh0.src = d.portrait; bh0.alt = d.portrait_alt || ''; }
      var box = $('#about .text');
      if (!box) return;
      var link = $('.bio-open', box);
      box.innerHTML = '<span class="eyebrow">About</span>' +
        '<h2 id="h-about">' + esc(d.name) + ' <em>' + esc(L(d, 'name_italic')) + '</em></h2>' +
        (L(d, 'subtitle') ? '<p class="sub">' + esc(L(d, 'subtitle')) + '</p>' : '') + (L(d, 'text') || '');
      if (link) box.appendChild(link);
      if (d.portrait) {
        // The About page can show a different portrait in Japanese (portrait_ja)
        var ap = $('#about-photo'); if (ap) { ap.src = L(d, 'portrait') || d.portrait; ap.alt = L(d, 'portrait_alt') || ''; ap.style.objectPosition = (document.documentElement.lang === 'ja' && d.portrait_ja && d.portrait_position_ja) ? d.portrait_position_ja : ''; }
      }
    },
    training: function (d) {
      var bh = $('#bio-hero-img');
      if (bh && d.hero) { bh.src = d.hero; bh.setAttribute('data-own', '1'); if (L(d, 'hero_alt')) bh.alt = L(d, 'hero_alt'); }
      var pts = $('#bio .bio-points');
      if (pts && d.points) pts.innerHTML = d.points.map(function (p) {
        return '<div><h3>' + esc(L(p, 'title')) + '</h3>' + (L(p, 'text') || '') + '</div>';
      }).join('');
      var ph = $('#bio .bio-photos');
      if (ph && d.photos) ph.innerHTML = d.photos.filter(function (p) { return p.image; }).map(function (p) {
        return '<figure><img src="' + esc(p.image) + '" alt="' + esc(L(p, 'alt')) + '" loading="lazy">' +
          (L(p, 'caption') ? '<figcaption>' + esc(L(p, 'caption')) + '</figcaption>' : '') + '</figure>';
      }).join('');
    },
    ceremonies: function (d) {
      var head = $('#h-ceremonies');
      if (head && (L(d, 'title') || L(d, 'title_italic'))) head.innerHTML = esc(L(d, 'title') || '') + (L(d, 'title_italic') ? (/[\u3000-\u9fff]$/.test(L(d, 'title') || '') ? '' : ' ') + '<em>' + esc(L(d, 'title_italic')) + '</em>' : '');
      var sub = $('#cer-sub'); if (sub && L(d, 'lead')) sub.textContent = L(d, 'lead');
      var row = $('#ceremonies .cer-row');
      if (row && d.items) row.innerHTML = d.items.map(function (c, i) {
        return '<a class="cer" href="tea-ceremonies/' + esc(cerSlug(c, i)) + '/"><div class="cer-img">' +
          (c.image ? '<img src="' + esc(c.image) + '"' + pos(c.image_position) + ' alt="" loading="lazy">' : '') +
          '</div><h3>' + esc(L(c, 'title')) + '</h3><span class="link cer-more">' + (window.wwtT ? window.wwtT('Learn more →') : 'Learn more →') + '</span></a>';
      }).join('');
      // A ceremony's own page (tea-ceremonies/<slug>/)
      var want = document.body.getAttribute('data-ceremony');
      if (!want || !d.items) return;
      var c = null;
      d.items.forEach(function (x, i) { if (cerSlug(x, i) === want) c = x; });
      if (!c) return;
      var img = $('#cer-page-img');
      if (img && c.image) { img.src = c.image; img.style.objectPosition = c.page_image_position || '50% 50%'; }
      var t = $('#cer-page-title'); if (t) t.innerHTML = italicLast(L(c, 'title'));
      var m = $('#cer-page-meta'); if (m) m.textContent = L(c, 'details') || '';
      var p = $('#cer-page-lead'); if (p) p.textContent = L(c, 'text') || '';
      var b = $('#cer-page-body'); if (b) b.innerHTML = L(c, 'body') || '';
    },
    archive: function (d) { if (window.wwtSetArchive) window.wwtSetArchive(d); },
    shop: function (d) { if (window.wwtSetShop) window.wwtSetShop(d); },
    legal: function (d) { if (window.wwtSetLegal) window.wwtSetLegal(d); },
    lessons: function (d) {
      var intro = $('#courses .text p'); if (intro && L(d, 'intro')) intro.textContent = L(d, 'intro');
      var cards = $('#courses .cards');
      if (cards && d.items) cards.innerHTML = d.items.map(function (x) {
        var attrs = ' data-hero-fit="' + (x.image_fit === 'fill' ? 'cover' : 'contain') + '"';
        if (x.buy_url) attrs += ' data-buy="' + esc(x.buy_url) + '"';
        if (L(x, 'buy_label')) attrs += ' data-buy-label="' + esc(L(x, 'buy_label')) + '"';
        if (x.image_background) attrs += ' data-hero-bg="' + esc(x.image_background) + '"';
        var img = x.image ? '<div class="card-img article-img"><img src="' + esc(x.image) + '" alt="' + esc(L(x, 'image_alt')) + '" loading="lazy"></div>'
                          : '<div class="card-img" aria-hidden="true"></div>';
        var inside = (L(x, 'inside') || []).filter(Boolean);
        var detail = (L(x, 'description') || '') +
          (inside.length ? '<h3>' + esc(L(x, 'inside_title') || 'Inside') + '</h3><ul>' + inside.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' : '') +
          (L(x, 'format') ? '<h3>Format</h3><p>' + esc(L(x, 'format')) + '</p>' : '');
        return '<article class="card product" tabindex="0" role="button" aria-haspopup="dialog"' + attrs + '>' + img +
          '<span class="card-kind">' + esc(L(x, 'type')) + '</span><h3>' + esc(L(x, 'title')) + '</h3>' +
          '<p class="card-meta">' + esc(L(x, 'details')) + '</p><p>' + esc(L(x, 'summary')) + '</p>' +
          '<span class="card-action">Details →</span>' +
          '<template class="product-detail">' + detail + '</template></article>';
      }).join('');
    },
    writing: function (d) {
      var box = $('#writing .text');
      if (box && L(d, 'intro')) {
        box.querySelectorAll(':scope > p').forEach(function (n) { n.remove(); });
        var link = $('.link', box);
        var tmp = document.createElement('div'); tmp.innerHTML = L(d, 'intro');
        while (tmp.firstChild) box.insertBefore(tmp.firstChild, link);
        if (link && d.substack_url) link.href = d.substack_url;
      }
      var cards = $('#writing .cards');
      if (cards && d.articles) cards.innerHTML = d.articles.map(function (a) {
        var u = esc(a.url);
        return '<article class="card">' +
          (a.image ? '<a class="card-img article-img" href="' + u + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="' + esc(a.image) + '"' + pos(a.image_position) + ' alt="" loading="lazy"></a>'
                   : '<div class="card-img" aria-hidden="true"></div>') +
          '<span class="card-kind">' + esc(L(a, 'category')) + '</span><h3>' + esc(L(a, 'title')) + '</h3>' +
          '<p class="card-meta">Substack · ' + esc(L(a, 'date')) + '</p><p>' + esc(L(a, 'summary')) + '</p>' +
          '<a class="card-action" href="' + u + '" target="_blank" rel="noopener">Read →</a></article>';
      }).join('');
    }
  };

  Promise.all(Object.keys(renderers).map(function (name) {
    return load(name).then(renderers[name]).catch(function () { /* keep the text already in the page */ });
  })).then(function () {
    relayout();
    Array.prototype.forEach.call(document.images, function (img) {
      if (!img.complete) img.addEventListener('load', relayout, { once: true });
    });
  });
  // Courses can be switched off in Pages CMS (Site settings → Show Courses).
  // Off: no menu entry, and its page sends visitors home (add ?preview to the address to see it anyway).
  load('site').then(function (st) {
    window.wwtContactKey = st.contact_form_key || '';
    if (st.show_courses) {
      document.querySelectorAll('.nav-courses').forEach(function (li) { li.hidden = false; });
    } else if (document.body.getAttribute('data-page') === 'courses' && !/[?&]preview\b/.test(location.search)) {
      location.replace(document.baseURI);
    }
  }).catch(function () {});
})();
