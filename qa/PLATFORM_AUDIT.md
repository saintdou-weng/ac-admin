# 全平台檢查（Paul 2026-11-27 19:00 要求）

標準：介面、卡片、連接、圖表、數據、顏色、滑動、編號、照片、匯入匯出、上傳下載、資料齊全、直覺易懂、跨平台連接、
新增／刪除／編輯／儲存／列印、報告與摘要（Paul 的格式）核可後發出無誤、核可生效程序、計算精確、排程自動、
字跟底色／卡片要清楚、帶 3D 微浮現感。不刪功能，不放資料到 repo。

## 第 1 層（2026-11-27 完成）：每頁首屏自動檢查
工具：`qa/platform_audit.py`（Playwright；/tmp/pages.json 放頁面清單；本機 http.server 開在 repo 上一層）。
範圍 114 頁：ac-admin 3、ac-audit 21、ac-ga-exp 10、ac-gas-sec 9、ac-gascheck 8、ac-hra-pay 13、ac-hra-portal 14、
psjerp 3、psjgas 2、psjhr 2、vrt-prod 26、vrt-acc-flow-cost 3。桌面 1366＋手機 390。
- JS 錯誤：0 頁。
- 字不清楚（對比不足）：桌面 1019 處／31 頁 → 21 處／1 頁（ac-ga-exp/damage 圖表 10px 標籤，差一點）。
  做法：`shared/legible.js`，由 swipe-tabs.js 與 vrt-prod/vrt-theme-v1.js 自動載入；沒載共用檔的 9 頁直接加 script。
  PSJGAS 有 CSP，已把 legible.js 加進 script-src 白名單。
- 卡片微浮：沒陰影的卡片自動加淡陰影（.lg3d），可點的滑過浮 1px。
- 手機橫向溢出：6 頁 → 0（VRT_DCC_v2、VRT_Factory_Rules_v2〔目錄改抽屜〕、ac_audit_core、audit_hub_main、psjgas/legacy、factory-map）。
- 按了沒反應的按鈕：ac_hra_complete_v2（測／別名 4 顆）、ac_hra_contract_v2（🔌 測試連線）→ 已補功能。

## 還沒做（下一層，依序）
- [ ] 第 2 層：單頁應用裡面的每個分頁／彈窗逐一點開跑同樣檢查。拆成「平台 × 層」，一晚一個：
  - [x] PSJHR（2026-11-27 晚，見下方「第 2 層紀錄」）
  - [ ] PSJERP
  - [ ] PSJGAS
  - [ ] Admin OS（ac-admin）
  - [ ] HRA Portal（ac-hra-portal，14 頁）
  - [ ] HRA-PAY（ac-hra-pay，13 頁）
  - [ ] AC Audit（ac-audit，21 頁）
  - [ ] AC Security（ac-gas-sec，9 頁）
  - [ ] GASCheck（ac-gascheck，8 頁）
  - [ ] GA-EXP（ac-ga-exp，10 頁）
- [ ] 第 3 層：每個 KPI 卡、圖表、表格列點得開、有資料；編號、照片有出現；跨平台連結（員工→PSJHR、機台→機修）。
- [ ] 第 4 層：匯入（Excel/PDF/照片）、匯出、列印、新增／編輯／刪除／儲存 每頁各跑一次（用測試資料，不寫雲端）。
- [ ] 第 5 層：計算核對（薪資、OT、年資、效率、費用合計）拿原始報表抽樣比對。
- [ ] 第 6 層：報告與摘要（Telegram／週報／月報）格式照 3 個 skill；核可→生效→發送流程每個模組走一次。
- [ ] 第 7 層：排程巡檢（每個排程最近一次有沒有成功、有沒有產出）。
- [ ] <10px 的小字（audit_hub_main 345 處、gascheck cleaning／dormitory、ga-exp index）要不要放大——會動版面，先列著。
- [ ] vrt-prod/portal_v2.html 還是 8 個入口，沒有新的「🧰 器具工具」。
- [ ] PSJHR 補測（第 2 層沒測到的）：quiz.html 要輸入工號才進得去，只測到語言鍵；嵌入的 10 個外部分頁（#x-hra-*、#x-pay-*、#x-adm-labor、#x-aud-*）是 iframe，內容留給各自平台那一晚；考勤（att）要真的匯入檔才有資料；每頁超過 90 個可點項目的後段（員工表後面的列）沒點完；不在選單上的分頁 #attexc、#delok、#annual-hist、#sen-hist 沒走。
- [ ] PSJHR：沒輸入同步密碼時頁面仍會嘗試連 script.google.com（測試中全數攔下，每輪 GET 很多、POST 約 70–90 次）——第 6 層時確認沒密碼是否該先不送。

## 第 2 層紀錄
工具：`qa/layer2_walk.py <config.json> <out.json>`（Playwright；每個 hash 分頁 × 桌面 1366／手機 390，把頁內每個按鈕、分頁、表格列、彈窗裡的按鈕逐一點開，
每一步量 JS 錯誤、字對比（先等 legible.js 跑完）、橫向溢出、彈窗超出畫面、按了有沒有反應〔點前點後 DOM 指紋＋下載／列印／開新頁／對話框／hash〕）。
所有外部連線一律攔掉（含 script.google.com），資料只在測試瀏覽器裡。設定檔範例：`qa/layer2_psjhr.json`（內含 30 個虛構員工「測試員工01…」的本機測試資料，不是公司資料）。
2 核心的機器跑完 PSJHR 一輪約 45 分鐘。

### PSJHR（2026-11-27 晚）
範圍：index.html 選單上 34 個分頁（24 個本頁＋10 個嵌入頁）＋頂列（語言、背景色 20 色、音樂、壁紙、個資遮罩）＋員工抽屜 5 個分頁與其按鈕。
三輪：沒資料 2,196 步、虛構資料 3,351 步＋2,831 步（第二次用較嚴的「沒反應」判定），修正後再驗 1,485 步。
- 查到 1 處、修了 1 處：**員工、薪資設定、職務代碼三頁的「發 Telegram 摘要」按了出錯、沒有任何反應**（這三頁沒有期間指標，程式直接壞掉）。
  → 改成用頁面上同一組 KPI 出摘要：員工＝在職（女／男）、留職停薪、期間新進／離職、平均年資；薪資設定＝人數、月薪／日薪、網頁編輯過（不含金額）；職務代碼＝代碼數、費用類別、打卡否。
  驗證：本機用虛構資料開預覽視窗，三頁都出摘要、0 錯誤；只開預覽，沒有送出。已 push（psjhr f33e64d）。
- JS 錯誤：修正後 0。手機 390 橫向溢出：0。彈窗／抽屜超出畫面：0。onclick 找不到函式：0。破圖：0。
- 字對比：穩定狀態 0 處。剛換頁／剛換背景色的 0.4 秒內有些灰字還沒被 legible.js 加深（之後會自動加深），20 個背景色逐一確認過選單字都有加深。
- 按了沒反應：0（判定出的 149 個都是「已經選中的分頁再按一次」、嵌入頁「⟳ 重新載入」、員工「🖨 列印」〔0.6 秒後才叫出列印，確認有作用〕）。
- 沒重現：桌面總覽輪播按「›」時有一次量到橫向多 18px（動畫中），單獨重測 0。
- 沒測到：見上方「PSJHR 補測」。Claude in Chrome 在排程（雲端）連不上，真實頁面沒有開來看，只做 repo 內與本機部分。

