#!/usr/bin/env node
// 用法：node tools/check_taxonomy.js [--fix]
// 檢查：1 每筆條目都分得出類 2 頁面都登記在 nav.js 和首頁的同一類 3 站內連結與錨點存在 4 data-count 數字正確（--fix 自動改）
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..'), fix = process.argv.includes('--fix');
const rd = f => fs.readFileSync(path.join(R, f), 'utf8');
global.window = {}; for (const f of fs.readdirSync(R).filter(f => /data2?\.js$/.test(f))) (0, eval)(rd(f));
const W = window; delete global.window; globalThis.SCHOOLDATA = W.SCHOOLDATA;
const T = require('../taxonomy.js'); const bad = [], say = m => bad.push(m);

// 1. 條目
const sets = { skill: W.SKILLDATA, material: W.MATDATA, monster: W.MONDATA2, school: W.SCHOOLDATA.styles, title: W.SPECIALDATA.titles, item: W.ITEMDATA };
for (const [k, list] of Object.entries(sets)) {
  const c = {}, seen = new Set();
  for (const x of list) { const { g } = T[k](x); c[g] = (c[g] || 0) + 1; if (!T.GROUPS[k].includes(g)) say(`[${k}] 未分類：${x.id} ${x.n}（原始 ${x.c || x.g || x.kind || ''}/${x.sub || ''}）`); if (k === 'skill' && T.skill(x).s === '其他') say(`[skill] 小類是「其他」：${x.id} ${x.n}`); if (seen.has(x.id)) say(`[${k}] id 重複：${x.id}`); seen.add(x.id); }
  for (const g of T.GROUPS[k]) if (!c[g]) say(`[${k}] 空的分類：${g}`);
  console.log(k.padEnd(9), list.length, T.GROUPS[k].map(g => `${g} ${c[g] || 0}`).join('｜'));
}
// 2. 頁面登記
const nav = eval(rd('nav.js').match(/SITE_CATEGORIES = (\[[\s\S]*?\n  \]);/)[1]);
const pageCat = {}; for (const c of nav) for (const [u] of c.items) { const f = u.split('#')[0]; if (!u.includes('#')) { if (pageCat[f]) say(`nav：${f} 登記了兩次`); pageCat[f] = c.id; } }
const EXTRA = ['index.html', '404.html', 'special.html'];   // 首頁、404、舊網址轉址
const pages = fs.readdirSync(R).filter(f => f.endsWith('.html') && !f.startsWith('_'));
for (const f of pages) if (!pageCat[f] && !EXTRA.includes(f)) say(`頁面沒有登記到 nav.js：${f}`);
for (const f of Object.keys(pageCat)) if (!pages.includes(f)) say(`nav.js 登記的頁面不存在：${f}`);
const home = rd('index.html');
for (const c of nav) { const m = home.match(new RegExp(`<section id="cat-${c.id}"[\\s\\S]*?</section>`)); if (!m) { say(`首頁缺少分類：${c.t}`); continue; }
  const inHome = [...m[0].matchAll(/<a class="card" href="([^"#]+)"/g)].map(x => x[1]);
  for (const f of Object.keys(pageCat).filter(f => pageCat[f] === c.id)) if (!inHome.includes(f)) say(`首頁「${c.t}」缺少 ${f}`);
  for (const f of inHome) if (pageCat[f] !== c.id) say(`首頁把 ${f} 放在「${c.t}」，跟 nav.js 不同`); }
// 3. 連結
const ids = {}; for (const f of pages) ids[f] = new Set([...rd(f).matchAll(/\bid="([\w-]+)"/g)].map(x => x[1]));
const DYN = /^((mat|sk|sc|m|npc|r|sec|it)-|cat-$)/;   // 由 JS 產生的錨點
for (const f of [...pages, 'nav.js']) for (const [, u, , h] of rd(f).matchAll(/href=["']([\w-]+\.html)(\?[^"'#]*)?(?:#([\w-]*))?["']/g)) { if (!pages.includes(u)) say(`${f}：連到不存在的 ${u}`); else if (h && !DYN.test(h) && !ids[u].has(h)) say(`${f}：${u} 沒有錨點 #${h}`); if (u === 'special.html') say(`${f}：還連到舊頁 special.html`); }
// 4. 數字
const books = W.BOOKDATA.books.length + W.BOOKDATA.north.length, gear = Object.values(W.GEARDATA).reduce((a, v) => a + (v.length || 0), 0);
const N = { skills: W.SKILLDATA.length, monsters: W.MONDATA2.length, materials: W.MATDATA.length, items: W.ITEMDATA.length, styles: W.SCHOOLDATA.styles.length, moves: W.SCHOOLDATA.stats.moves, titles: W.SPECIALDATA.titles.length, npcs: W.NPCDATA.length, regions: W.MAPDATA.stats.regions, lands: W.MAPDATA.stats.lands, areas: W.MAPDATA.stats.areas, sites: W.MAPDATA.stats.sites, gear, books, routes: (rd('races.html').match(/\{ t:'/g) || []).length };
for (const f of pages) { let s = rd(f), ch = false; s = s.replace(/(data-count="(\w+)">)([\d,]+)</g, (a, p, k, n) => { if (N[k] == null) { say(`${f}：未知的 data-count ${k}`); return a; } if (+n.replace(',', '') === N[k]) return a; if (fix) { ch = true; return `${p}${N[k]}<`; } say(`${f}：${k} 寫 ${n}，實際 ${N[k]}`); return a; }); if (ch) { fs.writeFileSync(path.join(R, f), s); console.log('已修正', f); } }
console.log(bad.length ? '\n✗ ' + bad.length + ' 個問題\n' + bad.join('\n') : '\n✓ 全部通過'); process.exit(bad.length ? 1 : 0);
