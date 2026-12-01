---
name: w3d-teardown
description: 世界鐵道（apps/world）精修時，要做「單一機械設備」的局部剖面、透明外殼透視、可復原拆解（例：火車轉向架、纜車站驅動輪、縫紉機）才讀。由 world-railway-3d 指定時載入；建築剖面不用它。
---
# w3d-teardown：單一設備的剖面與拆解參考

來源：elvarofficial/teardown（MIT，commit a91262ac1109051e014662d42ecb0b7bc1f113b1，2026-11-30 審過）。只留 `UPSTREAM_SKILL.md`（原 SKILL.md 本文）、`sims/kit/*.js`（runtime、相機導覽、HUD、shader 預熱）、`sims/examples/`（V8 曲柄滑塊 kin.js、Cessna 齒條齒輪 gear.js、Jansen 連桿 jansen.js）、`LICENSE`。音效、影片擷取、esbuild 建置都沒收錄，也不要用。

## 在世界鐵道裡怎麼用（優先於原文）
- 對象只限「一台設備」：不剖山、不剖景區、不剖整座大型地標；建築剖面照 PLAYBOOK（公館、西港工廠標準，用 world-building-kit-v70）。
- 三種看法擇一：拿掉外殼一面（局部剖切，切面要有實心封面，不露空殼）、外殼變半透明（opacity .25～.35、depthWrite false）、沿組裝軸分開（explode），都要能一鍵復原，離開參觀就回原狀。
- 數學與畫面分開：一個輸入（曲柄角、行程、纜索位置）推出所有零件姿態；手算抽查一個值寫進 log。
- 原文的陷阱清單（見 UPSTREAM_SKILL.md 最後）在本專案一樣會中：切面 GTAO、ShadowMaterial polygonOffset、smoothstep 參數順序、NaN 造成黑畫面。
- 遠景不載入拆解用的細部；只有點進該設備才建立（lazy build），手機預設不開陰影後處理。