## 2026-11-29 下一階段：各平台一致化（Paul：生產做完再推到其他平台，PSJGAS 也要）
目標：所有平台同一套「卡片＋人員列表＋循環連接」，標示、操作、顯示一致；朝視覺化、直覺化、自動化。
已完成（生產平台 vrt-prod）：
- 員工卡（hub REF.emp）、線別卡分頁（人員／效率／排單／機台／品管／款式／明細）、款式↔BOM↔布料／副料↔PO↔客戶↔款式 循環。
- 點任何一組的「人數」→ 當天出勤人員（psj-links mount；PSJHR 出勤沒有就用 BEST 指紋打卡；日報人數 vs 打卡對照）。
- PSJHR 員工備註 L1,3,5／accessory → 負責線別／區域（品管、機修只排到寫了的組）。
- 照片反相自動校正（legible.js v1.1，所有載入 swipe-tabs／vrt-theme 的頁）。
待推廣（依序）：
1. PSJGAS（總務）：宿舍、清潔、門禁、餐廳、設備 → 人員列表（點人數出名單）、員工卡、區域↔設備↔負責人↔員工 循環。
2. PSJHR：部門／組別卡 → 人數 → 名單 → 員工 → 組別；培訓、技能矩陣（模組 3）接員工卡。
3. HRA Portal／HRA-PAY：出勤、請假、薪資卡連員工卡；人數 KPI → 名單。（不改 Telegram、HRA 核可功能）
4. AC Security／GASCheck／Audit：區域、人員、驗廠項目（公開頁不放客戶稽核內容）。
共用元件：psj-links.js（人員名單 mount）、psj-keynote.js（KPI 大字卡）、legible.js（字色、照片）、swipe-tabs.js。
- 2026-11-29 Paul：所有平台都要有「日／週／月／年」或「月／年」歷史篩選；名單依時間：離職看離職日、產假／留停不列在當期名單。員工分組：PSJHR 組別優先，備註（中英柬：L1,3,5、ខ្សែ ១,៣、accessory、គ្រឿងតុបតែង…）為輔。
- 2026-11-29 完成：共用員工卡 PSJLinks.empCard（psj-links v13，swipe-tabs 自動載入；PSJGAS CSP 已加白名單）、表格工號／姓名自動可點（psjhr、hra-pay、hra-portal 不套，有自己的員工卡）、KPI「保安／清潔／廚房／司機／機修／品管／裁剪／包裝／倉庫 人數」→ 當天名單、生產人員頁日／週／月／年。
- 尚未：各平台自己的段落（PSJLinks.addSection：GASCheck 清潔區域、PSJGAS 宿舍／保安班表、Audit 培訓）；hub 各分段的日週月年；原始 7 模組的 2（樣品）、3（技能矩陣）、4（績效獎金）、5（機修耗材）、7（區域物品編號）。

## 2026-11-29 宿舍：外籍／本地分開＋房間歷史（ac-gascheck 6495e73）
- 在住分兩張表：🏢 外籍宿舍（名單讀 Admin OS 外籍→合約的瀏覽器資料 vrt_employees/vrt_contracts/vrt_terminations，只讀；入職＝第一份合同起日、離職＝解約最後工作日）、🏘️ 當地宿舍（原表，沒房號的從歷史補）。
- 🕘 房間歷史：本地＝已核准搬入／搬出自動配對；外籍＝手動／Excel 匯入，存 state.db().roomHist，同步雲端 tool dormitory_roomhist（後端不支援時只存本機）。🔀 換房：舊房自動在新入住日結束。刪除一次一筆、要確認。
- 待辦：郵件整理的外籍歷史 13 筆在工作區 /home/claude/work/dorm/expat_room_history_from_email.xlsx（不能進 repo），等 Chrome 連上後在宿舍頁「📥 匯入」並觸發同步；之後到真頁確認合約名單與雲端同步。

## 2026-11-29（下午）外籍三處串接
- PSJHR #expat（psjhr 59bea3f）：🌏 外籍幹部。DB.expat 走 SYS 雲端（sheet EXPAT，rep expat）。不含薪資。自動帶 Admin OS 合約（不帶 salary）、HRA Portal 簽證到期、GASCheck 房號。照片壓縮進紀錄。刪人／刪照片一次一個要確認。
- Admin OS 外籍相關 →「👤 完整檔案（只我看）」 apps/admin/expat_full.html（088ac0b）：同網域只讀各模組瀏覽器資料；本頁不存不傳。
- 宿舍：搬出欄可填「?」＝已搬出日期待查（85155c1）。
- 外籍住房歷史資料只在工作區 /home/claude/work/dorm/（不進 repo）。待 Chrome 連上：宿舍頁匯入→雲端同步；PSJHR #expat 帶入合約並上傳；三處真頁截圖給 Paul。

## 2026-11-29 晚 照片／輔料
- PROD 照片匯入 v1.7（vrt-prod 9dee64c）：PDF 有照片頁用 3.5 倍畫（ACCESSORY_PHOTO_2.pdf 85 張全切出、約 390px，原圖約 360px）；Excel 照片蓋到編號欄不再漏編號（B SHOP 機台表 325 台全對到編號＋照片，原圖只有約 270×138）。存檔大圖 1600／0.84、小圖 320／0.74。
- 輔料（Hub 布料 → 輔料）改成大類卡片（線、拉鍊、鈕扣扣件、標籤、織帶鬆緊羅紋、襯棉、包裝、其他）＋卡片內小分類。
- 待 Chrome：在 PROD 把 ACCESSORY_PHOTO_2.pdf（85 筆 DLBC 標籤）與機台表重新匯入／補匯，對照雲端已有張數（之前說只進 117 張的那份要一起查）。檔案在工作區 /home/claude/work/acc/。
- 全平台巡檢：建議改排程每 4 天 1 個模組（清單見對話），排程建立被權限擋下，等 Paul 同意再建。

## 2026-11-29 照片標準推到各平台
- 共用元件（vrt-prod 為正本，各平台複製一份）：`vrt-photo-std-v1.js`（主照片／以前的標準照／類別標籤／一次刪一張／ZIP 匯出）、`vrt-mail-parse-v1.js`（.msg/.eml）、`vrt-photo-import-v1.js` v1.9.1、`vrt-photo-chart-v1.js`（= ac-gas-sec/shared/sec-photo-chart.js，沒有 SEC 也能用 → `VRTPhotoChart`）。
- 資料欄位只「加」：`photos`（第一張＝主照片）、`photoHist`、`photoStage`；舊程式照常讀 `photos`。
- 已接：SEC 消防、CCTV（詳細卡「🖼 照片管理」＋頁首「匯入照片／匯出照片 ZIP」）；SEC 保全人員只升級匯入格式（大頭照仍是換新）；GASCheck 資產（1 張主照片＋以前的標準照，元件按了才載入）；GA-EXP 工務設備／工具／水電登記簿（3 張）；PROD 機台／布／瑕疵原本就有（v4.63）。
- 單張 JPG 匯入用檔名當編號；匯出的「編號_2」「編號_old1」再匯回會回到原位置。
- 未在真頁面／雲端測過：照片歷史跟著雲端同步的大小（舊主照片多半已是 Drive 連結）；Chrome 未連線。
- 還沒接：PSJHR 員工照、HRA Portal、Audit 的照片欄。

