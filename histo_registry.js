/**
 * ============================================================================
 * 全學期組織學互動判讀與刷題總控台 — 章節清冊設定檔 (histo_registry.js · v2)
 * ============================================================================
 * 完整收錄全學期 15 份互動網頁（3 大考區），並完整整合 4 份考題中英文考點與必殺陷阱！
 */
window.HISTO_REGISTRY = {
  siteTitle: '組織學互動判讀與刷題總控台 v6',
  siteSubtitle: '全學期完整版（15 份互動網頁）｜整體判讀流程圖・五大考試核心・呼吸眼耳・消化肝膽胰・循環免疫神經・4 份考題中英文考點＆零容錯拼字測驗',
  regions: [
    {
      id: 'exam_focus',
      name: '期末核心五大重點',
      enName: 'Exam Focus: Flow, Skin, Repro, Urinary, Endocrine',
      icon: '⭐',
      accent: '#f59e0b',
      accentSoft: 'rgba(245, 158, 11, 0.14)',
      accentBorder: 'rgba(245, 158, 11, 0.45)',
      mnemonic: '表皮 5 層＋生精 4 管＋濾泡 4 期＋腎 JGA＋內分泌 G-F-R',
      description: '本次考試最優先衝刺區！包含整體判讀流程圖，以及皮膚、男性生殖、女性生殖、泌尿、內分泌五大系統完整互動頁、實拍切片、PK 表、最新考題中英文考點與英文拼字盲測。',
      storageKey: 'histo_v2_exam_focus_done',
      featuredIds: ['00D', '00C', '00', '00B', '01', '02', '03', '04', '05'],
      modules: [
        {
          id: '00D', stage: '全局破題總覽', color: 'rose', hex: '#f43f5e', countable: false,
          title: '🔥 三段實驗終極衝刺手冊（含 M113 25 題）',
          path: '00d_exam3_ultimate_manual.html',
          note: '完整拆解 7 頁衝刺 PDF（支援黑白底切換）｜3 關器官秒判視覺樹、6 系統 Yes/No、曲細精管核型表、25 題預測、M113 詳解＆拼字測驗',
          keywords: '三段 終極手冊 衝刺 3關 決策樹 M113 真題 25題 預測 對偶輪換 補洞 貓頭鷹眼 Sertoli corona radiata stratum granulosum 雙胞胎 三兄弟 Stage 1 Stage 2 Stage 3'
        },
        {
          id: '00C', stage: '全局破題總覽', color: 'emerald', hex: '#10b981', countable: false,
          title: '🔬 實驗跑台決策樹＆Summary（六大單元）',
          path: '00c_lab_decision_trees.html',
          note: '線上跑台辨圖專用！男性/女性生殖、泌尿、皮膚、呼吸、內分泌六單元決策樹、全數玻片編號、手寫口訣與 Summary 拼字測驗',
          keywords: '跑台 決策樹 實驗 Summary 玻片編號 93W7206 NQ-1-f NQ-2-a NQ-3-d 93W7236 H8700 93W7260 NR-1-a NR-1-g H8495 NR-6-a NP-1-b 93W7120 H8232 93W7130 H8245 NQ-7-a H7495 93W7019 93W7034 YL-02 93W4847 H7870 NO-7-a 93W4875 93W6912 Ho216e H7746 K-2-a NK-1-a 31-6718 NK-5-a Chromophobe Nabothian Theca externa Epiglottis'
        },
        {
          id: '00', stage: '全局破題總覽', color: 'cyan', hex: '#38bdf8', countable: false,
          title: '整體切片判讀流程圖',
          path: '00_master_flowchart.html',
          note: '4 步低倍→高倍 SVG 判讀樹、跨章易混淆雙胞胎 PK 總表、一鍵直達全部 11 章',
          keywords: '流程圖 判讀 flowchart 低倍 高倍 易混淆 PK 總表'
        },
        {
          id: '00B', stage: '全局破題總覽', color: 'amber', hex: '#f59e0b', countable: false,
          title: '人名結構・特殊染色・雙胞胎總表',
          path: '00b_eponyms_stains.html',
          note: '6 大階段 50+ 人名結構、10 種人名染色法、6 組同名近音雙胞胎 PK 與 40 題人名零容錯拼字測驗',
          keywords: 'eponyms stains 人名 染色 雙胞胎 Wharton Barr Haversian Volkmann Howship Nissl Ranvier von Ebner Kerckring Brunner Lieberkuhn Paneth Peyer Glisson Kupffer Disse Ito Mall Hering Rokitansky Aschoff Langerhans Weibel Palade Bundle His Purkinje Hassall Billroth Birbeck Merkel Meissner Pacinian Ruffini Langer lines Henle Huxley Bowman Reinke Kulchitsky Clara Club Kohn Malpighian Goormaghtigh Rathke Herring Descemet Corti Wright Verhoeff Van Gieson Masson Mallory Azan PAS Mucicarmine Cajal Orange G Toluidine'
        },
        {
          id: '01', stage: '五大核心｜皮膚系統', color: 'amber', hex: '#f59e0b', countable: true,
          title: '皮膚系統（Skin）',
          path: 'exam_focus/01_skin.html',
          note: '表皮 5 層、厚皮 vs 薄皮、背部真皮增厚、黑色素 1:36、Merkel vs Langerhans、大小汗腺與受器',
          keywords: 'skin thick thin epidermis dermis hypodermis stratum corneum lucidum granulosum spinosum basale melanocyte Langerhans Birbeck Merkel Meissner Pacinian eccrine apocrine sebaceous arrector pili 背部真皮'
        },
        {
          id: '02', stage: '五大核心｜男性生殖', color: 'violet', hex: '#a855f7', countable: true,
          title: '男性生殖（Male Repro）',
          path: 'exam_focus/02_male_repro.html',
          note: '生精小管、Sertoli 吞噬 residual body、Leydig、輸出小管 vs 副睪靜纖毛、輸精管、攝護腺 vs 儲精囊',
          keywords: 'male testis seminiferous Sertoli Leydig spermiogenesis residual body rete testis efferent ductules epididymis stereocilia ductus deferens vas prostate corpora amylacea seminal vesicle'
        },
        {
          id: '03', stage: '五大核心｜女性生殖', color: 'rose', hex: '#f43f5e', countable: true,
          title: '女性生殖（Female Repro）',
          path: 'exam_focus/03_female_repro.html',
          note: '濾泡 4 期（Balbiani body/annulate lamellae/antrum）、Prophase I→受精完成、皮質反應、LH surge、子宮內膜三期、轉化區',
          keywords: 'female ovary primordial primary secondary Graafian follicle Balbiani annulate lamellae antrum liquor folliculi cortical reaction LH estrogen progesterone uterine gland transformation zone oviduct mammary'
        },
        {
          id: '04', stage: '五大核心｜泌尿系統', color: 'emerald', hex: '#10b981', countable: true,
          title: '泌尿系統（Urinary）',
          path: 'exam_focus/04_urinary.html',
          note: '腎皮髓質、腎小體過濾屏障、JGA 近腎絲球器與 RAAS、PCT vs DCT vs 集尿管、輸尿管內縱外環、膀胱移形上皮',
          keywords: 'urinary kidney cortex medulla glomerulus podocyte Bowman PCT DCT Henle vasa recta collecting duct macula densa JGA renin RAAS ureter bladder urothelium transitional umbrella urethra'
        },
        {
          id: '05', stage: '五大核心｜內分泌系統', color: 'cyan', hex: '#38bdf8', countable: true,
          title: '內分泌系統（Endocrine）',
          path: 'exam_focus/05_endocrine.html',
          note: '腦垂體前後葉＋Herring bodies、甲狀腺膠體＆C 細胞、副甲狀腺、腎上腺 G-F-R 髓質、松果體腦砂、胰島 β 細胞結晶核心',
          keywords: 'endocrine pituitary adenohypophysis neurohypophysis Herring bodies thyroid colloid parafollicular parathyroid chief oxyphil adrenal glomerulosa fasciculata reticularis spongiocytes pineal brain sand islet Langerhans beta'
        }
      ]
    },
    {
      id: 'exam3_extra',
      name: '呼吸與眼耳（期末同步考區）',
      enName: 'Respiratory, Eye & Ear (06–07)',
      icon: '🫁',
      accent: '#38bdf8',
      accentSoft: 'rgba(56, 189, 248, 0.14)',
      accentBorder: 'rgba(56, 189, 248, 0.45)',
      mnemonic: '聲帶鱗狀・嗅無杯狀・細支有肌無軟骨・Type II 補 Type I・前庭連卵圓/鼓連圓',
      description: '完整整合新考題 Q14–Q25 全部中英文考點！涵蓋嗅覺上皮、聲帶、氣管到肺泡演變，以及角膜輪部幹細胞、視網膜十層、錐桿細胞差異與內耳耳蝸／前庭毛細胞。',
      storageKey: 'histo_v2_exam3_extra_done',
      featuredIds: ['06', '07'],
      modules: [
        {
          id: '06', stage: '呼吸系統', color: 'cyan', hex: '#38bdf8', countable: true,
          title: '呼吸系統（Respiratory）',
          path: 'other_chapters/06_respiratory.html',
          note: '聲帶複層扁平、嗅覺上皮無杯狀細胞、氣管→細支氣管有平滑肌無軟骨腺體、Club cell、Type II 修復 Type I',
          keywords: 'respiratory vocal folds olfactory goblet trachea bronchus bronchiole smooth muscle cartilage Club Clara pneumocyte type I type II surfactant blood air barrier'
        },
        {
          id: '07', stage: '特殊感覺｜眼與耳', color: 'violet', hex: '#a855f7', countable: true,
          title: '眼與耳（Eye & Ear）',
          path: 'other_chapters/07_eye_ear.html',
          note: '角膜輪部幹細胞、視網膜 10 層外核層、睫狀體非色素層、錐 vs 桿盤汰換、虹彩 vs 睫狀肌、前庭膜內外淋巴、卵圓/圓窗與毛細胞',
          keywords: 'eye ear cornea limbus retina outer nuclear layer RPE ciliary epithelium iris rod cone macula lutea cochlea scala vestibuli tympani oval round window vestibular membrane stria vascularis hair cell stereocilia microfilaments'
        }
      ]
    },
    {
      id: 'midterm_organs',
      name: '全學期完整收錄（消化・循環・免疫・神經）',
      enName: 'Digestive, Liver, Immune, Circulatory & Basic/Nervous (08–11)',
      icon: '🫀',
      accent: '#10b981',
      accentSoft: 'rgba(16, 185, 129, 0.14)',
      accentBorder: 'rgba(16, 185, 129, 0.45)',
      mnemonic: '胃無杯狀缺外膜・膽囊無下層・HEV 在副皮質・FDC 非 APC・大靜脈外膜縱肌',
      description: '完整收納 50 題期中考卷（Q1–Q50）與全部實習玻片清單！包含消化道全程、肝膽胰、淋巴免疫與心血管，以及四大基本組織與神經系統總整理。',
      storageKey: 'histo_v2_midterm_done',
      featuredIds: ['08', '09', '10', '11'],
      modules: [
        {
          id: '08', stage: '消化系統｜消化道', color: 'emerald', hex: '#10b981', countable: true,
          title: '消化道（Digestive GI Tract）',
          path: 'other_chapters/08_digestive_gi.html',
          note: '食道、胃無杯狀細胞與外膜、賁門 1:1、幽門括約肌環肌、十二指腸 Brunner\'s、空迴腸 Peyer\'s、結腸與 Auerbach\'s plexus',
          keywords: 'digestive esophagus stomach adventitia serosa cardiac fundic pyloric sphincter chief parietal goblet Brunner duodenum jejunum ileum Peyer patch colon crypts Lieberkuhn Auerbach Meissner'
        },
        {
          id: '09', stage: '消化系統｜肝膽胰', color: 'amber', hex: '#f59e0b', countable: true,
          title: '肝臟、膽囊與胰臟',
          path: 'other_chapters/09_liver_pancreas.html',
          note: '肝小葉 vs 肝腺泡 Zone 1-3、肝血竇、Kupffer vs Ito 細胞、Canal of Hering、解毒 Phase I sER、膽囊無 Submucosa、泡心細胞淡染',
          keywords: 'liver hepatocyte Mallory sinusoid central vein portal triad lobule acinus zone Kupffer Ito space of Disse Mall canal of Hering gallbladder submucosa pancreas centroacinar intercalated duct bicarbonate'
        },
        {
          id: '10', stage: '免疫與循環系統', color: 'rose', hex: '#f43f5e', countable: true,
          title: '循環與淋巴免疫系統',
          path: 'other_chapters/10_immune_circulatory.html',
          note: '淋巴結 HEV 在副皮質、扁桃腺無被囊、胸腺 Type I 血胸屏障、FDC 非 APC、脾白髓中央動脈、Purkinje 心內膜、動脈瓣、NO、大小動靜脈',
          keywords: 'lymph node HEV paracortex thymus epithelioreticular blood thymus barrier Hassall tonsil spleen white pulp central artery FDC APC Purkinje endocardium valve atherosclerosis NO nitric oxide arteriole venule AV anastomosis capillary large vein'
        },
        {
          id: '11', stage: '基礎組織與神經系統', color: 'cyan', hex: '#38bdf8', countable: true,
          title: '四大基本組織與神經系統',
          path: 'other_chapters/11_basic_tissues_nervous.html',
          note: '上皮／結締／軟硬骨／肌肉速查＋神經元突觸胞吐、Schwann 不必形成髓鞘、MBP/P0/PMP22 vs Substance P、Auerbach 自主調控、小腦三層',
          keywords: 'epithelium connective cartilage bone muscle skeletal cardiac smooth neuron axon dendrite myelin Schwann neuroglia astrocyte oligodendrocyte microglia ependymal satellite synapse exocytosis MBP PMP22 Substance P cerebellum Purkinje molecular granular'
        }
      ]
    }
  ]
};
