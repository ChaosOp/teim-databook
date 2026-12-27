// 全站骨架：每頁放 <nav id="site-nav"></nav><script src="../assets/js/nav.js"></script>，就會有導覽列、麵包屑、同類分頁與本頁目錄。
(function () {
  // 站台根目錄從 <script src> 推算：首頁是 ''，pages/ 裡是 '../'
  var ROOT = document.currentScript.getAttribute('src').replace(/assets\/js\/nav\.js.*$/, '');
  function url(u) { return ROOT + 'pages/' + u; }
  var here = (location.pathname.split('/').pop() || 'index.html') || 'index.html';
  // 全站頁面登記表：新頁面一定要加在這裡，首頁也要放進同一類（規範見 TAXONOMY.md）
  var SITE_CATEGORIES = [
    { id: 'character', t: '角色', items: [['races.html', '種族進化'], ['skills.html', '技能一覽'], ['schools.html', '流派圖鑑'], ['ascension.html', '覺醒與突破'], ['titles.html', '稱號圖鑑'], ['bonuses.html', '特質與加成']] },
    { id: 'goods', t: '物品', items: [['materials.html', '素材圖鑑'], ['equipment.html', '裝備圖鑑'], ['items.html', '道具圖鑑'], ['books.html', '書籍與書庫']] },
    { id: 'world', t: '世界', items: [['map.html', '地圖與解鎖'], ['map.html#nest', '魔物巢穴（地底 11 洞室）'], ['monsters.html', '怪物圖鑑'], ['follower-skills.html', '眷屬技能'], ['npcs.html', 'NPC 一覽'], ['events.html', '事件與首領戰']] },
    { id: 'rules', t: '機制', items: [['mechanics.html', '遊戲機制速查'], ['forging.html', '鍛造與盧恩']] },
    { id: 'guides', t: '攻略', items: [['build-magic.html', '魔法 build'], ['forge-int.html', 'INT 頂裝鍛造'], ['forge-gear.html', 'ATK／SPD 裝鍛造'], ['guide-ladder.html', '奧義「天之梯」'], ['guide-silverbox.html', '銀色匣子']] },
    { id: 'site', t: '更新', items: [['updates.html', '更新紀錄']] }
  ];
  var nav = document.getElementById('site-nav');
  if (!nav) return;
  function isHere(it) { return it[0] === here; }
  var cur = SITE_CATEGORIES.filter(function (c) { return c.items.some(isHere); })[0];

  /* ---------- 導覽列（Bootstrap navbar＋offcanvas＋dropdown） ---------- */
  nav.innerHTML = '<div class="navbar navbar-expand-lg"><div class="container-fluid px-3 px-lg-4">' +
    '<a class="navbar-brand" href="' + ROOT + 'index.html">The Experience is Mine</a>' +
    '<button class="navbar-toggler" type="button" data-bs-toggle="offcanvas" data-bs-target="#navPanel" aria-controls="navPanel" aria-label="開啟選單"><span class="navbar-toggler-icon"></span></button>' +
    '<div class="offcanvas offcanvas-end" tabindex="-1" id="navPanel" aria-label="全站選單">' +
    '<div class="offcanvas-header"><span class="fw-bold">全站選單</span><button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="關閉"></button></div>' +
    '<div class="offcanvas-body"><ul class="navbar-nav ms-lg-3 gap-lg-1">' +
    SITE_CATEGORIES.map(function (c) {
      var on = c === cur ? ' active' : '';
      if (c.items.length === 1) return '<li class="nav-item"><a class="nav-link' + on + '" href="' + url(c.items[0][0]) + '">' + c.t + '</a></li>';
      return '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle' + on + '" href="' + ROOT + 'index.html#cat-' + c.id + '" role="button" data-bs-toggle="dropdown" aria-expanded="false">' + c.t + '</a>' +
        '<ul class="dropdown-menu">' + c.items.map(function (it) {
          return '<li><a class="dropdown-item' + (isHere(it) ? ' active' : '') + '" href="' + url(it[0]) + '">' + it[1] + '</a></li>';
        }).join('') + '</ul></li>';
    }).join('') + '</ul></div></div></div></div>';

  document.addEventListener('DOMContentLoaded', function () {
    /* 手機選單：直接攤開目前這一類 */
    var panel = document.getElementById('navPanel');
    panel.addEventListener('show.bs.offcanvas', function () {
      var t = panel.querySelector('.dropdown-toggle.active');
      if (t && window.bootstrap) setTimeout(function () { bootstrap.Dropdown.getOrCreateInstance(t).show(); }, 50);
    });
    /* 選單裡連到本頁錨點時，瀏覽器不會換頁，要自己關 */
    panel.addEventListener('click', function (e) {
      var a = e.target.closest('.dropdown-item'), oc = window.bootstrap && bootstrap.Offcanvas.getInstance(panel);
      if (a && oc) oc.hide();
    });

    /* ---------- 麵包屑＋同類分頁 ---------- */
    var head = document.querySelector('.page-head');
    if (head && cur) {
      head.insertAdjacentHTML('afterbegin', '<nav aria-label="位置"><ol class="breadcrumb"><li class="breadcrumb-item"><a href="' + ROOT + 'index.html">首頁</a></li>' +
        '<li class="breadcrumb-item"><a href="' + ROOT + 'index.html#cat-' + cur.id + '">' + cur.t + '</a></li></ol></nav>');
      var pages = cur.items.filter(function (it) { return it[0].indexOf('#') < 0; });
      if (pages.length > 1) head.insertAdjacentHTML('beforeend', '<nav class="siblings" aria-label="' + cur.t + '的其他頁">' + pages.map(function (it) {
        return '<a href="' + url(it[0]) + '"' + (isHere(it) ? ' class="on" aria-current="page"' : '') + '>' + it[1] + '</a>';
      }).join('') + '</nav>');
      else head.style.paddingBottom = '22px';
      var tabs = head.querySelector('.siblings'), on = head.querySelector('.siblings .on');
      if (on) tabs.scrollLeft = on.offsetLeft - tabs.clientWidth / 2 + on.clientWidth / 2;
    }

    /* ---------- 篩選列高度：錨點與表頭要避開它 ---------- */
    var ctl = document.querySelector('.ctl');
    function measure() { document.documentElement.style.setProperty('--ctl-h', ctl && getComputedStyle(ctl).position === 'sticky' ? ctl.offsetHeight + 'px' : '0px'); }
    if (ctl) { measure(); if (window.ResizeObserver) new ResizeObserver(measure).observe(ctl); }

    /* ---------- 純文字頁的關鍵字篩選：<input id="q" data-filter> ---------- */
    var q = document.querySelector('input[data-filter]');
    if (q) {
      var cnt = document.getElementById('cnt');
      var nodes = [].slice.call(document.querySelectorAll('main tbody tr, main .card, main .note, main .box, main .intro, main .warn, main li'));
      var apply = function () {
        var v = q.value.trim().toLowerCase(), shown = 0;
        nodes.forEach(function (n) { var hit = !v || n.textContent.toLowerCase().indexOf(v) >= 0; n.classList.toggle('hide', !hit); if (hit) shown++; });
        document.querySelectorAll('main table').forEach(function (t) { t.classList.toggle('hide', !!v && !t.querySelector('tbody tr:not(.hide)')); });
        if (cnt) cnt.textContent = v ? shown + ' 筆符合' : '';
      };
      q.addEventListener('input', apply);
      var pre = new URLSearchParams(location.search).get('q');
      if (pre) { q.value = pre; apply(); }
    }

    /* ---------- 本頁目錄：3 個以上的 h2 就自動產生 ---------- */
    var main = document.querySelector('main');
    var hs = main && !document.querySelector('.side') && !document.querySelector('.home') ? [].slice.call(main.querySelectorAll('h2')) : [];
    if (hs.length >= 3) {
      var wrap = document.createElement('div'); wrap.className = 'with-toc';
      main.parentNode.insertBefore(wrap, main); wrap.appendChild(main);
      var wide = window.matchMedia('(min-width:1100px)');
      main.insertAdjacentHTML('beforebegin', '<details class="page-toc" id="page-toc"' + (wide.matches ? ' open' : '') + '><summary>本頁目錄</summary><nav class="nav flex-column">' +
        hs.map(function (h, i) {
          if (!h.id) h.id = 'sec-auto-' + (i + 1);
          var c = h.cloneNode(true); [].forEach.call(c.querySelectorAll('span'), function (s) { s.remove(); });
          return '<a class="nav-link" href="#' + h.id + '">' + c.textContent.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</a>';
        }).join('') + '</nav></details>');
      var toc = document.getElementById('page-toc');
      wide.addEventListener('change', function (e) { toc.open = e.matches; });
      if (window.bootstrap) new bootstrap.ScrollSpy(document.body, { target: '#page-toc', rootMargin: '-15% 0px -70%' });
    }
    /* 內容與骨架都是 JS 產生的，錨點要等排好之後再對一次 */
    if (location.hash.length > 1) {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) requestAnimationFrame(function () { t.scrollIntoView(); });
    }
  });
})();
