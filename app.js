// ==================== 数据内容（严格对齐个人简历与毕业设计「薪资透镜 PayLens v8.4」实跑成果） ====================

const CAPSTONE_STAGES = [
  {
    idx: "01",
    windowTitle: "01 · 产出：干净分层的应届生招聘与薪资数据库",
    title: "整理干净可查的招聘薪资底表",
    desc: `把杂乱的招聘信息清洗规整，输出<mark class="cap-hl">城市、岗位、学历、技能、薪资</mark>结构化数据，并将历史岗位与应届生岗位<button type="button" class="term-tip-btn" data-term="分开建表" data-tip="不同年代的招聘样本分开存放、分开计算，避免老数据拉偏今天的应届生薪资参考线。">分开建表<span class="tip-icon">ⓘ</span></button>，确保查询结果真实可靠。`,
    points: [
      `核心产出：<mark class="cap-hl">可直接按城市与岗位筛选的干净招聘底表</mark>（区分校招/应届与社招口径）`,
      `核心技术：使用 <mark class="cap-hl">Python + PySpark</mark> 自动完成去重、薪资单位统一与异常值过滤`,
      `质量保障：自动校验缺失字段与数据边界，防止脏数据污染后续图表与预测`
    ],
    visual: `
      <span class="vis-badge">STAGE 01 · 数据清洗产出 · PYTHON + PYSPARK</span>
      <div class="vis-diagram-box">
        <div class="vis-funnel">
          <div class="funnel-step w1"><span>原始招聘文本（薪资格式杂乱 / 混杂重复）</span><span class="funnel-meta">自动采集整理</span></div>
          <div class="funnel-step w2"><span>PySpark 标准化清洗（城市 · 岗位 · 技能 · 月薪）</span><span class="funnel-meta">统一口径</span></div>
          <div class="funnel-step w3"><span>干净可查底表（应届研究库 &amp; 历史对照库分离）</span><span class="funnel-meta">直接供分析</span></div>
        </div>
      </div>
      <div class="vis-flow">
        <span class="vis-chip accent">产出：结构化岗位库</span>
        <span class="vis-chip">Python</span>
        <span class="vis-chip">PySpark</span>
        <span class="vis-chip">数据质量校验</span>
      </div>
    `
  },
  {
    idx: "02",
    windowTitle: "02 · 产出：统一汇总的薪资分析数仓与业务库",
    title: "搭建一键可查的分层数据仓库",
    desc: `用 <mark class="cap-hl">Hive 分层数仓</mark> 把原始岗位逐层加工成现成报表表，再同步到 <mark class="cap-hl">MySQL / SQLite</mark> 业务库，让前台网页秒开查询、数字零误差。`,
    points: [
      `核心产出：<mark class="cap-hl">城市薪资分布、岗位技能热度、行业对比</mark>等现成汇总宽表`,
      `核心技术：<button type="button" class="term-tip-btn" data-term="Hive 分层数仓" data-tip="像工厂流水线逐层加工：原始层留存原数据，明细层做清洗分区，汇总层直接输出给网页看板读取的指标表。">Hive 分层数仓<span class="tip-icon">ⓘ</span></button>（ODS / DWD / ADS）+ <mark class="cap-hl">Spark SQL</mark> 批处理汇总`,
      `稳定交付：双库逐表自动核对结果一致，支持本地数据热更新不中断演示`
    ],
    visual: `
      <span class="vis-badge">STAGE 02 · 分层数仓产出 · HIVE + MYSQL + SQLITE</span>
      <div class="vis-diagram-box">
        <div class="vis-topo-stack">
          <div class="vis-topo-node node-ads">
            <span class="topo-tag">ADS 汇总产出层</span>
            <span class="topo-desc">城市/岗位/技能汇总宽表 → 同步 MySQL / SQLite 秒级查询</span>
          </div>
          <div class="vis-topo-arrow" aria-hidden="true">↑</div>
          <div class="vis-topo-node node-dwd">
            <span class="topo-tag">DWD 清洗明细层</span>
            <span class="topo-desc">按城市等级与年份分区，清晰区分应届生与社招</span>
          </div>
          <div class="vis-topo-arrow green" aria-hidden="true">↑</div>
          <div class="vis-topo-node node-ods">
            <span class="topo-tag">ODS 原始留存层</span>
            <span class="topo-desc">Parquet 列式存储 · 支持随时回溯与重跑</span>
          </div>
        </div>
      </div>
      <div class="vis-note-tag">产出：现成可查的分析宽表与一致的业务数据库</div>
    `
  },
  {
    idx: "03",
    windowTitle: "03 · 产出：可靠的薪资范围预测与双端推理服务",
    title: "输出靠谱的薪资区间估算",
    desc: `综合城市、学历、专业与技能标签，为用户输出<mark class="cap-hl">合理的月薪区间（而不只是一个死板数字）</mark>，并用两套后端互相校验，确保结果可信。`,
    points: [
      `核心产出：<mark class="cap-hl">输入背景即可得出的月薪参考区间</mark>及关键加减分因素`,
      `核心技术：<mark class="cap-hl">scikit-learn 梯度提升树</mark>建模 + <button type="button" class="term-tip-btn" data-term="区间校准" data-tip="结合真实历史分布给出合理价格带（如 10k–14k），避免单点预测误导应届生。">区间校准<span class="tip-icon">ⓘ</span></button>与防泄露验证`,
      `工程落地：用 <mark class="cap-hl">Flask (Python) + Spring Boot (Java)</mark> 完成<button type="button" class="term-tip-btn" data-term="双后端对拍" data-tip="用两种语言各写一套算薪接口，同一输入实时核对两边结果一致，证明模型上线无偏差。">双后端对拍<span class="tip-icon">ⓘ</span></button>零误差`
    ],
    visual: `
      <span class="vis-badge">STAGE 03 · 模型服务产出 · GBRT + FLASK / SPRING BOOT</span>
      <div class="vis-diagram-box">
        <div class="vis-bars">
          <div class="vis-bar-row">
            <div class="vis-bar-label">
              <span>薪资区间估算 <span class="vis-best-pill">核心产出</span></span>
              <span>给出合理薪资带（P10–P90）</span>
            </div>
            <div class="vis-bar-track"><div class="vis-bar-fill" style="width:90%"></div></div>
          </div>
          <div class="vis-bar-row">
            <div class="vis-bar-label">
              <span>跨年与同公司防泄露验证</span>
              <span>杜绝“背答案”虚高评分</span>
            </div>
            <div class="vis-bar-track"><div class="vis-bar-fill" style="width:82%"></div></div>
          </div>
          <div class="vis-bar-row">
            <div class="vis-bar-label">
              <span>Python &amp; Java 双后端一致校验</span>
              <span>实时对拍最大误差 0.000000</span>
            </div>
            <div class="vis-bar-track"><div class="vis-bar-fill" style="width:96%"></div></div>
          </div>
        </div>
      </div>
      <div class="vis-note-tag">产出：可离线/在线运行的薪资预测接口</div>
    `
  },
  {
    idx: "04",
    windowTitle: "04 · 产出：免安装、断网可演示的交互式洞察系统",
    title: "薪资透镜：13 视图交互大屏",
    desc: `把数据分析结果做成<mark class="cap-hl">普通人点开就能看懂的网页应用</mark>，涵盖薪资定位、城市对比、校招专题与地区大屏，并打包成<button type="button" class="term-tip-btn" data-term="单文件应用" data-tip="所有页面、图表与离线估算都装进 1 个 HTML 文件里，断网双击也能直接给面试官或老师演示。">单文件应用<span class="tip-icon">ⓘ</span></button>。`,
    points: [
      `核心产出：<mark class="cap-hl">13 个可交互分析视图</mark>（薪资定位 / 岗位检索 / 双城对比 / 校招看板 / 地区大屏）`,
      `核心技术：<mark class="cap-hl">React 19 + TypeScript + Tailwind v4 + ECharts 6</mark> 响应式图表`,
      `展示体验：内置 <mark class="cap-hl">17 城日夜实景双图</mark>与全链路回放视频，离线双击即用、在线自动增强`
    ],
    visual: `
      <span class="vis-badge">STAGE 04 · 可视化产品 · REACT 19 + ECHARTS 6</span>
      <div class="vis-mini-grid">
        <div class="vis-mini-card">
          <div class="vis-mini-title"><span>月薪区间分布图</span><span>直观查定位</span></div>
          <svg viewBox="0 0 210 112" width="100%" style="height:auto;display:block;">
            <defs>
              <linearGradient id="barG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0071e3"/>
                <stop offset="100%" stop-color="#6366f1"/>
              </linearGradient>
              <linearGradient id="barPeak" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0071e3"/>
                <stop offset="55%" stop-color="#6366f1"/>
                <stop offset="100%" stop-color="#ec4899"/>
              </linearGradient>
            </defs>
            <line x1="6" y1="30" x2="204" y2="30" stroke="rgba(15,23,42,0.06)" stroke-dasharray="3 3"/>
            <line x1="6" y1="58" x2="204" y2="58" stroke="rgba(15,23,42,0.06)" stroke-dasharray="3 3"/>
            <line x1="6" y1="86" x2="204" y2="86" stroke="rgba(15,23,42,0.16)" stroke-width="1"/>
            <rect x="10"  y="78" width="22" height="8" rx="4" fill="url(#barG)" opacity="0.52"/>
            <rect x="43"  y="49" width="22" height="37" rx="4" fill="url(#barG)" opacity="0.72"/>
            <rect x="76"  y="45" width="22" height="41" rx="4" fill="url(#barG)" opacity="0.84"/>
            <rect x="109" y="20" width="22" height="66" rx="4" fill="url(#barPeak)"/>
            <rect x="142" y="57" width="22" height="29" rx="4" fill="url(#barG)" opacity="0.72"/>
            <rect x="175" y="66" width="22" height="20" rx="4" fill="url(#barG)" opacity="0.54"/>
            <text x="120" y="13" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0071e3">17城日夜双图</text>
            <text x="21"  y="101" text-anchor="middle" font-size="8" font-weight="600" fill="#6e6e73">&lt;5K</text>
            <text x="54"  y="101" text-anchor="middle" font-size="8" font-weight="600" fill="#6e6e73">5-8K</text>
            <text x="87"  y="101" text-anchor="middle" font-size="8" font-weight="600" fill="#6e6e73">8-10K</text>
            <text x="120" y="101" text-anchor="middle" font-size="8" font-weight="700" fill="#0071e3">10-15K</text>
            <text x="153" y="101" text-anchor="middle" font-size="8" font-weight="600" fill="#6e6e73">15-20K</text>
            <text x="186" y="101" text-anchor="middle" font-size="8" font-weight="600" fill="#6e6e73">20K+</text>
          </svg>
        </div>
        <div class="vis-mini-card">
          <div class="vis-mini-title"><span>高频技能雷达</span><span>看懂加分项</span></div>
          <svg viewBox="0 0 210 112" width="100%" style="height:auto;display:block;">
            <circle cx="48" cy="54" r="28" fill="rgba(0,113,227,0.16)" stroke="#0071e3" stroke-width="1.3"/>
            <text x="48" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0071e3">SQL</text>
            <circle cx="106" cy="34" r="22" fill="rgba(99,102,241,0.16)" stroke="#6366f1" stroke-width="1.3"/>
            <text x="106" y="38" text-anchor="middle" font-size="9.5" font-weight="700" fill="#5e5ce6">Python</text>
            <circle cx="108" cy="78" r="19" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="1.3"/>
            <text x="108" y="82" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">Java</text>
            <circle cx="158" cy="40" r="20" fill="rgba(236,72,153,0.14)" stroke="#ec4899" stroke-width="1.3"/>
            <text x="158" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="#be185d">Spark</text>
            <circle cx="164" cy="82" r="19" fill="rgba(249,115,22,0.14)" stroke="#f97316" stroke-width="1.3"/>
            <text x="164" y="85" text-anchor="middle" font-size="9" font-weight="700" fill="#c2410c">Kafka</text>
          </svg>
        </div>
      </div>
      <div class="vis-note-tag">产出：离线即开的单文件「薪资透镜 v8.4」</div>
    `
  },
  {
    idx: "05",
    windowTitle: "05 · 产出：直接帮毕业生做求职决策的实用工具",
    title: "简历评估、双 Offer 对比与导出",
    desc: `不只是看图表，而是直接输出<mark class="cap-hl">个人求职行动建议</mark>：该补哪项技能、两份 Offer 哪个扣除房租后更划算、还能一键导出答辩图表。`,
    points: [
      `核心产出：<mark class="cap-hl">个人技能差距清单 + 涨薪模拟 + 双 Offer 实际结余对比</mark>`,
      `隐私安全：<button type="button" class="term-tip-btn" data-term="端侧简历解析" data-tip="PDF/Word 简历只在你自己的浏览器本地解析，绝不上传服务器，关掉网页立即销毁。">端侧简历解析<span class="tip-icon">ⓘ</span></button>（本地读档离页即毁，保护个人隐私）`,
      `答辩交付：一键导出 <mark class="cap-hl">CSV 汇总表与论文摘要 Markdown</mark>，并支持在线数据热更新`
    ],
    visual: `
      <span class="vis-badge">STAGE 05 · 实用决策产出 · 隐私本地闭环</span>
      <div class="vis-diagram-box">
        <div class="vis-panel-mock">
          <div class="vis-mock-inputs">
            <div class="vis-mock-field"><span>简历诊断</span><strong>本地解析 + 技能差距清单</strong></div>
            <div class="vis-mock-field"><span>Offer 决策</span><strong>扣房租对比实际结余</strong></div>
            <div class="vis-mock-field"><span>一键导出</span><strong>CSV 汇总表 + 论文摘要</strong></div>
          </div>
          <div class="vis-mock-result">
            <svg viewBox="0 0 160 82" width="100%" style="height:auto;display:block;">
              <defs>
                <linearGradient id="gGauge" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#0071e3"/>
                  <stop offset="100%" stop-color="#6366f1"/>
                </linearGradient>
              </defs>
              <path d="M 18 72 A 62 62 0 0 1 142 72" fill="none" stroke="rgba(15,23,42,0.1)" stroke-width="10" stroke-linecap="round"/>
              <path d="M 18 72 A 62 62 0 0 1 124 30" fill="none" stroke="url(#gGauge)" stroke-width="10" stroke-linecap="round"/>
              <text x="80" y="64" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0071e3">从数据到决策</text>
            </svg>
            <div class="vis-gauge-label">帮应届生算清薪资、技能与城市选择</div>
          </div>
        </div>
      </div>
      <div class="vis-note-tag">产出：可落地的个人求职助手与论文素材包</div>
    `
  }
];

