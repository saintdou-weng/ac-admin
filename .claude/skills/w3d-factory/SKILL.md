---
name: w3d-factory
description: 世界鐵道（apps/world）精修第一島時，要做西港工廠、碼頭、人員、物流、生產機台連動才讀。由 world-railway-3d 指定時載入；不用於產能報表或其他平台。
---
# w3d-factory：西港工廠與物流連動參考

來源：AirsupHQ/factory-skill（MIT，commit 9fde7554e6a30e77ea1008dec08f2ba8d8d37f27，2026-11-30 審過）。只留 `UPSTREAM_SKILL.md`（原 SKILL.md 本文）、`references/`（des、kit、look、process）、`runtime/`（des.js 離散事件模擬、world.js 廠房／人員／堆高機、look.js 移軸光感、kit.js、app.js、hud.css）、`LICENSE`。vendor 的 three.bundle 與範例沒收錄。

## 在世界鐵道裡怎麼用（優先於原文）
- 只在第 4 期（第一島）用；之前的期別不要讀。
- 不做產能預測頁、不顯示假的實績數字。世界鐵道裡的工廠是「看起來像真的在運作」：裁剪→車縫→檢驗→整燙→包裝→成品倉→貨櫃車→碼頭，人員與物料依固定節拍循環（固定亂數種子，可重現）。要顯示數字就標「示意」。
- 公司實際資料（人數、SMV、產量、員工姓名）一律不放進公開 repo。
- 廠房剖面照 PLAYBOOK：單棟、真剖面（牆厚、樓板、柱梁、樓梯），沿用 world-building-kit-v70，不剖整片廠區。
- 人員、堆高機、貨櫃車用 InstancedMesh 或少量群組；遠景只留靜態簡模，近景才跑動畫。不改既有步行網與人車數（PLAYBOOK 不碰清單）。
