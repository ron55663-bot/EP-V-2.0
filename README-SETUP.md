# Netlify 私人試算表設定

目前版本：V3.1.0

## Google 設定

1. 在 Google Cloud 建立專案並啟用 Google Sheets API 與 Google Drive API。
2. 建立服務帳戶並產生 JSON 金鑰。
3. 將月份資料夾分享給 JSON 內的 `client_email`，權限只設為「檢視者」。
4. 不要把 JSON 金鑰放入本資料夾或上傳到 GitHub。

## Netlify 設定

1. 將本資料夾放入私人 GitHub repository，並把該 repository 連接到 Netlify。
2. 不需要 Netlify Identity。V3.1.0 起使用共用帳號密碼登入（同一台裝置記住 30 天）。
3. 在 Project configuration > Environment variables 新增（Scopes 選 All、Deploy contexts 包含 Production 與 Deploy Previews）：
   - `GOOGLE_CLIENT_EMAIL`：JSON 內的 `client_email`
   - `GOOGLE_PRIVATE_KEY`：JSON 內的完整 `private_key`
   - `APP_LOGIN_USER`：共用登入帳號
   - `APP_LOGIN_PASSWORD`：共用登入密碼
4. 重新部署網站。

注意：
- 帳號、密碼、Google 金鑰都只能放在 Netlify 環境變數，不可放入前端或 GitHub（這個 repository 是公開的）。
- 沒設定 `APP_LOGIN_USER`／`APP_LOGIN_PASSWORD` 時，所有人都無法登入，匯入、分享、地點清單都會停用。
- 改密碼後，所有人會被登出，需要用新密碼重新登入。

## 地點清單

新醫院或寄送點可在 App 內設定北區／中南區（說明頁「地點清單」，或在待確認那筆直接設定），存在 Netlify Blobs 的 `schedule-places`，所有人共用，並保留修改紀錄。程式內建的醫院清單仍在 `public/app.js`。

## 月份資料夾

- Drive folder ID：`135RnZu-d1nKdnPiysxpvCtZKlomrGwND`
- 支援現有命名：`EP儀器調度表-07月行程輸出`
- 建議未來命名：`EP儀器調度表-2026-07月行程輸出`
- 日期跨月時會自動尋找並合併兩個月份。
- 同月份有多份時，優先使用非備份且最近修改的檔案，並顯示警告。
- 找不到月份時會顯示警告，不會靜默略過。

## 讀取位置

- 讀取範圍：自動掃描月份工作表。
- 每日資料：尋找底部彙整表的「合併結果」欄位及其下方內容。
- 日期：自動配對同一彙整表內的「日期」欄位。
- 單次日期範圍：最多 15 日。
- 國定假日列表在 public/app.js 的 `HOLIDAYS`，每年人事總處公布新年度辦公日曆後補上下一年。

## 部署方式

此版本包含 Netlify Function，不能只把 `public` 資料夾拖曳到 Netlify Drop。請使用 Git repository 連接 Netlify，或使用 Netlify CLI 部署整個資料夾。

## 聯絡人自動補上（V3.1.1）

「合併結果」沒有帶出聯絡人時，匯入會讀「醫院資訊表單」（欄位：醫院、窗口人員、人員電話）補上窗口。
以排程總表的醫院資訊表單為主（最完整），月份輸出檔裡的舊名單只補總表沒有的地點。總表 ID 預設寫在程式裡，換了總表可在 Netlify 環境變數設定 `HOSPITAL_SHEET_ID`。
服務帳戶要能讀到這張表（目前總表是「知道連結的人可檢視」）。

## 記住的聯絡人（V3.1.2）

`/api/contacts`（netlify/functions/contacts.mjs）存在 Netlify Blobs（store `schedule-places`，key `contacts-v1`），需要登入。
匯入時沒有聯絡人的行程，先用這裡記住的窗口，再用醫院資訊表單。

## 匿名使用統計（V3.1.5）

`/api/usage`（netlify/functions/usage.mjs）每次打開 App、手動匯入時記一筆：台北時間的日期、手機（寬度 ≤ 760px）或電腦、打開或匯入。不記名字、帳號、IP 或行程內容，保留 120 天，存在 Netlify Blobs（store `schedule-places`，key `usage-v1`）。測試版網址（deploy-preview-*）不記。說明頁顯示今天、最近 7 天、最近 30 天的統計。
