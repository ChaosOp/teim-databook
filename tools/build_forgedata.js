#!/usr/bin/env node
// 用法：node tools/build_forgedata.js [候選名字.txt]
// 用 data/matdata.js 的素材數值重算 pages/forge-gear.html 的配方，寫進 data/forgedata.js。素材數值或鍛造公式改了就重跑一次。
// 名字清單只跟「名字＋部位」有關，沒給候選檔就沿用現有的。
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '..'), OUT = path.join(R, 'data/forgedata.js');
global.window = {}; (0, eval)(fs.readFileSync(path.join(R, 'data/matdata.js'), 'utf8')); if (fs.existsSync(OUT)) (0, eval)(fs.readFileSync(OUT, 'utf8'));
const M = Object.fromEntries(window.MATDATA.map(m => [m.id, m])), BY = Object.fromEntries(window.MATDATA.map(m => [m.n, m.id]));
const RANK = { common: 0, uncommon: 1, rare: 2, epic: 3, legend: 4, unique: 5, ancient: 6 };
const SLOTS = ['weapon', 'weapon2', 'shield', 'head', 'body', 'hands', 'feet', 'accessory'];
// ---- 遊戲的鍛造公式（forgeBase、forgeTraits、forgeScoreRange、NAME_BONUS） ----
const TRAIT = { sharp: { cri: 0.05 }, light: { spd: 6, eva: 4 }, tough: { hp: 60 }, arcane: { int: 8, sp: 10 }, holy: { int: 4, hp: 30 }, fire: { atk: 6 }, venom: { atk: 3, cri: 0.03 } };
const FROM = { shield: 0.6, head: 0.35, body: 1, hands: 0.3, feet: 0.3 }, ATK = { accessory: 1, body: 0.7, head: 0.21, hands: 0.25, feet: 0.18 };
const NAME = [['atk', 4], ['def', 4], ['hp', 30], ['spd', 4], ['int', 5], ['eva', 3], ['cri', 0.02], ['sp', 8]];
function base(slot, a, b, c) {
  const p = a.pw + b.pw, g = a.mg + b.mg, cm = c ? c.mg : 0, hit = a.pw * 1.6 + b.pw * 0.6; let o;
  if (slot === 'weapon' || slot === 'weapon2') { const k = slot === 'weapon' ? 1 : 1.6; return { atk: hit * k, int: (g * 0.8 + cm * 0.6) * k }; }
  if (slot === 'accessory') o = { spd: p * 0.3, int: g * 0.6 + cm * 0.6, eva: b.pw * 0.3 };
  else { const k = FROM[slot]; o = { def: (a.pw * 1.4 + b.pw * 0.6) * k, hp: p * 4 * k, int: (g * 0.4 + cm * 0.3) * k }; if (slot === 'hands') o.atk = hit * 0.2; if (slot === 'feet') o.spd = p * 0.15; }
  if (ATK[slot] && a.pw >= a.mg) o.atk = (o.atk || 0) + p * ATK[slot];
  return o;
}
function make(names) {
  const [a, b, c] = names.map(n => { if (!n) return null; if (!BY[n]) throw Error('沒有這個素材：' + n); return M[BY[n]]; }), all = [a, b, c].filter(Boolean);
  const avg = (a.g + b.g) / 2, s = avg * 0.8 + (c ? c.g : avg * 0.6) * 0.2 + 5;   // 礦山鎮、晶石鎮 +5
  const lo = Math.max(0, Math.round(s - 15)), hi = Math.min(100, Math.round(s + 15)), q = [Math.round((lo + hi) / 2), hi], t = (q[0] + q[1]) / 200;   // 淬火：區間上半，取中間值
  const tr = [...new Set(all.flatMap(m => m.tr))].slice(0, 3), out = {};
  for (const slot of SLOTS) { const o = {};
    for (const [k, v] of Object.entries(base(slot, a, b, c))) if (v >= 0.5) o[k] = Math.max(1, Math.round(v * (0.7 + 0.6 * t)));
    for (const x of tr) for (const [k, v] of Object.entries(TRAIT[x])) { const n = v * (0.4 + 0.6 * t); o[k] = k === 'cri' ? Math.round(((o[k] || 0) + n) * 100) / 100 : (o[k] || 0) + Math.max(1, Math.round(n)); }
    out[slot] = o; }
  return { mats: [a.id, b.id, c ? c.id : null], q, rank: Math.max(...all.map(m => RANK[m.r])), tr, b: out };
}
// ---- 配方：[屬性, 等級, 主, 輔, 觸媒, 說明] ----
const RECIPES = [
  ['atk', 'max', '利維坦的鱗', '古龍鱗', '古代遺物碎片', '每週利維坦給 2～3 片鱗'],
  ['atk', 'alt', '無色鱗', '古龍鱗', '古代遺物碎片', '沒有利維坦的鱗時；每週阿爾赫給 2～3 片'],
  ['atk', 'easy', '古龍鱗', '古龍鱗', '古代遺物碎片', '古龍必掉 1 片'],
  ['atk', 'alt', '鬼角', '鬼角', '古代遺物碎片', '打不動古龍時；大江山採集'],
  ['atk', 'start', '秘銀礦', '半魚人鱗', '火焰草', ''],
  ['int', 'max', '根源結晶', '利維坦的鱗', '遠古精靈獸之心', '三樣都是每週或每代才有'],
  ['int', 'alt', '遠古精靈獸之心', '復原的魔導核', '天頂光塵', '沒有利維坦的鱗時最高'],
  ['int', 'alt', '古代遺物碎片', '世界樹枝', '天頂光塵', '世界樹枝每週換 2 根；光塵可換成無光晶'],
  ['int', 'easy', '古代遺物碎片', '復原的魔導核', '極大魔石', '三樣都能一直刷'],
  ['int', 'start', '精靈木', '精靈木', '月光草', ''],
  ['cri', 'max', '玉鋼', '古龍鱗', '古代遺物碎片', '只要有「鋒利」就一樣高，順便把 ATK 帶滿'],
  ['cri', 'easy', '魔族之角', '魔族之角', '古代遺物碎片', '北境的魔族騎士 25%、小惡魔 20%'],
  ['cri', 'start', '秘銀礦', '半魚人鱗', '毒腺', ''],
  ['hp', 'max', '利維坦的鱗', '利維坦的鱗', '遠古精靈獸之心', ''],
  ['hp', 'easy', '千引石的碎片', '古龍鱗', '古代遺物碎片', '千引石在黃泉比良坂採集'],
  ['hp', 'alt', '古龍鱗', '古龍鱗', '古代遺物碎片', 'HP 少一點，DEF 和 ATK 都高'],
  ['hp', 'start', '秘銀礦', '蟹殼', '月光草', ''],
  ['def', 'max', '利維坦的鱗', '利維坦的鱗', '古代遺物碎片', '觸媒換成心，HP 更高、DEF 一樣'],
  ['def', 'easy', '古龍鱗', '古龍鱗', '古代遺物碎片', ''],
  ['def', 'start', '秘銀礦', '半魚人鱗', '月光草', ''],
  ['eva', 'max', '河童合金', '利維坦的鱗', '古代遺物碎片', ''],
  ['eva', 'easy', '河童合金', '古龍鱗', '古代遺物碎片', '河童合金在河童工房加工'],
  ['eva', 'start', '秘銀礦', '半魚人鱗', '月光草', ''],
  ['spd', 'max', '遠古精靈獸之心', '利維坦的鱗', '月之羽衣布', '也可以用河童合金／利維坦的鱗／心，一樣高'],
  ['spd', 'easy', '河童合金', '古龍鱗', '古代遺物碎片', '跟 EVA 是同一套'],
  ['spd', 'start', '秘銀礦', '半魚人鱗', '月光草', ''],
  ['sp', 'max', '古代遺物碎片', '世界樹枝', '天頂光塵', '只要有「魔導」就一樣高，直接用 INT 配方'],
  ['sp', 'easy', '古代遺物碎片', '復原的魔導核', '極大魔石', ''],
  ['sp', 'start', '精靈木', '精靈木', '月光草', ''],
  // 混搭：一次顧到兩種以上
  ['mix', 'ATK＋INT', '利維坦的鱗', '利維坦的鱗', '古代遺物碎片', '鱗的強度和魔導一樣高，ATK、INT 都有'],
  ['mix', 'ATK＋CRI', '緋緋色金', '古龍鱗', '古代遺物碎片', '比玉鋼版的 ATK 高；緋緋色金只有妖怪之山山頂 3.8%'],
  ['mix', 'HP＋INT', '千引石的碎片', '復原的魔導核', '古代遺物碎片', '法師想耐打一點'],
  ['mix', 'SPD＋EVA＋ATK', '河童合金', '古龍鱗', '古代遺物碎片', '']
];
const recipes = RECIPES.map(([s, t, a, b, c, d]) => ({ s, t, d, ...make([a, b, c]) }));
// 每種素材能放哪一格（遊戲 MATERIALS 的 role；m 主、s 輔、c 觸媒）
const ROLE = { m: 'main', s: 'sub', c: 'cat' };
const roles = Object.fromEntries('copper:m iron:m silver:m mithril:m adamant:m oak:ms elfwood:ms worldbranch:ms rabbitfur:s wolfpelt:s direpelt:s goblintooth:ms wolffang:ms bone:ms koboldfang:ms demonhorn:ms spidershell:ms salascale:ms golemcore:m fishscale:ms lordcore:m spidersilk:s fairysilk:s stone1:c stone2:c stone3:c stone4:c poisongland:c fireherb:c moonherb:c soulshard:c ectoplasm:c worldleaf:c relicshard:mc crabshell:ms gullfeather:s monsterblood:c holyhorn:ms skyfur:s griffonfeather:s lakepearl:c elderheart:mc crystalore:m starmetal:m orichalcum:m kedamafluff:s tengufeather:c phantomwisp:c youkaiiron:m youkaisteel:m kappaalloy:m hihiirokane:m ghoststone:mc sakurapetal:c sakurairon:m sakuraorb:c barriershard:c higanpetal:c karmashard:mc xiancao:c lingzhu:ms cinnabar:mc onisake:c hellcoal:mc tsuchisilk:sc demoncore:mc elderscale:ms frostheart:mc heavenpeach:c keystone:ms moonstone:mc lunarcloth:sc dreamshard:c tamahagane:m foxtail:sc onihorn:ms gashabone:ms chibikiishi:mc northcrab:s ramhorn:s straw:s snakeskin:s beasthide:ms hawkfeather:s lionfang:s witherwood:ms magipart:sc relicalloy:ms magicore:sc rootcrystal:mc colorscale:ms tornbanner:s blackpinewood:ms spiritshard:sc crowfeather:s rotwood:s bronzeshard:ms dragonboneshard:ms cloudfluff:s skyfeather:ms gravewax:s coffinwood:ms candlebone:ms gravesilver:m bloodrosepetal:sc nightsilk:s thronesteel:m lightlessgem:c cloudwool:s windcrystal:c floatstone:ms fallenfeather:sc thunderplume:sc zenithdust:c wl_bamboo:ms peachwood:ms finesteel:m coldriverstone:ms vermilion:c darkiron:m foxfur:s tigerbone:ms jiaoscale:ms drownwood:ms abyssscale:ms lanterngland:c levscale:ms'
  .split(' ').map(x => x.split(':')).map(([id, r]) => { if (!M[id]) throw Error('沒有這個素材：' + id); return [id, [...r].map(c => ROLE[c])]; }));