const PROJECTS = [
  {
    code: "01",
    accent: "#E85D3F",
    roles: ["risk", "da"],
    year: "2026 — 2027",
    badge: "01 · 信用风控 · v2.9",
    featured: true,
    labId: "credit",
    name: "信贷标尺 CreditRuler",
    pitch30s: "【01 信贷标尺 CreditRuler】\n用 52 万笔真实借贷记录自动给借款人打信用分，帮银行判断「借不借、借多少、收多少利息」。\n亮点：支持双客户对比、审批阈值敏感性分析与月度稳定性监控，23 项自动检测全过。\n技术：Python / Spark / Hive 分层表 / 信用评分卡模型 / FastAPI + React。",
    points: [
      { k: "做什么", v: "用 52 万笔真实借贷记录给借款人打信用分，帮银行判断「借不借、借多少、收多少利息」。" },
      { k: "看点", v: "可对比两位客户分差、测算利差与违约损失敏感性，持续监测稳定性（23 项检测全过）。" },
      { k: "技术", v: "Python · Spark · Hive 数据表 · 评分卡模型 · FastAPI + React。" }
    ],
    tags: ["Python", "Spark", "Hive", "评分卡模型", "React"]
  },
  {
    code: "02",
    accent: "#65A30D",
    roles: ["risk", "da"],
    year: "2026 — 2027",
    badge: "02 · 地理选址 · v2.4",
    featured: true,
    labId: "site",
    name: "网点罗盘 SiteCompass",
    pitch30s: "【02 网点罗盘 SiteCompass】\n结合 2026 年高德真实网点与人口分布，帮银行找出珠三角 9 座城市最缺网点、人流最旺的新开位置。\n亮点：支持多点位对比、500m–3km 覆盖率与权重稳定性校验，一键跳转高德/百度/腾讯地图看实景（26 项检测全过）。\n技术：高德地图接口 / Python / Hive 分区 / 核密度热力图 / FastAPI。",
    points: [
      { k: "做什么", v: "结合 2026 年高德真实网点与人口分布，帮银行找出珠三角 9 市最缺网点的新开位置。" },
      { k: "看点", v: "支持多点位对比、测算是否分流老网点，并可一键跳转高德/百度/腾讯地图看实景。" },
      { k: "技术", v: "高德地图接口 · Python · Hive 分区 · 核密度热力图 · FastAPI。" }
    ],
    tags: ["高德地图", "Python", "Hive", "热力地图", "FastAPI"]
  },
  {
    code: "03",
    accent: "#059669",
    roles: ["da", "de"],
    year: "2026 — 2027",
    badge: "03 · 客户留存 · v2.3",
    featured: true,
    labId: "retail",
    name: "留存雷达 RetainRadar",
    pitch30s: "【03 留存雷达 RetainRadar】\n分析 106 万条真实电商订单，把客户分成 8 类并提前找出 90 天内可能流失的老客。\n亮点：内置 25 群组月度复购热力图与「发券召回」盈亏平衡测算（19 项检测全过）。\n技术：Spark / Hive / HBase 毫秒级查询 / 客户分群与流失预测模型。",
    points: [
      { k: "做什么", v: "分析 106 万条真实电商订单，把客户分成 8 类并提前找出 90 天内可能流失的老客。" },
      { k: "看点", v: "可查看各批新客每月的复购热力图，并模拟「发券召回」能降低多少流失率。" },
      { k: "技术", v: "Spark · Hive · HBase 毫秒级查询 · 客户分群与流失预测模型。" }
    ],
    tags: ["Spark", "Hive", "HBase", "客户分群", "流失预测"]
  },
  {
    code: "04",
    accent: "#0891B2",
    roles: ["de", "da"],
    year: "2026 — 2027",
    badge: "04 · 实时监控 · v2.3",
    featured: true,
    labId: "ops",
    name: "交易哨兵 StreamGuard",
    pitch30s: "【04 交易哨兵 StreamGuard】\n实时盯着电商成交额与退单率，遇到爆单或故障骤降几秒内动态报警并跟踪处理进度。\n亮点：支持在线调灵敏度（防误报）、18 组规则延迟对比与一键故障演练，20 项检测全过。\n技术：Spark 实时计算 / 动态阈值算法 / 实时推送 / SQLite 工单看板。",
    points: [
      { k: "做什么", v: "实时盯着电商成交额与退单率，遇到爆单或故障骤降，几秒内报警并跟踪处理进度。" },
      { k: "看点", v: "支持拖动滑块调报警灵敏度（防误报），还能一键演练「突然退单暴增」。" },
      { k: "技术", v: "Spark 实时计算 · 动态阈值算法 · 实时推送 · SQLite 工单看板。" }
    ],
    tags: ["Spark 实时流", "动态预警", "实时推送", "SQLite"]
  },
  {
    code: "05",
    accent: "#2563EB",
    roles: ["da", "de"],
    year: "2026 — 2027",
    badge: "05 · 实验评估 · v2.9",
    featured: true,
    labId: "clickstream",
    name: "实验天平 LabScale",
    pitch30s: "【05 实验天平 LabScale】\n统计 47 万条用户浏览到下单行为，用 A/B 对比实验判断「网页改版到底能不能多成交」。\n亮点：内置 1,000 次 A/A 假阳性校准、SRM 功效与偷看陷阱模拟，如实保留无提升结论（16 项检测全过）。\n技术：Spark / 转化漏斗分析 / 统计显著性检验 / SQLite 实验台账。",
    points: [
      { k: "做什么", v: "统计 47 万条浏览到下单行为，用 A/B 对比实验判断「网页改版到底能不能多成交」。" },
      { k: "看点", v: "内置模拟器演示「提前偷看结果」的误判风险，并如实保留无提升的实验结论。" },
      { k: "技术", v: "Spark · 转化漏斗分析 · 统计显著性检验 · SQLite 实验台账。" }
    ],
    tags: ["Spark", "转化漏斗", "A/B 测试", "统计检验"]
  },
  {
    code: "06",
    accent: "#7C3AED",
    roles: ["da", "de"],
    year: "2026 — 2027",
    badge: "06 · 毕业设计 · v8.4",
    featured: true,
    labId: "paylens",
    name: "薪资透镜 PayLens",
    pitch30s: "【06 薪资透镜 PayLens（毕业设计 v8.4）】\n汇总 14 万条真实招聘数据（历史库与应届库严格分开），帮毕业生查真实薪资范围。\n亮点：本地解析简历、对比双 Offer 结余，完成防泄漏切分/Hive 分区裁剪、108 万级 Spark 压测与 Spring Boot 3,712 QPS 对拍（18 项检测全过）。\n技术：Spark / Hive / MySQL / React 19 / Spring Boot。",
    points: [
      { k: "做什么", v: "汇总 14 万条真实招聘数据（历史库与应届库严格分开），帮毕业生查真实薪资范围。" },
      { k: "看点", v: "本地上传简历测算涨薪空间，对比双 Offer 结余；Spring Boot 压测达 3,712 QPS（0 误差对拍）。" },
      { k: "技术", v: "Spark 百万级压测 · Hive · MySQL 双库校验 · React 19 · Spring Boot。" }
    ],
    tags: ["Spark", "Hive", "MySQL", "React 19", "Spring Boot"]
  }
];