## 2026-11-29 晚：消防／資產／PROD 補強
- SEC 消防：巡檢照片不再覆蓋標準照（只進每月紀錄 HIST.items[].photos）；巡檢頁加類別小卡篩選；月檢表問句被當設備匯入的，載入時自動改成正式編號（EX01…）＋中文名，原句留備註（_recordKey 不變）；水帶圖示 🌀。
- row-keynote v49：重點卡圖示用每筆自己的類別圖示。
- GASCheck 資產：`photoRef` 同款沿用照片（照片分頁打編號，或一鍵給同名稱同型號沿用）。自製無編號品：一筆＋數量。
- PROD：款式卡併入裁剪嘜架（cutting 近 12 個月）；portal 加 9 器具工具；PSJERP 選單加 p-tools；裁剪計劃分頁改名「裁剪嘜架」。
- 未在真頁面測：雲端資料（真實問句筆數、真實款號 6137R 是否在裁剪雲端資料）。

## 2026-11-29 深夜：設備基準＋BOM 對照成本
- GA-EXP 設備／水電：`cfg.base`（facility.html）＋ ga-register `applyBase()`：雲端讀得到才補一次、固定 id、刪了不回來；照片先放工廠數位地圖的圖（psjgas/factory-map-assets）。
- PROD 器具工具：`vrt-tools-base-v1.js`（29 筆：裁剪桌 10、輔助桌、車縫 1–10 線桌椅籃、樣本組、第 11 線、組別看板、棧板 3 種＝2024-11 包裝成品部盤點表）；`refImg` 當縮圖，拍實物照就換。
- 公開 repo 不放人名；數量只放圖面估算與盤點表總數。
- 款式 → 📊 BOM 對照成本（vrt_bom_cost_v1.html，讀 hub 的 VRT_REF.style ＋同裝置 PSJERP IDB：price、orders、ACC）。PSJERP 沒 ACC 時用 2026/1–10 費率 $0.0239／$0.0153 每分。
- 未測：真實 BOM／PSJERP 資料、真雲端補基準。

## 2026-11-29 23:10 廚房／資產／鑰匙
- 公開 repo 不放工廠資料：資產、鑰匙清單做成匯入檔，放在 Paul 的 Google Drive 根目錄：「VRT_資產_2025固定資產清冊帶入_AOA101-309.xlsx」（209 筆，含廚房 38、清潔工具 28）、「VRT_鑰匙清單_舊清冊帶入.xlsx」（74 把）。Chrome 連上後用各頁的「匯入」帶進去（已用頁面自己的匯入程式測過：209／74 筆）。
- 鑰匙頁：部門前面加圖示＋大類（管理部／生產部／宿舍）。
- 器具工具：加 2025 清冊各區棧板（VRTPP）。
- 找過沒找到：獨立的廚房設備清單、清潔用品清單（清冊裡的廚房／清潔項目已併進資產匯入檔）。

## 2026-11-29 晚：設備／器具圖片破圖、照片、語言
- 破圖原因：工廠數位地圖的 repo 叫 `PSJGAS`（大寫），網址寫成 `/psjgas/` → 404。改法：從地圖裁出 13 張項目圖放 `ac-ga-exp/img/fm/`、`vrt-prod/img/fm/`（腳本邏輯：preview 寬 1000 的座標裁切），原圖網址存 `refSheet`（大寫路徑）。
- GA-EXP `ga-register.js`：`fixPhotos()` 雲端讀到後把舊網址換新（只換網址不刪照片）；`NM()/TR()` 名稱自動翻譯（`FAC_I18N.terms`）；新增「部門 dept」欄；清單地點／部門／負責人可點開清單；縮圖破掉顯示類別圖示。
- GA-EXP `ga-usage.js`：司機車輛／叉車／發電機編輯加照片（新照變主照片、舊的進 photoHist、刪除一次一張要確認），清單有縮圖。
- PROD `vrt-tools-base-v1.js` v1.2：`fix()` 換舊 refImg、補 name_en/name_km；頁面名稱與單位隨語言換，卡片加保管人、規格、日期。
- 未在真頁面測：要 Chrome 連上後打開 facility.html（水電、設備）和器具工具確認雲端資料已換圖。棧板 9 項沒有地圖圖，要現場拍。

## 2026-11-29 深夜：BOM＋成本重做、上方縮小
- `vrt_bom_cost_v1.html` v1.1：PSJERP 10/28 起 BOM／單價／採購存在 `db_real_v5#bom`、`#price`、`#purchase`（舊版只讀 `db_real_v5` → BOM 空、料價空 → 毛利 80%）。現在 BOM 用 ERP W_COD550（款號 → 最近一張有 BOM 的訂單，期間內優先），單價 ERP→PO，單位換算（YD/M/PC/DZ/GRS/KG/LB）。成本＝主料＋副料＋工資（SMV÷效率×lpm）＋製費（50% 或 ACC）＋運費＋關稅（DDP）＋其他 0.02。價格條件存 localStorage `vrt_bc_terms`，預設 WPL DDP 運費 0.18、額外關稅 10%、基本稅 0（待 HTS）。⚠️：料費<售價 15%、毛利>45%、缺單價、單位不符、缺 SMV。
- 生產平台款式分頁：`bomcost` 標「BOM＋成本（日週月年）」放前面，舊 BOM 頁改名「✏️ BOM 匯入／編輯」（id 仍 bom）。
- 器具工具、鑰匙頁上方縮小。棧板圖用 map-012（木）、map-021（塑膠＋紙箱）。叉車、公司車、發電機在工廠數位地圖裡沒有圖。
- 鑰匙／資產仍待 Chrome 匯入（已排 11/30 08:20 提醒）。

## 2026-11-30：瀏覽器空間（localStorage 滿）
- 原因：saintdou-weng.github.io 所有平台共用一份 localStorage（約 5M 字元≈10MB）；IndexedDB 在 Paul 筆電配額約 11GB、已用約 947MB、已設 persisted。生產平台本來就 IndexedDB-first，所以沒滿過。
- 採購中心 `shared/ga-proc-cloud.js` v3.9.27：本機暫存改 IndexedDB（ga_proc_local），舊 `ga_proc_state_v3921_*` 搬過去後才清（兩把鍵是不同登入者的暫存，不是重複）。
- 新共用 `ac-admin/shared/ls-guard.js`（swipe-tabs、vrt-theme 載入）：backup／_before_／conflict_backup 類鍵搬進 IndexedDB `vrt_ls_vault`（getItem 照樣讀得到）；setItem 遇 quota 自動搬再重存。11/30 實測搬 8 把（含 ehs_backup_20261120，保留未刪），localStorage 9.4→8.2MB。
- 之後：大的模組快取（VRT_LAW_OS_OFFLINE_V2 648K、vrt_emps 367K、pptg_item 332K、ac_hra_calendar_changes 298K、vrt_receive_data 282K、vrt_dashConts 260K）改到 IndexedDB 時，比照採購的做法搬家。

## 2026-12-01 交接
- 採購中心 procurement.html：庫存欄改「本月實收」（照逐筆收貨日期累計，分批收會落在各自月份）；PO 已核可的「訂／待收」只當參考顯示；新增「實盤」欄（存在 state.invCounts，有實盤就當期末並帶到下月期初，後續月份按儲存一起存）。PO 參考需登入才看得到，未在登入狀態實測。
- GASCheck 清潔頁：設備／耗材清冊按鈕改成本頁展開（卡片／列表、搜尋），資料讀本機 vrt_a7／vrt_photos。
- HRA-PAY shutdown：歷史停工掃描排除「全廠都沒打卡」的日子（資料缺）；停工名單各部門的停工數可點 → sdxSec 依組別對 PSJHR empdet.group 列名冊＋打卡工時判定。
- vrt-prod：vrt-people-v1.js v1.8.1 新增 effPerson()；Hub 員工卡加「📊 歷史效率」（每天＋每月，30/90/365 天）；人員頁加月表與「近 12 個月」。QC／機修要在「負責工作／線別」勾線，才會用那幾組平均。

