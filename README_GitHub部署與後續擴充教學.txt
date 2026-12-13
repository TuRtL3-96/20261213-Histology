========================================================================
全學期組織學互動判讀與刷題總控台 v2 (Histology Interactive Atlas · Complete Edition)
========================================================================

【一、v2 全學期完整版收錄內容（共 12 份互動網頁）】
1. 總控台與全局導覽：
   - index.html                      總控台入口（3 大考區切換、全站搜尋、進度條、黑白底同步、📝 76 題考題中英文速查視窗）
   - histo_registry.js               全站 12 模組清冊設定檔
   - 00_master_flowchart.html        整體切片判讀流程圖（4 步互動 SVG 決策樹＋跨章 PK 總表＋全站直達按鈕）

2. ⭐ 期末核心五大重點（exam_focus/）：
   - exam_focus/01_skin.html         皮膚系統（表皮 5 層＋考題 B Q10–Q13：背部真皮、黑色素 1:36、Merkel vs Langerhans）
   - exam_focus/02_male_repro.html   男性生殖系統（生精小管、考題 B Q26 Sertoli 吞殘體、輸出小管 vs 副睪、攝護腺 vs 儲精囊）
   - exam_focus/03_female_repro.html 女性生殖系統（考題 B Q1–Q9 完整 9 題：濾泡 4 期特徵、減數分裂、皮質反應、LH、子宮內膜、轉化區）
   - exam_focus/04_urinary.html      泌尿系統（腎小體過濾屏障、112-1 JGA 真題、RAAS、PCT/DCT/集尿管、輸尿管內縱外環、移形上皮）
   - exam_focus/05_endocrine.html    內分泌系統（腦垂體 Herring bodies、甲狀腺/副甲狀腺、腎上腺 G-F-R、松果體腦砂、考題 A Q9 胰島 β 細胞）

3. 🫁 期末同步考區（other_chapters/ 06–07）：
   - other_chapters/06_respiratory.html  呼吸系統（考題 B Q14–Q17：聲帶、嗅覺無杯狀、細支氣管有平滑肌、Type II 修復 Type I）
   - other_chapters/07_eye_ear.html      眼與耳（考題 B Q18–Q25 全部 8 題：輪部幹細胞、外核層、睫狀體無色素、錐桿差異、前庭膜、卵圓/圓窗、靜纖毛）

4. 🫀 全學期完整收錄（other_chapters/ 08–11，整合考題 A Q1–Q50 全部 50 題）：
   - other_chapters/08_digestive_gi.html         消化道（考題 A Q21–Q30）
   - other_chapters/09_liver_pancreas.html       肝膽胰（考題 A Q1–Q10）
   - other_chapters/10_immune_circulatory.html   循環與淋巴免疫（考題 A Q11–Q20, Q31–Q40）
   - other_chapters/11_basic_tissues_nervous.html 四大基本組織與神經系統（考題 A Q41–Q50）

【二、如何本機使用或部署到 GitHub Pages】
- 本機預覽：解壓縮後雙擊 index.html 即可開啟（Wikimedia 公開切片與虛擬顯微鏡連結需要網路）。
- 上傳到 GitHub Pages：
  1. 在 GitHub 建立新倉庫（或覆蓋舊倉庫的檔案），將解壓縮後的全部檔案與資料夾（index.html、histo_registry.js、00_master_flowchart.html、assets/、exam_focus/、other_chapters/）整批拖曳至根目錄並 Commit changes。
  2. 到 Settings -> Pages -> Source 選「Deploy from a branch」，Branch 選「main」與「/ (root)」，按 Save。
  3. 等約 1 分鐘即可取得公開網址，電腦、iPad、手機皆可直接刷題與練英文拼字！

【三、圖片版權與私有截圖提醒】
- 預設切片照片均取自 Wikimedia Commons 開放授權，且附 Histology Guide 虛擬顯微鏡直達連結，公開部署無版權問題。
- 如想加入自己看校內玻片截的圖，點任一卡片「📋 貼上本機圖」再按 Ctrl+V，只會存在你的瀏覽器本機空間（IndexedDB），絕不上傳 GitHub。
