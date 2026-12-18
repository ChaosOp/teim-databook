// 全站導覽列（分類下拉）：每個頁面只要放 <nav id="site-nav"></nav><script src="nav.js"></script>
(function () {
  var here = (location.pathname.split('/').pop() || 'index.html') || 'index.html';
  var GROUPS = [
    { t: '地圖', items: [['map.html', '地圖與解鎖'], ['map.html#nest', '魔物巢穴（地底 11 洞室）']] },
    { t: '成長', items: [['races.html', '種族進化'], ['skills.html', '技能一覽'], ['schools.html', '流派圖鑑'], ['bonuses.html', '加成總表']] },
    { t: '圖鑑', items: [['monsters.html', '怪物'], ['npcs.html', 'NPC'], ['materials.html', '素材'], ['items.html', '物品'], ['equipment.html', '裝備'], ['books.html', '書籍']] },
    { t: '攻略', items: [['mechanics.html', '遊戲機制'], ['special.html', '特殊系統'], ['build-magic.html', '魔法 build'], ['forge-int.html', 'INT 頂裝鍛造'], ['guide-ladder.html', '階梯攻略'], ['updates.html', '更新紀錄']] }
  ];
  var CSS = ''
    + '#site-nav{position:sticky;top:0;z-index:60;background:rgba(11,14,20,.96);backdrop-filter:blur(10px);'
    + 'border-bottom:1px solid #28303f;font:13px/1.5 "Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}'
    + '#site-nav .nw{max-width:1320px;margin:0 auto;padding:6px 16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}'
    + '#site-nav .brand{display:flex;align-items:center;gap:7px;color:#f0c75e;text-decoration:none;font-weight:700;'
    + 'white-space:nowrap;font-size:13px;margin-right:6px}'
    + '#site-nav .brand i{width:8px;height:8px;border-radius:50%;background:#f0c75e;box-shadow:0 0 8px #f0c75e99}'
    + '#site-nav .gd{position:relative}'
    + '#site-nav .gt{display:inline-block;padding:4px 11px;border-radius:8px;color:#c9d0dc;cursor:pointer;user-select:none}'
    + '#site-nav .gt::after{content:"▾";font-size:9px;margin-left:5px;opacity:.55}'
    + '#site-nav .gd:hover>.gt,#site-nav .gd.open>.gt{background:#1b2130;color:#f0c75e}'
    + '#site-nav .gd.has>.gt{color:#f0c75e}'
    + '#site-nav .gp{position:absolute;top:calc(100% + 5px);left:0;min-width:172px;padding:6px;background:#10151e;'
    + 'border:1px solid #28303f;border-radius:10px;box-shadow:0 12px 28px #000b;display:none;z-index:70}'
    + '#site-nav .gd:hover>.gp,#site-nav .gd.open>.gp{display:block}'
    + '#site-nav .gp a{display:block;padding:5px 9px;border-radius:7px;color:#c9d0dc;text-decoration:none;white-space:nowrap}'
    + '#site-nav .gp a:hover{background:#1b2130;color:#f0c75e}'
    + '#site-nav .gp a.on{background:#f0c75e;color:#12161f;font-weight:700}'
    + '#site-nav .sp{flex:1 1 auto}'
    + '#site-nav .home{color:#c9d0dc;text-decoration:none;padding:4px 9px;border-radius:8px;white-space:nowrap}'
    + '#site-nav .home:hover{background:#1b2130;color:#f0c75e}'
    + '#site-nav .home.on{background:#f0c75e;color:#12161f;font-weight:700}'
    + '@media(max-width:700px){#site-nav .nw{gap:4px}#site-nav .gt{padding:4px 8px}'
    + '#site-nav .gp{position:static;min-width:0;box-shadow:none;margin:2px 0 4px 6px}}';

  var nav = document.getElementById('site-nav');
  if (!nav) return;
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  var html = '<div class="nw"><a class="brand" href="index.html"><i></i>The Experience is Mine</a>' +
    '<a class="home' + (here === 'index.html' ? ' on' : '') + '" href="index.html">首頁</a>';
  GROUPS.forEach(function (g) {
    var has = g.items.some(function (it) { return it[0].split('#')[0] === here; });
    html += '<div class="gd' + (has ? ' has' : '') + '"><span class="gt">' + g.t + '</span><div class="gp">';
    g.items.forEach(function (it) {
      var file = it[0].split('#')[0];
      var on = file === here && it[0].indexOf('#') < 0;
      html += '<a href="' + it[0] + '"' + (on ? ' class="on"' : '') + '>' + it[1] + '</a>';
    });
    html += '</div></div>';
  });
  html += '<span class="sp"></span></div>';
  nav.innerHTML = html;

  // 點一下也能開（觸控裝置）；滑鼠移上去用 CSS
  Array.prototype.forEach.call(nav.querySelectorAll('.gd'), function (gd) {
    gd.querySelector('.gt').addEventListener('click', function (e) {
      e.stopPropagation();
      var open = gd.classList.contains('open');
      Array.prototype.forEach.call(nav.querySelectorAll('.gd.open'), function (x) { x.classList.remove('open'); });
      if (!open) gd.classList.add('open');
    });
  });
  document.addEventListener('click', function () {
    Array.prototype.forEach.call(nav.querySelectorAll('.gd.open'), function (x) { x.classList.remove('open'); });
  });
})();