## 2026-12-01 晚（第二輪）
- del-guard v2.2（7 份同步）：要刪的那筆跟同清單另一筆內容相同（不看編號／時間）→ 直接刪；Paul 本人裝置（dg_who=Paul 或 dg_owner=1，PSJHR #delok 按核可或「這台是我的裝置」會標記）→ 直接刪；舊申請開頁 12 秒後自動清：重複的重送刪除、Paul 裝置上非重複的拿掉申請（資料保留）、同一筆重複申請合併。各平台 core/gate 的 ?v= 已改 20261201dg。
- SEC sec-period-table.js：月／年列點下去開三層抽屜（圖表＋明細 → 頁面 list.open → 再往下）；消防頁已接上（月 → 巡檢批次（同日同人合併）→ 每台結果 → 設備歷史），設備清單改回自己的卡片（有歷史分頁）。其他 SEC 頁目前第二層是自動欄位列表，還沒有第三層。
- 採購中心：下單卡片／清單／庫存用共用標準照（GA.SharedPhoto）；顯示 GASCheck Asset 同名數量（🏷），沒照片用資產照片。GASCheck 清潔頁的清冊卡片顯示採購收發、沒照片用採購標準照。
- vrt-people v1.9.0：效率可看 2020 起；每天自動讀報告裡「誰負責哪組」(qc/sewing 列裡的 inspector/emp/mechanic… 欄位＋線別)；新增「🚛 上下櫃」分頁（kind:'cont'），員工卡顯示他做的櫃。
- 停工歷史掃描：每年統計、損失工時、每人停工天數（Excel 多兩張表）。注意：名冊裡已離職但仍在考勤檔的人會被算成停工，待查。
- 未做：GA-EXP 運輸 → GASCheck／SEC 通勤搬移、etc 搬移、通勤月年顯示；月年三層標準推到 HRA／GA-EXP／GASCheck／PSJGA／PSJHR／Audit。

## 2026-12-01 晚（第三輪）
- del-guard v2.3：清單「🧹 重複的刪、其餘保留」任何裝置都有效；這頁找不到的資料會到同網域 IDB（ac_gascheck_data_v1、ac_sec_data_v1、ga_proc_local）找；重複→重送刪除，不是重複／資料已不在→拿掉申請（資料保留）。core/gate ?v=20261201dg3。
- 消防：開頁自動合併重複巡檢（同日同人、同批重複項目），舊匯入只有總數的完全相同才刪；種子匯入改看 importKeys 不再重建。筆電實測 51→19 筆，EL12 的 05-29 只剩一筆。
- 通勤：車輛派遣、出入閘、遲到加月／年總表＋抽屜（月 → 明細 → 同車牌／同工號全部歷史）；交通車月表恢復。資料裡有 2017-08 的 42 筆出入閘（日期可能打錯）。
- PO 預覽／核可：跟上月比（品項、數量、金額＝有單價才算、平均每天、新增／變多／變少／沒買），每列 ▲▼🆕；單位視窗可填單價（itemSettings.price）。上月資料來源：已核可 PO（要登入才讀得到）→ 否則上月收貨。
- 上下櫃：Hub「成品與出貨」多一個分頁、vrt_people_v1.html?view=cont；範本 vrt-prod/templates/VRT_Container_Loading_Template_EN_KM.xlsx；匯入會找標題列、跳過範例列，收 20/40 呎、人數、工號、時間、箱數。
- PSJERP／PSJHR：左側選單、調色盤加遮罩、✕、Esc、左滑關閉。
- 未做：PSJERP 異常報告、布料收發分頁的月年＋卡片細節；手機分頁字重疊（要 Paul 指出是哪一頁）。

## 2026-12-01 深夜（第四輪）
- del-guard v2.4：清單按「重複的刪、其餘保留」→ 申請全部立刻拿掉，重複的刪除在背景送；開頁 15 秒自動清重複／資料已不在的。XDB 加 psjhr。清單標題顯示 v2.4 方便確認版本。
- SEC 抽屜可連續下滑（drillSeq）：消防月份 → 巡檢一筆接一筆、設備歷史一台接一台。sec-period-table ?v=20261201c。
- 上下櫃獨立頁 vrt-prod/vrt_containers_v1.html（Hub 成品與出貨分頁指到這）：名單＝倉庫／船務／出貨／包裝組別自動＋手動加／拿掉（kind:'contStaff'）；月份卡 → 每天 → 每櫃人員；點人看他的櫃。人員頁的上下櫃分頁拿掉（?view=cont 轉到新頁）。
- 宿舍：沒有 Admin OS 合約時讀 PSJHR 外籍幹部（expat 表，含 room / roomHist）；月／年有 12 個月卡片。但 PSJHR 外籍表目前是空的，房間歷史雲端工具 dormitory_roomhist 後端不認得（Missing/unknown smart tool）→ 只存本機。要 Paul 在 PSJHR「外籍幹部」新增 3 人（我用程式新增被系統擋下）。

## 2026-12-02 凌晨（第五輪）
- 「85 個刪除」一直出現的原因：dg_req_v2 存在同網域 localStorage（所有平台共用），還開著的舊分頁（舊版 del-guard 在記憶體裡）一存檔就把清單寫回來；PSJERP 外殼分頁沒重新整理一直跑舊版。v2.5：拿掉的記在 dg_req_drop_v1、跨分頁 storage 事件同步、2026-12-02 以前的舊申請全部拿掉（資料保留）。舊分頁要重新整理一次才會換新版。
- 智慧匯入：交給頁面但沒按「確認存入」的不再算已匯入（ledger 'handed' 可再匯）；車縫／裁剪／裁剪計劃／PO 交期解析後沒紅色差異就自動按確認存入；頁面確認後 markDone。11/28、11/30 的車縫檔要重新丟一次。未用真檔實測。
- 機修零件頁多「👷 機修人員」：PSJHR 機修組別自動帶入（kind:'mechStaff' 可加／拿掉）；負責組別 assignOf 自動判斷（目前資料判斷不出，顯示提示）；效率＝負責組平均（沒有就全廠平均）；換零件／換針＝負責組的近 30 天。
- localStorage 筆電用到 4.09MB（上限約 5MB）。最大：VRT_LAW_OS_OFFLINE_V2 648K、vrt_emps 367K、pptg_item_1787555680331 332K、ac_hra_calendar_changes 298K、vrt_receive_data 282K、shoeos_v1_data 261K、vrt_dashConts 260K、ac_hra_calendar_db 143K、cambodia_hols 137K、hrpay_empflow_v1 126K。跨平台共用的鍵不能單邊壓縮（沒載入解壓的頁會壞），要逐模組改 IDB（先讀 IDB 再開畫面）。
- 還沒做：第 8 項（GA-EXP 運輸／etc 移到通勤）、第 9 項（月年三層推到 HRA／GA-EXP／GASCheck／PSJGA／PSJHR／Audit）、上面 localStorage 逐模組搬 IDB。

## 2026-12-02 00:30–01:20（接續）
- localStorage → IndexedDB：用既有 ac-storage.js 盾牌（data-offload）搬了前 7 大：
  HRA 12 頁加 vrt_dashConts, ac_hra_calendar_changes, vrt_emps（請假頁新掛盾牌、腳本改 text/x-ac-after-storage）；
  GA-EXP receiving 掛盾牌 vrt_receive_data，ga-item-master / ga-photo-chart 改讀 IDB(ac_ls_offload) 備份；
  ACC Flow law/global、ai-ppt-generator(pptg_item_*)、biz/shoe 掛盾牌。筆電實測 4.10M → 1.66M 字元，頁面正常。
  下一批（跨平台讀者，要一起改才可搬）：ac_hra_calendar_db（SEC/GASCheck ac-holidays.js 也讀）、cambodia_hols（HRA-PAY shutdown）、hrpay_empflow_v1、ac_hra_maternity_clinic_v1（GA smart-sync 也讀）。
