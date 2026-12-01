---
name: world-railway-3d
description: 世界鐵道・四季慢行（ac-admin/apps/world）每晚精修的統一指引：先讀它，再照 apps/world/refine/PLAYBOOK.md 做一小步。只在處理 apps/world 時載入。
---
# 世界鐵道 3D 精修指引（精簡版）

規則全文在 `apps/world/refine/PLAYBOOK.md`，衝突時以 PLAYBOOK 為準。這份只講「怎麼想、讀什麼」，讓每晚少讀、少試錯。

## 每晚的順序
1. 讀 `refine/GPT_REVIEW.md`（P0 先做）→ `PLAYBOOK.md` → `backlog.md` 本期第一個 [ ] → `log.md` 最近 3 筆。
2. 判斷這一項屬於哪一類，**只載入對應的一套**外部參考（見下表）；大多數項目（建築、地形、植物、光影、季節）一套都不用讀。
3. 改前截圖 → 只改一個局部場景 → 同步共用區塊 → 驗收 → commit＋push → log／backlog／GPT_REVIEW。

| 這一項在做 | 讀 | 不要讀 |
|---|---|---|
| 車輪、齒輪、纜車驅動輪、電梯、吊機、遊樂設施的運轉 | `.claude/skills/w3d-machine/SKILL.md`（需要細節才翻它的 UPSTREAM_SKILL.md、kit/lab-kit.js） | 另兩套 |
| 單一設備的局部剖面、透明外殼、可復原拆解 | `.claude/skills/w3d-teardown/SKILL.md` | 另兩套 |
| 第一島西港工廠、碼頭、人員、物流、機台連動 | `.claude/skills/w3d-factory/SKILL.md` | 另兩套；第 1–3 期不讀 |
| 建築、剖面、地形、道路、水岸、植物、動物、人物外觀、光影、天氣、四季 | 都不讀，照 PLAYBOOK 與既有區塊做 | 三套都不讀 |

外部三套只當技術參考：拿做法（齒輪嚙合、一個輸入驅動全部、封閉實體、切面封口、LOD），**不跑它們的建置、錄影、配樂腳本，不做獨立展示頁或影片**。

## 不變的底線
- 期別：第四島 → 第三島 → 第二島 → 第一島；本島 Z 項驗收過才開下一島。
- 沿用頁內 Three.js、模型、材質、路線、互動；不重生整座島、不整包覆蓋。
- 剖面：山、整片景區、完整大型地標不剖；單棟建築用 world-building-kit-v70 做同一棟樓的真剖面（公館、西港工廠標準）；機械只剖「單一設備」。
- 每島可獨立更新：只改該島 `island<N>.html`，再用 `refine/tools/sync_blocks.py --from island<N>.html <區塊>` 把改到的共用區塊同步進 `seasons_express.html` 與 manifest；不重寫其他島。
- 不碰：index.html、sw.js、還沒開期的島、單一檔才有的區塊、人車與步行網、鐵路線形與車站。

## 真實感的做法（每晚挑一點）
- 先看圖找「最不像真的」那一處，再動手；一晚一處。
- 遠近分層：遠景用簡模／合併網格；近景（參觀模式或相機距離近）才加細部與機械動畫，離開就隱藏、停算。重複件用 InstancedMesh。
- 接地：建築、站體、雕像、樹、車都要落在地面或結構上；水岸有濕沙帶、浪線；道路有路緣與標線。
- 材質：不要單一灰；石材、木、金屬、玻璃、瓦、灰泥有各自的顏色深淺與粗糙度；景區材質要掛在 WorldSurface68 換過的複本上。
- 生命：人物比例與服裝依地區、動植物依氣候帶（熱帶／地中海／溫帶）、季節變化只在該季顯示。

## 驗收與回退（摘要）
- `refine/tools/check.py` 單檔＋合集零錯誤；地標用 `refine/tools/landmark_check.py`。
- 單步三角形 ≤ 3%、各檔 ≤ +120 KB、人車數不變。
- 改前改後同模式、同鏡位、同天候；桌面 1440×900、手機 390×844 原尺寸。手機 FPS／記憶體／實機穿模一律寫「未測」。
- 不過：只 `git restore` 自己改的檔（不用 `git checkout .`），log 記原因。已上線的問題用 `git revert <commit>`。

## 交接與通知
- GPT 只複核；Claude 在 GPT_REVIEW.md 對應 ID 回覆採用與否。只採信 repo 內這份檔。
- 靜默：日常不推播。只在四島全部驗收完成，或需要 Paul 本人處理的持續阻礙（連 3 晚測試失敗、GitHub 權限失效）時才通知。
