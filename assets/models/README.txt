Unity / Blender 3D 角色模型（.glb）自動載入說明
================================================

本站已內建 Three.js GLTFLoader，支援您將三視圖在 Unity（搭配 UnityGLTF 套件）或 Blender / Tripo3D / Meshy 做好的 3D 角色模型，直接匯出成 `.glb` 放進本資料夾（`site/assets/models/`），網站就會**自動無縫替換**原本的程式角色（且自動縮放至正確比例、對齊地面並開啟陰影）：

【玩家可選主角（3 款）】
- player-explorer.glb  （探險家主角）
- player-scholar.glb   （學者主角）
- player-creator.glb   （創作者主角）

【各島駐點 NPC（10+ 位）】
- hana.glb             （10 高中生解惑島：Hana 學姊）
- marco.glb            （01 寰宇管理島：Marco 學長）
- lyra.glb             （02 寰宇外語教育島：Lyra 學姊）
- pixel.glb            （03 智慧媒體島：Pixel 創作者）
- claire.glb           （04 GMBA 碩士島：Claire 研究生）
- iris.glb             （05 GMET 碩士島：Iris 研究員）
- leo.glb              （06 國際交流島：Leo 領航員）
- mia.glb              （07 社會服務島：Mia 志工隊長）
- ethan.glb            （08 專業訓練島：Ethan 英語角外師）
- novabot.glb          （09 科技支持島：Nova-Bot AI 助教）
- ray.glb              （中央方濟主島：Ray 校園導覽員）
- tom.glb              （中央方濟主島：Tom 市集管理員）

【Unity 匯出 .glb 簡易步驟】
1. 在 Unity Package Manager 安裝免費官方套件 `com.unity.cloud.gltfast` 或 `UnityGLTF`。
2. 在 Hierarchy 選取角色 Prefab → 右鍵 `Export to glTF / GLB`（勾選 Binary `.glb`、正面朝向 +Z）。
3. 將匯出的 `.glb` 檔案依上方檔名放進 `site/assets/models/`，推送到 GitHub Pages 即自動生效！
（若想最快從我們畫好的三視圖直接轉 3D，也可把三視圖圖片上傳到 Tripo3D 或 Meshy 直接生成 `.glb`，再丟進 Unity 微調材質後放進此資料夾。）