- 第 8 項：SEC 通勤頁加「🛣 行車紀錄」「💳 ETC 通行費」分頁（iframe 嵌 GA-EXP transportation/etc ?embed=1，同一份資料）；?tab=trip|etc 可直接開；
  GA-EXP 首頁卡片與 PSJGA 選單改指到通勤頁；通勤分頁列改一行可滑。
- 第 9 項：ac-admin/shared/period-drill.js v1.0，由 swipe-tabs.js 自動載入到所有平台：任何有日期欄的表格上方出現「📅 月／年明細」→ 年＋月份卡＋圖 → 每天（往下滑接前一個月）→ 那天每筆 → 單筆 → 「↗ 開原本的」。只讀畫面表格。關閉 ?pd=off / data-nopd。
  GA-EXP 收發記錄實測四層都通。其他平台要等 swipe-tabs 快取更新（約 10 分鐘）才會出現，未逐頁點過。

## 2026-12-02 04:30–05:30
- 人員效率頁：上方部門選單（車縫／倉庫／機修／品管／包裝／裁剪），一次只看一個部門；Supervisor、Service on line、Training line 算車縫；包裝獨立；其他部門先不列。標題列讓出右上角平台徽章位置。
- 行車紀錄／ETC 嵌在通勤頁時：隱藏標題、按鈕縮小、三格 KPI 一排。ETC 用車人排名：去掉 Mr/Mrs/Lok 等稱謂、空白分開多人、Big boss→Boss（姓名不寫進程式）。
- SEC sec-compact.js：有詳細卡的表格一律 data-keynote=off（CCTV 卡被通用「重點 Key」卡蓋住，看不到每日紀錄）。
- 保安出勤：月別總表原本全是「—」（日期只用日數）已修；點月份可看明細；人員卡改成像 PSJHR（照片、資料、當月重點、月曆、每月歷史，◀▶ 換人）。
- 品管：psj-links v17 品管頁沒指定負責組時先列全部在班品管；每日報告各組卡片點了開這組品管人員（PSJHR 出勤）。
- 未做：「月／年很多頁面還是列每天」要逐頁改成月份卡（下一輪）。

## 2026-12-02 下午 · 機修零件（vrt-prod）
- 照片「反光」真正原因：深色主題 vrt-theme 把整頁反相（html.vrt-inv），JS 用 `background:url(data:…)` 設的照片沒被反回來 → 臉變白。vrt-theme-v1.js 與 vrt-platform-v40.js 4.60.6 已把 data-image／[data-mph]／[data-ph] 照片反回來（31 頁版本號已更新）。
- 機修人員卡：有負責組別（日報 Tech ID＋組別自動帶入）→ 顯示今年平均效率、今年該組換零件／換針全算在該機修；沒分組的灰字「全廠參考」。職稱英文轉中文（mechZh）。
- 採購記錄 vrt-parts-period-v1.js v1.3：年＝每月卡＋每月品項合併表；英文品名逐字翻中文（保留型號碼），翻不完才留原文；日週月年按鈕去掉 D/W/M/Y 字母；日週月年分析頁類別也翻中文。
- VRTPeople 2.0.5：出勤檔按工號索引一次，機修頁重算 14 秒→4 秒；第一次開仍約 35 秒（要讀全年產量＋出勤），待改成先出卡片再補效率。

## 2026-12-02 15:30 · 柴油進油＋機修零件月年
- GA-EXP fuel.html 新分頁「⛽ 發電機進油」：shared/ga-diesel-refill.js v1.0。讀「發電機加油匯總表」Excel（每年一塊、多張表合併，同日同升數不重複），Excel 內照片放到檔案裡最新那次進油；存 PROFILES_DB key fuel:genRefill，照片走 recvItemAttachment。主匯入區直接丟檔也會自動分流到這裡。已匯入 2018–2026 共 56 次、2026-12-02 那次 6 張照片。
- GA 共用 ga.css 3.9.36：分頁一律不准被擠窄（手機柴油頁分頁字疊在一起）。手機上未實測。
- 機修零件真正 bug：vrt-maintenance-v39.js 的 filteredTxns 選年／選月固定用「今年／本月」，選別的月份就空白 → 4.45.5 改成照選到的期間。vrt-parts-period-v1.js 1.7：月＝上面一年 12 個月卡＋每天卡＋品項合計；點卡留在採購記錄；各分頁單位／簡體轉中文（有節流防循環）。

## 2026-12-02 16:30 · QC 人員
- Final QC 報表每組 row2「QC ID : 5981 & 6033」→ vrt-import-core-v40.js 4.19.1 存成 record.inspector；VRTPeople H.who 自動讀（key 名 inspector）。
- vrt-qc-staff-v1.js：QC 頁新分頁「👷 QC 人員」；匯入時每個工號用最新報告的組別存成今年負責組（kind mechLines、role qc、id QL_<pid>_auto<yr>，手動的優先）。11/30 報告已匯入，20 位品管已分組（L1–L11）。
- 定義：QC 主要效率＝負責組車縫效率（依天數平均）；負責組瑕疵率只並列當看板、不排名（等客戶驗貨退貨資料再加漏抓率）。VRTPeople 2.0.6：品管當天報告有寫就用當天組別優先。
- psj-links 19：組別點進去品管只列負責這組的人（實測 L11 只剩 1522、1945）。
- QC 頁很慢：存檔約 1–2 分鐘、HR 讀取約 20 秒；Paul 那份 Excel 的圖形 XML 每張 28MB，但解析本身不到 1 秒。

## 2026-12-02 17:40 · PSJHR 同步、QC 卡、大組長
- PSJHR「同步失敗：不認得的資料集 EXPAT」：雲端後端不認得 EXPAT 表 → 外籍幹部改跟 EDITS 一起上傳（ds='__expat'），已實測同步 ok。
- 外籍卡加「員工號」欄＋「考勤（跟著工廠作息）」：上班日／加班日依 attsum 全廠打卡判斷，只顯示時間區間，不是個人打卡。外籍照片要重新上傳。
- Hub 員工卡：品管顯示負責組瑕疵率（近 30 天，跟全廠比）＋負責組車縫效率；圖表＝每天瑕疵件＋瑕疵率＋列表。負責工作區也讀報告帶入的組別。
- psj-links 20：組別人數最上面加「👑 車間主任・大組長」（headsFor('sew')＋車縫主管）；大組長沒指定負責組時每組都列、標「未指定」。各大組長負責組別待補（資料在雲端，不放程式）。

## 2026-12-02 19:50 · QC 卡模擬效率、保安進出登記
- Hub 員工卡（品管）：個人效率（模擬）＝負責組近 30 天車縫效率＋負責組瑕疵率；還沒分組用全廠模擬。歷史效率加每天瑕疵率圖與明細欄；依據文字不再叫人手動勾組別（改說報告匯入自動帶）。
- QC 每日報告：週／月／全部改每組彙總卡（天數、瑕疵率、品管工號）；選「日」不變。點組卡仍開 PSJHR 出勤名單（已改回，不要換成 hub 組卡）。
- Hub 組卡「人員」：每人一列（工號、職務、近 30 天效率／品管瑕疵率），點開員工卡。
- AC-SEC 新頁 ac_sec_gate_v1.html「🚪 進出登記」（雲端 tool＝gatelog，後端接受新 tool）：大門人員、大門車輛、A／B 廠倉庫人員、叉車；線上／Excel（看表頭自動對欄，進入／離開時間兩欄也行）／拍登記表照片；日週月年；第 1 層種類卡 → 第 2 層人／車 → 第 3 層每一筆。工號自動帶 PSJHR 姓名部門。貨櫃車留在貨櫃出入頁、訪客證／叉車時數留在證件頁，只放連結。已實測頁面與表單打得開，尚無真資料。