// 暴露 30 秒简介映射表，供画廊卡片与 #lab 面板复用
window.RESUME_PITCH_MAP = Object.fromEntries(PROJECTS.map((p) => [p.labId, p.pitch30s]));

const SKILLS = [
  {
    name: "SQL 与数仓建模",
    level: "核心主力",
    tier: 5,
    note: "多表关联、窗口函数、ODS/DWD/DWS/ADS 分层建模。",
    tools: ["SQL", "窗口函数", "Hive 分层"]
  },
  {
    name: "Python 数据与建模",
    level: "核心主力",
    tier: 5,
    note: "自动清洗、评分卡与流失预测、A/B 统计检验。",
    tools: ["Python", "Pandas", "scikit-learn"]
  },
  {
    name: "Spark · Hive · HBase",
    level: "工程实践",
    tier: 4,
    note: "批处理与实时流预警、分区数仓、毫秒级点查。",
    tools: ["PySpark", "Streaming", "HBase"]
  },
  {
    name: "数据分析与可视化",
    level: "熟练应用",
    tier: 4,
    note: "把复杂指标转化为直观清晰的交互图表，让业务与非技术读者一眼看懂结论。",
    tools: ["Excel", "R", "ECharts", "高德地图"]
  },
  {
    name: "前后端全栈交付",
    level: "独立落地",
    tier: 4,
    note: "独立完成数据接口、交互网页与自动化回归测试。",
    tools: ["FastAPI", "Spring Boot", "React 19"]
  },
  {
    name: "Hadoop 与 Linux",
    level: "基础掌握",
    tier: 3,
    note: "分布式存储、Shell 自动化脚本与进程监控排错。",
    tools: ["Hadoop", "Linux", "Shell"]
  }
];

