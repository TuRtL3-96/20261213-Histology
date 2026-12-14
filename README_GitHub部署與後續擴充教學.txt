========================================================================
全學期組織學互動判讀與刷題總控台 v3 (Histology Interactive Atlas · v3)
========================================================================

【v3 重大升級項目】
1. ★ 新增「00B｜全學期人名結構・特殊染色法・同名雙胞胎總整理」互動模組（00b_eponyms_stains.html）：
   - 完整收錄六大階段 54 個人名／特殊命名構造（含階段篩選、背誦遮罩、一鍵跳轉各章）
   - 完整收錄附錄一：10 大特殊組織染色法（Wright's, Verhoeff's, Van Gieson, Masson's, Mallory-Azan, PAS, Mucicarmine, Cajal's silver, Orange G, Toluidine blue）
   - 完整收錄附錄二：6 組同名／近音必殺雙胞胎＆三兄弟（Bowman 三兄弟、Langerhans 雙胞胎、Hering vs. Herring、Henle、Meissner、Purkinje）
   - 內建 40 題「人名＆特殊染色法」零容錯英文拼字測驗！
   - 同步將各系統對應的人名與特殊染色重點補充回 01–11 個別章節底部提示卡。

2. ★ 徹底解決線上切片圖片抓不到的問題（v3 智慧圖庫引擎）：
   - 全面改用核實存在之 Wikimedia Commons 檔名，徹底移除會觸發 HTTP 429 限流的 Special:FilePath 轉址。
   - 改由 assets/histo_core.js 以單次批次 CORS API 直接解析高速 CDN 網址（upload.wikimedia.org），加上 no-referrer 與本機快取。
   - 自動防破圖自癒：若單一圖片缺檔或連線異常，自動呼叫 Wikimedia Commons 即時搜圖 API 補載最相關的真實顯微照片。
   - 新增「🔄 換一張實拍」按鈕：每張切片卡片皆可一鍵切換同器官的多張不同真實切片，訓練面對「非課堂玻片」的實戰能力！

【如何部署到 GitHub Pages】
1. 解壓縮 histology_atlas_v3_complete.zip，將內含的全部檔案與資料夾（index.html、histo_registry.js、00_master_flowchart.html、00b_eponyms_stains.html、assets/、exam_focus/、other_chapters/）上傳覆蓋至 GitHub 倉庫根目錄並 Commit changes。
2. 至 Settings -> Pages -> Branch: main / (root) -> Save，靜待約 1 分鐘即可於電腦、平板、手機瀏覽。
