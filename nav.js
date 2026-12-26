// 全站導覽列（分類下拉）：每個頁面只要放 <nav id="site-nav"></nav><script src="nav.js"></script>
(function () {
  var here = (location.pathname.split('/').pop() || 'index.html') || 'index.html';
  // 全站頁面登記表：新頁面一定要加在這裡，首頁也要放進同一類（規範見 TAXONOMY.md）
  var SITE_CATEGORIES = [
    { id: 'character', t: '角色', items: [['races.html', '種族進化'], ['skills.html', '技能一覽'], ['schools.html', '流派圖鑑'], ['ascension.html', '覺醒與突破'], ['titles.html', '稱號圖鑑'], ['bonuses.html', '特質與加成']] },
    { id: 'goods', t: '物品', items: [['materials.html', '素材圖鑑'], ['equipment.html', '裝備圖鑑'], ['items.html', '道具圖鑑'], ['books.html', '書籍與書庫']] },
    { id: 'world', t: '世界', items: [['map.html', '地圖與解鎖'], ['map.html#nest', '魔物巢穴（地底 11 洞室）'], ['monsters.html', '怪物圖鑑'], ['npcs.html', 'NPC 一覽'], ['events.html', '事件與首領戰']] },
    { id: 'rules', t: '機制', items: [['mechanics.html', '遊戲機制速查'], ['forging.html', '鍛造與盧恩']] },
    { id: 'guides', t: '攻略', items: [['build-magic.html', '魔法 build'], ['forge-int.html', 'INT 頂裝鍛造'], ['forge-gear.html', 'ATK／SPD 裝鍛造'], ['guide-ladder.html', '奧義「天之梯」']] },
    { id: 'site', t: '更新', items: [['updates.html', '更新紀錄']] }
  ];
  var GROUPS = SITE_CATEGORIES;
  var CSS = ''
    + '#site-nav{position:sticky;top:0;z-index:60;background:rgba(11,14,20,.97);backdrop-filter:blur(10px);'
    + 'border-bottom:1px solid #28303f;font:14px/1.5 "Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}'
    + '#site-nav{display:block;margin:0;padding:0}#site-nav a{border-bottom:0}'
    + '#site-nav .nw{max-width:1360px;margin:0 auto;padding:6px 16px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}'
    + '#site-nav .brand{display:inline-flex;align-items:center;gap:8px;color:#f0c75e;text-decoration:none;font-weight:700;'
    + 'white-space:nowrap;font-size:14px;padding:7px 12px;border-radius:9px;margin-right:4px}'
    + '#site-nav .brand i{width:8px;height:8px;border-radius:50%;background:#f0c75e;box-shadow:0 0 8px #f0c75e99}'
    + '#site-nav .brand:hover{background:#1b2130}'
    + '#site-nav .gd{position:relative}'
    + '#site-nav .gt{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:9px;color:#cfd6e2;'
    + 'cursor:pointer;user-select:none;font-weight:600;font-size:14px;white-space:nowrap;transition:background .12s,color .12s}'
    + '#site-nav .gt::after{content:"";width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;'
    + 'border-top:5px solid currentColor;opacity:.55;margin-top:2px}'
    + '#site-nav .gd:hover>.gt,#site-nav .gd.open>.gt,#site-nav .gd:focus-within>.gt{background:#1b2130;color:#f0c75e}'
    + '#site-nav .gd.has>.gt{color:#f0c75e}'
    + '#site-nav .gp{position:absolute;top:100%;left:0;padding-top:10px;display:none;z-index:70}'
    + '#site-nav .gd:hover>.gp,#site-nav .gd.open>.gp,#site-nav .gd:focus-within>.gp{display:block}'
    + '#site-nav .gp>.gi{min-width:210px;padding:7px;background:#10151e;border:1px solid #28303f;border-radius:12px;'
    + 'box-shadow:0 16px 34px #000c}'
    + '#site-nav .gp a{display:block;padding:9px 13px;border-radius:8px;color:#cfd6e2;text-decoration:none;'
    + 'white-space:nowrap;font-size:13.5px;line-height:1.4}'
    + '#site-nav .gp a:hover{background:#1b2130;color:#f0c75e}'
    + '#site-nav .gp a.on{background:#f0c75e;color:#12161f;font-weight:700}'
    + '#site-nav .home{display:inline-flex;align-items:center;padding:8px 13px;border-radius:9px;color:#cfd6e2;'
    + 'text-decoration:none;font-weight:600;white-space:nowrap}'
    + '#site-nav .home:hover{background:#1b2130;color:#f0c75e}'
    + '#site-nav .home.on{background:#f0c75e;color:#12161f}'
    + '#site-nav .sp{flex:1 1 auto}'
    + '@media(max-width:760px){#site-nav .nw{gap:2px;padding:6px 10px}#site-nav .brand{font-size:13px;padding:6px 8px}'
    + '#site-nav .gt{padding:7px 11px;font-size:13.5px}#site-nav .gp{position:static;padding-top:4px}'
    + '#site-nav .gp>.gi{min-width:0;box-shadow:none;margin:2px 0 6px 6px}}'
    + '@media(max-width:760px){body table{display:block;overflow-x:auto;max-width:100%}}';

  var nav = document.getElementById('site-nav');
  if (!nav) return;
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  var html = '<div class="nw"><a class="brand" href="index.html"><i></i>The Experience is Mine</a>' +
    '<a class="home' + (here === 'index.html' ? ' on' : '') + '" href="index.html">首頁</a>';
  GROUPS.forEach(function (g, gi) {
    var has = g.items.some(function (it) { return it[0].split('#')[0] === here; });
    html += '<div class="gd' + (has ? ' has' : '') + '" data-g="' + gi + '">' +
      '<span class="gt" role="button" tabindex="0" aria-haspopup="true" aria-expanded="false">' + g.t + '</span>' +
      '<div class="gp"><div class="gi">';
    g.items.forEach(function (it) {
      var file = it[0].split('#')[0];
      var on = file === here && it[0].indexOf('#') < 0;
      html += '<a href="' + it[0] + '"' + (on ? ' class="on"' : '') + '>' + it[1] + '</a>';
    });
    html += '</div></div></div>';
  });
  html += '<span class="sp"></span></div>';
  nav.innerHTML = html;
  function setOpen(gd, on) {
    var t = gd.querySelector('.gt');
    gd.classList.toggle('open', on);
    if (t) t.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function closeAll(except) {
    Array.prototype.forEach.call(nav.querySelectorAll('.gd.open'), function (x) { if (x !== except) setOpen(x, false); });
  }
  Array.prototype.forEach.call(nav.querySelectorAll('.gd'), function (gd) {
    var t = gd.querySelector('.gt'), timer = null;
    function open() { clearTimeout(timer); closeAll(gd); setOpen(gd, true); }
    function closeLater() { clearTimeout(timer); timer = setTimeout(function () { setOpen(gd, false); }, 180); }
    // 滑鼠：移入就開；移出延遲 180ms 才關（配合選單上方 10px 透明橋接區，不會一移就消失）
    gd.addEventListener('mouseenter', open);
    gd.addEventListener('mouseleave', closeLater);
    // 鍵盤：Enter／空白開關、Esc 關
    t.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (gd.classList.contains('open')) setOpen(gd, false); else open(); }
      if (e.key === 'Escape') setOpen(gd, false);
    });
    // 觸控／點擊
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      if (gd.classList.contains('open')) setOpen(gd, false); else open();
    });
    gd.querySelector('.gp').addEventListener('click', function () { clearTimeout(timer); closeLater(); });
  });
  document.addEventListener('click', function () { closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();