// ==================== 初始化与滚动叙事引擎 ====================
document.addEventListener("DOMContentLoaded", () => {
  initGeminiBreathingAurora();
  renderGalleryCards();
  renderSkills();
  initIntersectionAnimations();
  initScrollEngine();
  initMouseTiltAndSpotlight();
  initUtilities();
});

// 0. Gemini 移动端风格呼吸感流光背景（柔和蓝/紫/青/粉光团周期呼吸流动 + 轻微跟随鼠标）
function initGeminiBreathingAurora() {
  const canvas = document.getElementById("geminiAuroraCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w = 0;
  let h = 0;
  let mx = 0.5;
  let my = 0.5;
  let smx = 0.5;
  let smy = 0.5;

  function resize() {
    // 降低内部渲染分辨率以保持极低 GPU 占用且天然柔焦
    w = canvas.width = Math.max(480, Math.floor(window.innerWidth * 0.5));
    h = canvas.height = Math.max(320, Math.floor(window.innerHeight * 0.5));
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener(
    "mousemove",
    (e) => {
      mx = e.clientX / window.innerWidth;
      my = e.clientY / window.innerHeight;
    },
    { passive: true }
  );

  const lights = [
    { bx: 0.2,  by: 0.22, r: 0.55, sx: 0.14, sy: 0.11, sp: 0.0055, ph: 0.0,  c: [66, 133, 244],  a: 0.2  }, // Gemini Blue
    { bx: 0.78, by: 0.28, r: 0.52, sx: 0.12, sy: 0.14, sp: 0.0048, ph: 1.7,  c: [155, 114, 203], a: 0.19 }, // Gemini Violet
    { bx: 0.52, by: 0.78, r: 0.54, sx: 0.15, sy: 0.1,  sp: 0.0042, ph: 3.1,  c: [217, 101, 112], a: 0.13 }, // Gemini Rose
    { bx: 0.82, by: 0.76, r: 0.48, sx: 0.11, sy: 0.12, sp: 0.0051, ph: 4.5,  c: [36, 198, 220],  a: 0.15 }  // Aqua Cyan
  ];

  let t = 0;
  function render() {
    t += 1;
    smx += (mx - smx) * 0.03;
    smy += (my - smy) * 0.03;

    // 明暗自适应底色：亮色柔白珠光 / 暗黑深空极光
    const isDark = document.documentElement.classList.contains("theme-dark");
    ctx.fillStyle = isDark ? "#090e1a" : "#f7f8fc";
    ctx.fillRect(0, 0, w, h);

    // 整体呼吸系数（约 12 秒柔和起伏）
    const breath = 0.88 + 0.18 * Math.sin(t * 0.012);

    for (let i = 0; i < lights.length; i++) {
      const L = lights[i];
      const cx = (L.bx + Math.sin(t * L.sp + L.ph) * L.sx + (smx - 0.5) * 0.08) * w;
      const cy = (L.by + Math.cos(t * L.sp * 0.9 + L.ph) * L.sy + (smy - 0.5) * 0.08) * h;
      const rad = Math.max(w, h) * L.r * (breath + 0.08 * Math.sin(t * 0.015 + i));
      const alpha = Math.min(0.42, L.a * (isDark ? 1.35 : 1) * (0.85 + 0.2 * Math.sin(t * 0.014 + L.ph)));

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, `rgba(${L.c[0]}, ${L.c[1]}, ${L.c[2]}, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${L.c[0]}, ${L.c[1]}, ${L.c[2]}, ${(alpha * 0.35).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${L.c[0]}, ${L.c[1]}, ${L.c[2]}, 0)`);

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    if (!reduced) {
      requestAnimationFrame(render);
    }
  }
  render();
}

// 1. 渲染横向画廊卡片（与 #lab 01–06 严格一一对应，点击直达对应交互分区）
function renderGalleryCards() {
  const rail = document.getElementById("galleryRail");
  rail.innerHTML = PROJECTS.map(
    (p) => `
    <article class="apple-proj-card interactive-card ${p.featured ? "featured" : ""}" style="--card-accent:${p.accent}" data-accent="${p.accent}" data-roles="${(p.roles || []).join(",")}" ${p.labId ? `data-lab-target="${p.labId}" role="button" tabindex="0" aria-label="前往 ${p.name} 交互分区"` : ""}>
      <div>
        <div class="proj-top-row proj-top-row-clean">
          <span class="proj-badge">${p.badge}</span>
        </div>
        <h3 class="proj-name">${p.name}</h3>
        ${p.points ? `<ul class="proj-points">${p.points.map((item) => `<li><strong>${item.k}：</strong>${item.v}</li>`).join("")}</ul>` : `<p class="proj-desc">${p.desc || ""}</p>`}
      </div>
      <div class="proj-bottom-wrap">
        <div class="proj-tags">
          ${p.tags.map((t) => `<span>${t}</span>`).join("")}
        </div>
        ${p.labId ? `<div class="proj-launch-row"><button type="button" class="proj-copy-pitch-btn" data-copy-pitch="${p.labId}" title="复制 30 秒项目简介">复制简介</button><button type="button" class="proj-launch-btn" data-lab-btn="${p.labId}">体验 ${p.code} 交互区 ↗</button></div>` : ""}
      </div>
    </article>
  `
  ).join("");

  rail.querySelectorAll("[data-copy-pitch]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof window.resumeCopyPitch === "function") {
        window.resumeCopyPitch(btn.dataset.copyPitch);
      }
    });
  });

  rail.querySelectorAll("[data-lab-target]").forEach((card) => {
    const go = (targetId) => {
      if (typeof window.openPortfolioProject === "function") {
        window.openPortfolioProject(targetId, true);
      }
    };
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-copy-pitch]")) return;
      const btn = e.target.closest("[data-lab-btn]");
      const id = btn ? btn.dataset.labBtn : card.dataset.labTarget;
      if (id) go(id);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go(card.dataset.labTarget);
      }
    });
  });
}

