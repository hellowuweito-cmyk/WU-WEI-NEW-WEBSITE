/* Wu Wei Tō — English / Japanese.
   Language: ?lang=ja or ?lang=en in the address, otherwise the visitor's last choice,
   otherwise the browser language. Texts edited in Pages CMS use the field ending in _ja;
   the fixed words of the interface are in the dictionary below. */
(function () {
  // Japanese is switched off until the translations have been checked by a native speaker.
  // To switch it on: change false to true (the EN / 日本語 switch then appears in the menu).
  var JAPANESE_ON = false;
  var q = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try { saved = localStorage.getItem('wwt-lang'); } catch (e) {}
  var nav = (navigator.language || '').toLowerCase();
  var lang = (q === 'ja' || q === 'en') ? q : (saved === 'ja' || saved === 'en') ? saved : (nav.indexOf('ja') === 0 ? 'ja' : 'en');
  if (!JAPANESE_ON) lang = 'en';
  try { localStorage.setItem('wwt-lang', lang); } catch (e) {}
  window.WWT_LANG = lang;
  document.documentElement.lang = lang;

  if (lang === 'ja') {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500&display=swap';
    document.head.appendChild(l);
  }

  var JA = {
    // Menu and cover
    'About': 'プロフィール',
    'Tea ceremonies': '茶会',
    'Teaware': '茶器',
    'Commissions': 'オーダー',
    'Courses': '講座',
    'Writing': '執筆',
    'Contact': 'お問い合わせ',
    'Cover': '表紙',
    'Home': 'ホーム',
    'Shaping what cannot be mass‑produced,': '量産できないものをかたちにし、',
    'serving what cannot be explained.': '言葉にできないものを、差し出す。',
    'Italy · Rome': 'イタリア・ローマ',
    'Open for collaborations': 'コラボレーション受付中',

    // About and Studies and training
    'Chajin · Teaware shaper · Researcher': '茶人・茶器の作り手・研究者',
    'I make teaware and I serve tea.': 'わたしは茶器をつくり、お茶を淹れています。',
    'Tea is not a symbol of practice. It is the practice. Tea and Zen share one taste, and that taste is simple: beginner\'s mind, relaxed attention, nothing held onto. Everything I do, from preparing the clay to pouring the last cup, comes from Zen teachings I have studied and keep practicing.':
      '茶は修行の象徴ではありません。茶そのものが修行です。茶と禅はひとつの味を分かちあい、その味は簡素です。初心、ゆるやかな注意、何ものにも執着しないこと。土を整えるところから最後の一杯を注ぐまで、わたしのすることはすべて、学び、いまも実践している禅の教えから生まれています。',
    'Each gathering happens once and will never happen again. A vessel stays clean and open so it can serve whoever it reaches. I try to live the same way, in the studio and at the tea table.':
      'どの茶会も一度きりで、同じ時は二度と訪れません。器は清らかに開かれたまま、手にするすべての人に仕えます。わたしもそのように生きたいと思っています。工房でも、茶席でも。',
    'I do not decorate tea with spirituality. I let tea teach me.': 'わたしは茶を精神性で飾りません。茶に教わるままにしています。',
    'Studies and training →': '学びと修練 →',
    'Studies and training ↗': '学びと修練 ↗',
    'Studies and': '学びと',
    'training': '修練',
    'Training': '修練',
    'Meditation': '瞑想',
    'Japan': '日本',
    'Philosophy and research': '哲学と研究',
    'Teaching': '教えること',

    // Tea ceremonies
    'Three tea ceremonies in the tradition of contemporary Cha Dao, the Way of Tea': '現代のCha Dao、「茶の道」の伝統にもとづく三つの茶会',
    'Invite a ceremony →': '茶会のご依頼 →',
    '← Tea ceremonies': '← 茶会',
    'Learn more →': 'くわしく見る →',
    'Write to me →': 'メールで相談する →',
    'Join the drop list →': 'ドロップリストに登録する →',
    'Ask for commissioned teaware →': 'オーダーメイドの茶器を相談する →',
    'Three': '三つの',
    'Tea Ceremonies': '茶会',
    'In the tradition of contemporary Cha Dao, the Way of Tea': '現代のCha Dao、「茶の道」の伝統にもとづいて',
    'Side-handle Teapot Tea Ceremony': '横手の急須の茶会',
    'Leaves in a Bowl Tea Ceremony': 'Leaves in a Bowl 茶会',
    'Gong Fu Cha Tasting': '工夫茶のテイスティング',
    '5 to 10 guests · 1 hour': '5〜10名・1時間',
    'Up to 4 guests · 1 to 1½ hours': '4名まで・1〜1時間半',

    // The Archive
    'Explore the Archive': 'アーカイブを見る',
    'Commissioned teaware': 'オーダーの茶器',
    'All pieces': 'すべての作品',
    'Available': '販売中',
    'Reserved': 'ご予約済み',
    'Sold': '売約済み',
    'No pieces available at the moment. Write to me for a commission.': '現在、販売中の作品はありません。オーダーについてはご連絡ください。',
    'Explore more teaware': 'さらに茶器を見る',
    'I also work': 'オーダーも',
    'on commission': '承ります',
    'Request a commissioned piece': 'オーダーを相談する',
    'View piece →': '作品を見る →',
    'Inquire →': 'お問い合わせ →',
    'Inquire': 'お問い合わせ',
    'Ask about this piece': 'お問い合わせ',
    'Piece': '作品',
    'Object': '作品名',
    'Status': '状態',
    'Clay': '土',
    'Glaze': '釉薬',
    'Dimensions': '寸法',
    'Year': '制作年',
    'Size': 'サイズ',
    'Price': '価格',
    'Note': '覚え書き',
    'Copy link': 'リンクをコピー',
    'Link copied': 'コピーしました',
    'Piece title': '作品名',

    // Lessons and guides
    'Courses and resources': '講座と資料',
    'Lessons': 'レッスン',
    'and guides': 'とガイド',
    'Recorded lesson': '録画レッスン',
    'PDF guide': 'PDFガイド',
    'Details →': '詳しく見る →',
    'Buy': '購入',
    'Format': '形式',
    'Inside': '内容',
    'Inside the lesson': 'レッスンの内容',
    'Inside the guide': 'ガイドの内容',

    // Writing
    'Research': '研究',
    'and writing': 'と執筆',
    'Subscribe on Substack →': 'Substackで購読する →',
    'Read →': '読む →',

    // Contact
    'Let\'s sit': 'ともに',
    'together': '座りましょう',
    'For tea ceremonies, collaborations, business inquiries, commissioned teaware or a piece from The Archive, write to me. Every collaboration begins with a conversation.':
      '茶会、コラボレーション、ビジネスのお問い合わせ、オーダーの茶器、The Archiveの作品について、どうぞご連絡ください。どのご縁も、対話から始まります。',
    'May this day be gentle with you. Deep bows.': '今日という日が、あなたにやさしくありますように。深く一礼。',
    'Email': 'メール',
    'Copy': 'コピー',
    'Name': 'お名前',
    'Subject': 'ご用件',
    'Message': 'メッセージ',
    'Send →': '送信する →',
    'Tea ceremony': '茶会',
    'Collaboration': 'コラボレーション',
    'Business inquiry': 'ビジネスのお問い合わせ',
    'A piece from The Archive': 'The Archive の作品',
    'Something else': 'その他',
    'Or write directly to': 'メールで直接：',
    'Please fill in your name, a valid e-mail address and a message.': 'お名前、正しいメールアドレス、メッセージをご入力ください。',
    'Your e-mail app will open with your message ready to send.': 'メールアプリが開き、メッセージがそのまま送れる状態になります。',
    'Thank you. Your message has arrived; I will write back soon.': 'ありがとうございます。メッセージを受け取りました。近いうちにお返事いたします。',
    'Something went wrong. Please write directly to hello.wuweito@gmail.com.': 'うまく送信できませんでした。hello.wuweito@gmail.com まで直接ご連絡ください。',
    'Copied': 'コピーしました',
    '* This piece has found its home. A similar one can be shaped for you on commission.': '＊この作品は、すでに行き先が決まりました。同じような作品を、オーダーでおつくりすることができます。',
    'Shop': 'ショップ',
    'How the Shop works': 'ショップについて',
    'How the Shop works ↓': 'ショップについて ↓',
    'How the Shop': 'ショップ',
    'works': 'について',
    'Next drop': '次回のドロップ',
    'Be the first to know →': 'いち早く知る →',
    'Commissioned teaware →': 'オーダーの茶器 →',
    'Menu': 'メニュー',
    'Close': '閉じる',
    'Index': '目次',
    'Enter →': '見る →',
    'Studies and training': '学びと修練',
    'Studies and training ↓': '学びと修練 ↓',
    'Legal': '法的情報',
    'Privacy': 'プライバシー',
    'Terms of sale': '販売条件',
    'This piece is no longer in The Archive.': 'この作品は、The Archiveにはもうありません。',
    'Close ✕': '閉じる ✕'
  };

  window.wwtT = function (s) { return lang === 'ja' && JA[s] ? JA[s] : s; };
  window.wwtL = function (o, k) {
    if (!o) return o;
    if (lang === 'ja') {
      var v = o[k + '_ja'];
      if (Array.isArray(v) ? v.some(Boolean) : (v != null && String(v).trim() !== '')) return v;
    }
    return o[k];
  };

  function walk(root) {
    if (lang !== 'ja' || !root) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode && n.parentNode.nodeName;
        return (p === 'SCRIPT' || p === 'STYLE') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var n, list = [];
    while ((n = tw.nextNode())) list.push(n);
    list.forEach(function (node) {
      var raw = node.nodeValue, key = raw.replace(/\s+/g, ' ').trim();
      // Japanese needs no spaces around words: drop them when the translation is in Japanese
      if (key && JA[key]) node.nodeValue = /[\u3000-\u9fff]/.test(JA[key]) ? JA[key] : raw.replace(raw.trim(), JA[key]);
    });
  }
  window.wwtI18n = walk;

  function switcher() {
    if (!JAPANESE_ON) return;
    var ul = document.querySelector('.chapters');
    if (!ul || document.querySelector('.lang-switch')) return;
    var li = document.createElement('li');
    li.className = 'lang-switch';
    li.innerHTML = '<button type="button" data-lang="en"' + (lang === 'en' ? ' aria-current="true"' : '') + '>EN</button>' +
      '<span aria-hidden="true">/</span>' +
      '<button type="button" data-lang="ja"' + (lang === 'ja' ? ' aria-current="true"' : '') + ' lang="ja">日本語</button>';
    ul.appendChild(li);
    li.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]'); if (!b) return;
      var to = b.getAttribute('data-lang'); if (to === lang) return;
      try { localStorage.setItem('wwt-lang', to); } catch (err) {}
      var u = new URL(location.href);
      if (to === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', to);
      location.href = u.toString();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    switcher();
    if (lang !== 'ja') return;
    walk(document.body);
    var mail = document.querySelector('a[href^="mailto:"][href*="Requesting"]');
    if (mail) mail.href = 'mailto:hello.wuweito@gmail.com?subject=' + encodeURIComponent('オーダーのご相談');
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 3) { var k = n.nodeValue.replace(/\s+/g, ' ').trim(); if (JA[k]) n.nodeValue = /[\u3000-\u9fff]/.test(JA[k]) ? JA[k] : n.nodeValue.replace(n.nodeValue.trim(), JA[k]); }
          else if (n.nodeType === 1) walk(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  });
})();
