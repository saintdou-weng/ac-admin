---
name: w3d-machine
description: 世界鐵道（apps/world）精修時，要做車輪、齒輪、纜車、電梯、吊機、遊樂設施等機械「近看運轉」才讀。由 world-railway-3d 指定時載入；不要為了一般任務或其他平台載入。
---
# w3d-machine：世界鐵道的機械運轉參考

來源：AirsupHQ/machine-skill（MIT，commit e0bd066ac5beaf48512935de2fc0f0e55636853a，2026-11-30 審過）。本資料夾只留技術參考：`UPSTREAM_SKILL.md`（原 SKILL.md 本文）、`references/solvers.md`、`kit/lab-kit.js`、`LICENSE`。影片、範例頁、錄影腳本、配樂都沒收錄，也不要用。

## 在世界鐵道裡怎麼用（優先於原文）
- 不另做獨立頁、不拍影片、不配樂。只在 island*.html 既有區塊裡改，沿用頁內的 THREE（不要 import three@0.170、不要載 polyhaven HDRI）。
- 拿原文的「做法」不拿「套件」：`GEO.gear`（齒數×模數、嚙合中心距 (z1+z2)·m/2、反向轉速比、錯半齒）、`GEO.lathe` 封閉輪廓、`GEO.bolts`、材質分金屬／烤漆／橡膠，需要時把幾十行小函式改寫進目標區塊。
- 一個輸入驅動全部：例如纜車用「車廂位置 s」推出纜索輪轉角 θ = s / r_輪；摩天輪用角度；吊機用吊臂角＋鋼索長。數字、動畫都從同一函式來。
- 遠景不加：只有相機距離 < 約 40 單位（或進入參觀模式）才顯示細部群組與機械動畫，離開就隱藏、停算（LOD）。重複件用 InstancedMesh 或合併。
- 不浮空、不穿模：軸要在軸承座上、輪要壓在軌／索上、支柱落地。用截圖近看接點驗收。
- 預算照 PLAYBOOK：單步三角形 ≤ 3%、檔案 ≤ 120 KB。