// 2. 渲染无百分数的能力分级 Bento 技能卡片
function renderSkills() {
  const list = document.getElementById("appleSkillList");
  list.className = "skill-bento-grid";
  list.innerHTML = SKILLS.map((s) => {
    const dots = Array.from({ length: 5 }, (_, i) => `<span class="tier-dot ${i < s.tier ? "on" : ""}"></span>`).join("");
    return `
    <div class="skill-bento-card">
      <div class="skill-bento-head">
        <span class="skill-bento-name">${s.name}</span>
        <span class="skill-level-pill tier-${s.tier}">${s.level}</span>
      </div>
      <div class="skill-tier-dots" aria-label="熟练度等级 ${s.tier} / 5">${dots}</div>
      <p class="skill-bento-note skill-note">${s.note}</p>
      <div class="skill-tool-chips">${s.tools.map((t) => `<span>${t}</span>`).join("")}</div>
    </div>`;
  }).join("");
}

// 3. 滚入视口优雅淡入 + 技能条动画
function initIntersectionAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          entry.target.querySelectorAll(".skill-fill").forEach((bar) => {
            bar.style.width = `${bar.dataset.pct}%`;
          });
        }
      });
    },
    { threshold: 0.16 }
  );

  document.querySelectorAll(".fade-up").forEach((el) => observer.observe(el));
}

