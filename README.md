# Line 儀器行程產生器

這是一個排程網頁工具，使用者開啟公開網址即可使用；試算表匯入由 Netlify Function 讀取。

## 最簡單公開方式

### GitHub Pages

1. 建立一個新的 GitHub repository。
2. 上傳這個資料夾內的所有檔案：
   - `index.html`
   - `styles.css`
   - `app.js`
   - `.nojekyll`
3. 到 repository 的 `Settings` -> `Pages`。
4. Source 選擇 `Deploy from a branch`。
5. Branch 選擇 `main`，資料夾選擇 `/root`。
6. 儲存後等待 1 到 3 分鐘，GitHub 會提供公開網址。

### Netlify

1. 到 Netlify 新增網站。
2. 選擇手動上傳。
3. 把這個資料夾整包拖曳上傳。
4. Netlify 會立即產生公開網址。

## 使用方式

打開公開網址後即可使用排程編輯、試算表匯入與 Line 訊息功能。

## 注意

Google 試算表匯入資料會經由 Netlify Function 讀取；取消登入後，持有網址者都可能取得匯入結果。
