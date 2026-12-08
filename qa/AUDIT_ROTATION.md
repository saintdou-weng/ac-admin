# 全平台巡檢輪值（每 4 天 1 個模組）

排程：每 4 天（金邊 03:17）跑一次，每次挑「最久沒巡檢」的 1 個模組（最多 2 個小模組），照下面 8 項清單在手機 390／桌面 1280 各開一次。
挑選順序：`qa/PLATFORM_AUDIT.md`、`vrt-prod/qa/OPTIMIZE_ROADMAP.md` 交接待辦優先 → 「上次巡檢」是 — 的 → 日期最舊的。
8 項：1 語言　2 摘要／報告（Telegram 日週月年＋語言）　3 核可／計算　4 數字小數　5 資料與連結（3 層、照片）　6 好懂／上方按鈕一排　7 速度／快取／小圖　8 照片入口／匯入／歷史。
規則：不刪功能／資料／照片；先測再 commit；公開 repo 不放個資、密碼；要改 GAS 的寫「要 Paul 的電腦部署」；不動 Telegram 核可、HRA 核可既有邏輯。
模組清單：PROD＝vrt-prod 每一頁；PSJERP＝本頁選單（p- 開頭的是 PROD 頁，算在 PROD）；PSJHR＝本頁選單（x- 開頭是嵌入其他平台，算在各平台）；其他平台＝每一頁。

進度：已照本清單巡檢 1／189 個模組。

## 巡檢紀錄
### 2026-12-08 · PROD 裁剪排單 cutting_plan_v2.html（vrt-prod）
- 測法：本機 http.server＋Playwright，假資料 20 筆（4 天 × 4 單＋1 筆去年），手機 390、桌面 1280；主控台 0 錯誤、無橫向溢出；沒有 token 時按送出不會連 Telegram（實測 0 次連線）。
- 手算對照年報：計畫 4,000、實裁 2,160、完成率 54%、待裁 1,840、用布 1,333 yd、平均嘜架效率 85.5%、平均層數 21.5 → 與摘要一致。
- 已修（vrt-prod 02853fe）：見下表該列。未在真頁面／真資料測（排程在雲端，Chrome 連不到）；沒有真的發 Telegram。
- 待修：見下表「未修原因」。

