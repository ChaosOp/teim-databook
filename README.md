# The Experience is Mine — 資料站

《The Experience is Mine》v1.90 的非官方資料站，內容從遊戲原始碼整理。

## 頁面

| 檔案 | 內容 |
|---|---|
| `index.html` | 首頁（四張卡片入口） |
| `races.html` | 全種族進化樹（33 條路線／21 張分支卡／大罪・美德・真覺醒） |
| `skills.html` | 全技能一覽（316 項） |
| `materials.html` | 全素材取得表（160 項） |
| `mechanics.html` | 遊戲機制速查（探索開圖／成本／熟練度／聲望／戰鬥／時間） |
| `guide-ladder.html` | 攻略：奧義「天之梯」取得方式（聖女好感／花費折扣） |
| `monsters.html` | 怪物圖鑑（507 種，能力值／技能／掉落率／出沒地區） |
| `npcs.html` | NPC 一覽（131 位，含傳授技能與委託） |
| `equipment.html` | 裝備與食譜（商店裝備／打鐵配方／料理） |
| `special.html` | 特殊系統（大罪・美德・眼睛・稱號・真名） |
| `map.html` | 全地圖解鎖（7 大陸／83 區域／194 地區／109 地點／11 洞室） |
| `matdata.js` | 素材資料（`window.MATDATA`） |
| `mondata.js` | 怪物資料（`window.MONDATA`） |
| `npcdata.js` | NPC 資料（`window.NPCDATA`） |
| `skilldata.js` | 技能資料（`window.SKILLDATA`） |

## 本機預覽

直接用瀏覽器開 `index.html` 即可（純靜態、無外部依賴）。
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

- 遊戲本體：https://the-experience-is-mine.pages.dev/ （v1.90 單檔 HTML）
- 戰鬥框架：https://github.com/eddy3721/text-based-turn-battler-framework

費用＝原始碼值 × 平衡倍率（第 2 階 ×2、第 3 階 ×2.5、第 4 階 ×2；技能節點 ×1.5）。
採集機率＝該素材在該區採集表的權重占比；掉落率為單隻機率。
資料為人工解析原始碼所得，版本更新後可能與遊戲內不同，僅供參考。