for (const r of recipes) r.mats.forEach((id, i) => { if (id && !roles[id].includes(['main', 'sub', 'cat'][i])) throw Error(id + ' 不能放這一格'); });
// ---- 名字 ----
function rng(str) { let t = 2166136261; for (const c of str) { t ^= c.charCodeAt(0); t = Math.imul(t, 16777619) >>> 0; } return () => { t = (t + 0x6D2B79F5) >>> 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const old = (window.FORGEDATA || {}).names || [], pool = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8').split(/\s+/).filter(n => n && n.length <= 12) : [];
const words = [...new Set([...pool, ...old.flatMap(x => x.n.map(y => y[0]))])], cell = {};
for (const w of words) for (const slot of SLOTS) { const r = rng(w + '|' + slot), k = NAME[Math.floor(r() * 8)][0]; (cell[k + ' ' + slot] = cell[k + ' ' + slot] || []).push([w, +(0.7 + r() * 0.6).toFixed(4)]); }
const names = NAME.flatMap(([k]) => SLOTS.map(slot => ({ s: k, slot, n: (cell[k + ' ' + slot] || []).sort((a, b) => b[1] - a[1]).slice(0, 8) })));
fs.writeFileSync(OUT, '// 由 tools/build_forgedata.js 產生，不要手改\nwindow.FORGEDATA=' + JSON.stringify({ recipes, names, roles }) + ';\n');
console.log(`配方 ${recipes.length}、候選名字 ${words.length}、最少的一格 ${Math.min(...names.map(x => x.n.length))} 個`);
