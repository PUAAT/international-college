# 靜宜國際學院島｜Providence University International College Isle

[繁體中文](#繁體中文) · [English](#english) · [線上正式站 Live Demo](https://puaat.github.io/international-college/)

![靜宜國際學院島預覽封面](og-cover.jpg)

---

<a id="繁體中文"></a>
## 繁體中文

本專案為靜宜大學國際學院（臺中市沙鹿區・方濟樓）之純靜態 3D 互動導覽網站，以 Three.js 建置於 GitHub Pages，不需後端伺服器與建置工具即可直接部署。站內資訊整理自靜宜大學國際學院、各學位學程、外語教學中心、411 遊留學中心與 ColleGo! 公開網頁。

### 群島架構（共 12 座）

| 編號 | 代碼 | 島嶼名稱 | 對應單位／主題 | 辦公室／備註 |
|---|---|---|---|---|
| `IC` | `PUIC` | 靜宜國際學院島 | 國際學院總覽・方濟樓主建築＋3D 影音看板 | 方濟樓 107 室 |
| `01` | `IBAP` | 寰宇管理學島 | 寰宇管理學士學位學程 | 方濟樓 108 室 |
| `02` | `GFLEP` | 寰宇外語教育島 | 寰宇外語教育學士學位學程（116 學年度更名「教育科技與語言應用」） | 方濟樓 210 室 |
| `03` | `IMITA` | 智慧媒體科技島 | 智慧媒體與創新科技應用學士學位學程 | 方濟樓 106 室 |
| `04` | `GMBA` | 寰宇管理碩士島 | 寰宇管理碩士學位學程（ESDES／Essex 雙聯與三聯） | 方濟樓 108 室 |
| `05` | `GMET` | 教育科技碩士島 | 教育科技碩士學位學程 | 方濟樓 210 室 |
| `06` | `411` | 國際交流島 | 411 遊留學制度、ISEP 交換、海外實習與泰國見習 | 411 遊留學中心 |
| `07` | `USL` | 社會服務島 | 在地社區服務與泰北、菲律賓海外志工 | 服務學習 |
| `08` | `FLC` | 專業訓練島 | 英檢加強班、英語角、校園檢定與國際證照輔導 | 外語教學中心 FLC |
| `09` | `TECH` | 科技支持島 | VR／AR 雙語教學、互動平板與 AI 數位趨勢論壇 | 智慧教室 |
| `10` | `FAQ` | 高中生解惑島 | 高中學習歷程、英文銜接與三學士選系比較 | 參考 ColleGo! `018073` |
| `MET` | `MET` | 氣象礁 | 臺灣 22 縣市即時氣溫與五日預報 | Open-Meteo (CC BY 4.0) |

### 主要功能

- **多語系自適應介面與完整對話翻譯**：支援 6 語系（繁體中文、English、日本語、한국어、Tiếng Việt、Bahasa Indonesia），涵蓋頁首、即時時段、12 座 3D 島嶼標籤、歡迎選角卡片、全部 11 位駐點 NPC 校園情境對話選項、9 種動物互動與師資公告中心，切換語系即時生效且桌機／手機自動換行不跑版。
- **3D 微縮群島與視角控制**：非對稱高低落差地形、日／暮／夜光影切換、5 組預設視角快捷鍵（鍵盤 `1`–`5`），支援桌機滑鼠與手機觸控操作。
- **關節化 3D 角色與重雕動物模型**：內建 22 個標準 Binary `.glb` 模型（3 款使用者主角＋10 位駐點 NPC＋9 種重雕 3D 動物），具 `BodyRoot / HeadPivot / ArmPivot / LegPivot / TailPivot / WingPivot` 關節階層，支援平滑轉向、步態節奏、待命呼吸、揮手互動與分物種生態動作；點擊 NPC 可進行真實校園情境問答並播放對應語音。
- **師資資訊館與各系公告整合中心**：彙整國際學院與五大學程（IBAP、GFLEP、IMITA、GMBA、GMET）官網之專兼任師資、行政團隊、最新公告、榮譽榜與法規表單下載，於底部「師資公告」按鈕與各學程島嶼抽屜皆可一鍵直達。
- **官方宣傳影片看板**：收錄 33 支經 YouTube oEmbed 驗證的靜宜國際學院、學程、ColleGo! 與 411 嘉年華公開影片，開啟影片時自動暫停背景鋼琴音樂（快捷鍵 `M`）。
- **海面漂流信（Google 試算表永久留名）**：串接 Google Apps Script Web App，訪客留言永久寫入 Google 試算表並於 3D 海面呈現為可點擊的漂流瓶。
- **探索護照與集章圖卡**：記錄 10 座主題島探索／測驗進度與 9 種動物發現紀錄，可於瀏覽器端即時產生 PNG 紀念圖卡與活動核對序號（不蒐集個資）。

### 目錄結構

```text
.
├── index.html               # 頁面主結構、Open Graph 設定與介面彈窗
├── styles.css               # 視覺樣式與桌機／手機 RWD
├── guestbook.js             # 海面漂流信前端模組（支援 Google Apps Script）
├── guestbook.css            # 漂流信面板樣式
├── og-cover.jpg             # LINE / Facebook 分享預覽封面（1200×630）
├── data/
│   └── content.json         # 各島介紹、聯絡資訊、影片清單、FAQ、測驗與 API 設定
├── js/
│   ├── main.js              # 主入口、互動邏輯、影音看板、師資公告、語音與情境對話
│   ├── scene.js             # Three.js 場景、地形、建築、冰山遠景與運鏡
│   ├── living.js            # GLTFLoader 角色與動物載入、關節自然動作、雲鳥帆船
│   ├── features.js          # 自動導覽、第一人稱漫遊、畫風／配色與 Open-Meteo 氣象
│   ├── rpg.js               # 探索護照、測驗、紀念圖卡產生與跨裝置接關碼
│   ├── i18n.js              # 6 語系介面與 12 座 3D 島嶼標籤翻譯模組
│   ├── npc-i18n.js          # 6 語系 NPC 校園情境劇本、動物與對話框翻譯
│   └── campus-hub.js        # 師資資訊館、各系公告、榮譽榜與法規下載整合資料
└── assets/
    ├── audio/               # 背景鋼琴曲（bgm.mp3）與 32 秒 NPC 語音包（npc-voices.mp3）
    ├── models/              # 22 個 Unity / Three.js 相容 .glb（13 角色＋9 精雕動物）
    ├── portraits/           # 13 張角色設定圖頭像（供選角與對話框顯示）
    └── logos/               # 選用本地去背 Logo 放置說明
```

### 本機預覽與部署

本專案為純 ES Module 靜態網頁，無需安裝 Node 套件或執行編譯：

```bash
# 1. 本機啟動靜態伺服器（專案根目錄執行）
python -m http.server 8080

# 2. 開啟瀏覽器瀏覽
# http://localhost:8080
```

推送至 `main` 分支後，GitHub Pages 會於約 1 分鐘內自動建置更新：

```bash
git add -A
git commit -m "Update content"
git push origin main
```

### 日常維護方式

- **更新文字、影片或漂流信後端網址**：編輯 `data/content.json` 即可生效。
- **替換 Unity 3D 角色模型**：將 Unity（透過 `UnityGLTF` 或 `glTFast`）匯出的 Binary `.glb` 覆蓋 `assets/models/` 內同名檔案（正面朝向 `+Z`），詳見 `assets/models/README.txt`。
- **管理漂流信留言**：於綁定的 Google 試算表中將該列 `status` 欄位改為 `hidden` 即可下架。

### 資料來源與免責聲明

本站為非官方整理之互動導覽網站，所有學程資訊、辦公室室號、聯絡方式與影片連結均整理自靜宜大學公開網站（`b011.pu.edu.tw`、`ibap.pu.edu.tw`、`gflep.pu.edu.tw`、`imita.pu.edu.tw`、`gmba.pu.edu.tw`、`gmet.pu.edu.tw`、`flc.pu.edu.tw`、`iec.pu.edu.tw`、`411.pu.edu.tw`）與 ColleGo!（`018073`），查詢日期 `2026-12-23`。最新招生簡章與修業規定請以靜宜大學官方公告為準；站內 RPG 測驗題、角色對話與紀念圖卡僅作導覽互動用途，非正式學位或官方認證。氣象資料來源為 [Open-Meteo](https://open-meteo.com/)（CC BY 4.0）。

---

<a id="english"></a>
## English

A static Three.js 3D interactive campus guide for the **International College, Providence University** (St. Francis Hall, Shalu, Taichung, Taiwan), hosted directly on GitHub Pages with zero build pipeline or backend server required. Program information is compiled from publicly available official Providence University websites and Taiwan's ColleGo! admissions database.

### Archipelago Directory (12 Islands)

| ID | Code | Island | Program / Topic | Office / Source |
|---|---|---|---|---|
| `IC` | `PUIC` | International College Isle | College overview, St. Francis Hall & 3D video billboard | St. Francis Hall 107 |
| `01` | `IBAP` | Global Management Isle | B.B.A. in Global Management | St. Francis Hall 108 |
| `02` | `GFLEP` | Global Foreign Language Education Isle | B.A. in Global Foreign Language Education (renamed Educational Technology & Language Application from AY 116) | St. Francis Hall 210 |
| `03` | `IMITA` | Smart Media & Tech Isle | B.S. in Innovative Media & Information Technology Applications | St. Francis Hall 106 |
| `04` | `GMBA` | GMBA Graduate Peak | Global Master of Business Administration (ESDES / Essex dual & triple degrees) | St. Francis Hall 108 |
| `05` | `GMET` | GMET Graduate Peak | Global Master of Educational Technology | St. Francis Hall 210 |
| `06` | `411` | Global Mobility Cape | 411 Study Abroad Program, ISEP exchange, overseas internships | 411 Study Abroad Center |
| `07` | `USL` | Service Learning Cove | Local community engagement & overseas volunteer teams (Thailand / Philippines) | Service Learning |
| `08` | `FLC` | Language Training Isle | English proficiency prep, English Corner, on-campus tests & certifications | Foreign Language Center |
| `09` | `TECH` | EdTech Support Isle | VR/AR bilingual classrooms, interactive tablets & AI forums | Smart Classrooms |
| `10` | `FAQ` | High School FAQ Isle | Admissions portfolio tips, EMI transition & program comparison | ColleGo! `018073` |
| `MET` | `MET` | Weather Reef | Live temperature & 5-day forecast for 22 Taiwan cities/counties | Open-Meteo (CC BY 4.0) |

### Core Features

- **6-Language Adaptive UI & Dialogue Localization**: Supports Traditional Chinese, English, Japanese, Korean, Vietnamese, and Indonesian across the header, live clock, all 12 3D island labels, welcome picker, all 11 NPC campus scenario scripts, 9 animal interactions, and the Faculty & News Hub—with responsive layout wrapping on desktop and mobile.
- **Interactive 3D Archipelago**: Asymmetric multi-elevation terrain, day/dusk/night lighting transitions, 5 camera presets (keyboard shortcuts `1`–`5`), and responsive desktop/mobile controls.
- **Articulated 3D Characters & Sculpted Animal GLBs**: Ships 22 binary `.glb` models (3 selectable player avatars, 10 island NPCs, and 9 sculpted 3D animals) with named pivot hierarchies (`BodyRoot`, `HeadPivot`, `ArmLPivot`, `ArmRPivot`, `LegLPivot`, `LegRPivot`, `TailPivot`, `WingPivot`) for smooth turning, walk cycles, idle breathing, waving, and species-specific motion.
- **Faculty Directory, Department News & Regulations Hub**: Centralizes verified official links to faculty rosters, administrative teams, department announcements, honors, and downloadable regulations across PU International College and its 5 degree programs (accessible from the bottom dock and each department island drawer).
- **Official Video Wall**: Curated catalog of 33 verified official YouTube videos (college interviews, ColleGo! Open Day talks, VR/AR exhibitions, and 411 Study Abroad highlights). Automatically pauses background piano audio (`M` to toggle) when opened.
- **Permanent Drift-Bottle Guestbook**: Connected to a Google Apps Script Web App backed by Google Sheets; visitor notes persist permanently and render as clickable floating glass bottles in the 3D scene.
- **Exploration Passport & Souvenir Cards**: Tracks visited islands, quiz stamps, and animal sightings locally in `localStorage`, with client-side PNG souvenir card generation and cross-device save codes.

### Local Development & Deployment

No bundler or package installation is needed. Serve the repository root over HTTP:

```bash
python -m http.server 8080
# Open http://localhost:8080
```

Pushing to `main` automatically deploys to GitHub Pages:

```bash
git add -A
git commit -m "Update site"
git push origin main
```

### Maintenance

- **Content & Links**: Edit `data/content.json` for island metadata, video entries, FAQ items, quizzes, and the Google Apps Script endpoint (`site.guestbook.gasUrl`).
- **Custom Unity `.glb` Models**: Export binary `.glb` models from Unity (`UnityGLTF` or `glTFast`, facing `+Z`) and overwrite the matching filenames in `assets/models/` (see `assets/models/README.txt`).
- **Guestbook Moderation**: Change any row's `status` column from `public` to `hidden` in the linked Google Sheet.

### Disclaimer

This is an unofficial interactive guide compiled from publicly available Providence University websites and ColleGo! (verified `2026-12-23`). For official admission guidelines and graduation requirements, please refer to the respective official university pages. Weather data is provided by [Open-Meteo](https://open-meteo.com/) under CC BY 4.0.