## 2026-12-02 PSJERP 主輔料價格追蹤（psj-pricetrack.js v1.4）
- 位置：PSJERP 採購與進貨 → 📈 主輔料價格追蹤（#pricetrack）。資料 W_CPU795（DB.price，懶載入；開頁時若被整包載入蓋掉會自動重讀）。
- 一項＝料號＋尺寸＋單位＋幣別；單位 K 數量×1000、單價÷1000。本期均價＝數量加權；比「期間前最後一次」與去年同期；多付＝(本期−上次)×數量。
- 第1層 主料/輔料卡＋廠商比較；第2層 料號表（搜尋/只看漲降/排序）；第3層 料號歷史（曲線、每年均價、廠商比較、每一筆採購→自編單號/客戶/款式）。
- 漲價通知試算存在 localStorage psjerp_pricenotice（只在該裝置）：廠商關鍵字含「同料號曾跟該廠商買過的」（經大江進的也算）＋料名關鍵字逗號 OR。
- 未測：Excel 匯出（會觸發下載）、手機版面。待辦：通知改存雲端。

## 2026-12-02 晚 各部門人員列表＋PSJHR 生產獎金試算
- vrt-prod/vrt-dept-staff-v1.js（VRTDeptStaff.render(box,'cut'|'iron'|'pack'|'fg'|'sample')）：裁剪頁「👷 裁剪人員」、成品頁「👷 成品人員」、裁剪用布＋裝箱頁「🎁 包裝人員／♨️ 整燙人員」、樣品頁「👷 樣本人員」。裁剪＝裁剪日報效率＋獎金級距；樣本＝樣品記錄 maker 筆數件數（試算）；其他只列人員＋出勤，算法待定。vrt_staff_eff_v1 加整燙、成品、樣本部門（TBD）。
- psjhr/psj-bonus.js（#bonus，NAV g_pay）：規則（單位門檻/金額/級距/第二段、職務倍數、請假扣減）可改存雲端；逐人試算（VRTPeople.effHistory＋PSJHR 打卡；多數人沒打卡的報告日不算工作天）；摘要卡；HRA-PAY 核可狀態（HP_URL approvalStatus module=bonus，唯讀）；實發比對（Excel 工號＋金額／各組手填；PDF/JPG 只本機預覽）；歷史（存過的試算、HRA-PAY hrpay_ot_bonus type=bonus 2020–2025 各組、車縫各線年度達標表）。
- 雲端：EDITS ds='__bonus'，rk=cfg / run:YYYY-MM / act:YYYY-MM / man:YYYY-MM（index.html sysRows+pullSys 已接）。只存工號與金額，不存姓名。
- 核可仍走 HRA-PAY「加班／獎金」既有流程；ot_bonus.html 頁首加「🧮 生產獎金試算」連結。
- 規則：2020.06 辦法；裁剪 2022.09 起只除有布可裁天數（=有裁剪日報的天數）。
- 未測：成品／包裝／整燙人員分頁、部門人員效率頁新部門、實發 Excel 匯入、手機版面。2026 各線月均都未達 45%，所以試算金額 0 是資料本身。

## 2026-12-03 加速＋Admin OS 選單同步＋包裝整燙跟車縫
- 員工卡效率慢的原因（實測）：①hub loadTool 把一個工具全部月份存成一大筆（幾十 MB），idb.get 3 秒逾時→每次整包重抓再存回去，卡住畫面；②VRTPeople 每次都重抓日報桶與雲端目錄（GAS 每次 5–10 秒）、讀 hp_v1（24 MB）；③總覽 iframe（production_v4）大量 IndexedDB 讀取卡 9–22 秒；④legible.js 每次 DOM 變動整頁重算（0.5–3 秒）、照片修正被動畫的 style 變動一直觸發。
- 修正：hub 一桶一筆（tb#工具#桶＋tix# 索引，舊 t# 大筆刪除，只是快取）、雲端目錄 15 分鐘快取（>12 秒用上次）、日報與人員平行讀、#open= 直接開卡時總覽頁等卡片關了才載；VRTPeople 2.1.3：日報桶存 IDB（pb|工具|桶，只留算效率欄位）、目錄快取、組別職稱瘦身快取 12 小時、人員雲端 5 分鐘快取（寫入前 loadCloud(true)）；legible 1.2.0 只算變動區塊。
- 實測同一張卡：開卡 83 秒→3–13 秒；效率 89–140 秒（或開不了）→第二次約 15 秒（不再抓雲端）。
- 包裝、整燙：效率跟車縫走（負責組，沒有用全廠）；PSJHR 獎金規則 v2 自動把舊的「手填」改成跟車縫。
- Admin OS config 2.3.2：ERP 加部門人員效率、器具工具、財務成本 6 頁；HR 加外籍幹部、原始打卡、生產獎金試算、直接間接人工、人資行事曆、遣散費試算、規章／廠規 2027／培訓；GA 加人員車輛出入。PSJGAS 加 sec.gatelog 模組。
- 未做：各平台其他分頁逐一計時（只量了 hub 員工卡）；catalog.js 裡有 Drive 連結（舊的）未動。

## 2026-12-03 大組長多組效率＋動態壁紙
- 管多組（A.lines>1 或組長以上）：VRTPeople.effPerson、vrt_people_v1 ehSeries（人員頁自己一份算法）、effBlock（當天／近 30 天合計＋每組分列）、hub 卡片 KPI 都改成那幾組人數加權合計。實測工號 30：L1,L2,L3 合計 26.5%（L1 32%、L2 36%、L3 12%）。
- 動態壁紙 PSJERP/music.js v2.30（全平台共用調色盤）：🎞️ 無／雪夜／星空／光點／雨夜（自己畫的 canvas 動畫）＋自己的影片（mp4/webm ≤80MB、最多 3 支、IDB vrt_pal 'mv:<id>'＋'mvids'，各平台共用、不上傳）；st.mw/mwv 每平台各記；底色層變透明（wpCss '__mwp'，WPROPS 加 background-color）；切走暫停、減少動態只畫靜止、反相時影片反回來。vrt-theme 版本 4.61.0。
- Paul 給的範例影片是丁丁（版權角色），沒放進任何 repo；他可以自己用「＋ 我的影片」放進自己的裝置。

## 2026-12-08 全平台巡檢輪值開始
- 新檔 `qa/AUDIT_ROTATION.md`：189 個模組總表（PROD 每頁、PSJERP／PSJHR 選單、其他平台每頁），每 4 天巡 1 個。
- 第 1 個：PROD 裁剪排單（vrt-prod 02853fe）：Telegram 先預覽＋日週月年＋語言、年度頁加 ✈、小數限位、狀態標籤跟語言。待修：PVA／分析建議句英文、智慧匯入徽章壓到圖示。

