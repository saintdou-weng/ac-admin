# VRT 全平台記錄、核可、報告與雲端同步標準
Effective 2026-12-13 (Asia/Phnom_Penh). Scope: PSJHR, PSJGAS, PSJERP, HRA Portal, HRA PAY, GA EXP, GasCheck, SEC, PROD, AUDIT, Admin OS. Apply to every operational record that generates an approval or summary. Reuse existing working implementations; do not overwrite source records or rebuild working modules.

## R01 Record lifecycle
- Each record has a stable module/record ID, business date, revision, created/updated timestamps and actor; corrections preserve history.
- Authorized create, edit, save, add/remove individual rows, draft deletion, import preview, export and print. Approved or already sent records cannot silently be overwritten or permanently deleted; correction/revision and reapproval where required, retaining prior snapshots, receipts and audit trail. Deletion uses tombstones where synced.
- Import XLS/XLSX/CSV or module-native format, validate IDs, dates and required fields, preview new/updated/duplicate/error counts; photos/PDF/Word may be reviewed via appropriate extraction, never silently converted into formal records. Do not imply every arbitrary report file is directly re-importable.
- Read-only ERP source: allow export/local analysis; never edit the upstream ERP.

## R02 Reports and approval snapshots
- Period/filter/selection scope must be consistent across cards, charts, detail, approval preview, Telegram summary and exports. Separate current draft from frozen submitted/approved snapshot. Store approval state, reviewer, approver, revision, timestamp and delivery receipt. Failed sends not marked delivered.
- Excel (.xlsx): true editable workbook; machine-readable detail, summary and charts or chart data. Word (.docx): genuine editable management report, bilingual Chinese/English by default; English/Khmer where configured. PDF: readable A4 print-ready report, pagination, titles, tables, figures and relevant authorized photo evidence. Print uses the same snapshot, not a raw full-page screenshot. Never label browser print as a verified direct PDF download.
- Include title, period, record counts, key metrics, comparisons, anomalies/actions, data detail, signature/approval state as relevant. Don't fabricate approvals, signatures, measurements or evidence. Export does not send Telegram or alter record state.
- Collapsed display sections are a viewing preference only; never silently exclude their data from an export. Report generated from visible table/page is explicitly labeled as such; any row limit or missing image is disclosed. Prefer data model snapshots over scraping the current DOM.

## R03 Cloud and attachment lifecycle
- Cache-first render from local IndexedDB or existing cache; retrieve recent/current period first; background manifest/version check. Pull only changed buckets/records, not all history on every open. Initial full load or explicit authorized recovery is a distinct operation. Prior periods on demand.
- Push changed records only with stable IDs, revisions and idempotency keys; no duplicate uploads on repeated save/retry. Compare version/hash, handle conflict, retry failed items only. Acknowledge success only after server receipt. Keep offline edits pending, preserve tombstones and prevent resurrection. Never use automatic whole-dataset overwrite as fallback without explicit recovery safeguards.
- Attachments: original photo content hash (SHA-256), stable attachment ID, private cloud object/file ID and authorized record linkage. Same bytes stored once within authorized scope; preserve separate record references and photo roles/history. Replacement creates new revision; deletion of one reference does not remove other references. Thumbnail first, full image only when requested; cache by attachment ID+version/hash. No base64 in repeated record payloads where cloud file references are supported. Keep existing photos until migration is verified; no destructive bulk migration. No public links for employee/medical/approval evidence.
- Show pending, syncing, synced, conflict or failed; manual retry only missing/failed. Do not claim cloud sync merely because local save succeeded.

## R04 Acceptance
- Per actual module verify: add/edit/save/remove draft, spreadsheet import/export roundtrip with no duplicates, PDF/Word/print matching the same period and selected records, charts and evidence where applicable, approval revision and receipt preservation.
- Test repeated opening and unchanged sync (no repeat file transfer), one changed record (only changed partition), same photo twice (one cloud blob, correct references), offline retry, two-device convergence, permissions and no full history reload. Network trace and real second device evidence required; code commit alone is not completion.
- Existing normal functionality is kept. Use shared report and sync adapters where available. Report only changed/verified items. Q QR and D/I shared UI remain compatible.