// 4. 核心 Apple 滚动驱动引擎（纯下滑即可触发全部交互）
function initScrollEngine() {
  const progressBar = document.getElementById("scrollProgressBar");

  // Hero 元素
  const heroTrack = document.getElementById("hero");
  const heroContent = document.getElementById("heroContent");
  const heroCopy = document.getElementById("heroCopy");
  const heroAura = document.getElementById("heroAura");
  const titaniumStage = document.getElementById("titaniumStage");
  const hlCards = Array.from(document.querySelectorAll(".hl-card"));
  const scrollCue = document.getElementById("scrollCue");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Manifesto 词条卡片元素
  const manifestoTrack = document.getElementById("manifesto");
  const keywordCards = Array.from(document.querySelectorAll(".keyword-card"));
  const manifestoCounter = document.getElementById("manifestoCounter");

  // Capstone 元素：预先渲染全部 5 张叠层卡片，滚动时连续平滑滑动切换
  const capstoneTrack = document.getElementById("capstone");
  const stageCounter = document.getElementById("stageCounter");
  const copyBox = document.getElementById("capstoneCopyBox");
  const macTitle = document.getElementById("macWindowTitle");
  const macScreen = document.getElementById("macScreen");
  const stageDots = Array.from(document.querySelectorAll(".stage-dot"));

  copyBox.innerHTML = CAPSTONE_STAGES.map(
    (s, i) => `
    <div class="copy-slide ${i === 0 ? "is-active" : ""}" data-idx="${i}">
      <h3 class="cap-stage-title">${s.title}</h3>
      <p class="cap-stage-desc">${s.desc}</p>
      <ul class="cap-stage-list">
        ${s.points.map((p) => `<li>${p}</li>`).join("")}
      </ul>
    </div>
  `
  ).join("");

  macScreen.innerHTML = CAPSTONE_STAGES.map(
    (s, i) => `
    <div class="screen-slide ${i === 0 ? "is-active" : ""}" data-idx="${i}">
      ${s.visual}
    </div>
  `
  ).join("");

  const copySlides = Array.from(copyBox.querySelectorAll(".copy-slide"));
  const screenSlides = Array.from(macScreen.querySelectorAll(".screen-slide"));
  let currentCapstoneIdx = -1;

  // 带停留平台期的平滑曲线：每张卡片在中间段清晰停留，进入切换区后丝滑滑向下一张
  function dwellMap(rawPos) {
    const base = Math.floor(rawPos);
    const frac = rawPos - base;
    // 前 32% 和后 12% 轻微停留，中间 56% 平滑 S 曲线过渡
    const dwellStart = 0.28;
    const dwellEnd = 0.88;
    let t = 0;
    if (frac <= dwellStart) {
      t = 0;
    } else if (frac >= dwellEnd) {
      t = 1;
    } else {
      const u = (frac - dwellStart) / (dwellEnd - dwellStart);
      t = u * u * (3 - 2 * u); // smoothstep
    }
    return base + t;
  }

  function updateCapstoneContinuous(cp) {
    const maxIdx = CAPSTONE_STAGES.length - 1;
    const rawPos = clamp01(cp) * maxIdx;
    const smoothPos = Math.min(maxIdx, dwellMap(rawPos));
    const nearestIdx = Math.min(maxIdx, Math.max(0, Math.round(smoothPos)));

    if (nearestIdx !== currentCapstoneIdx) {
      currentCapstoneIdx = nearestIdx;
      const s = CAPSTONE_STAGES[nearestIdx];
      stageCounter.textContent = s.idx;
      macTitle.textContent = s.windowTitle;
      stageDots.forEach((d, i) => d.classList.toggle("active", i === nearestIdx));
    }

    copySlides.forEach((el, i) => {
      const delta = i - smoothPos; // 0=当前，>0=下方待入场，<0=上方已滑走
      const absD = Math.abs(delta);
      const opacity = clamp01(1 - absD * 1.35);
      if (absD < 0.008) {
        el.style.opacity = "1";
        el.style.transform = "translate3d(0, 0, 0)";
      } else {
        const ty = Math.round(delta * 56);
        const sc = 1 - Math.min(absD, 1) * 0.035;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${ty}px, 0) scale(${sc.toFixed(4)})`;
      }
      el.classList.toggle("is-active", absD < 0.45);
    });

    screenSlides.forEach((el, i) => {
      const delta = i - smoothPos;
      const absD = Math.abs(delta);
      const opacity = clamp01(1 - absD * 1.25);
      if (absD < 0.008) {
        el.style.opacity = "1";
        el.style.transform = "translate3d(0, 0, 0)";
      } else {
        const ty = Math.round(delta * 74);
        const sc = 1 - Math.min(absD, 1) * 0.045;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${ty}px, 0) scale(${sc.toFixed(4)})`;
      }
      el.classList.toggle("is-active", absD < 0.45);
    });
  }

  // 移动端专属毕业设计横滑卡片 + 顶部胶囊双向联动
  const capMobileTabs = document.getElementById("capMobileTabs");
  const capMobileViewport = document.getElementById("capMobileViewport");
  const capMobileRail = document.getElementById("capMobileRail");
  const MOBILE_TAB_NAMES = ["01 岗位底表", "02 分层数仓", "03 薪资预测", "04 交互大屏", "05 简历对比"];

  if (capMobileTabs && capMobileRail && capMobileViewport) {
    capMobileTabs.innerHTML = MOBILE_TAB_NAMES.map(
      (label, i) => `<button class="cap-m-tab ${i === 0 ? "active" : ""}" data-mstep="${i}" role="tab">${label}</button>`
    ).join("");

    capMobileRail.innerHTML = CAPSTONE_STAGES.map(
      (s, i) => `
      <article class="cap-m-card" data-mcard="${i}">
        <div class="cap-m-head">
          <span class="cap-m-num">${s.idx} / 05</span>
          <span class="cap-m-swipe-hint">${i < 4 ? "左滑看下一阶段 →" : "← 右滑回看"}</span>
        </div>
        <h3 class="cap-m-title">${s.title}</h3>
        <p class="cap-m-desc">${s.desc}</p>
        <ul class="cap-stage-list">
          ${s.points.map((p) => `<li>${p}</li>`).join("")}
        </ul>
        <div class="cap-m-visual">
          ${s.visual}
        </div>
      </article>
    `
    ).join("");

    const mTabs = Array.from(capMobileTabs.querySelectorAll(".cap-m-tab"));
    const mCards = Array.from(capMobileRail.querySelectorAll(".cap-m-card"));

    function setActiveMobileTab(idx) {
      mTabs.forEach((t, i) => {
        t.classList.toggle("active", i === idx);
        if (i === idx) {
          t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    }

    mTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const idx = Number(tab.dataset.mstep);
        const card = mCards[idx];
        if (!card) return;
        const targetLeft = card.offsetLeft - (capMobileViewport.clientWidth - card.offsetWidth) / 2;
        capMobileViewport.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
        setActiveMobileTab(idx);
      });
    });

    let mScrollTimer = null;
    capMobileViewport.addEventListener("scroll", () => {
      clearTimeout(mScrollTimer);
      mScrollTimer = setTimeout(() => {
        const center = capMobileViewport.scrollLeft + capMobileViewport.clientWidth / 2;
        let closest = 0;
        let minDist = Infinity;
        mCards.forEach((card, i) => {
          const cardCenter = card.offsetLeft + card.offsetWidth / 2;
          const dist = Math.abs(cardCenter - center);
          if (dist < minDist) {
            minDist = dist;
            closest = i;
          }
        });
        setActiveMobileTab(closest);
      }, 60);
    }, { passive: true });
  }

  // 允许点击底部指示点快速跳到对应滚动位置（桌面端）
  stageDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const step = Number(dot.dataset.step);
      const trackTop = capstoneTrack.offsetTop;
      const scrollable = capstoneTrack.offsetHeight - window.innerHeight;
      const targetY = trackTop + (step / (CAPSTONE_STAGES.length - 1)) * scrollable;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    });
  });

  // Gallery 元素
  const galleryTrack = document.getElementById("gallery");
  const galleryViewport = document.querySelector(".gallery-viewport");
  const galleryRail = document.getElementById("galleryRail");
  const galleryProgressText = document.getElementById("galleryProgressText");

  if (galleryViewport) {
    galleryViewport.addEventListener("scroll", () => {
      if (window.innerWidth > 960) return;
      const maxScroll = Math.max(1, galleryViewport.scrollWidth - galleryViewport.clientWidth);
      const ratio = clamp01(galleryViewport.scrollLeft / maxScroll);
      const num = Math.min(PROJECTS.length, Math.max(1, Math.round(ratio * (PROJECTS.length - 1)) + 1));
      galleryProgressText.textContent = `${String(num).padStart(2, "0")} / 0${PROJECTS.length}`;
    }, { passive: true });
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function sectionProgress(el) {
    const rect = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp01(-rect.top / total);
  }

  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const docMax = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${docMax > 0 ? (scrollY / docMax) * 100 : 0}%`;

      // (1) Hero 丝滑视差 + 3D 产品转身（去掉全屏 blur 避免与液态玻璃冲突卡顿，平滑交接给第二幕）
      const hp = sectionProgress(heroTrack);
      if (!reducedMotion && window.innerWidth > 960) {
        const turnP = clamp01(hp / 0.55);
        const exitP = clamp01((hp - 0.55) / 0.45);
        const easeExit = exitP * exitP * (3 - 2 * exitP);
        heroAura.style.transform = `translate(-50%, -50%) scale(${0.92 + turnP * 0.45})`;
        heroAura.style.opacity = `${1 - easeExit * 0.6}`;
        titaniumStage.style.transform = `scale(${1 + turnP * 0.09}) rotateY(${-turnP * 9}deg)`;
        heroCopy.style.transform = `translate3d(0, ${(-hp * 42).toFixed(1)}px, 0)`;
        heroContent.style.opacity = `${(1 - easeExit * 0.72).toFixed(3)}`;
        heroContent.style.transform = `translate3d(0, ${(-easeExit * 36).toFixed(1)}px, 0) scale(${(1 - easeExit * 0.04).toFixed(4)})`;

        hlCards.forEach((card, idx) => {
          const start = 0.06 + idx * 0.08;
          card.classList.toggle("lit", hp >= start && hp < 0.75);
        });
      } else {
        heroContent.style.opacity = "1";
        heroContent.style.transform = "none";
        heroCopy.style.transform = "none";
        titaniumStage.style.transform = "none";
        heroAura.style.transform = "translate(-50%, -50%) scale(0.92)";
        heroAura.style.opacity = "1";
      }
      scrollCue.style.opacity = `${Math.max(0, 1 - hp * 10)}`;

      // (2) Manifesto 词条随滚动丝滑接力弹出（移动端进入视口即全部顺畅弹出）
      const mRect = manifestoTrack.getBoundingClientRect();
      if (window.innerWidth <= 960) {
        const mobileIn = mRect.top < window.innerHeight * 0.88;
        keywordCards.forEach((card, idx) => {
          card.classList.toggle("popped", mobileIn);
          card.classList.toggle("latest", mobileIn && idx === keywordCards.length - 1);
        });
        manifestoCounter.textContent = `0${keywordCards.length} / 0${keywordCards.length}`;
      } else {
        const mTotal = manifestoTrack.offsetHeight - window.innerHeight;
        const mp = mTotal > 0 ? clamp01(-mRect.top / mTotal) : 0;
        const enterP = clamp01((window.innerHeight - mRect.top) / (window.innerHeight * 0.85));

        let poppedCount = 0;
        if (enterP > 0.25) {
          poppedCount = Math.min(
            keywordCards.length,
            Math.max(1, Math.floor(mp * (keywordCards.length - 0.15)) + 1)
          );
        }
        keywordCards.forEach((card, idx) => {
          card.classList.toggle("popped", idx < poppedCount);
          card.classList.toggle("latest", idx === poppedCount - 1);
        });
        manifestoCounter.textContent = `${String(Math.max(1, poppedCount)).padStart(2, "0")} / 0${keywordCards.length}`;
      }

      // (3) Capstone：桌面端连续滚动驱动，移动端触控切换
      if (window.innerWidth > 960) {
        const cp = sectionProgress(capstoneTrack);
        updateCapstoneContinuous(cp);
      }

      // (4) Gallery：桌面端纵向滚轮驱动横向平移，移动端原生手指横滑
      if (window.innerWidth > 960) {
        const gp = sectionProgress(galleryTrack);
        const maxTranslate = Math.max(0, galleryRail.scrollWidth - window.innerWidth + 48);
        galleryRail.style.transform = `translate3d(${-gp * maxTranslate}px, 0, 0)`;

        const activeCardNum = Math.min(PROJECTS.length, Math.max(1, Math.round(gp * (PROJECTS.length - 1)) + 1));
        galleryProgressText.textContent = `${String(activeCardNum).padStart(2, "0")} / 0${PROJECTS.length}`;
      }

      ticking = false;
    });
  }

  // 初始化第一帧状态
  updateCapstoneContinuous(0);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

// 5. 真实弹簧阻尼物理引擎（悬停惯性倾斜 + 磁吸位移 + 撞击冲量 + 按压回弹 + 液态高光跟随）
function initMouseTiltAndSpotlight() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  function attachSpringPhysics(el, options = {}) {
    const maxRot = options.maxRot ?? 11;
    const maxShift = options.maxShift ?? 10;
    const stiffness = options.stiffness ?? 0.14;
    const damping = options.damping ?? 0.72;
    const hoverScale = options.hoverScale ?? 1.03;

    const state = {
      rx: 0, ry: 0, tx: 0, ty: 0, sc: 1,
      vrx: 0, vry: 0, vtx: 0, vty: 0, vsc: 0,
      trx: 0, try: 0, ttx: 0, tty: 0, tsc: 1,
      running: false,
      hovered: false,
      pressed: false
    };

    function wake() {
      if (state.running) return;
      state.running = true;
      requestAnimationFrame(step);
    }

    function step() {
      const keys = ["rx", "ry", "tx", "ty", "sc"];
      let settled = true;

      for (const k of keys) {
        const target = state["t" + k];
        const force = (target - state[k]) * stiffness;
        state["v" + k] = (state["v" + k] + force) * damping;
        state[k] += state["v" + k];
        if (Math.abs(state["v" + k]) > 0.0008 || Math.abs(target - state[k]) > 0.0008) {
          settled = false;
        } else {
          state[k] = target;
          state["v" + k] = 0;
        }
      }

      const isNeutral =
        !state.hovered &&
        !state.pressed &&
        Math.abs(state.rx) < 0.01 &&
        Math.abs(state.ry) < 0.01 &&
        Math.abs(state.tx) < 0.01 &&
        Math.abs(state.ty) < 0.01 &&
        Math.abs(state.sc - 1) < 0.002;

      if (isNeutral) {
        el.style.transform = "";
      } else {
        el.style.transform = `perspective(950px) translate3d(${state.tx.toFixed(2)}px, ${state.ty.toFixed(2)}px, 0) rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) scale(${state.sc.toFixed(4)})`;
      }

      if (!settled) {
        requestAnimationFrame(step);
      } else {
        state.running = false;
      }
    }

    el.addEventListener("pointerenter", (e) => {
      state.hovered = true;
      el.classList.add("physics-active");
      el.style.setProperty("--sheen", "1");
      // 触碰瞬间的轻微物理撞击冲量
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      state.vry += nx * 3.8;
      state.vrx -= ny * 3.8;
      state.vsc += 0.018;
      state.tsc = hoverScale;
      wake();
    });

    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      state.try = nx * maxRot * 2;
      state.trx = -ny * maxRot * 2;
      state.ttx = nx * maxShift * 2;
      state.tty = ny * maxShift * 2 - 4;
      state.tsc = state.pressed ? 0.965 : hoverScale;
      wake();
    });

    el.addEventListener("pointerdown", () => {
      state.pressed = true;
      state.tsc = 0.965;
      state.vsc -= 0.025;
      wake();
    });

    el.addEventListener("pointerup", () => {
      state.pressed = false;
      state.tsc = state.hovered ? hoverScale : 1;
      state.vsc += 0.032; // 松手弹性回弹
      wake();
    });

    el.addEventListener("pointerleave", () => {
      state.hovered = false;
      state.pressed = false;
      el.classList.remove("physics-active");
      el.style.setProperty("--sheen", "0");
      state.trx = 0;
      state.try = 0;
      state.ttx = 0;
      state.tty = 0;
      state.tsc = 1;
      wake();
    });
  }

  // 人像玻璃框：更深沉流畅的物理阻尼手感
  const titaniumFrame = document.querySelector(".titanium-frame");
  if (titaniumFrame) {
    attachSpringPhysics(titaniumFrame, { maxRot: 12, maxShift: 12, stiffness: 0.12, damping: 0.74, hoverScale: 1.035 });
  }

  // macOS 展示窗：轻柔阻尼物理响应
  const macWindow = document.querySelector(".mac-window");
  if (macWindow) {
    attachSpringPhysics(macWindow, { maxRot: 5.5, maxShift: 6, stiffness: 0.12, damping: 0.76, hoverScale: 1.015 });
  }

  // 全站液态玻璃卡片：清脆磁吸 + 弹性回弹物理手感
  const cards = document.querySelectorAll(
    ".interactive-card, .keyword-card, .hl-card, .apple-proj-card"
  );
  cards.forEach((card) => {
    attachSpringPhysics(card, { maxRot: 10, maxShift: 9, stiffness: 0.16, damping: 0.7, hoverScale: 1.03 });
  });
}

// 6. 复制、打印、顶部导航滚动高亮与返回顶部按钮
function initUtilities() {
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      const label = btn.dataset.label || "内容";
      try {
        await navigator.clipboard.writeText(val);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = val;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast(`已复制${label}：${val}`);
    });
  });

  const printBtn = document.getElementById("printBtn");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  // 顶部导航当前章节自动高亮 + 右下角返回顶部悬浮球
  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  const navSections = navItems.map((a) => document.querySelector(a.getAttribute("href")));
  const backBtn = document.getElementById("backToTopBtn");

  if (backBtn) {
    backBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function updateNavAndTopBtn() {
    const y = window.scrollY;
    if (backBtn) {
      backBtn.classList.toggle("show", y > window.innerHeight * 0.8);
    }
    const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 40;
    const probe = y + window.innerHeight * 0.35;
    let activeIdx = -1;
    if (atBottom) {
      activeIdx = navItems.length - 1;
    } else {
      navSections.forEach((sec, idx) => {
        if (!sec) return;
        if (probe >= sec.offsetTop && probe < sec.offsetTop + sec.offsetHeight) {
          activeIdx = idx;
        }
      });
    }
    navItems.forEach((item, idx) => item.classList.toggle("active", idx === activeIdx));
  }

  window.addEventListener("scroll", updateNavAndTopBtn, { passive: true });
  updateNavAndTopBtn();
}

function showToast(msg) {
  const el = document.getElementById("appleToast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__appleToastTimer);
  window.__appleToastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}