## 總表
| 平台 | 模組 | 頁面 | 上次巡檢 | 發現 | 已修 | 未修／原因 |
|---|---|---|---|---|---|---|
| PROD | VRT_BOM_Management_v2_AI | VRT_BOM_Management_v2_AI.html | — |  |  |  |
| PROD | VRT_FG_Inventory_Management_v1 | VRT_FG_Inventory_Management_v1.html | — |  |  |  |
| PROD | VRT_PO_Delivery_Control_Center | VRT_PO_Delivery_Control_Center.html | — |  |  |  |
| PROD | 裁剪排單（裁剪計劃） | cutting_plan_v2.html | 2026-12-08 | Telegram 沒有年、沒有語言、按了直接送不能預覽；嘜架效率／長度／YD/PC 沒限小數；英文模式狀態標籤留中文；計畫vs實際、裁剪分析的建議句英文模式仍中文；手機左上「智慧匯入」徽章壓到頁面圖示 | Telegram 改先預覽＋日週月年＋語言（中英／中文／English／ខ្មែរ+English）＋複製；年度頁加 ✈；效率 1 位、長度 2 位、YD/PC 4 位；完成／逾期／待裁、優／普通／需檢討跟語言 | PVA／分析建議句翻譯（句子在程式裡組，要逐句改）；智慧匯入徽章位置（共用 vrt-smart-import，動了影響全部 PROD 頁） |
| PROD | cutting_v3 | cutting_v3.html | — |  |  |  |
| PROD | ie_smv_report_v2_1 | ie_smv_report_v2_1.html | — |  |  |  |
| PROD | orders_v3 | orders_v3.html | — |  |  |  |
| PROD | portal_v2 | portal_v2.html | — |  |  |  |
| PROD | production_plan_capacity_v1 | production_plan_capacity_v1.html | — |  |  |  |
| PROD | production_v4 | production_v4.html | — |  |  |  |
| PROD | sewing_v5 | sewing_v5.html | — |  |  |  |
| PROD | shipping_v2 | shipping_v2.html | — |  |  |  |
| PROD | smv_manager_v5_final | smv_manager_v5_final.html | — |  |  |  |
| PROD | vrt_anomaly_v1 | vrt_anomaly_v1.html | — |  |  |  |
| PROD | vrt_bom_cost_v1 | vrt_bom_cost_v1.html | — |  |  |  |
| PROD | vrt_bom_costing_view_v39 | vrt_bom_costing_view_v39.html | — |  |  |  |
| PROD | vrt_containers_v1 | vrt_containers_v1.html | — |  |  |  |
| PROD | vrt_customer_statistics_control_center_v1 | vrt_customer_statistics_control_center_v1.html | — |  |  |  |
| PROD | vrt_cut_pack_v1 | vrt_cut_pack_v1.html | — |  |  |  |
| PROD | vrt_erp_link_v1 | vrt_erp_link_v1.html | — |  |  |  |
| PROD | vrt_fabric_delivery_greige_center_v1 | vrt_fabric_delivery_greige_center_v1.html | — |  |  |  |
| PROD | vrt_fabric_stock_control_v1 | vrt_fabric_stock_control_v1.html | — |  |  |  |
| PROD | vrt_final_qc_v1 | vrt_final_qc_v1.html | — |  |  |  |
| PROD | vrt_hub_v1 | vrt_hub_v1.html | — |  |  |  |
| PROD | vrt_monthly_shipping_control_center_v1 | vrt_monthly_shipping_control_center_v1.html | — |  |  |  |
| PROD | vrt_people_v1 | vrt_people_v1.html | — |  |  |  |
| PROD | vrt_production_weekly_report_generator_v3 | vrt_production_weekly_report_generator_v3.html | — |  |  |  |
| PROD | vrt_sample_v1 | vrt_sample_v1.html | — |  |  |  |
| PROD | vrt_spare_parts_v2 | vrt_spare_parts_v2.html | — |  |  |  |
| PROD | vrt_staff_eff_v1 | vrt_staff_eff_v1.html | — |  |  |  |
| PROD | vrt_tools_v1 | vrt_tools_v1.html | — |  |  |  |
| PSJERP | 📊 dashboard | index.html#dashboard | — |  |  |  |
| PSJERP | 📥 inbox | index.html#inbox | — |  |  |  |
| PSJERP | 🧠 smart-import | index.html#smart-import | — |  |  |  |
| PSJERP | 📰 prodreports | index.html#prodreports | — |  |  |  |
| PSJERP | 🧾 orders | index.html#orders | — |  |  |  |
| PSJERP | 📋 prodorders | index.html#prodorders | — |  |  |  |
| PSJERP | 🧵 bom | index.html#bom | — |  |  |  |
| PSJERP | 🛒 purchase | index.html#purchase | — |  |  |  |
| PSJERP | 🏷️ pprice | index.html#pprice | — |  |  |  |
| PSJERP | 📥 receiving | index.html#receiving | — |  |  |  |
| PSJERP | 📤 issues | index.html#issues | — |  |  |  |
| PSJERP | 🗂️ materials | index.html#materials | — |  |  |  |
| PSJERP | 🧶 fabric | index.html#fabric | — |  |  |  |
| PSJERP | 🧷 accessories | index.html#accessories | — |  |  |  |
| PSJERP | 🔁 stockmove | index.html#stockmove | — |  |  |  |
| PSJERP | 🏭 production | index.html#production | — |  |  |  |
| PSJERP | ⏳ wip | index.html#wip | — |  |  |  |
| PSJERP | 📦 finished-goods | index.html#finished-goods | — |  |  |  |
| PSJERP | 🗃️ fgstock | index.html#fgstock | — |  |  |  |
| PSJERP | 🚢 shipping | index.html#shipping | — |  |  |  |
| PSJERP | 🧾 invoices | index.html#invoices | — |  |  |  |
| PSJERP | 💳 payables | index.html#payables | — |  |  |  |
| PSJERP | 📒 apsum | index.html#apsum | — |  |  |  |
| PSJERP | 💰 factory-cost | index.html#factory-cost | — |  |  |  |
| PSJERP | 👷 labor | index.html#labor | — |  |  |  |
| PSJERP | 🧮 costing | index.html#costing | — |  |  |  |
| PSJERP | 📑 reports | index.html#reports | — |  |  |  |
| PSJERP | 🔄 sync | index.html#sync | — |  |  |  |
| PSJERP | 🔍 compare | index.html#compare | — |  |  |  |
| PSJERP | ⚠️ exceptions | index.html#exceptions | — |  |  |  |
| PSJERP | ✈️ telegram | index.html#telegram | — |  |  |  |
| PSJERP | 🗂️ audit | index.html#audit | — |  |  |  |
| PSJERP | ⚙️ settings | index.html#settings | — |  |  |  |
| PSJHR | 📊 dashboard | index.html#dashboard | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🧠 smart-import | index.html#smart-import | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 👤 emp | index.html#emp | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🔁 joinleave | index.html#joinleave | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🌴 annual | index.html#annual | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🛡 union | index.html#union | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🌏 expat | index.html#expat | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🖐️ rawpunch | index.html#rawpunch | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🕒 att | index.html#att | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 📝 leave | index.html#leave | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 📅 holiday | index.html#holiday | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 💵 basepay | index.html#basepay | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 📐 salstruct | index.html#salstruct | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 💰 payroll | index.html#payroll | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🏆 bonus | index.html#bonus | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🧮 recon | index.html#recon | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🍚 meal | index.html#meal | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🚌 trans | index.html#trans | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🗓️ hrcal | index.html#hrcal | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🏭 severance | index.html#severance | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🎁 benefits | index.html#benefits | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 📜 regs | index.html#regs | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🔄 sync | index.html#sync | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 📑 reports | index.html#reports | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | 🏷️ jobcode | index.html#jobcode | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJHR | ⚙️ settings | index.html#settings | 2026-11-27（第2層自動點擊，未照本清單） |  |  |  |
| PSJGA | index | index.html | — |  |  |  |
| PSJGA | factory-map | factory-map.html | — |  |  |  |
| PSJGA | legacy | legacy.html | — |  |  |  |
| Admin OS | 首頁 | index.html | — |  |  |  |
| Admin OS | admin/admin_org_chart | apps/admin/admin_org_chart.html | — |  |  |  |
| Admin OS | admin/admin_plans | apps/admin/admin_plans.html | — |  |  |  |
| Admin OS | admin/admin_projects | apps/admin/admin_projects.html | — |  |  |  |
| Admin OS | admin/budget_history | apps/admin/budget_history.html | — |  |  |  |
| Admin OS | admin/budget_hub | apps/admin/budget_hub.html | — |  |  |  |
| Admin OS | admin/budget_vs_actual | apps/admin/budget_vs_actual.html | — |  |  |  |
| Admin OS | admin/canteen | apps/admin/canteen.html | — |  |  |  |
| Admin OS | admin/conf_pay | apps/admin/conf_pay.html | — |  |  |  |
| Admin OS | admin/cost_reconciliation | apps/admin/cost_reconciliation.html | — |  |  |  |
| Admin OS | admin/expat_full | apps/admin/expat_full.html | — |  |  |  |
| Admin OS | admin/expat_hub | apps/admin/expat_hub.html | — |  |  |  |
| Admin OS | admin/forecast_variance | apps/admin/forecast_variance.html | — |  |  |  |
| Admin OS | news/index | apps/news/index.html | — |  |  |  |
| HRA Portal | ac_hra_attendance_v1 | ac_hra_attendance_v1.html | — |  |  |  |
| HRA Portal | ac_hra_calendar_v2 | ac_hra_calendar_v2.html | — |  |  |  |
| HRA Portal | ac_hra_certificate_visa_v1 | ac_hra_certificate_visa_v1.html | — |  |  |  |
| HRA Portal | ac_hra_complete_v2 | ac_hra_complete_v2.html | — |  |  |  |
| HRA Portal | ac_hra_contract_v2 | ac_hra_contract_v2.html | — |  |  |  |
| HRA Portal | ac_hra_employee_leave_v1 | ac_hra_employee_leave_v1.html | — |  |  |  |
| HRA Portal | ac_hra_issue_v1 | ac_hra_issue_v1.html | — |  |  |  |
| HRA Portal | ac_hra_manpower_v1 | ac_hra_manpower_v1.html | — |  |  |  |
| HRA Portal | ac_hra_maternity_v1 | ac_hra_maternity_v1.html | — |  |  |  |
| HRA Portal | ac_hra_onboarding_v3 | ac_hra_onboarding_v3.html | — |  |  |  |
| HRA Portal | ac_hra_safety_v1 | ac_hra_safety_v1.html | — |  |  |  |
| HRA Portal | ac_hra_salary_v1 | ac_hra_salary_v1.html | — |  |  |  |
| HRA Portal | ac_hra_welfare_suggestion_v1 | ac_hra_welfare_suggestion_v1.html | — |  |  |  |
| HRA Portal | hra_portal_v2 | hra_portal_v2.html | — |  |  |  |
| HRA-PAY | ac_hra_salary_v1 | ac_hra_salary_v1.html | — |  |  |  |
| HRA-PAY | advance_pay | advance_pay.html | — |  |  |  |
| HRA-PAY | employee_hr | employee_hr.html | — |  |  |  |
| HRA-PAY | index | index.html | — |  |  |  |
| HRA-PAY | meal_fee | meal_fee.html | — |  |  |  |
| HRA-PAY | nssf | nssf.html | — |  |  |  |
| HRA-PAY | ot_bonus | ot_bonus.html | — |  |  |  |
| HRA-PAY | payroll | payroll.html | — |  |  |  |
| HRA-PAY | seniority | seniority.html | — |  |  |  |
| HRA-PAY | shutdown | shutdown.html | — |  |  |  |
| HRA-PAY | summary_center | summary_center.html | — |  |  |  |
| HRA-PAY | transfer | transfer.html | — |  |  |  |
| HRA-PAY | warning | warning.html | — |  |  |  |
| GASCheck | ac_gascheck_asset_v2 | ac_gascheck_asset_v2.html | — |  |  |  |
| GASCheck | ac_gascheck_cleaning_v2 | ac_gascheck_cleaning_v2.html | — |  |  |  |
| GASCheck | ac_gascheck_dormitory_v2 | ac_gascheck_dormitory_v2.html | — |  |  |  |
| GASCheck | ac_gascheck_ehs_v2 | ac_gascheck_ehs_v2.html | — |  |  |  |
| GASCheck | ac_gascheck_keymovement_v2 | ac_gascheck_keymovement_v2.html | — |  |  |  |
| GASCheck | ac_gascheck_portal_v1 | ac_gascheck_portal_v1.html | — |  |  |  |
| GASCheck | ac_gascheck_temperature_v2 | ac_gascheck_temperature_v2.html | — |  |  |  |
| GASCheck | ac_gascheck_waterdrum_v2 | ac_gascheck_waterdrum_v2.html | — |  |  |  |
| SEC | ac_sec_access_summary_v1 | ac_sec_access_summary_v1.html | — |  |  |  |
| SEC | ac_sec_attendance_v2 | ac_sec_attendance_v2.html | — |  |  |  |
| SEC | ac_sec_cctv_v2 | ac_sec_cctv_v2.html | — |  |  |  |
| SEC | ac_sec_commute_v2 | ac_sec_commute_v2.html | — |  |  |  |
| SEC | ac_sec_container_v2 | ac_sec_container_v2.html | — |  |  |  |
| SEC | ac_sec_expense_v1 | ac_sec_expense_v1.html | — |  |  |  |
| SEC | ac_sec_fire_v1 | ac_sec_fire_v1.html | — |  |  |  |
| SEC | ac_sec_forklift_v1 | ac_sec_forklift_v1.html | — |  |  |  |
| SEC | ac_sec_gate_v1 | ac_sec_gate_v1.html | — |  |  |  |
| SEC | ac_sec_generator_v1 | ac_sec_generator_v1.html | — |  |  |  |
| SEC | ac_sec_passes_v1 | ac_sec_passes_v1.html | — |  |  |  |
| SEC | ac_sec_patrol_v2 | ac_sec_patrol_v2.html | — |  |  |  |
| SEC | ac_sec_personnel_v1 | ac_sec_personnel_v1.html | — |  |  |  |
| SEC | ac_sec_warehouse_v1 | ac_sec_warehouse_v1.html | — |  |  |  |
| SEC | index | index.html | — |  |  |  |
| GA-EXP | damage | damage.html | — |  |  |  |
| GA-EXP | etc | etc.html | — |  |  |  |
| GA-EXP | expense | expense.html | — |  |  |  |
| GA-EXP | facility | facility.html | — |  |  |  |
| GA-EXP | fuel | fuel.html | — |  |  |  |
| GA-EXP | index | index.html | — |  |  |  |
| GA-EXP | maintenance | maintenance.html | — |  |  |  |
| GA-EXP | procurement | procurement.html | — |  |  |  |
| GA-EXP | receiving | receiving.html | — |  |  |  |
| GA-EXP | transportation | transportation.html | — |  |  |  |
| Audit | MSG_Processor | MSG_Processor.html | — |  |  |  |
| Audit | VRT_DCC_v2 | VRT_DCC_v2.html | — |  |  |  |
| Audit | VRT_Factory_Rules_2027 | VRT_Factory_Rules_2027.html | — |  |  |  |
| Audit | VRT_Factory_Rules_v2 | VRT_Factory_Rules_v2.html | — |  |  |  |
| Audit | WSE_Audit_Assessment_v1 | WSE_Audit_Assessment_v1.html | — |  |  |  |
| Audit | WSE_BIGW_Tracker_v7_1 | WSE_BIGW_Tracker_v7_1.html | — |  |  |  |
| Audit | ac_audit_core | ac_audit_core.html | — |  |  |  |
| Audit | ac_audit_platform_v1 | ac_audit_platform_v1.html | — |  |  |  |
| Audit | assessment_audit_v1 | assessment_audit_v1.html | — |  |  |  |
| Audit | assessment_overview | assessment_overview.html | — |  |  |  |
| Audit | audit_dashboard_v1 | audit_dashboard_v1.html | — |  |  |  |
| Audit | audit_hub_main | audit_hub_main.html | — |  |  |  |
| Audit | audit_nc_compare_v1 | audit_nc_compare_v1.html | — |  |  |  |
| Audit | cambodia_law_v1 | cambodia_law_v1.html | — |  |  |  |
| Audit | dcc_audit_v1 | dcc_audit_v1.html | — |  |  |  |
| Audit | law_audit_v1 | law_audit_v1.html | — |  |  |  |
| Audit | vrt_damage_report | vrt_damage_report.html | — |  |  |  |
| Audit | vrt_external_v1 | vrt_external_v1.html | — |  |  |  |
| Audit | vrt_prod_training_v1 | vrt_prod_training_v1.html | — |  |  |  |
| Audit | vrt_training_v1 | vrt_training_v1.html | — |  |  |  |
| Audit | wrap_audit_v1 | wrap_audit_v1.html | — |  |  |  |
| Audit | wse_audit_v1 | wse_audit_v1.html | — |  |  |  |
