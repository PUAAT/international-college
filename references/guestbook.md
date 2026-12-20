# 訪客留名

訪客可以在島上留下暱稱和一句話，所有人都看得到。這份檔案說明怎麼安裝，後端與面板已經寫好，放在 `guestbook/`，**直接用，不要重寫**。

## 使用者的設定

| 項目 | 設定 |
|---|---|
| 留名物 | 到此一遊旗：每位訪客一面小旗子插在岸邊，名字寫在旗面 |
| 公開方式 | **島主確認後才公開** |
| 留一句話 | 可以（最多 60 字） |

## 為什麼需要後端

純靜態網站沒有地方存所有人的留名。`localStorage` 只有訪客自己看得到，**不可以用它假裝完成留名**。沒有後端時，要老實告訴使用者留名做不到共用。

## 依部署平台安裝

| 平台 | 資料存哪裡 | 能不能用 |
|---|---|---|
| Netlify | Netlify Blobs | 可以，**要用指令部署**，拖曳上架不支援 Functions |
| Cloudflare Pages | D1 資料庫 | 可以 |
| GitHub Pages | 沒有後端 | 不行，請問使用者要不要改放 Netlify 或 Cloudflare |
| Vercel | 沒有現成範本 | 先問使用者，建議改放 Netlify 或 Cloudflare |

### 共同步驟

1. 把 `guestbook/site/` 的 `guestbook.js`、`guestbook.css`、`guestbook-admin.html` 複製到 `site/`。
2. 首頁載入 css 與 js，島上場景準備好後呼叫：
```js
IslandGuestbook.mount({ title: '到此一遊', islands: ['島名一', '島名二'], onEntries: (list, total) => { /* 更新 3D 留名物 */ } });
```
3. 把 `guestbook/lib/` 複製到專案最上層。
4. **島主管理密碼**：請使用者自己設定環境變數 `GUESTBOOK_ADMIN_KEY`。**不要叫使用者把密碼貼給你，不要寫進任何檔案。**

### Netlify

1. 把 `guestbook/netlify/` 複製到專案最上層，執行 `npm init -y` 和 `npm i @netlify/blobs`。
2. 請使用者在終端機執行 `npx netlify-cli env:set GUESTBOOK_ADMIN_KEY "自己想的密碼"`。
3. 部署：`npx netlify-cli deploy --dir site --functions netlify/functions --prod`。

### Cloudflare Pages

1. 把 `guestbook/functions/` 複製到專案最上層。
2. `npx wrangler d1 create island-guestbook`，把回傳的 database_id 寫進 `wrangler.toml`：
```toml
name = "專案名稱"
pages_build_output_dir = "site"
compatibility_date = "2026-01-01"
[[d1_databases]]
binding = "GUESTBOOK_DB"
database_name = "island-guestbook"
database_id = "這裡填回傳的 id"
```
3. `npx wrangler d1 execute island-guestbook --remote --file guestbook/schema.sql`。
4. 請使用者執行 `npx wrangler pages secret put GUESTBOOK_ADMIN_KEY`。
5. 在專案最上層部署：`npx wrangler pages deploy`。

## 島上怎麼呈現

- 依「到此一遊旗」做 3D 物件：每位訪客一面小旗子插在岸邊，名字寫在旗面。低多邊形、程式產生，風格跟島一致。
- 放在中央島或指定的島，不要擋路、不要擋到建築標籤。
- 只顯示最新 30 位，名字用 CanvasTexture 或 Sprite 畫；其餘在面板看。
- 點留名物或按「✍️ 留名」打開面板。手機 375px 不可擋住主要畫面。
- 名字要**當成文字處理**：畫到 Canvas 或用 `textContent`，絕對不用 `innerHTML`。
- 服務連不上時，只顯示「暫時連不上」，**不放假名字**。不可以放範例留名假裝有人來過。

## 內建保護

暱稱 16 字、留言 60 字；擋網址、電子郵件、電話和常見不雅字；同一來源 10 分鐘最多 3 則；最多存 500 則；重複送出不會變兩筆；只存加密後的來源代碼，不存 IP 原文。字詞過濾擋不完，所以學生或公開活動請維持「島主確認後才公開」。

島主管理頁：`/guestbook-admin.html`（可公開、收回、刪除）。

## 回報給使用者

要說清楚三件事：留名網址怎麼測、管理頁在哪裡、管理密碼要自己設定。
