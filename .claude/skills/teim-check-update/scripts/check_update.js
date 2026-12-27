// 用法：node check_update.js <輸出資料夾> [基準檔，預設 _game_raw.html]
// 抓線上版和基準比對。結束代碼：0 = 完成（有或沒有更新），1 = 失敗
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const URL_ = 'https://the-experience-is-mine.pages.dev/';
const PRINT_LINE = 1200, PRINT_ALL = 26000;
const out = process.argv[2], base = process.argv[3] || '_game_raw.html';
const fail = m => { console.error('失敗：' + m); process.exit(1); };
const buildOf = t => (t.match(/BUILD_ID = '([0-9a-f]+)'/) || [])[1];
const get = async u => {
  const r = await fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(40000) });
  if (!r.ok) throw new Error(`${u} 回應 ${r.status}`);
  return r.text();
};
// 內嵌圖片很長又看不懂，換成短代號（保留長度，圖片換了還是看得出來）
const strip = t => t.replace(/\r\n/g, '\n').replace(/data:[a-z]+\/[a-z0-9+.-]+;base64,[A-Za-z0-9+/=]{60,}/g, m => `DATAURI_${m.length}`);

(async () => {
  if (!out) fail('要指定輸出資料夾');
  if (!fs.existsSync(base)) fail(`找不到基準檔 ${base}，請在專案根目錄執行`);
  const oldText = fs.readFileSync(base, 'utf8'), oldBuild = buildOf(oldText);
  if (!oldBuild) fail(`${base} 裡沒有 BUILD_ID`);
  const live = JSON.parse(await get(URL_ + 'version.json')).b;
  if (live === oldBuild) return console.log(`沒有更新（BUILD ${live}）`);

  // 剛部署時頁面可能還是舊的，等它和 version.json 一致
  let text, build;
  for (let i = 0; i < 4; i++) {
    text = await get(URL_); build = buildOf(text);
    if (build === live) break;
    await new Promise(r => setTimeout(r, 5000));
  }
  if (build !== live) fail(`version.json 是 ${live}，頁面卻是 ${build}，可能還在部署，稍後再試`);

  fs.mkdirSync(out, { recursive: true });
  const p = n => path.join(out, n);
  fs.writeFileSync(p('new.html'), text);
  fs.writeFileSync(p('old.txt'), strip(oldText)); fs.writeFileSync(p('new.txt'), strip(text));
  const r = spawnSync('git', ['-c', 'core.autocrlf=false', 'diff', '--no-index', '--no-color', '-U0', 'old.txt', 'new.txt'], { cwd: out, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error || r.status > 1) fail('git diff：' + (r.error || r.stderr));
  fs.writeFileSync(p('changes.diff'), r.stdout);

  const lines = r.stdout.split('\n'), n = re => lines.filter(l => re.test(l)).length;
  console.log(`有更新：${oldBuild} → ${build}`);
  console.log(`大小 ${Buffer.byteLength(oldText)} → ${Buffer.byteLength(text)} bytes；${n(/^@@/)} 處改動，+${n(/^\+(?!\+\+)/)} −${n(/^-(?!--)/)} 行`);
  console.log(`新版：${p('new.html')}\n完整差異：${p('changes.diff')}\n`);
  const body = lines.slice(4).map(l => l.length > PRINT_LINE ? l.slice(0, PRINT_LINE) + ` …（這行共 ${l.length} 字）` : l).join('\n');
  console.log(body.slice(0, PRINT_ALL));
  if (body.length > PRINT_ALL || lines.some(l => l.length > PRINT_LINE)) console.log('\n※ 輸出有截斷，請把 changes.diff 讀完。');
})().catch(e => fail(e.message));
