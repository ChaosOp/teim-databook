# The Experience is Mine — 資料站

《The Experience is Mine》v1.91 的非官方資料站，內容從遊戲原始碼整理。

## 頁面

| 分類 | 頁面 |
|---|---|
| **角色** | `races.html` 種族進化、`skills.html` 技能、`schools.html` 流派、`ascension.html` 覺醒與突破、`titles.html` 稱號、`bonuses.html` 特質與加成 |
| **物品** | `materials.html` 素材、`equipment.html` 裝備、`items.html` 道具、`books.html` 書籍 |
| **世界** | `map.html` 地圖（含魔物巢穴）、`monsters.html` 怪物、`npcs.html` NPC、`events.html` 事件與首領戰 |
| **機制** | `mechanics.html` 遊戲機制、`forging.html` 鍛造與盧恩 |
| **攻略** | `build-magic.html`、`forge-int.html`、`forge-gear.html`、`guide-ladder.html` |
| **更新** | `updates.html` |

`special.html` 是舊網址，只負責轉到拆開後的新頁面。

## 新增內容之前

內容放哪一頁、條目歸哪一類，照 [TAXONOMY.md](TAXONOMY.md)。改完執行：

```bash
node tools/check_taxonomy.js --fix
```

| 檔案 | 用途 |
|---|---|
| `nav.js` | 全站頁面登記表；產生導覽列、麵包屑、同類頁籤、本頁目錄 |
| `assets/site.css` | 全站主題與共用樣式（建在 Bootstrap 上） |
| `assets/bootstrap/` | Bootstrap 5.3.9 原檔，不要改 |
| `taxonomy.js` | 技能、素材、魔物、流派、稱號、道具的分類規則 |
| `*data.js`、`mondata2.js` | 各圖鑑的資料 |
| `tools/check_taxonomy.js` | 檢查分類、頁面登記、站內連結、首頁數字 |

## 本機預覽

直接用瀏覽器開 `index.html` 即可（純靜態、不用建置；Bootstrap 已放在 repo 裡，離線也能看）。
若想用伺服器預覽：

```bash
python -m http.server 8080
# 或 npx serve .
```

## 部署到 GitHub Pages

```bash
git init
git add .
git commit -m "feat: TEIM databook"
git branch -M main
git remote add origin git@github.com:<你的帳號>/<repo>.git
git push -u origin main
```

然後到 repo → **Settings → Pages** → Source 選 **Deploy from a branch** → Branch 選 `main` / `/ (root)`。
網址會是 `https://<帳號>.github.io/<repo>/`。

## 資料來源

- 遊戲本體：https://the-experience-is-mine.pages.dev/ （v1.91 單檔 HTML）
- 戰鬥框架：https://github.com/eddy3721/text-based-turn-battler-framework

費用＝原始碼值 × 平衡倍率（第 2 階 ×2、第 3 階 ×2.5、第 4 階 ×2；技能節點 ×1.5）。
採集機率＝該素材在該區採集表的權重占比；掉落率為單隻機率。
資料為人工解析原始碼所得，版本更新後可能與遊戲內不同，僅供參考。