## 2026-12-17 HRA Portal 合約到期結算（Claude）
- 新檔 ac-hra-portal/shared/contract-finish.js（CFIN 1.0），掛在 ac_hra_contract_v2.html 合約頁 #finishPanel（續約面板下）。
- 讀 HR「Finish_Contract_日期.xlsx」：Summary（組別、備註、金額）＋「Finish Contract pay add 5%」每人一塊；照 Excel 公式重算最後薪資＋預告金＋年假（平均月薪÷26×天數）＋5%（月薪合計×5%），跟 Excel 值比對 ±0.01。
- 存在 DASH_CONTS 該員 settlements（kind:'finish'，_k FIN|結算日），半年 5% 結算／KPI 已排除 finish。
- 匯入入口：智慧匯入、合約頁📥匯入、面板📥。摘要／核可語言：中文／English／中英／英柬；核可鍵 CONTEND|工號|結算日，approvalLedger 回寫。
- 實頁測過：12/18 那份 1 人 $230.51 全部一致、雲端已同步。未測：實際送 Telegram 摘要／核可（需本人按）、手機畫面。
- 品管組長分工（546/1653/1747/1793/1497）另一條線已做（vrt-people QC_BASE），Claude 未重複改。
- 12/17 v1.2：合約到期結算改存自己一份（localStorage ac_hra_cfin_rows_v1＋合約雲端 _kind contract_end, CE|工號|結算日），不再寫進合約紀錄 settlements（合約版本流程會把它蓋掉，實際發生過）。合約分頁📥／智慧匯入走 shared/contract-import.js，已加 CFIN 判斷。核可改用 scope 'contract'＋kind 'contract_settlement'（subKind contract_end），每筆帶 calc/verified、stats（本月／今年累計）、檢查人；route review＝群組審查→核可。實際送 GAS 未測（測試時攔截 payload）。

## 2026-12-23 PROD 報告參考學寫法（Claude）
- vrt-prod：Word／信件生產報告（產能效率、排單現況、縮組、停工方案…）智慧匯入自動分到 📘 報告參考（docx 檔名或內文、msg 主旨／附件、無附件的信件內文轉 .txt；日報類排除）。tests/report-ref-route.test.cjs。
- vrt-report-source-archive-v1.js：存全文（段落＋表格列）、analyze（類型／期間／報告日／章節／前言／KPI）、內容相同不重複、同類同期新版取代舊版、文字＋分析雲端同步（smart sync tool 'reportref'，不傳原件）、backfill 舊匯入、styleRefs(type)。
- vrt-report-style-v1.js 1.2.0：新類型 capacityFortnight、loadingConsolidation，9 條新情境、12/17 寫法規則；managementPromptWithRefs 會帶最新範本的標題／前言／章節。PROD_REPORT_STANDARD.md 第五節同步。
- 已匯入：12/17 縮組方案、12/1–15 產能效率報告（雲端 3 份）。
- 未完成：4 份 Excel（排單 12/17 版、客戶統計 20、月出貨 18、年接單 15）上傳時 Chrome 沒回應，未匯入；平台現有 prodplan 12/10、custstats 12/3、monthship (17)，比這批舊，下次直接用智慧匯入補（檔在 Paul 上傳的附件）。
- 12/25 補匯：月出貨 18（3 筆更新，雲端已更新）、排單 7月–1月版（有效 1095、略過 29，雲端已更新，排單變更頁有 1 月 +18,110）、年接單 15（本機來源頁保存）、客戶統計 20（本機已換成 12/17 snapshot 3,616 列，但雲端被「少覆多」保護擋下：雲端多 3 筆 2026-12 舊列；授權以本機為準被自動模式擋，等 Paul 同意）。報告參考 12/09 舊檔已補分析。
- 12/25 客戶統計：頁面自動同步把舊快照（12/3，3,666 列）和新快照（12/17，3,616 列）合併成 5,364 列，已上雲端；總數卡片是 12/17 的正確值，明細可能有約 1,600 組重複（舊的已結案列）。原因：明細 id 是 Excel 列號、同步用聯集。修法＝新檔整份取代雲端（forceBaseline）＋上傳前不拉舊列；兩次被自動模式擋（會刪雲端列），等 Paul 明確同意。
- 12/25 客戶統計已修（Paul 同意）：匯入新檔＝整份取代雲端（forceBaseline，sessionStorage cs_baseline_pending），上傳完成前不拉舊列。雲端已是 12/17 快照 3,616 列（原 5,364 混合列）。

## 2026-12-25 HRA 證書頁：公司證書 5 筆（Claude，已完成，別再建）
- 專利稅、工廠營運證、開業申報、公司註冊證、設廠許可已建檔並上雲端；前 4 筆附 PDF，設廠許可不放附件（含個人證件號碼，Paul 同意）。
- 兩個對話同時建過，最新月快照蓋掉先建的 5 筆；最後保留後建的 5 筆並接上附件，頁面無重複。注意：此頁以最新 monthlySnapshot 為準，兩台同時改，後存的會整批蓋掉先存的。

## 2026-12-26 款式照片與正式 SMV 總表（vrt-prod）
- 款式底下的輔料標籤照 190 張 → 用 `VRTPhotos.photoToAccessory` 移到輔料（D???#### 料號）；新增 121、輔料原本已有 69；款式端只標 retired+movedTo，原圖保留、沒有刪除。
- 款式清單 `styleMasterFresh` 多讀正式 SMV 總表（近 12 個月 Garment／Apron）；只在總表、近期沒做的款標 `masterOnly`，不算進「缺照片」。
- SMV 管理可讀新版「SMV.」分頁（Base／Applied）；檔名含「Garment/Apron … IE Highlight」智慧匯入 → SMV 管理。12/24 版 1,018 款已進雲端。SMV=0 的列不匯入。
- 顏色款沒有自己的照片時，清單縮圖用母款的衣服照。

## 2026-12-26 PROD 自動匯入不漏、不卡（Claude）
- 後台（scripts/prod-inbox-import.mjs）：裁剪計畫、樣品檔可自動寫入（policy `approvedPlans`）；新檔更新、舊檔標被取代、少覆多防護、回讀驗證。解析共用 `shared/cuttingplan-parsers.js`（網頁與後台同一份）。
- 公司電腦：`scripts/collector-maintenance.mjs` 每次匯入前補收檔規則（樣品兩種檔名）、重傳上傳失敗的附件、GitHub 備援由好變壞時私訊 Paul 一次。**下次公司電腦開機（12/28）才第一次實跑，要看結果。**
- 智慧匯入 v1.5.0：各頁確認由 `AUTO_RULES` 代按；分到別頁的檔由 `runAway`（隱藏框架 `?siauto=1`）逐頁存入、排同步並等上傳；有疑問才 `hold` 並寫原因；網路問題 10 分鐘後自動再試（最多 5 次）；超過 3 天的檔不自動存。客戶 PO PDF、ERP 對照、供應商對帳單、照片仍要人核對。
- 修正漏數：排單同組同 PO 同款同日期分列以前只留一列（少 894 件）；裁剪計畫分列相加、分頁日期抄錯改用分頁日、改期的列搬日期不重複。
- 雲端回讀：裁剪計畫 12 月 281 筆 152,093、11 月 337 筆 215,654；排單合計 1,104,966（＝原表扣 Line 12）。
- 未做：GitHub 備援的 Secret 與 GAS 金鑰不一致（Claude 不處理金鑰值）；待匯入清單仍有未開放自動匯入的種類（胚布庫存、換針日報、裝箱日報等）。
- 12/26 更新：Paul 決定停掉 GitHub 備援匯入排程（prod-inbox-import.yml 只留手動執行），失敗私訊也拿掉；Secret 不用再配對。

## 2026-12-31 PROD 排單（production plan）自動匯入（Claude）
- 解析抽到 `vrt-prod/shared/prodplan-parsers.js`，網頁與背景共用；背景 `importProdPlan`：檔內月份整批替換、檔內沒有的月份保留、舊排單存版本（最多 12 份）。
- 停下來通知的情況：原表月合計≠讀入合計、總筆數變少、雲端比檔案新、月份超出合理範圍。未放寬少覆多。
- 日期年份打錯（同月份）→ 用分頁年份。注意：planId 含開始日期，修正年份會換 id。
- 12/30 檔已由網頁匯入（檔 1,161 筆／1,257,018 件）；雲端 1,162 筆，多出 1 筆是舊的 2018-12-17 列（12 月 Line 2 款 103，1,080 件，與修正後的列重複），刪除需 Paul 同意。
- 測試 88 通過；電腦上的背景匯入尚未實跑（下次 12/31 10:30）。

## 2026-12-31 GA-EXP 月採購單可選年份＋月份（Claude）
- `procurement.html`：`curYear`＝採購單年份，`YEAR`＝庫存帳年份，分開；狀態多存 `curYear`，舊狀態沒有年份時取離今天最近的一年（`procStateYear`）。12/11 以後預設明年 1 月。採購紀錄跨年讀（`procFetchYears`）。
- 過去月份：可存草稿，送審先擋。原因：後端 AC_GA_EXP 會把月份已過的 PO 自動改 EXPIRED。要開放補單，後端要改成「送單時月份就已過＝補單，不自動關閉」；未動，待 Paul 同意。
- 測試 `tests/test-po-year-select.cjs`；正式頁已開視窗核對，未實際存草稿／送審 2027/1。
- 同日更新：Paul 同意後，後端 AC_GA_EXP 部署第 62 版：`procIsExpiredRow_` 用 poId 內的送單時間判斷，送單時月份已過＝補單，不自動關閉；一般單逾期照舊關閉。網頁 `procIsExpired` 同規則，補單送審前先確認；年份可選到 YEAR+5。補單未在正式系統實送。退回方式：部署改回第 61 版。

## 2026-12-31 跨年檢查：HRA／GA-EXP／GASCheck／SEC／PROD／Audit 開到 2030（Claude）
- 方法：119 頁用 2026-12-31、2027-01-04、2030-06-10 三個日期各開一次，比年份選單和錯誤；有前後鍵的再往後按。連線擋掉（沒有正式資料）。
- 改：GASCheck EHS／水桶／清潔／溫度、GA-EXP 維修、HRA 合約 → 年份至少到 2030，之後固定往後多 3 年。
- Audit 兩個培訓頁：`CURRENT_YEAR` 固定 2026＝months 1–12 存放年；2027 起存 `months._years[年]`，用 `trPlan()/trMonths()` 讀寫；生產培訓的「歸檔並清空」拿掉（會清共用記錄）。
- GA-EXP 庫存：加年份選單（`YEAR` 可切，離開庫存頁回今年）；先讀去年再讀今年，1 月期初接 12 月期末；`invWithYear` 讓補登的收貨進對的年份。
- PROD 布料交期（只有月/日）取最近年份；車縫資料覆蓋年份自動長。HRA 行事曆 2028 起農曆用 Intl，2030 正月修正一天（天文新月核對 2028–2036）。
- 未補：2028 以後的法定假日、最低工資（政府未公布，不推估）。
- Audit 首頁卡死：`audit-cube-home.js` 的 moveToNav 和首頁 orderFiber 兩個 MutationObserver 互搬 → 加最多搬 3 次。改這兩支要留意。

## 2026-12-31 PROD 上下櫃（倉庫搬櫃）連員工卡＋自動匯入（Claude）
- 共用 `vrt-prod/shared/container-loading.js`：讀表、合併、統計、員工卡區塊；用在上下櫃頁、完整員工卡（hub）、部門人員頁、人員效率（倉庫多櫃數／佔比／天／時數）。資料在雲端 `people` 的 `kind:'cont'`，不存姓名。
- 背景 `importContainers`：只動檔案年份那一塊、只新增／更新；頁面手動改過或刪掉的（src≠file／deleted）不蓋；讀不到的列列待核對。靠內容認表，Telegram 檔名不限；信件收檔規則多 `container loading`。
- 一格兩個櫃號＝n:2，時間、箱數只算一次。時數沒扣午休。
- `vrt-people-v1.js` 存檔：雲端被別台改過時先拉回逐筆合併再存（以前直接上傳失敗）。
- 同日：排單重複的 1 筆經 Paul 同意刪除，雲端 1,161 筆／1,257,018 件。
- 未實跑：公司電腦背景匯入（1/4 復工後第一次）。

## 2027-01-01 培訓更新同步發 HRA＋GASCheck、生產培訓放進兩邊（Claude）
- Audit 後端 AC_AUDIT_PLATFORM 第 31 版（退回＝部署改回第 30 版）。人資培訓存檔、生產培訓同步有變動 → 合併約 3 分鐘 → 同一張卡發 HRA、GASCheck 兩群；週日和 7 點前、19 點後先保留，之後每小時補發；失敗的那一群單獨重試。查狀態：action `trainStatus`（只看不發）。
- HRA 後端會從文字猜模組並記月結；送 HRA 的卡在「合約／福利／摘要…」中間放 U+2060 避免誤記。HRA、GASCheck 後端都沒改。
- 線上程式原本有一行 VRT_GUARD 防清空是 repo 沒有的，已補進 repo。以後用 repo 取代線上前要先比對。
- `training_origin.js`：人資／生產切換，帶 `from=hra|gascheck`；這兩種來源隱藏驗廠教材、WSE/GRS 備註、政府查驗、稽核總表。
- 事故：手機帶舊資料開頁，「過期自動標延後」先跑，把 12 格「已執行」蓋成「延後」。已改成先同步再標、逐格以「已執行」優先；12 格依 12/26 備份救回，雲端每月完成 5,3,3,1,1,4,3,1,1,1,4,1。
- 實測：救回那 12 格就是第一張真卡，兩邊後端都回成功。未實測：新增場次、生產培訓更新的真卡（只用假資料測）。
- 同日（Paul 同意）：2027 人資計劃寫入 24 門 95 格（照 2026 月份，交通安全第二次 7→9 月）；2026 年 29 格「延後」因同月有上課記錄改「已執行」，28→57／95。寫入前備份：雲端硬碟 `VRT_Training_2026_UNIFIED__20270101_before_2027plan`。生產培訓 2027 計劃仍空白。

## 2027-01-01 交接：年度歷史記錄＋刪除核准 v3.0
- del-guard v3.0（源頭 psjhr/tools/del-guard.js），已貼到 PSJHR、PSJERP、GASCheck、GA-EXP、HRA-PAY、HRA Portal，並新增到 SEC（shared/sec-core.js）。
  - 卡片改成精簡雙語：總數先、每筆一行、底部 Dashboard / Main / Portal 按鈕；核准頁仍是 psjhr/#delok。
  - 新增「軟刪除」攔截：上傳的區塊裡出現剛被人按刪除產生的 `_deleted` 墓碑（3 分鐘內有按刪除、墓碑 10 分鐘內），先從上傳拿掉、發卡等核准；核准後下次該區塊變動時才上雲端。同步、匯入、重複、Paul 本機不觸發。
  - 還沒接：Audit（DB.meta.deleted）、PROD 刪列（shrinkAuthorized）、PSJHR 自己的軟刪除。
- Apps Script「VRT_平台每週備份」：修好逾時後鎖沒放就斷鏈的問題；新增 ye2Start/ye2Run/ye2Status 建「2026年度歷史記錄（截至2027-01-01，勿刪）」，清單在「2026年度歷史記錄_清單」。只新增，不刪不移原檔。
