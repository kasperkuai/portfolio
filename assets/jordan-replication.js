/* ============================================================
   Jordan Gilroy replication overlay — kasper /portfolio/
   ------------------------------------------------------------
   v2.3 (2026-12-06): Chinese magazine typography (real
         weights 300/400/600/900, font-synthesis: none);
         moving CSS-3D KK fallback; hero kicker is a clone
         no-op (that line only exists in the preview Space).
   v2.4: Work backdrop assets/work-backdrop.jpg wired as the
         slide/section background (ambient masked at the top);
         nav titles fill with scroll progress (initHeaderTheme);
         white pill is preview-only — none in the clone.
   v2.5: header colour forced by section position
         (html.jr-hdr-dark/light, !important), overriding the
         bundle's Dc()/th() toggles; no direction logic.
   ------------------------------------------------------------
   What this file does (13-item checklist):
     2  Entry curtain: lavender diagonal block wipe.
     3  3D "KK" letters (Three.js, CDN) — fixed canvas that
        lives in the hero cover, then moves to <body> once the
        hero scrolls away, so the letters show through the
        transparent Archive / Footer backgrounds. Falls back
        to the bundle's 2D "K" canvas when WebGL/font fails.
        v2.3: + a MOVING CSS-3D "KK" fallback (initKKFallback,
        same scroll math + idle sway) and one Three.js retry;
        mobile uses the CSS-3D fallback (initKK never runs
        Three.js there).
     5  About: long pinned track (own GSAP + ScrollTrigger,
        loaded from CDN after the bundle init) + gothic
        letters pulling apart during the pin.
     6  Work wipe: pinned section, clip-path/inset erase —
        content fixed at its final position, a sharp
        horizontal boundary sweeps bottom -> top (~1 viewport
        per switch, short dwell with only the card image
        moving). See initWorkWipe.
     7  Archive: row names revealed letter by letter;
        "Archive" title fades as it scrolls out.
     9  Nav: one shared lavender rounded-square indicator
        sliding to the active / hovered link (the bundle's
        per-link .jg-nav__bg is hidden by the overlay CSS).
    10  Esc closes the lightbox (the bundle had no handler).
    11  Project pages: hero image scales/crops on scroll.
   Items 1, 4, 8, 12, 13 are handled by the overlay CSS
   and/or the bundle itself — see jordan-replication.css.
   ------------------------------------------------------------
   v2 (2026-12-06, second round):
     §1 Work wipe: RANDOM direction per switch (v2.6,
         kasper 2026-12-06 22:36 + 22:38 — reverses the
         v2.1 bottom-up-only correction): left-to-right,
         right-to-left, or top-down (down-push); NO
         bottom-up ("不要上推，很奇怪"); never repeats
         the previous direction. Clip-path/inset erase,
         1 viewport per switch. See initWorkWipe.
     §2 About is the backdrop of the whole Info section
         (v2.2, kasper's screenshot of jordangilroy.com
         Services): the gothic was moved out of the stage in
         index.html — sticky top 0 behind stage + services,
         opacity 1 -> 0.2 (mobile 0.12), never 0, section stays
         dark (the v2 dark -> paper fade is deleted); photos
         fade to 0.7 (v2.6 — they must stay visibly above the
         word; the old 0.15 floor let them vanish under it);
         the services watermark div was deleted
         from the HTML in v2. Services are un-staged back to
         a list (undoServicesStage) so rows scroll in over the
         backdrop with divider lines. See applyAboutFade in
         initGsap.
     §3 Scroll text reveals fill the bundle's gaps
         (service-row titles, Research titles, Contact big
         title + gothic). See initScrollReveals.
     §4 Hero bottom-right 6-work hover/tap index swaps the
         portrait image + caption with a 0.6s wipe; it stays
         on the last hovered work. See initHeroIndex.
     §5 Project pages: drawer / block numbers / captions /
         research grids / insights / viz / next preview rise
         in per block on scroll. See initCaseReveals.
     §6 Research replaces Archive (real copy from the main
         site, EN + ZH in JR_I18N); rows wipe in alternating
         directions, ~0.5 viewport each. See
         initResearchReveal.
     §7 Bilingual ZH/EN (JR_I18N, 537 keys) with a sliding
         text transition (ZH->EN old slides right out, new
         in from the left; EN->ZH mirrored), font class flips
         at the swap midpoint, choice persists in
         localStorage. See initI18n / switchLang /
         applyLangText.
   ------------------------------------------------------------
   Safety rules:
   • Never touches the minified bundle or its gsap instance.
     The bundle's own gsap is internal; this file loads its
     OWN gsap + ScrollTrigger from CDN, AFTER the bundle has
     initialised, so the bundle's captured references cannot
     be disturbed.
   • Every feature degrades silently: if a CDN fails, the
     site keeps working (bundle behaviour remains).
   • Respects prefers-reduced-motion: no curtain, no 3D
     letters, no pin, no reveals, no hero scale.
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isDesktop = function () { return window.matchMedia('(min-width: 901px)').matches; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

/* JR_I18N — generated by ~/workspace/jordan-i18n-build-dict.py
   486 extracted keys + 34 Research keys = 537 keys.
   Do not hand-edit: regenerate from the extract + translation JSON. */
var JR_I18N = {
 "idx-title": {
  "en": "Kasper Kuai — Product & AI Designer",
  "zh": "Kasper Kuai — 产品与 AI 设计师"
 },
 "idx-desc": {
  "en": "Kasper Kuai — Product, AI & human experience design portfolio.",
  "zh": "Kasper Kuai — 产品、AI 与人类体验设计师作品集。"
 },
 "idx-001": {
  "en": "01 INFO",
  "zh": "01 关于"
 },
 "idx-002": {
  "en": "02 WORK",
  "zh": "02 作品"
 },
 "idx-003": {
  "en": "03 RESEARCH",
  "zh": "03 研究"
 },
 "idx-004": {
  "en": "04 CONTACT",
  "zh": "04 联系"
 },
 "idx-005": {
  "en": "PRODUCT & AI DESIGNER",
  "zh": "产品与 AI 设计师"
 },
 "idx-006": {
  "en": "PRODUCT & AI DESIGNER",
  "zh": "产品与 AI 设计师"
 },
 "idx-007": {
  "en": "SIX SELECTED WORKS",
  "zh": "六件精选作品"
 },
 "idx-009": {
  "en": "Crafting <em>order</em><br />within complexity.",
  "zh": "在复杂中，构建<br /><em>秩序</em>。"
 },
 "idx-010": {
  "en": "[SCROLL TO EXPLORE]",
  "zh": "[滚动探索]"
 },
 "idx-011": {
  "en": "MACAU / 2025 — 本人与猫",
  "zh": "MACAU / 2025 — Me and my cat"
 },
 "idx-012": {
  "en": "AI Product Design",
  "zh": "AI 产品设计"
 },
 "idx-013": {
  "en": "Designing LLM workflows, computer vision try-on pipelines, and agentic interfaces that turn probabilistic models into calm, predictable tools.",
  "zh": "设计 LLM 工作流、计算机视觉试衣管线与智能体界面，把概率模型变成冷静、可预期的工具。"
 },
 "idx-014": {
  "en": "Design Systems",
  "zh": "设计系统"
 },
 "idx-015": {
  "en": "Building tokenized component libraries, micro-interaction specs, and production-ready UI kits that scale across web and hardware surfaces.",
  "zh": "构建 token 化组件库、微交互规范与可直接投产的 UI 套件，覆盖网页与硬件界面。"
 },
 "idx-016": {
  "en": "Interactive & 3D UI",
  "zh": "交互与 3D 界面"
 },
 "idx-017": {
  "en": "Crafting spatial interfaces, Unreal Engine HUDs, and GSAP/WebGL motion systems with tactile physicality.",
  "zh": "打造空间界面、Unreal Engine HUD 与 GSAP/WebGL 动效系统，兼具真实的触感。"
 },
 "idx-018": {
  "en": "Creative Direction",
  "zh": "创意指导"
 },
 "idx-019": {
  "en": "Bridging cultural storytelling, hardware ergonomics, and editorial typography from zero-to-one concept to shipped product.",
  "zh": "从零到一的概念到落地产品，贯通文化叙事、硬件人体工学与编辑排版。"
 },
 "idx-020": {
  "en": "VIEW PROJECT [↗]",
  "zh": "查看项目 [↗]"
 },
 "idx-021": {
  "en": "VIEW PROJECT [↗]",
  "zh": "查看项目 [↗]"
 },
 "idx-022": {
  "en": "VIEW PROJECT [↗]",
  "zh": "查看项目 [↗]"
 },
 "idx-023": {
  "en": "VIEW PROJECT [↗]",
  "zh": "查看项目 [↗]"
 },
 "idx-024": {
  "en": "VIEW PROJECT [↗]",
  "zh": "查看项目 [↗]"
 },
 "idx-025": {
  "en": "VIEW PROJECT [↗]",
  "zh": "查看项目 [↗]"
 },
 "idx-026": {
  "en": "Let’s collaborate",
  "zh": "让我们一起合作"
 },
 "vw-title": {
  "zh": "VIRTUWEAR — Kasper Kuai",
  "en": "VIRTUWEAR — Kasper Kuai"
 },
 "vw-desc": {
  "zh": "一条跑通的实时试衣管线：普通摄像头驱动 Unreal 里带布料解算的服装，端到端 30fps。",
  "en": "A working real-time virtual try-on pipeline: an ordinary camera drives cloth-simulated garments in Unreal, end to end at 30fps."
 },
 "vw-001": {
  "zh": "[←] BACK",
  "en": "[←] BACK"
 },
 "vw-004": {
  "zh": "已交付 · 可运行版本",
  "en": "Delivered · Working build"
 },
 "vw-005": {
  "zh": "一条跑通的实时试衣管线：普通摄像头驱动 Unreal 里带布料解算的服装，端到端 30fps。",
  "en": "A working real-time virtual try-on pipeline: an ordinary camera drives cloth-simulated garments in Unreal, end to end at 30fps."
 },
 "vw-006": {
  "zh": "Role",
  "en": "Role"
 },
 "vw-007": {
  "zh": "设计与开发，独立",
  "en": "Design & development, solo"
 },
 "vw-008": {
  "zh": "Type",
  "en": "Type"
 },
 "vw-009": {
  "zh": "AI 产品 / 实时系统",
  "en": "AI Product / Real-time Systems"
 },
 "vw-010": {
  "zh": "Year",
  "en": "Year"
 },
 "vw-012": {
  "zh": "Tools",
  "en": "Tools"
 },
 "vw-014": {
  "zh": "01 — 概述",
  "en": "01 — Overview"
 },
 "vw-015": {
  "zh": "一间由摄像头、一个 Python 进程和 Unreal Engine 组成的试衣间。系统从实时画面读取 13 个身体关键点，经单跳 UDP 传输，驱动一件带布料解算的骨骼服装。",
  "en": "A fitting room made of a camera, a Python process, and Unreal Engine. The system reads 13 body keypoints from the live feed, sends them over a single-hop UDP link, and drives a skeletal garment with cloth simulation."
 },
 "vw-016": {
  "zh": "它是跑通的。在普通硬件上，端到端能跑住 30fps，录屏是系统在真实运行，不是渲染图。",
  "en": "And it works. On ordinary hardware it holds 30fps end to end, and the screen recording shows the system actually running — not a render."
 },
 "vw-017": {
  "zh": "三件服装并排挂在暖灰色墙前",
  "en": "Three garments hanging side by side against a warm grey wall"
 },
 "vw-018": {
  "zh": "三件完成绑定的服装 — 硬光、长投影",
  "en": "Three rigged garments — hard light, long shadows"
 },
 "vw-019": {
  "zh": "用户调研",
  "en": "User Research"
 },
 "vw-020": {
  "zh": "Research & Evidence",
  "en": "Research & Evidence"
 },
 "vw-021": {
  "zh": "在写第一行代码之前，我先去确认「不确定」到底值多少钱。结论是：它既是退货的主因，也是这个产品唯一值得被做出来的理由。",
  "en": "Before writing a line of code, I first worked out what “uncertainty” actually costs. The conclusion: it is both the main cause of returns and the only reason this product is worth building."
 },
 "vw-022": {
  "zh": "资料来源：项目三文档（Research / Inspiration）、行业公开调研（Vogue Business · B2C · Baymard）",
  "en": "Sources: project documents (Research / Inspiration); public industry research (Vogue Business · B2C · Baymard)"
 },
 "vw-023": {
  "zh": "调研背景",
  "en": "Research Background"
 },
 "vw-024": {
  "zh": "线上买衣服的核心缺陷不是「看不到」，而是「判断不了」：用户无法准确预判合身度、外观与动态，下单变成一次赌博。与此同时，标准化尺码与量产进一步压缩了个性化空间，用户只能在既有款式里做选择。",
  "en": "The core flaw of buying clothes online is not that you “can’t see them” — it’s that you “can’t judge them”: shoppers cannot reliably predict fit, appearance, or how a garment moves, so placing an order becomes a gamble. Meanwhile, standardised sizing and mass production further compress the room for personalisation, leaving users to choose only among existing styles."
 },
 "vw-025": {
  "zh": "目标用户",
  "en": "Target Users"
 },
 "vw-026": {
  "zh": "线上服装购物者，尤其是对版型判断没把握、且愿意为「先看到上身效果」多走一步的人。原资料只界定了人群方向，没有给出用户分层与各层比例。 <span class=\"tbd\">待补充</span>",
  "en": "Online clothing shoppers — especially those unsure about fit who are willing to go one step further to “see it on first”. The source material only defined the audience direction; it gave no user segments or proportions per segment. <span class=\"tbd\">TBD</span>"
 },
 "vw-027": {
  "zh": "调研目标",
  "en": "Research Goals"
 },
 "vw-028": {
  "zh": "① 确认「不合身 / 不可预判」是否为退货的首要原因；② 量化虚拟试衣对退货率的潜在影响，判断商业价值；③ 判断这个市场是否值得投入两年以上的开发。",
  "en": "① Confirm whether “poor fit / unpredictability” is the leading cause of returns; ② quantify the potential impact of virtual try-on on return rates to judge commercial value; ③ decide whether this market is worth more than two years of development."
 },
 "vw-029": {
  "zh": "方法与样本",
  "en": "Methods & Sample"
 },
 "vw-030": {
  "zh": "以二手研究与行业公开数据为主（Vogue Business、B2C、Baymard 的调研汇总），叠加市场预测。本项目未自采问卷、未做用户访谈，所有数字均非本产品实测。",
  "en": "Based mainly on secondary research and public industry data (research summaries from Vogue Business, B2C, and Baymard), combined with market forecasts. This project collected no questionnaires of its own and conducted no user interviews; none of the figures are measurements from this product."
 },
 "vw-031": {
  "zh": "受访者把尺码与合身列为退货原因",
  "en": "Respondents citing size & fit as a reason for returns"
 },
 "vw-032": {
  "zh": "品牌侧称虚拟试衣可降低的退货上限",
  "en": "Upper bound of return reduction claimed by brands for virtual try-on"
 },
 "vw-033": {
  "zh": "有效 AR 试衣方案的两年月活预测",
  "en": "Two-year MAU forecast for effective AR try-on solutions"
 },
 "vw-034": {
  "zh": "线上服装退货与购买障碍的归因",
  "en": "Attribution of online clothing returns and purchase barriers"
 },
 "vw-035": {
  "zh": "两项口径不同：65% 为退货原因，其余为购物过程中的障碍；来源见上",
  "en": "Two different measures: 65% is a reason for returns; the rest are barriers during shopping. See sources above"
 },
 "vw-036": {
  "zh": "尺码与合身 — 退货原因",
  "en": "Size & fit — reason for returns"
 },
 "vw-038": {
  "zh": "尺码标注不一致",
  "en": "Inconsistent size labelling"
 },
 "vw-040": {
  "zh": "实际不合身",
  "en": "Doesn't actually fit"
 },
 "vw-042": {
  "zh": "缺少质量信息",
  "en": "Missing quality information"
 },
 "vw-044": {
  "zh": "欢迎个性化推荐",
  "en": "Welcomes personalised recommendations"
 },
 "vw-046": {
  "zh": "全球服装电商营收走势（2019–2024）",
  "en": "Global fashion e-commerce revenue trend (2019–2024)"
 },
 "vw-047": {
  "zh": "纵轴单位在原资料中未标注，此处为原图纵轴读数示意，不作为绝对值引用",
  "en": "The source material does not label the y-axis unit; this is a reading of the original chart's y-axis, not to be cited as absolute values"
 },
 "vw-059": {
  "zh": "营收指数",
  "en": "Revenue index"
 },
 "vw-060": {
  "zh": "用户痛点",
  "en": "User Pain Points"
 },
 "vw-061": {
  "zh": "无法预判「穿上身」的合身度与动态外观，下单像赌运气。",
  "en": "You can't predict how something will fit or move once it's on — ordering feels like a gamble."
 },
 "vw-062": {
  "zh": "标准化尺码与个体差异直接冲突：同码不同人，结果完全不同。",
  "en": "Standardised sizing collides directly with individual differences: the same size on different people gives completely different results."
 },
 "vw-063": {
  "zh": "量产限制个性化表达，用户只能在既有设计里挑，而不是按自己的偏好定义。",
  "en": "Mass production limits personal expression — users can only pick from existing designs instead of defining things to their own taste."
 },
 "vw-064": {
  "zh": "需求洞察",
  "en": "Insights"
 },
 "vw-065": {
  "zh": "「不确定性」是可被产品化的痛点——它不是体验问题，是可量化的成本问题（退货）。",
  "en": "“Uncertainty” is a pain point that can be productised — it is not an experience problem, it is a quantifiable cost problem (returns)."
 },
 "vw-066": {
  "zh": "虚拟试衣的价值不在渲染有多真，而在退货率能降多少。这决定了资源该投在交付链上，不是画质上。",
  "en": "The value of virtual try-on is not how real the rendering looks, but how much the return rate can fall. That decides where resources go: the delivery pipeline, not image quality."
 },
 "vw-067": {
  "zh": "市场窗口存在（预测两年 520 万月活），但这个数字是预测值，不能当作需求已被验证的证据。",
  "en": "The market window exists (a forecast of 5.2M MAU in two years), but that number is a forecast — it cannot be treated as evidence that demand has been validated."
 },
 "vw-068": {
  "zh": "如何指导设计",
  "en": "How This Guides Design"
 },
 "vw-069": {
  "zh": "把设计目标写成「降低退货」，而不是「更真实的画面」——目标变了，取舍就变了。",
  "en": "Write the design goal as “reduce returns”, not “a more realistic image” — change the goal and the trade-offs change."
 },
 "vw-070": {
  "zh": "既然用户真正感知的失败是延迟（衣服比身体慢几帧），就把「一帧预算内完成姿态传递」当作硬约束。",
  "en": "Since the failure users actually feel is latency (the garment lags the body by a few frames), make “pose delivered within one frame budget” a hard constraint."
 },
 "vw-071": {
  "zh": "用 13 个关键点 + 单跳 UDP 换取端到端 30fps，而不是用三进程串行换精度。",
  "en": "Trade 13 keypoints + single-hop UDP for end-to-end 30fps, instead of trading three serial processes for precision."
 },
 "vw-072": {
  "zh": "<b>边界与缺口：</b>原资料未包含本项目自采的用户访谈、可用性测试与退货率实测。65% / 40% / 5.2M 均为二手数据与市场预测，不是本产品跑出来的结果；用户分层、样本量与访谈原文待补充。",
  "en": "<b>Boundaries & gaps:</b> The source material contains no user interviews, usability tests, or return-rate measurements collected for this project. 65% / 40% / 5.2M are all secondary data and market forecasts, not results from this product; user segments, sample sizes, and interview transcripts are to be added."
 },
 "vw-073": {
  "zh": "02 — 问题",
  "en": "02 — Problem"
 },
 "vw-074": {
  "zh": "虚拟试衣通常看单帧好不好看。但用户真正注意到的问题出在时间上：衣服比身体慢几帧，幻觉立刻就塌了。",
  "en": "Virtual try-on is usually judged on how good a single frame looks. But the problem users actually notice is in time: the garment lags the body by a few frames, and the illusion collapses instantly."
 },
 "vw-075": {
  "zh": "所以设计目标不是渲染质量，是延迟。后面的一切——传输、骨骼、布料求解——都是为了「在一帧预算内，把姿态送到衣服上」。",
  "en": "So the design goal is not render quality — it is latency. Everything that follows — transport, rigging, cloth solving — exists to “get the pose onto the garment within one frame budget”."
 },
 "vw-076": {
  "zh": "03 — 实现",
  "en": "03 — Implementation"
 },
 "vw-077": {
  "zh": "管线分五段，每段只做一件事。",
  "en": "The pipeline has five stages, each doing exactly one thing."
 },
 "vw-078": {
  "zh": "采集",
  "en": "Capture"
 },
 "vw-079": {
  "zh": "摄像头帧经 MediaPipe Pose 处理，保留躯干、手臂与腿部的 13 个关键点。",
  "en": "Camera frames are processed by MediaPipe Pose, keeping 13 keypoints across the torso, arms, and legs."
 },
 "vw-080": {
  "zh": "序列化",
  "en": "Serialise"
 },
 "vw-081": {
  "zh": "关键点归一化到屏幕空间，打包成固定的 312 字节。",
  "en": "Keypoints are normalised to screen space and packed into a fixed 312 bytes."
 },
 "vw-082": {
  "zh": "传输",
  "en": "Transport"
 },
 "vw-083": {
  "zh": "本机单跳 UDP，无握手、无队列，约增加 4ms 延迟。",
  "en": "Single-hop UDP on the local machine — no handshake, no queue, adding about 4ms of latency."
 },
 "vw-084": {
  "zh": "驱动",
  "en": "Drive"
 },
 "vw-085": {
  "zh": "Unreal 把关键点映射到 Control Rig 骨骼，布料跟着动画后的身体解算。",
  "en": "Unreal maps the keypoints onto Control Rig bones, and the cloth is solved after the animated body."
 },
 "vw-086": {
  "zh": "呈现",
  "en": "Present"
 },
 "vw-087": {
  "zh": "服装随实时姿态渲染，端到端 30fps。",
  "en": "The garment renders with the live pose, end to end at 30fps."
 },
 "vw-088": {
  "zh": "皮革材质服装细节",
  "en": "Leather garment detail"
 },
 "vw-089": {
  "zh": "皮革材质 — 布料解算后的褶皱",
  "en": "Leather — wrinkles after cloth simulation"
 },
 "vw-090": {
  "zh": "04 — 结果",
  "en": "04 — Results"
 },
 "vw-091": {
  "zh": "已经是可运行的版本，一镜到底录了下来。以下数据在开发机上测得：单摄像头、纯色背景。",
  "en": "It is already a working build, recorded in a single continuous take. The figures below were measured on the development machine: one camera, plain background."
 },
 "vw-092": {
  "zh": "每帧身体关键点",
  "en": "Body keypoints per frame"
 },
 "vw-093": {
  "zh": "端到端帧率",
  "en": "End-to-end frame rate"
 },
 "vw-094": {
  "zh": "毫秒，摄像头到服装",
  "en": "Milliseconds, camera to garment"
 },
 "vw-095": {
  "zh": "件服装完成绑定与解算",
  "en": "Garments rigged & simulated"
 },
 "vw-096": {
  "zh": "功能服装形态",
  "en": "Utility garment form"
 },
 "vw-097": {
  "zh": "第三件 — utility 系列",
  "en": "Third piece — utility series"
 },
 "vw-098": {
  "zh": "05 — 已知边界",
  "en": "05 — Known Boundaries"
 },
 "vw-099": {
  "zh": "管线是完整的，下面是它目前还覆盖不到的情况——写进文档，是因为它们标出了演示的边界，而不是缺了什么功能。",
  "en": "The pipeline is complete; what follows is what it does not yet cover — written into the documentation because these mark the boundaries of the demo, not missing features."
 },
 "vw-100": {
  "zh": "遮挡：手经过躯干时，关键点估计会跳，袖子跟着跳两三帧。加时间滤波能让跳动小一点，但会带来延迟——正好把目标抵消了。角度：服装默认人基本是正面站着，转身超过约 45 度，肩部映射就会扭曲。这两条是下一版最先要做的事。",
  "en": "Occlusion: when a hand passes the torso, keypoint estimates jump and the sleeve jumps along for two or three frames. Temporal filtering would soften the jumps but adds latency — exactly cancelling the goal. Angle: the garment assumes the person is mostly facing forward; turning more than about 45 degrees distorts the shoulder mapping. These two are the first things for the next version."
 },
 "vw-101": {
  "zh": "[NEXT PROJECT]",
  "en": "[NEXT PROJECT]"
 },
 "vw-102": {
  "zh": "Email",
  "en": "Email"
 },
 "vw-103": {
  "zh": "kasper5201314@gmail.com",
  "en": "kasper5201314@gmail.com"
 },
 "vw-104": {
  "zh": "Location",
  "en": "Location"
 },
 "vw-105": {
  "zh": "Index",
  "en": "Index"
 },
 "vw-106": {
  "zh": "All works",
  "en": "All works"
 },
 "vw-107": {
  "zh": "© 2026",
  "en": "© 2026"
 },
 "ra-title": {
  "zh": "AI Research Assistant — Kasper Kuai",
  "en": "AI Research Assistant — Kasper Kuai"
 },
 "ra-desc": {
  "zh": "把重阅读的研究工作按「溯源」重新排过，而不是按流畅度。",
  "en": "Reordering heavy-reading research work around “traceability” instead of fluency."
 },
 "ra-001": {
  "zh": "[←] BACK",
  "en": "[←] BACK"
 },
 "ra-004": {
  "zh": "概念设计 · 未上线",
  "en": "Concept design · Not launched"
 },
 "ra-005": {
  "zh": "把重阅读的研究工作按「溯源」重新排过，而不是按流畅度。",
  "en": "Reordering heavy-reading research work around “traceability” instead of fluency."
 },
 "ra-006": {
  "zh": "Role",
  "en": "Role"
 },
 "ra-007": {
  "zh": "概念与产品定义",
  "en": "Concept & product definition"
 },
 "ra-008": {
  "zh": "Type",
  "en": "Type"
 },
 "ra-009": {
  "zh": "概念设计",
  "en": "Concept design"
 },
 "ra-010": {
  "zh": "Year",
  "en": "Year"
 },
 "ra-012": {
  "zh": "Tools",
  "en": "Tools"
 },
 "ra-013": {
  "zh": "Figma · LLM 工作流映射 · 引用模型",
  "en": "Figma · LLM workflow mapping · Citation model"
 },
 "ra-014": {
  "zh": "01 — 概念",
  "en": "01 — Concept"
 },
 "ra-015": {
  "zh": "一个把引用放在第一位的研究助手概念。文档进去，出来一张结构化、可以交叉参照的阅读界面。",
  "en": "A research-assistant concept that puts citations first. Documents go in; out comes a structured, cross-referenceable reading interface."
 },
 "ra-016": {
  "zh": "这是一个概念设计。没训过模型，也没做过用户测试——这一页的东西都不是已交付的成果。",
  "en": "This is a concept design. No model was trained, and no user testing was done — nothing on this page is a delivered outcome."
 },
 "ra-017": {
  "zh": "研究笔记示意",
  "en": "Research notes, illustrative"
 },
 "ra-018": {
  "zh": "阅读界面草图 — 论断与出处并列",
  "en": "Reading interface sketch — claims beside their sources"
 },
 "ra-019": {
  "zh": "用户调研",
  "en": "User Research"
 },
 "ra-020": {
  "zh": "Research & Evidence",
  "en": "Research & Evidence"
 },
 "ra-021": {
  "zh": "这个项目停在概念阶段——调研计划已经写好，但还没有执行。下面区分「已确认的判断」与「尚未验证的假设」。",
  "en": "This project stops at the concept stage — the research plan is written but has not yet been run. Below, “confirmed judgements” are separated from “unverified assumptions”."
 },
 "ra-022": {
  "zh": "资料来源：项目作品集问题陈述；无问卷、访谈或测试记录",
  "en": "Sources: project portfolio problem statement; no questionnaire, interview, or test records"
 },
 "ra-023": {
  "zh": "调研背景",
  "en": "Research Background"
 },
 "ra-024": {
  "zh": "现有助手擅长生成流畅段落，弱于说明每句话的出处。而在学术阅读里，一句没有出处的话没有价值——验证它要额外花时间，成本被悄悄转移回读者身上。",
  "en": "Existing assistants are good at generating fluent paragraphs and weak at saying where each sentence came from. In academic reading, a sentence without a source has no value — verifying it costs extra time, and that cost is quietly passed back to the reader."
 },
 "ra-025": {
  "zh": "目标用户",
  "en": "Target Users"
 },
 "ra-026": {
  "zh": "需要做重阅读的人：研究生、研究者、以及需要跨文献比对的产品与策略岗。原资料未给出用户画像与分层。 <span class=\"tbd\">待补充</span>",
  "en": "People who do heavy reading: graduate students, researchers, and product and strategy roles who need to compare across sources. The source material gave no user personas or segments. <span class=\"tbd\">TBD</span>"
 },
 "ra-027": {
  "zh": "调研目标",
  "en": "Research Goals"
 },
 "ra-028": {
  "zh": "① 确认「溯源」是否真的比「流畅」更影响信任与效率；② 找出读者在何处放弃验证；③ 判断引用优先的版式能否改变阅读行为，而不只是看起来严谨。",
  "en": "① Confirm whether “traceability” really matters more than “fluency” for trust and efficiency; ② find where readers give up verifying; ③ judge whether a citation-first layout can change reading behaviour, rather than just looking rigorous."
 },
 "ra-029": {
  "zh": "方法与样本",
  "en": "Methods & Sample"
 },
 "ra-030": {
  "zh": "尚未执行。计划采用绿野仙踪法（Wizard-of-Oz），邀请 5 位研究者完成一次真实文献综述。此为计划，不是已完成的调研。 <span class=\"tbd\">待补充</span>",
  "en": "Not yet run. The plan is a Wizard-of-Oz study inviting 5 researchers to complete a real literature review. This is a plan, not completed research. <span class=\"tbd\">TBD</span>"
 },
 "ra-031": {
  "zh": "本项目的调研数据尚未产生。作品集只记录了「问题判断」与「计划方法」，没有任何问卷、访谈、样本量或测试结果。为避免编造，此处不做数字呈现——待绿野仙踪测试完成后回填。",
  "en": "No research data exists for this project yet. The portfolio records only “problem judgements” and “planned methods” — no questionnaires, interviews, sample sizes, or test results. To avoid fabrication, no figures are presented here — to be filled in after the Wizard-of-Oz test."
 },
 "ra-032": {
  "zh": "02 — 问题",
  "en": "02 — Problem"
 },
 "ra-033": {
  "zh": "现有助手写流畅段落很在行，却不擅长告诉你每句话从哪来。在学术阅读里，没有出处的句子没有价值——验证它要花时间。",
  "en": "Existing assistants are fluent at writing paragraphs, but poor at telling you where each sentence came from. In academic reading, a sentence without a source has no value — verifying it takes time."
 },
 "ra-034": {
  "zh": "真正的瓶颈不是理解速度，是得时刻记着一张图：谁主张了什么，哪两篇论文在悄悄互相反对。",
  "en": "The real bottleneck is not reading speed; it is having to keep a mental map at all times: who claimed what, and which two papers are quietly contradicting each other."
 },
 "ra-035": {
  "zh": "03 — 工作流",
  "en": "03 — Workflow"
 },
 "ra-036": {
  "zh": "五个动作，每一步都能往回走。",
  "en": "Five actions, each one reversible."
 },
 "ra-037": {
  "zh": "导入",
  "en": "Import"
 },
 "ra-038": {
  "zh": "批量导入 PDF，保留页级锚点。",
  "en": "Batch-import PDFs, keeping page-level anchors."
 },
 "ra-039": {
  "zh": "抽取",
  "en": "Extract"
 },
 "ra-040": {
  "zh": "论断、定义与数据抽进一张结构化表。",
  "en": "Claims, definitions, and data extracted into one structured table."
 },
 "ra-041": {
  "zh": "比读",
  "en": "Compare"
 },
 "ra-042": {
  "zh": "跨文档对齐，先呈现分歧再呈现共识。",
  "en": "Align across documents, showing disagreements before consensus."
 },
 "ra-043": {
  "zh": "回答",
  "en": "Answer"
 },
 "ra-044": {
  "zh": "每句生成内容都带引用，否则明确标为推断。",
  "en": "Every generated sentence carries a citation, or is explicitly marked as inference."
 },
 "ra-045": {
  "zh": "成稿",
  "en": "Draft"
 },
 "ra-046": {
  "zh": "导出草稿，每段都可跳回来源页。",
  "en": "Export a draft; every paragraph can jump back to its source page."
 },
 "ra-047": {
  "zh": "结构化抽取示意",
  "en": "Structured extraction, illustrative"
 },
 "ra-048": {
  "zh": "抽取结果 — 一张表装下所有论断",
  "en": "Extraction result — every claim in one table"
 },
 "ra-049": {
  "zh": "04 — 自动化边界",
  "en": "04 — Automation Boundaries"
 },
 "ra-050": {
  "zh": "不是每一步都该自动化。抽取和对齐是模型拿手的高置信任务；解释和判断留给读者，界面也把这点说清楚：推断的结论和抽取的事实，看起来就是分开的。",
  "en": "Not every step should be automated. Extraction and alignment are high-confidence tasks models do well; interpretation and judgement stay with the reader, and the interface says so plainly: inferred conclusions and extracted facts look separate."
 },
 "ra-051": {
  "zh": "分开这件事本身就是设计。把抽取和推断混在一起的工具，比没有工具更糟——验证的活儿又悄悄落回用户头上。",
  "en": "Keeping them separate is itself the design. A tool that mixes extraction and inference is worse than no tool at all — the verification work quietly lands back on the user."
 },
 "ra-052": {
  "zh": "界面分区示意",
  "en": "Interface zones, illustrative"
 },
 "ra-053": {
  "zh": "推断与事实在视觉上分开",
  "en": "Inference and fact kept visually apart"
 },
 "ra-054": {
  "zh": "05 — 局限与下一步",
  "en": "05 — Limitations & Next Steps"
 },
 "ra-055": {
  "zh": "已知局限：长表格和非英文来源还是会误引；学术文章写得密的时候，模型分不清「保留意见」和「明确主张」。",
  "en": "Known limitations: long tables and non-English sources still get mis-cited; when academic writing is dense, the model cannot tell “reserving judgement” from “making a clear claim”."
 },
 "ra-056": {
  "zh": "下一步是用绿野仙踪法找五位研究者做一次真实文献综述，看引用优先的版式是真的改变了阅读行为，还是只是看起来严谨。",
  "en": "Next step: use a Wizard-of-Oz study with five researchers doing a real literature review, to see whether a citation-first layout truly changes reading behaviour — or only looks rigorous."
 },
 "ra-057": {
  "zh": "[NEXT PROJECT]",
  "en": "[NEXT PROJECT]"
 },
 "ra-058": {
  "zh": "Email",
  "en": "Email"
 },
 "ra-059": {
  "zh": "kasper5201314@gmail.com",
  "en": "kasper5201314@gmail.com"
 },
 "ra-060": {
  "zh": "Location",
  "en": "Location"
 },
 "ra-061": {
  "zh": "Index",
  "en": "Index"
 },
 "ra-062": {
  "zh": "All works",
  "en": "All works"
 },
 "ra-063": {
  "zh": "© 2026",
  "en": "© 2026"
 },
 "pl-title": {
  "zh": "Smart Beauty Pillow — Kasper Kuai",
  "en": "Smart Beauty Pillow — Kasper Kuai"
 },
 "pl-desc": {
  "zh": "一款带侧向气囊的曲面枕，样子来自关于侧睡与面部压痕的田野工作。",
  "en": "A curved pillow with lateral airbags, shaped by fieldwork on side-sleeping and facial pressure marks."
 },
 "pl-001": {
  "zh": "[←] BACK",
  "en": "[←] BACK"
 },
 "pl-004": {
  "zh": "模型与原型完成",
  "en": "Model & prototype complete"
 },
 "pl-005": {
  "zh": "一款带侧向气囊的曲面枕，样子来自关于侧睡与面部压痕的田野工作。",
  "en": "A curved pillow with lateral airbags, shaped by fieldwork on side-sleeping and facial pressure marks."
 },
 "pl-006": {
  "zh": "Role",
  "en": "Role"
 },
 "pl-007": {
  "zh": "产品定义、结构、App 界面",
  "en": "Product definition, structure, app interface"
 },
 "pl-008": {
  "zh": "Type",
  "en": "Type"
 },
 "pl-009": {
  "zh": "智能硬件",
  "en": "Smart hardware"
 },
 "pl-010": {
  "zh": "Year",
  "en": "Year"
 },
 "pl-012": {
  "zh": "Tools",
  "en": "Tools"
 },
 "pl-013": {
  "zh": "Figma · CLO3D · Rhino · 压力传感",
  "en": "Figma · CLO3D · Rhino · Pressure sensing"
 },
 "pl-014": {
  "zh": "01 — 概述",
  "en": "01 — Overview"
 },
 "pl-015": {
  "zh": "一只给侧睡者做的枕头——早上醒来脸上有压痕的那种人。一个曲面泡棉主体，两个能独立调节的侧向气囊，再加一个 App，告诉你「改了什么、为什么」。",
  "en": "A pillow for side sleepers — the kind of person who wakes up with pressure marks on their face. A curved foam body, two independently adjustable lateral airbags, plus an app that tells you “what changed, and why”."
 },
 "pl-016": {
  "zh": "起点是私人的：我母亲侧睡了十年，市面上几乎所有枕头品类她都试过。",
  "en": "The starting point was personal: my mother has slept on her side for ten years and has tried nearly every pillow category on the market."
 },
 "pl-017": {
  "zh": "曲面枕装配态渲染",
  "en": "Curved pillow, assembled-state render"
 },
 "pl-018": {
  "zh": "装配态 — EEVEE 渲染，85mm，主光加轮廓光",
  "en": "Assembled state — EEVEE render, 85mm, key light plus rim light"
 },
 "pl-019": {
  "zh": "用户调研",
  "en": "User Research"
 },
 "pl-020": {
  "zh": "Research & Evidence",
  "en": "Research & Evidence"
 },
 "pl-021": {
  "zh": "先问清「到底哪里不舒服」，再决定画什么形状。42 份问卷把抱怨从「软硬」重定向到「肩与头的高度差」，这一步改变了整个结构方向。",
  "en": "First ask exactly “where does it hurt” before deciding what shape to draw. 42 questionnaires redirected the complaint from “firmness” to “the height difference between shoulder and head” — a step that changed the entire structural direction."
 },
 "pl-022": {
  "zh": "资料来源：前期 42 份问卷 + 2 次深度访谈；文献与竞品分析、六维评估；FAIA 2026 论文 4 周随机对照实验（n=30）",
  "en": "Sources: 42 early questionnaires + 2 in-depth interviews; literature and competitor analysis, six-dimension evaluation; FAIA 2026 paper, 4-week randomised controlled trial (n=30)"
 },
 "pl-023": {
  "zh": "调研背景",
  "en": "Research Background"
 },
 "pl-024": {
  "zh": "起点是私人的：母亲侧睡十年，早上脸上有压痕，市面上几乎所有枕头品类她都试过。慢性失眠叠加侧睡带来的面部压迫与皱纹，是这个项目要解决的具体处境。",
  "en": "The starting point was personal: my mother has slept on her side for ten years, waking with pressure marks on her face, having tried nearly every pillow category on the market. Chronic insomnia compounded by facial pressure and wrinkles from side-sleeping is the concrete situation this project addresses."
 },
 "pl-025": {
  "zh": "目标用户",
  "en": "Target Users"
 },
 "pl-026": {
  "zh": "25–45 岁、以侧睡为主、同时在意颈肩支撑与面部皱纹的成年人（实验招募口径：30 名健康志愿者，12 男 18 女，其中 15 人有明显睡眠皱纹问题、13 人有晨起颈肩不适）。",
  "en": "Adults aged 25–45 who mainly sleep on their side and care about both neck-and-shoulder support and facial wrinkles (trial recruitment: 30 healthy volunteers, 12 men and 18 women, of whom 15 had visible sleep-wrinkle problems and 13 had morning neck-and-shoulder discomfort)."
 },
 "pl-027": {
  "zh": "调研目标",
  "en": "Research Goals"
 },
 "pl-028": {
  "zh": "① 把笼统的「睡不好」拆成可干预的困扰结构；② 验证「肩头高度差」是否比「软硬」更关键；③ 确认美容功能与颈椎支撑能否在同一个结构里兼得。",
  "en": "① Break the vague “sleeping badly” into an actionable structure of troubles; ② verify whether “shoulder–head height difference” matters more than “firmness”; ③ confirm whether beauty function and cervical support can coexist in one structure."
 },
 "pl-029": {
  "zh": "方法与样本",
  "en": "Methods & Sample"
 },
 "pl-030": {
  "zh": "42 份问卷 + 2 次深度访谈定位问题 → 文献与竞品分析（中空环形、渐变凹陷、头部固定、U 形接触面四类技术）→ 六维评估 → 30 人 4 周随机对照（基线 / 第 2 周 / 第 4 周，双盲仪器测量 + 标准化问卷）。",
  "en": "42 questionnaires + 2 in-depth interviews to locate the problem → literature and competitor analysis (four technology types: hollow ring, graduated concavity, head fixation, U-shaped contact surface) → six-dimension evaluation → 30-person, 4-week randomised controlled trial (baseline / week 2 / week 4, double-blind instrument measurement + standardised questionnaires)."
 },
 "pl-031": {
  "zh": "睡眠困扰分布（42 份问卷）",
  "en": "Distribution of sleep troubles (42 questionnaires)"
 },
 "pl-032": {
  "zh": "样本 n=42，单一渠道；未做人群分层",
  "en": "Sample n=42, single channel; no population segmentation"
 },
 "pl-034": {
  "zh": "有效问卷",
  "en": "Valid questionnaires"
 },
 "pl-035": {
  "zh": "入睡困难",
  "en": "Difficulty falling asleep"
 },
 "pl-037": {
  "zh": "浅睡 / 频繁醒来",
  "en": "Light sleep / frequent waking"
 },
 "pl-039": {
  "zh": "打鼾",
  "en": "Snoring"
 },
 "pl-041": {
  "zh": "再次入睡困难",
  "en": "Difficulty falling back asleep"
 },
 "pl-043": {
  "zh": "无明显问题",
  "en": "No significant problem"
 },
 "pl-045": {
  "zh": "枕芯材料偏好",
  "en": "Pillow-fill material preference"
 },
 "pl-046": {
  "zh": "同一样本；多项选择下的占比",
  "en": "Same sample; shares under multiple choice"
 },
 "pl-047": {
  "zh": "记忆棉",
  "en": "Memory foam"
 },
 "pl-049": {
  "zh": "乳胶",
  "en": "Latex"
 },
 "pl-051": {
  "zh": "羽绒",
  "en": "Down"
 },
 "pl-053": {
  "zh": "棉",
  "en": "Cotton"
 },
 "pl-055": {
  "zh": "聚酯纤维",
  "en": "Polyester fibre"
 },
 "pl-057": {
  "zh": "4 周对照实验：睡眠与体验指标（实验组）",
  "en": "4-week controlled trial: sleep & experience metrics (experimental group)"
 },
 "pl-058": {
  "zh": "n=30，随机对照，双盲测量；对照组无显著时间变化。四项量纲不同，故并列对照而非同轴作图",
  "en": "n=30, randomised controlled, double-blind measurement; the control group showed no significant change over time. The four metrics have different units, so they are shown side by side rather than plotted on one axis"
 },
 "pl-059": {
  "zh": "皮肤指标改善幅度（第 4 周 vs 基线）",
  "en": "Skin-metric improvement (week 4 vs baseline)"
 },
 "pl-060": {
  "zh": "全部项 P<0.05；数值为改善幅度的绝对值，方向见标签",
  "en": "All items P<0.05; values are absolute improvement magnitudes, direction as labelled"
 },
 "pl-061": {
  "zh": "眼角纹体积（↓）",
  "en": "Crow's-feet volume (↓)"
 },
 "pl-063": {
  "zh": "经皮失水 TEWL（↓）",
  "en": "Transepidermal water loss, TEWL (↓)"
 },
 "pl-065": {
  "zh": "法令纹深度（↓）",
  "en": "Nasolabial fold depth (↓)"
 },
 "pl-067": {
  "zh": "角质层含水量（↑）",
  "en": "Stratum corneum hydration (↑)"
 },
 "pl-069": {
  "zh": "皮肤弹性 R2（↑）",
  "en": "Skin elasticity R2 (↑)"
 },
 "pl-071": {
  "zh": "用户痛点",
  "en": "User Pain Points"
 },
 "pl-072": {
  "zh": "仰睡合适的枕头对侧睡是错的：真正的问题是肩与头的高度差，不是软硬。",
  "en": "A pillow that suits back-sleeping is wrong for side-sleeping: the real problem is the height difference between shoulder and head, not firmness."
 },
 "pl-073": {
  "zh": "主流美容枕用牺牲颈椎支撑换面部减压——平均支撑高度仅 8.2cm，62% 用户出现晨起颈肩疼痛（论文引用的临床抽样数据）。",
  "en": "Mainstream beauty pillows trade cervical support for facial pressure relief — average support height only 8.2cm, with 62% of users reporting morning neck-and-shoulder pain (clinical sampling data cited in the paper)."
 },
 "pl-074": {
  "zh": "固定 U 形无法适配脸型：亚洲成年人颧骨宽度差异达 25–35mm，边缘压痕依然存在。",
  "en": "A fixed U-shape cannot fit every face: cheekbone width among Asian adults varies by 25–35mm, so edge pressure marks remain."
 },
 "pl-075": {
  "zh": "美容功能单一：只靠枕套材质被动释放，与颈椎健康在结构上割裂，甚至互斥。",
  "en": "Beauty function is one-dimensional: it relies only on passive release from the pillowcase material, structurally detached from — even at odds with — cervical health."
 },
 "pl-076": {
  "zh": "需求洞察",
  "en": "Insights"
 },
 "pl-077": {
  "zh": "问卷把「软硬」重定向为「高度差」——如果按最初假设做，会做出一只更软但依然错的枕头。",
  "en": "The questionnaire redirected “firmness” to “height difference” — had we followed the original assumption, we would have made a softer pillow that was still wrong."
 },
 "pl-078": {
  "zh": "需求是金字塔：底层是安全舒适，顶层才是「更好看的自己」。美容是情绪价值，支撑是功能底线，两者不能互相抵押。",
  "en": "Needs are a pyramid: the base is safety and comfort, the top is “a better-looking me”. Beauty is emotional value; support is the functional baseline — neither can be traded for the other."
 },
 "pl-079": {
  "zh": "六维评估（颈支撑 / 材质 / 智能功能 / 设计 / 舒适 / 透气）所有维度均 ≥4，因此以 4 分作为及格基线——不是满分，是底线。",
  "en": "Six-dimension evaluation (neck support / material / smart features / design / comfort / breathability): every dimension scored ≥4, so 4 is used as the pass baseline — not a perfect score, a floor."
 },
 "pl-080": {
  "zh": "如何指导设计",
  "en": "How This Guides Design"
 },
 "pl-081": {
  "zh": "侧向气囊向外移 10mm：这个改动对颧骨与下颌压力分布的影响，大于任何泡棉密度调整。",
  "en": "Move the lateral airbags 10mm outward: this change affects cheekbone and jaw pressure distribution more than any foam-density adjustment."
 },
 "pl-082": {
  "zh": "让脸悬在浅腔上方、重量交给肩膀：减压靠「减少接触面积」，不是「垫得更软」。",
  "en": "Let the face hover over a shallow cavity, with the weight carried by the shoulders: pressure relief comes from “less contact area”, not “a softer pad”."
 },
 "pl-083": {
  "zh": "用动态 U 形 + PE 纳米软管填充 + 微流控雾化（粒径 8±2μm）把支撑与护肤做成同一套结构，而不是两个功能拼在一起。",
  "en": "Combine dynamic U-shape + PE nano-hose filling + microfluidic misting (particle size 8±2μm) so support and skincare become one structure, not two functions bolted together."
 },
 "pl-084": {
  "zh": "实验用双盲 + 仪器读数（LIMS 自动记录），把主观偏好从结论里剔除。",
  "en": "Run the trial double-blind with instrument readings (auto-logged in LIMS) to strip subjective preference out of the conclusions."
 },
 "pl-085": {
  "zh": "<b>边界与缺口：</b>问卷完整题目、抽样方式、两次深访记录原文、六维雷达各系列的逐项分值，原资料未提供，待补充。上述实验数据来自 FAIA 2026 论文（n=30，4 周 RCT），属研究性验证，不等于量产可靠性。",
  "en": "<b>Boundaries & gaps:</b> The full questionnaire, sampling method, transcripts of the two in-depth interviews, and per-series scores for the six-dimension radar were not provided in the source material — to be added. The trial data above comes from the FAIA 2026 paper (n=30, 4-week RCT) and is research validation, not a claim of mass-production reliability."
 },
 "pl-086": {
  "zh": "02 — 研究",
  "en": "02 — Research"
 },
 "pl-087": {
  "zh": "42 份问卷把问题问小了。睡眠困扰集中在入睡困难（32%）、浅睡易醒（26%）、打鼾（21%）和再次入睡困难（14%），只有 7% 说没什么明显问题。",
  "en": "42 questionnaires narrowed the problem down. Sleep troubles concentrated on difficulty falling asleep (32%), light sleep and easy waking (26%), snoring (21%), and difficulty falling back asleep (14%); only 7% reported no significant problem."
 },
 "pl-088": {
  "zh": "两次深度访谈改变了假设。人们抱怨的不是枕头软硬，而是肩与头之间的高度差。适合仰睡的枕头，对侧睡是错的。",
  "en": "Two in-depth interviews changed the assumption. What people complained about was not pillow firmness, but the height difference between shoulder and head. A pillow that suits back-sleeping is wrong for side-sleeping."
 },
 "pl-089": {
  "zh": "03 — 结构",
  "en": "03 — Structure"
 },
 "pl-090": {
  "zh": "一共建了九版结构。决定性的改动很小：把侧向气囊向外移 10mm，颧骨与下颌的压力分布变化，比任何泡棉密度调整都大。",
  "en": "Nine structural versions were built in total. The decisive change was small: moving the lateral airbags 10mm outward changed cheekbone and jaw pressure distribution more than any foam-density adjustment."
 },
 "pl-091": {
  "zh": "最终结构让脸悬在一个浅腔上面，重量由肩膀扛——脸上的接触面积是变小了，不是被垫软了。",
  "en": "The final structure lets the face hover over a shallow cavity, with the weight carried by the shoulders — the contact area on the face is smaller, not softer."
 },
 "pl-092": {
  "zh": "结构半展开渲染",
  "en": "Structure, half-exploded render"
 },
 "pl-093": {
  "zh": "半展开 — 分部件延时驱动",
  "en": "Half-exploded — parts driven with staggered timing"
 },
 "pl-094": {
  "zh": "04 — 界面",
  "en": "04 — Interface"
 },
 "pl-095": {
  "zh": "七个屏：夜间摘要、睡眠分期、恢复评分，以及一页可以手动调节两个气囊的设备界面。",
  "en": "Seven screens: night summary, sleep staging, recovery score, plus one device screen for manually adjusting the two airbags."
 },
 "pl-096": {
  "zh": "App 恢复评分界面",
  "en": "App recovery-score screen"
 },
 "pl-097": {
  "zh": "恢复评分 — 早晨视图",
  "en": "Recovery score — morning view"
 },
 "pl-098": {
  "zh": "App 睡眠分期界面",
  "en": "App sleep-staging screen"
 },
 "pl-099": {
  "zh": "整夜睡眠分期",
  "en": "Sleep staging across the night"
 },
 "pl-100": {
  "zh": "05 — 结果",
  "en": "05 — Results"
 },
 "pl-101": {
  "zh": "一个 1:1 实体模型、一个能点的 App 原型和七屏高保真。结构假设有压力观察撑着，但还没被证明：没做过睡眠试验，也没有量产工装。",
  "en": "A 1:1 physical model, a clickable app prototype, and seven high-fidelity screens. The structural assumptions are backed by pressure observations but not yet proven: no sleep trial has been run, and there is no mass-production tooling."
 },
 "pl-102": {
  "zh": "真实的部分：研究、九版结构、模型、界面。不真实的部分：任何关于「改善睡眠质量」的主张。",
  "en": "What is real: the research, nine structural versions, the model, the interface. What is not real: any claim about “improving sleep quality”."
 },
 "pl-103": {
  "zh": "[NEXT PROJECT]",
  "en": "[NEXT PROJECT]"
 },
 "pl-104": {
  "zh": "Email",
  "en": "Email"
 },
 "pl-105": {
  "zh": "kasper5201314@gmail.com",
  "en": "kasper5201314@gmail.com"
 },
 "pl-106": {
  "zh": "Location",
  "en": "Location"
 },
 "pl-107": {
  "zh": "Index",
  "en": "Index"
 },
 "pl-108": {
  "zh": "All works",
  "en": "All works"
 },
 "pl-109": {
  "zh": "© 2026",
  "en": "© 2026"
 },
 "ec-title": {
  "zh": "ECOREA — Kasper Kuai",
  "en": "ECOREA — Kasper Kuai"
 },
 "ec-desc": {
  "zh": "一款第三人称生态冒险：净化被污染的河流，让荒废的世界重新活过来。主线任务、精灵伙伴、村庄与 HUD 已经可玩。",
  "en": "A third-person eco-adventure: purify a polluted river and bring a barren world back to life. Main quest, spirit companion, village, and HUD are already playable."
 },
 "ec-001": {
  "zh": "[←] BACK",
  "en": "[←] BACK"
 },
 "ec-004": {
  "zh": "开发中 · 无公开版本",
  "en": "In development · No public build"
 },
 "ec-005": {
  "zh": "一款第三人称生态冒险：净化被污染的河流，让荒废的世界重新活过来。主线任务、精灵伙伴、村庄与 HUD 已经可玩。",
  "en": "A third-person eco-adventure: purify a polluted river and bring a barren world back to life. Main quest, spirit companion, village, and HUD are already playable."
 },
 "ec-006": {
  "zh": "Role",
  "en": "Role"
 },
 "ec-007": {
  "zh": "玩法、交互与界面，独立",
  "en": "Gameplay, interaction & interface, solo"
 },
 "ec-008": {
  "zh": "Type",
  "en": "Type"
 },
 "ec-009": {
  "zh": "游戏原型",
  "en": "Game prototype"
 },
 "ec-010": {
  "zh": "Year",
  "en": "Year"
 },
 "ec-012": {
  "zh": "Tools",
  "en": "Tools"
 },
 "ec-014": {
  "zh": "01 — 核心玩法",
  "en": "01 — Core Gameplay"
 },
 "ec-015": {
  "zh": "这个世界是长满了，不是死了。河流被污染，旧水渠干涸，遗迹里还留着光。你带着一只叶尾小精灵同行——它比你更早读出一个地方的健康状况。",
  "en": "This world is overgrown, not dead. The river is polluted, the old canals are dry, and light still lingers in the ruins. You travel with a leaf-tailed sprite — it reads a place's health before you do."
 },
 "ec-016": {
  "zh": "动词是「修复」，不是「战斗」。顺着水往上游走，找到污染源，清掉它，看着颜色一点点回到那片地图。任务日志刻意很短——变化，世界自己会告诉你。",
  "en": "The verb is “repair”, not “fight”. Follow the water upstream, find the source of the pollution, clear it, and watch the colour return to that part of the map, little by little. The quest log is deliberately short — the world itself will tell you what has changed."
 },
 "ec-017": {
  "zh": "ECOREA 标题界面",
  "en": "ECOREA title screen"
 },
 "ec-018": {
  "zh": "主界面 — 仍在呼吸的遗迹",
  "en": "Main menu — ruins still breathing"
 },
 "ec-019": {
  "zh": "用户调研",
  "en": "User Research"
 },
 "ec-020": {
  "zh": "Research & Evidence",
  "en": "Research & Evidence"
 },
 "ec-021": {
  "zh": "游戏原型目前只有玩法与界面证据，玩家调研还没有开始。",
  "en": "The game prototype currently has only gameplay and interface evidence; player research has not yet begun."
 },
 "ec-022": {
  "zh": "资料来源：项目数据（玩法、循环、已完成内容）；无用户调研记录",
  "en": "Sources: project data (gameplay, loop, completed content); no user-research records"
 },
 "ec-023": {
  "zh": "调研背景",
  "en": "Research Background"
 },
 "ec-024": {
  "zh": "资料中记录的是设计意图与制作状态：以「修复」而非「战斗」为动词的第三人称生态冒险，主线任务、伙伴、村庄与 HUD 已可玩。",
  "en": "What the material records is design intent and production status: a third-person eco-adventure with “repair” rather than “fight” as its verb, where the main quest, companion, village, and HUD are already playable."
 },
 "ec-025": {
  "zh": "目标用户",
  "en": "Target Users"
 },
 "ec-026": {
  "zh": "偏好叙事与环境探索、对「战斗驱动」疲劳的玩家。原资料未给出目标人群定义与验证。 <span class=\"tbd\">待补充</span>",
  "en": "Players who prefer narrative and environmental exploration and are tired of “combat-driven” games. The source material gave no target-audience definition or validation. <span class=\"tbd\">TBD</span>"
 },
 "ec-027": {
  "zh": "调研目标",
  "en": "Research Goals"
 },
 "ec-028": {
  "zh": "待定：需要先确认「修复」这个动词能否被玩家在无引导情况下读懂。 <span class=\"tbd\">待补充</span>",
  "en": "To be decided: first confirm whether players can read the verb “repair” without guidance. <span class=\"tbd\">TBD</span>"
 },
 "ec-029": {
  "zh": "方法与样本",
  "en": "Methods & Sample"
 },
 "ec-030": {
  "zh": "尚未执行。原资料未包含任何问卷、访谈、可用性测试或试玩反馈。",
  "en": "Not yet run. The source material contains no questionnaires, interviews, usability tests, or playtest feedback."
 },
 "ec-031": {
  "zh": "拍循环，每拍在构建中可运行",
  "en": "Loop beats, each runnable in the build"
 },
 "ec-032": {
  "zh": "帧实机截图，非概念图",
  "en": "Frames are real in-engine screenshots, not concept art"
 },
 "ec-033": {
  "zh": "公开版本（完整任务链未完成）",
  "en": "Public build (full quest chain incomplete)"
 },
 "ec-034": {
  "zh": "本项目的用户调研尚未开展。作品集只记录了玩法设计与已完成内容，没有样本、方法与发现。此处不做数字呈现，待首次试玩测试后回填。",
  "en": "No user research has been conducted for this project yet. The portfolio records only gameplay design and completed content — no sample, method, or findings. No figures are presented here; to be filled in after the first playtest."
 },
 "ec-035": {
  "zh": "02 — 循环",
  "en": "02 — Loop"
 },
 "ec-036": {
  "zh": "一条主线，一个读得懂的循环。每一拍，构建里都已经跑起来了。",
  "en": "One main quest, one readable loop. Every beat already runs in the build."
 },
 "ec-037": {
  "zh": "读环境",
  "en": "Read the environment"
 },
 "ec-038": {
  "zh": "小地图、伙伴和褪掉的颜色，会先于任何标记告诉你这片区域不对劲。",
  "en": "The minimap, your companion, and the faded colours will tell you something is wrong with this area before any marker does."
 },
 "ec-039": {
  "zh": "接任务",
  "en": "Take the quest"
 },
 "ec-040": {
  "zh": "主任务面板用一句话说明目标——「清理河流」——再给一个方向。",
  "en": "The main-quest panel states the goal in one line — “Clean the River” — then gives you a direction."
 },
 "ec-041": {
  "zh": "逆流而上",
  "en": "Head upstream"
 },
 "ec-042": {
  "zh": "第三人称穿过村庄、过桥，一路走到污染源。",
  "en": "Third-person, through the village and over the bridge, all the way to the source of the pollution."
 },
 "ec-043": {
  "zh": "修复与回程",
  "en": "Repair & return"
 },
 "ec-044": {
  "zh": "清掉源头，再从已经变样的世界走回来。体力条和交互提示一直在 HUD 上。",
  "en": "Clear the source, then walk back through a world that has already changed. The stamina bar and interaction prompts stay on the HUD throughout."
 },
 "ec-045": {
  "zh": "ECOREA 实机画面与 HUD",
  "en": "ECOREA gameplay with HUD"
 },
 "ec-046": {
  "zh": "实机 — 主任务：清理河流",
  "en": "Gameplay — main quest: Clean the River"
 },
 "ec-047": {
  "zh": "03 — 已完成的内容",
  "en": "03 — What's Done"
 },
 "ec-048": {
  "zh": "两帧都来自现在这个版本，不是概念图：带 New Game / Load Game / Options 的主界面，还有第三人称实机——主任务追踪、指北小地图、体力条、交互提示都在。",
  "en": "Both frames come from the current build, not concept art: the main menu with New Game / Load Game / Options, and third-person gameplay — quest tracking, north-up minimap, stamina bar, and interaction prompts are all there."
 },
 "ec-049": {
  "zh": "仍在制作：完整任务链、跨区域保存的修复状态，以及音效。",
  "en": "Still in production: the full quest chain, repair states saved across regions, and sound."
 },
 "ec-050": {
  "zh": "ECOREA 场景",
  "en": "ECOREA scene"
 },
 "ec-051": {
  "zh": "世界场景 — 光与水的方向",
  "en": "World scene — the direction of light and water"
 },
 "ec-052": {
  "zh": "04 — 状态",
  "en": "04 — Status"
 },
 "ec-053": {
  "zh": "开发中。主界面、村庄关卡、第三人称控制器、伙伴、小地图、任务追踪和 HUD 都做好了；完整修复循环和结算还没做完，所以暂时没有公开版本。",
  "en": "In development. Main menu, village level, third-person controller, companion, minimap, quest tracking, and HUD are all done; the full repair loop and the results screen are not finished yet, so there is no public build for now."
 },
 "ec-054": {
  "zh": "下一个里程碑：从污染河流到变绿河流的一条完整任务，回程时世界的变化要一眼看得出来。",
  "en": "Next milestone: one complete quest from polluted river to green river, with the world's change visible at a glance on the way back."
 },
 "ec-055": {
  "zh": "[NEXT PROJECT]",
  "en": "[NEXT PROJECT]"
 },
 "ec-056": {
  "zh": "Email",
  "en": "Email"
 },
 "ec-057": {
  "zh": "kasper5201314@gmail.com",
  "en": "kasper5201314@gmail.com"
 },
 "ec-058": {
  "zh": "Location",
  "en": "Location"
 },
 "ec-059": {
  "zh": "Index",
  "en": "Index"
 },
 "ec-060": {
  "zh": "All works",
  "en": "All works"
 },
 "ec-061": {
  "zh": "© 2026",
  "en": "© 2026"
 },
 "ct-title": {
  "zh": "CHA CHAAN TENG — Kasper Kuai",
  "en": "CHA CHAAN TENG — Kasper Kuai"
 },
 "ct-desc": {
  "zh": "一个 App 解决茶餐厅里最尴尬的一段：找座、用等座小游戏熬过等待、再用这个房间真正在说的缩写点单。",
  "en": "One app for the most awkward stretch in a cha chaan teng: finding a seat, getting through the wait with a queue mini-game, then ordering in the shorthand this room actually speaks."
 },
 "ct-001": {
  "zh": "[←] BACK",
  "en": "[←] BACK"
 },
 "ct-004": {
  "zh": "原型完成 · 未做店内实测",
  "en": "Prototype complete · No in-store testing yet"
 },
 "ct-005": {
  "zh": "一个 App 解决茶餐厅里最尴尬的一段：找座、用等座小游戏熬过等待、再用这个房间真正在说的缩写点单。",
  "en": "One app for the most awkward stretch in a cha chaan teng: finding a seat, getting through the wait with a queue mini-game, then ordering in the shorthand this room actually speaks."
 },
 "ct-006": {
  "zh": "Role",
  "en": "Role"
 },
 "ct-007": {
  "zh": "研究、信息架构、界面、小游戏设计，独立",
  "en": "Research, information architecture, interface & mini-game design, solo"
 },
 "ct-008": {
  "zh": "Type",
  "en": "Type"
 },
 "ct-009": {
  "zh": "产品 + 小游戏",
  "en": "Product + mini-game"
 },
 "ct-010": {
  "zh": "Year",
  "en": "Year"
 },
 "ct-012": {
  "zh": "Tools",
  "en": "Tools"
 },
 "ct-013": {
  "zh": "Figma · 原型 · SwiftUI 研究",
  "en": "Figma · Prototyping · SwiftUI research"
 },
 "ct-014": {
  "zh": "01 — 概述",
  "en": "01 — Overview"
 },
 "ct-015": {
  "zh": "一个给不会讲粤语的游客用的数字伴侣。不是菜单翻译 App——它管的是「吃到东西」之前每一分钟：排队、等座、点单。",
  "en": "A digital companion for visitors who don't speak Cantonese. Not a menu-translation app — it manages every minute before you “get to eat”: queuing, waiting for a seat, ordering."
 },
 "ct-016": {
  "zh": "设计来自三个早晨，坐在同一张卡座里，看人们在同一分钟失败：点单的那一刻。等座小游戏是后来加的——因为我发现那一分钟之前的十一分钟，同样难熬。",
  "en": "The design comes from three mornings spent at the same booth, watching people fail in the same minute: the moment of ordering. The queue mini-game came later — because I realised the eleven minutes before that minute are just as hard to sit through."
 },
 "ct-017": {
  "zh": "茶餐厅 App 首页",
  "en": "Cha chaan teng app home screen"
 },
 "ct-018": {
  "zh": "首页 — 早晨好，以及今天有什么",
  "en": "Home — good morning, and what's on today"
 },
 "ct-019": {
  "zh": "用户调研",
  "en": "User Research"
 },
 "ct-020": {
  "zh": "Research & Evidence",
  "en": "Research & Evidence"
 },
 "ct-021": {
  "zh": "三个早晨坐在同一张卡座里，我看到所有人都在同一分钟失败——点单的那一刻。等座小游戏是后来才加的，因为我发现那一分钟之前的十一分钟，同样难熬。",
  "en": "Three mornings at the same booth, I watched everyone fail in the same minute — the moment of ordering. The queue mini-game came later, because I realised the eleven minutes before that minute are just as hard to sit through."
 },
 "ct-022": {
  "zh": "资料来源：现场观察（3 个早晨）+ 3 位深访 + 二手投诉数据（分布 / 趋势）+ 2 份 Persona + Empathy Map；另用 3 位粤语使用者测卡片可读性",
  "en": "Sources: field observation (3 mornings) + 3 in-depth interviews + secondary complaint data (distribution / trends) + 2 personas + empathy map; plus 3 Cantonese speakers testing card readability"
 },
 "ct-023": {
  "zh": "调研背景",
  "en": "Research Background"
 },
 "ct-024": {
  "zh": "不会讲粤语的游客在茶餐厅里，失败不发生在「看不懂菜单」，而发生在「开口的那一分钟」：侍应已经在走，而这套缩写根本没有句子形式。设计必须匹配房间的语法，而不是菜单的语法。",
  "en": "For visitors who don't speak Cantonese, failure in a cha chaan teng does not happen at “not understanding the menu” — it happens in “the minute you open your mouth”: the waiter is already walking away, and this shorthand has no sentence form at all. The design has to match the room's grammar, not the menu's grammar."
 },
 "ct-025": {
  "zh": "目标用户",
  "en": "Target Users"
 },
 "ct-026": {
  "zh": "两类人：不会粤语的游客（首次来港的学生、商务出差者、与家人同行的长者），以及店方与本地熟客——后者的效率诉求决定了游客的方案不能增加柜台负担。",
  "en": "Two groups: visitors who don't speak Cantonese (first-time students in Hong Kong, business travellers, older people travelling with family), and the shop staff and local regulars — whose need for speed means the visitor's solution must not add load at the counter."
 },
 "ct-027": {
  "zh": "调研目标",
  "en": "Research Goals"
 },
 "ct-028": {
  "zh": "① 定位失败究竟发生在哪一分钟；② 验证「语言障碍」是否被误读成了「服务态度」；③ 找出不增加柜台负担的可读性方案。",
  "en": "① Pinpoint exactly which minute the failure happens in; ② verify whether “language barrier” has been misread as “service attitude”; ③ find a readability solution that adds no load at the counter."
 },
 "ct-029": {
  "zh": "方法与样本",
  "en": "Methods & Sample"
 },
 "ct-030": {
  "zh": "现场观察 3 个早晨（同一张卡座）→ 深度访谈 3 位（22 岁学生游客 / 45 岁商务出差 / 63 岁退休家庭游）→ 二手投诉数据（类别分布、客群差异、2019–2025 趋势）→ 2 份 Persona 与同理心地图 → 界面原型请 3 位粤语使用者测可读性。",
  "en": "Field observation over 3 mornings (same booth) → 3 in-depth interviews (22-year-old student visitor / 45-year-old business traveller / 63-year-old retiree on a family trip) → secondary complaint data (category distribution, audience differences, 2019–2025 trends) → 2 personas and empathy maps → interface prototype tested for readability by 3 Cantonese speakers."
 },
 "ct-031": {
  "zh": "个早晨 · 同一张卡座的现场观察",
  "en": "mornings · field observation from the same booth"
 },
 "ct-032": {
  "zh": "位深访：22 / 45 / 63 岁",
  "en": "interviews: ages 22 / 45 / 63"
 },
 "ct-033": {
  "zh": "投诉集中在语言与服务（35 + 25）",
  "en": "Complaints concentrated in language & service (35 + 25)"
 },
 "ct-034": {
  "zh": "分钟：等座死时间的上限",
  "en": "minutes: the upper limit of dead waiting time"
 },
 "ct-035": {
  "zh": "茶餐厅投诉类别分布",
  "en": "Distribution of cha chaan teng complaint categories"
 },
 "ct-036": {
  "zh": "原图为饼图读数，六项合计 105%，存在取整误差；服务 + 语言合计约 60%",
  "en": "Original chart is a pie-chart reading; the six items total 105%, due to rounding error; service + language together are about 60%"
 },
 "ct-037": {
  "zh": "服务态度",
  "en": "Service attitude"
 },
 "ct-039": {
  "zh": "语言障碍",
  "en": "Language barrier"
 },
 "ct-041": {
  "zh": "价格与纠纷",
  "en": "Price & disputes"
 },
 "ct-043": {
  "zh": "数字支付问题",
  "en": "Digital payment issues"
 },
 "ct-045": {
  "zh": "卫生",
  "en": "Hygiene"
 },
 "ct-047": {
  "zh": "出餐准确性",
  "en": "Order accuracy"
 },
 "ct-049": {
  "zh": "2019–2025 投诉案件量变化",
  "en": "Change in complaint case volume, 2019–2025"
 },
 "ct-050": {
  "zh": "原图为散点趋势读数，非逐年精确统计",
  "en": "Original chart is a scatter-trend reading, not precise year-by-year statistics"
 },
 "ct-063": {
  "zh": "投诉案件量",
  "en": "Complaint case volume"
 },
 "ct-064": {
  "zh": "用户痛点",
  "en": "User Pain Points"
 },
 "ct-065": {
  "zh": "点单是一套压缩协议：饮品带温度、甜度、冰量、柠檬；主食带粉面、配料、酱汁。熟客四个音节说完，游客的整句翻译对不上语法。",
  "en": "Ordering is a compressed protocol: a drink carries temperature, sweetness, ice level, and lemon; a main carries noodle type, toppings, and sauce. Regulars say it in four syllables; a visitor's full-sentence translation doesn't match the grammar."
 },
 "ct-066": {
  "zh": "语言失效被读成态度差：35% 服务 + 25% 语言，六成投诉落在同一分钟，其实是同一件事的两面。",
  "en": "Language failure gets read as bad attitude: 35% service + 25% language — sixty percent of complaints land in the same minute, and are really two sides of the same thing."
 },
 "ct-067": {
  "zh": "等座 4–11 分钟无事可做，游客能做的只有「觉得自己格格不入」。",
  "en": "Waiting 4–11 minutes for a seat with nothing to do, all a visitor can do is “feel out of place”."
 },
 "ct-068": {
  "zh": "63 岁受访者明确表示不擅长复杂 App——功能堆叠会把最需要帮助的人先筛掉。",
  "en": "The 63-year-old interviewee said plainly she is not good with complex apps — stacking features filters out the people who need help most, first."
 },
 "ct-069": {
  "zh": "需求洞察",
  "en": "Insights"
 },
 "ct-070": {
  "zh": "问题不是「翻译」，是「可读性」：要让订单在嘈杂柜台前一眼读懂，而不是把句子译得更准。",
  "en": "The problem is not “translation”, it is “readability”: the order must be readable at a glance in front of a noisy counter, not translated into more accurate sentences."
 },
 "ct-071": {
  "zh": "32 条粤语缩写可以收敛成三条规则（主食 / 配料 / 饮品修饰），不必做短语表。",
  "en": "32 Cantonese shorthand items can converge into three rules (mains / toppings / drink modifiers) — no phrasebook needed."
 },
 "ct-072": {
  "zh": "等座是死时间，也是设计面——它同时能承担「教会缩写」的任务。",
  "en": "Waiting for a seat is dead time, and also a design surface — it can take on the job of “teaching the shorthand”."
 },
 "ct-073": {
  "zh": "45 岁受访者要求离线可用：茶餐厅常常信号差，联网方案会当场失效。",
  "en": "The 45-year-old interviewee asked for offline use: cha chaan tengs often have poor signal, and an online solution fails on the spot."
 },
 "ct-074": {
  "zh": "如何指导设计",
  "en": "How This Guides Design"
 },
 "ct-075": {
  "zh": "点单卡设计成「给人看」而不是「给人念」：大字 + 一行粤语 + 指示手势。",
  "en": "Design the order card to be “shown to people”, not “read aloud to people”: large type + one line of Cantonese + a pointing gesture."
 },
 "ct-076": {
  "zh": "用三条规则生成组合，而不是逐条翻译 32 句短语——错一个修饰就是另一道菜，规则比短语更不容易错。",
  "en": "Generate combinations from three rules instead of translating 32 phrases one by one — get one modifier wrong and it's a different dish; rules are harder to get wrong than phrases."
 },
 "ct-077": {
  "zh": "等座小游戏设三种角色（顾客 / 厨师 / 服务员），让玩家在等待中先学会缩写。",
  "en": "Give the queue mini-game three roles (customer / chef / waiter) so players learn the shorthand while they wait."
 },
 "ct-078": {
  "zh": "全程离线可用，把「必须有网」从前提里删掉。",
  "en": "Make everything work offline — delete “must have internet” from the requirements."
 },
 "ct-079": {
  "zh": "<b>边界与缺口：</b>未做店内实测：卡片可读，但在忙碌柜台前举起手机，侍应接不接受，是原型回答不了的社会问题。问卷完整题目与抽样规模、投诉数据的原始出处（年份、样本、统计口径）原资料未提供，待补充。",
  "en": "<b>Boundaries & gaps:</b> No in-store testing done: the card is readable, but whether waiters accept a phone held up in front of a busy counter is a social question the prototype cannot answer. The full questionnaire and sampling scale, and the original sources of the complaint data (year, sample, statistical basis), were not provided in the source material — to be added."
 },
 "ct-080": {
  "zh": "02 — 田野笔记",
  "en": "02 — Field Notes"
 },
 "ct-081": {
  "zh": "茶餐厅点单是一套压缩协议。一杯饮料带温度、甜度、冰量与柠檬；一份主食带粉面、配料与酱汁。熟客四个音节说完。",
  "en": "Ordering in a cha chaan teng is a compressed protocol. One drink carries temperature, sweetness, ice level, and lemon; one main carries noodle type, toppings, and sauce. Regulars say it in four syllables."
 },
 "ct-082": {
  "zh": "游客试图翻译整句，于是失败两次：侍应已经在走了，而这套缩写根本没有句子形式。设计必须匹配这个房间的语法，而不是菜单的语法。",
  "en": "Visitors try to translate whole sentences, and so fail twice: the waiter is already walking away, and this shorthand has no sentence form at all. The design has to match this room's grammar, not the menu's grammar."
 },
 "ct-083": {
  "zh": "03 — 关键洞察",
  "en": "03 — Key Insight"
 },
 "ct-084": {
  "zh": "研究里的投诉集中在服务态度（35%）和语言障碍（25%）——六成投诉落在同一分钟，而前两类常常是同一件事的两面。",
  "en": "Complaints in the research concentrate on service attitude (35%) and language barrier (25%) — sixty percent of complaints land in the same minute, and the first two categories are often two sides of the same thing."
 },
 "ct-085": {
  "zh": "语言失效时，服务会被当成态度差。这么一想，项目就从「翻译」变成了「可读性」：让订单在嘈杂的柜台前一眼就能读懂。",
  "en": "When language fails, service gets read as bad attitude. Seen this way, the project shifts from “translation” to “readability”: making the order readable at a glance in front of a noisy counter."
 },
 "ct-086": {
  "zh": "点单卡界面",
  "en": "Order-card interface"
 },
 "ct-087": {
  "zh": "点单卡 — 缩写已解码，可以直接出示",
  "en": "Order card — shorthand decoded, ready to show"
 },
 "ct-088": {
  "zh": "04 — 系统",
  "en": "04 — System"
 },
 "ct-089": {
  "zh": "点单这边只有三条规则，不是一张短语表：选主食、选配料、选饮品修饰。32 条粤语缩写就填进这些空里。",
  "en": "Ordering has only three rules here, not a phrasebook: pick a main, pick toppings, pick drink modifiers. The 32 Cantonese shorthand items slot into these blanks."
 },
 "ct-090": {
  "zh": "怎么组合，都会出一张卡：大字、一行粤语、一个指示手势。这张卡是给人看的，不是给人念的。",
  "en": "However you combine them, you get one card: large type, one line of Cantonese, one pointing gesture. This card is for showing people, not for reading aloud."
 },
 "ct-091": {
  "zh": "等座小游戏角色选择",
  "en": "Queue mini-game character select"
 },
 "ct-092": {
  "zh": "角色选择 — 厨师、顾客、服务员",
  "en": "Character select — chef, customer, waiter"
 },
 "ct-093": {
  "zh": "05 — 等座小游戏",
  "en": "05 — Queue Mini-Game"
 },
 "ct-094": {
  "zh": "等座才是真正要解决的问题。从取号到坐下有四到十一分钟，游客除了觉得自己格格不入，无事可做。小游戏填的就是这段空白——顺手把缩写教会你。",
  "en": "Waiting for a seat is the real problem to solve. From taking a number to sitting down takes four to eleven minutes, and visitors have nothing to do except feel out of place. The mini-game fills that gap — and teaches you the shorthand along the way."
 },
 "ct-095": {
  "zh": "选位子",
  "en": "Pick your seat"
 },
 "ct-096": {
  "zh": "角色选择：厨师、顾客、服务员。同一张单，三种视角。",
  "en": "Character select: chef, customer, waiter. One order, three perspectives."
 },
 "ct-097": {
  "zh": "读单",
  "en": "Read the order"
 },
 "ct-098": {
  "zh": "简报先用白话说明目标，再把你要用的缩写交到你手上。",
  "en": "The briefing explains the goal in plain language first, then hands you the shorthand you'll need."
 },
 "ct-099": {
  "zh": "用缩写点单",
  "en": "Order with shorthand"
 },
 "ct-100": {
  "zh": "饮品、温度、甜度、冰量、加料。漏掉一个修饰就是另一道菜，而不是「错了」。",
  "en": "Drink, temperature, sweetness, ice level, extras. Miss one modifier and it's a different dish — not “a mistake”."
 },
 "ct-101": {
  "zh": "落座",
  "en": "Take your seat"
 },
 "ct-102": {
  "zh": "号码被叫到时这一局结束；你刚用过的缩写，就是点单卡上那一套。",
  "en": "The round ends when your number is called; the shorthand you just used is the same set on the order card."
 },
 "ct-103": {
  "zh": "茶餐厅地图界面",
  "en": "Cha chaan teng map interface"
 },
 "ct-104": {
  "zh": "地图 — 最近的那一家在哪",
  "en": "Map — where the nearest one is"
 },
 "ct-105": {
  "zh": "06 — 结果",
  "en": "06 — Results"
 },
 "ct-106": {
  "zh": "十一屏高保真，覆盖 32 条短语和一个可玩的等座循环；找了三位会讲粤语的人，用原型测了测卡片能不能看懂。",
  "en": "Eleven high-fidelity screens covering 32 phrases and a playable waiting loop; three Cantonese speakers tested the prototype for whether the cards were readable."
 },
 "ct-107": {
  "zh": "没有做店内实测。实话说，局限在这里：卡片是可读的，但在忙碌的柜台前举起手机，侍应接不接受，是原型回答不了的社会问题。",
  "en": "No in-store testing was done. Honestly, the limitation is here: the card is readable, but whether waiters accept a phone held up in front of a busy counter is a social question the prototype cannot answer."
 },
 "ct-108": {
  "zh": "[NEXT PROJECT]",
  "en": "[NEXT PROJECT]"
 },
 "ct-109": {
  "zh": "Email",
  "en": "Email"
 },
 "ct-110": {
  "zh": "kasper5201314@gmail.com",
  "en": "kasper5201314@gmail.com"
 },
 "ct-111": {
  "zh": "Location",
  "en": "Location"
 },
 "ct-112": {
  "zh": "Index",
  "en": "Index"
 },
 "ct-113": {
  "zh": "All works",
  "en": "All works"
 },
 "ct-114": {
  "zh": "© 2026",
  "en": "© 2026"
 },
 "um-title": {
  "zh": "UiMoments Studio — Kasper Kuai",
  "en": "UiMoments Studio — Kasper Kuai"
 },
 "um-desc": {
  "zh": "36 枚图标加 36 个可交互微动效，每一个都配动效规格和设计 token，打包成带类型的 React 包，放在公开仓库里。",
  "en": "36 icons plus 36 interactive micro-animations, each with a motion spec and design tokens, packaged as a typed React package in a public repository."
 },
 "um-001": {
  "zh": "[←] BACK",
  "en": "[←] BACK"
 },
 "um-004": {
  "zh": "已开源",
  "en": "Open source"
 },
 "um-005": {
  "zh": "36 枚图标加 36 个可交互微动效，每一个都配动效规格和设计 token，打包成带类型的 React 包，放在公开仓库里。",
  "en": "36 icons plus 36 interactive micro-animations, each with a motion spec and design tokens, packaged as a typed React package in a public repository."
 },
 "um-006": {
  "zh": "Role",
  "en": "Role"
 },
 "um-007": {
  "zh": "系统、图标、前端，独立",
  "en": "System, icons & front-end, solo"
 },
 "um-008": {
  "zh": "Type",
  "en": "Type"
 },
 "um-009": {
  "zh": "开源设计系统",
  "en": "Open-source design system"
 },
 "um-010": {
  "zh": "Year",
  "en": "Year"
 },
 "um-012": {
  "zh": "Tools",
  "en": "Tools"
 },
 "um-014": {
  "zh": "01 — 为什么做图标",
  "en": "01 — Why Icons"
 },
 "um-015": {
  "zh": "图标库通常都在同一个地方翻车：画得不错，动起来不对。一个「点赞」的心要像心一样动，而不是像一颗换了颜色的按钮。所以这套图标把图形和动效一起定义——24×24、1.6 描边、八种动效、一套弹簧语言。",
  "en": "Icon libraries usually fail in the same place: the drawing is fine, but the motion is wrong. A “like” heart should move like a heart, not like a button that changed colour. So this set defines shape and motion together — 24×24, 1.6 stroke, eight motions, one spring language."
 },
 "um-016": {
  "zh": "它同时也是一个产品实验：设计师没有团队，能不能做出一个开发者真能用的东西？答案是一个能装的仓库、一份 AI 能读的 CSV 目录，和一份写明「不许破的规则」的 DESIGN.md。",
  "en": "It is also a product experiment: with no team, can a designer make something developers can actually use? The answer is an installable repository, a machine-readable CSV catalogue for AI, and a DESIGN.md that spells out “the rules that must not be broken”."
 },
 "um-017": {
  "zh": "深色网格上的细线图标矩阵",
  "en": "Fine-line icon matrix on a dark grid"
 },
 "um-018": {
  "zh": "36 枚图标矩阵 — 同一套网格",
  "en": "36-icon matrix — one shared grid"
 },
 "um-019": {
  "zh": "用户调研",
  "en": "User Research"
 },
 "um-020": {
  "zh": "Research & Evidence",
  "en": "Research & Evidence"
 },
 "um-021": {
  "zh": "这是一套对外交付的设计系统，调研对象是「开发者与 AI 如何使用图标」，而不是终端用户。",
  "en": "This is a design system delivered outward; the research subject is “how developers and AI use icons”, not end users."
 },
 "um-022": {
  "zh": "资料来源：项目产出（36 图标 / 8 动效 / token 文件）；无用户调研记录",
  "en": "Sources: project output (36 icons / 8 motions / token files); no user-research records"
 },
 "um-023": {
  "zh": "调研背景",
  "en": "Research Background"
 },
 "um-024": {
  "zh": "图标库的常见失败不在绘制，而在行为：图形画得不错，动起来不对。项目要验证的判断是——图形与动效必须一起定义，否则交付出去只是半成品。",
  "en": "Icon libraries usually fail not in drawing but in behaviour: the shape looks fine, the motion is wrong. The judgement this project tests is that shape and motion must be defined together — otherwise what gets delivered is only half a product."
 },
 "um-025": {
  "zh": "目标用户",
  "en": "Target Users"
 },
 "um-026": {
  "zh": "使用图标的前端开发者，以及按意图检索资产的 AI agent。原资料未给出使用者访谈或使用数据。 <span class=\"tbd\">待补充</span>",
  "en": "Front-end developers who use the icons, and AI agents that retrieve assets by intent. The source material gave no user interviews or usage data. <span class=\"tbd\">TBD</span>"
 },
 "um-027": {
  "zh": "调研目标",
  "en": "Research Goals"
 },
 "um-028": {
  "zh": "待定：需要验证「动效规格随 token 一起交付」是否真的减少了接缝沟通。 <span class=\"tbd\">待补充</span>",
  "en": "To be decided: verify whether “motion specs delivered together with tokens” actually reduces handoff communication. <span class=\"tbd\">TBD</span>"
 },
 "um-029": {
  "zh": "方法与样本",
  "en": "Methods & Sample"
 },
 "um-030": {
  "zh": "尚未执行。原资料以产出为主（36 枚图标、八种动效、W3C DTCG token、公开仓库），没有问卷、访谈或可用性测试记录。",
  "en": "Not yet run. The source material is mainly output (36 icons, eight motions, W3C DTCG tokens, public repository), with no questionnaire, interview, or usability-test records."
 },
 "um-031": {
  "zh": "枚图标，四个系列",
  "en": "icons, in four series"
 },
 "um-032": {
  "zh": "种动效行为",
  "en": "motion behaviours"
 },
 "um-033": {
  "zh": "px 网格，1.6 描边",
  "en": "px grid, 1.6 stroke"
 },
 "um-034": {
  "zh": "个人独立完成全链路",
  "en": "Full pipeline completed solo"
 },
 "um-035": {
  "zh": "本项目的「调研」是设计约束的推演，不是用户研究：资料里只有产出规格（24×24 网格、1.6 描边、八种动效、token 结构）与设计契约，没有样本、方法与发现。此处不做数字呈现，待开发者访谈后回填。",
  "en": "The “research” in this project is a derivation from design constraints, not user research: the material contains only output specs (24×24 grid, 1.6 stroke, eight motions, token structure) and a design contract — no sample, method, or findings. No figures are presented here; to be filled in after developer interviews."
 },
 "um-036": {
  "zh": "02 — 系统",
  "en": "02 — System"
 },
 "um-037": {
  "zh": "四个决定撑起整套图标。每一条都写下来了——没写下来的规则，只是个人偏好。",
  "en": "Four decisions hold the whole set together. Each one is written down — a rule that isn't written down is just a personal preference."
 },
 "um-038": {
  "zh": "网格",
  "en": "Grid"
 },
 "um-039": {
  "zh": "24×24，留 2px 光学边距：图形可以碰到安全区，但不能碰到边框。",
  "en": "24×24, with a 2px optical margin: shapes may touch the safe area, but never the frame."
 },
 "um-040": {
  "zh": "描边",
  "en": "Stroke"
 },
 "um-041": {
  "zh": "24px 下用 1.6，圆头；每枚只有一次 16% 的淡填充用来压重，其余不填。",
  "en": "1.6 at 24px, round caps; each icon gets a single 16% light fill to anchor weight, nothing else filled."
 },
 "um-042": {
  "zh": "动效",
  "en": "Motion"
 },
 "um-043": {
  "zh": "八种行为——波动、弹起、位移、形变、涟漪、旋转、呼吸、弹簧——每种对着一个语义角色。",
  "en": "Eight behaviours — wobble, bounce, shift, morph, ripple, rotate, breathe, spring — each mapped to a semantic role."
 },
 "um-045": {
  "zh": "W3C DTCG JSON 加 CSS 变量，让这套图标在换主题和交付时都不散。",
  "en": "W3C DTCG JSON plus CSS variables keep the set from falling apart when themes change or it is handed off."
 },
 "um-046": {
  "zh": "图标与动效展示",
  "en": "Icons & motion showcase"
 },
 "um-047": {
  "zh": "实时渲染 — 悬停看它该有的动效",
  "en": "Live render — hover to see its motion"
 },
 "um-048": {
  "zh": "03 — 产出",
  "en": "03 — Output"
 },
 "um-049": {
  "zh": "放在公开仓库里：独立 SVG、带类型的 React 包、可以检索的目录，还有设计契约。",
  "en": "In a public repository: standalone SVGs, a typed React package, a searchable catalogue, and the design contract."
 },
 "um-050": {
  "zh": "枚图标，四个系列",
  "en": "icons, in four series"
 },
 "um-051": {
  "zh": "种动效行为",
  "en": "motion behaviours"
 },
 "um-052": {
  "zh": "px 网格，1.6 描边",
  "en": "px grid, 1.6 stroke"
 },
 "um-053": {
  "zh": "个人独立完成",
  "en": "Completed solo"
 },
 "um-054": {
  "zh": "UiMoments 系列封面",
  "en": "UiMoments series cover"
 },
 "um-055": {
  "zh": "系列封面",
  "en": "Series cover"
 },
 "um-056": {
  "zh": "04 — 学到什么",
  "en": "04 — What I Learned"
 },
 "um-057": {
  "zh": "难的不是画 36 个图形，而是决定这套东西不做什么——不用渐变、不为了好看做双色、不做只为显得高级的动效。能到处用，靠的就是这些约束。",
  "en": "The hard part is not drawing 36 shapes; it is deciding what this set does not do — no gradients, no two-tone just for looks, no motion only to seem premium. It is usable everywhere precisely because of these constraints."
 },
 "um-058": {
  "zh": "它也改变了我用 AI 的方式：目录是故意做成机器能读的，让 AI 按意图选图标，而不是按文件名猜。",
  "en": "It also changed how I use AI: the catalogue is deliberately machine-readable, so AI picks icons by intent rather than guessing from filenames."
 },
 "um-059": {
  "zh": "[NEXT PROJECT]",
  "en": "[NEXT PROJECT]"
 },
 "um-060": {
  "zh": "Email",
  "en": "Email"
 },
 "um-061": {
  "zh": "kasper5201314@gmail.com",
  "en": "kasper5201314@gmail.com"
 },
 "um-062": {
  "zh": "Location",
  "en": "Location"
 },
 "um-063": {
  "zh": "Index",
  "en": "Index"
 },
 "um-064": {
  "zh": "All works",
  "en": "All works"
 },
 "um-065": {
  "zh": "© 2026",
  "en": "© 2026"
 },
 "idx-027": {
  "en": "Product & interaction designer. BFA in Fashion & Apparel Design, Wuhan Business University — average 88/100, top 3% overall, exchange student at the University of Macau (2025). I work where AI, interaction and creative technology meet: AI product design, AIGC content and real-time 3D interfaces — now looking for product and interaction roles in Shanghai.",
  "zh": "产品与交互设计师。武汉商学院服装与服饰设计本科，均分 88、综合测评前 3%，2025 年澳门大学交换生。聚焦 AI 产品、交互设计与 AIGC：AI 产品设计、AIGC 内容与实时 3D 界面，正在找上海的产品 / 交互方向机会。"
 },
 "idx-028": {
  "en": "EXPERIENCE",
  "zh": "实习经历"
 },
 "idx-029": {
  "en": "Guangzhou Zhijie Yishu Creative Technology",
  "zh": "广州智界艺述创意科技有限公司"
 },
 "idx-030": {
  "en": "Banmi Sunshine (Beijing) International Culture & Media",
  "zh": "半米阳光（北京）国际文化传媒有限公司"
 },
 "idx-031": {
  "en": "Hubei Xingyi Media",
  "zh": "湖北星驿传媒有限公司"
 },
 "idx-032": {
  "en": "AI Digital Creative Product Planning Intern · 2026.07–2026.09 — Digital creative planning with ChatGPT-assisted concepting, research and content strategy; AIGC visual production, prompt tuning and result selection.",
  "zh": "AI 数字创意产品策划实习生 · 2026.07–2026.09 — 参与数字创意项目策划，ChatGPT 辅助创意构思、资料整理与内容策划；AIGC 视觉素材制作、提示词优化与生成结果筛选。"
 },
 "idx-033": {
  "en": "AI Product Intern · 2025.06–2026.08 — Competitor analysis of AI content generation and assistant products; user-feedback-driven requirements, breaking down generation, display and re-edit flows; Figma prototypes and PRD work, following development and testing through to acceptance.",
  "zh": "AI 产品实习生 · 2025.06–2026.08 — AI 内容生成与智能助手竞品分析；结合用户反馈梳理 AI 功能需求，拆解内容生成、结果展示与二次编辑流程；Figma 原型与 PRD 编写，协同研发跟进开发测试与验收。"
 },
 "idx-034": {
  "en": "Graphic Designer · 2024.07–2024.08 — Five design projects across digital and print; 40+ digital visual assets and 20+ print pieces delivered.",
  "zh": "平面设计 · 2024.07–2024.08 — 参与 5 个设计项目，负责多场景数字视觉与印刷物料设计；累计完成 40+ 项数字视觉素材、20+ 项印刷物料。"
 },
 "idx-035": {
  "en": "SKILLS",
  "zh": "个人技能"
 },
 "idx-036": {
  "en": "Product & UX",
  "zh": "产品与 UX"
 },
 "idx-037": {
  "en": "Design Tools",
  "zh": "设计软件"
 },
 "idx-038": {
  "en": "AI Tools",
  "zh": "AI 工具"
 },
 "idx-039": {
  "en": "Engineering & 3D",
  "zh": "技术与建模"
 },
 "idx-040": {
  "en": "User research, competitor analysis, requirements, interaction design, information architecture, Figma prototyping.",
  "zh": "用户研究、竞品分析、需求分析、交互设计、信息架构、Figma 原型设计。"
 },
 "idx-041": {
  "en": "Figma, Axure, XMind, Photoshop, Illustrator, Blender, CLO 3D.",
  "zh": "Figma、Axure、XMind、Photoshop、Illustrator、Blender、CLO 3D。"
 },
 "idx-042": {
  "en": "ChatGPT, Gemini, Antigravity — LLM applications, prompt design, AI-assisted development.",
  "zh": "ChatGPT、Gemini、Antigravity——大模型应用、Prompt 设计、AI 辅助开发。"
 },
 "idx-043": {
  "en": "Python, MediaPipe, UE5, Tripo3D — AI 3D modeling, real-time pose recognition, interactive development.",
  "zh": "Python、MediaPipe、UE5、Tripo3D——AI 三维建模、实时姿态识别、交互开发。"
 },
 "res-kicker": {
  "en": "RESEARCH / THINKING OUT LOUD",
  "zh": "研究 / 把思考说出来"
 },
 "res-title": {
  "en": "NOTES FROM<br />THE FIELD.",
  "zh": "来自现场的<br />笔记。"
 },
 "res-lead": {
  "en": "Studies, observations and one essay. Everything listed here exists — with the method stated and the limits kept visible. Where work is unfinished, it says so.",
  "zh": "研究、观察与一篇随笔。这里列的每一件都真实存在——方法写清楚，局限也不藏着。没做完的会直接标出来。"
 },
 "res-count": {
  "en": "06 ENTRIES / 02 COMPLETED · 01 ONGOING · 01 IN REVIEW",
  "zh": "06 条 / 02 已完成 · 01 进行中 · 01 在投"
 },
 "res-p01-t": {
  "en": "A multi-functional ergonomic beauty pillow — EI paper",
  "zh": "多功能人体工学美容枕 — EI 论文"
 },
 "res-p01-a": {
  "en": "Peer-reviewed paper on a pillow that has to hold three things at once: facial pressure, cervical curvature and overnight skincare. The contribution is the parametric surface plus the PE nano-soft-tube filling system, evaluated against conventional pillows on pressure distribution and moisture retention. Second author, with Kanping Yu.",
  "zh": "一篇要同时守住三件事的论文：面部压力、颈椎曲度，还有睡着时的护肤。核心是参数化曲面和 PE 纳米软管填充系统，并拿它跟传统枕比了压力分布和含水率。第二作者，和余戡平合作。"
 },
 "res-p01-cite": {
  "en": "Yu, K. & Kuai, Y. (2026). <i>Research and Product Development of a Multi-Functional Ergonomic Beauty Pillow.</i> Frontiers in Artificial Intelligence and Applications.",
  "zh": "Yu, K. & Kuai, Y. (2026). <i>Research and Product Development of a Multi-Functional Ergonomic Beauty Pillow.</i> Frontiers in Artificial Intelligence and Applications."
 },
 "res-p01-tag": {
  "en": "已发表 · EI / FAIA 2026",
  "zh": "已发表 · EI / FAIA 2026"
 },
 "res-p01-year": {
  "en": "2026",
  "zh": "2026"
 },
 "res-p02-t": {
  "en": "An immersive system for made-to-measure apparel — SCI Q3, in review",
  "zh": "面向私人订制服饰的沉浸式系统 — SCI 三区在投"
 },
 "res-p02-a": {
  "en": "Moving made-to-measure from measuring to co-creation: an immersive system where a user adjusts pattern, fabric and construction in a virtual space and sees the garment against their own body in real time. The paper studies how immersive interaction changes customisation decisions, plus the system architecture and the evaluation method. Currently under review at an SCI Q3 journal.",
  "zh": "把私人订制从「量体」推进到「共创」：一套沉浸式系统，让用户在虚拟空间里直接调版型、面料和结构，实时看到成衣和身体的关系。论文讲的是沉浸式交互怎么影响定制决策，还有系统架构和用户评估方法。目前在 SCI 三区期刊审稿中。"
 },
 "res-p02-cite": {
  "en": "Y. Kuai et al. (2026). <i>An Immersive System for Made-to-Measure Apparel.</i> SCI Q3 journal — under review.",
  "zh": "Y. Kuai et al. (2026). <i>An Immersive System for Made-to-Measure Apparel.</i> SCI 三区期刊在投。"
 },
 "res-p02-tag": {
  "en": "在投 · SCI 三区",
  "zh": "在投 · SCI 三区"
 },
 "res-p02-year": {
  "en": "2026",
  "zh": "2026"
 },
 "res-r01-t": {
  "en": "Real-time virtual fitting pipeline",
  "zh": "实时虚拟试衣管线"
 },
 "res-r01-a": {
  "en": "Whether a consumer webcam can reach an acceptable fitting latency. The pipeline was rebuilt from a three-process chain to a single Python → UDP → UE5 hop, and landmark dropout was measured against cloth deformation error.",
  "zh": "普通摄像头做试衣，延迟能不能接受。管线从三进程串行改成 Python → UDP → UE5 单跳，还量了关键点丢了以后，布料形变会差多少。"
 },
 "res-r01-tag": {
  "en": "ONGOING · NATIONAL INNOVATION PROGRAMME",
  "zh": "在研 · 国家级大创"
 },
 "res-r01-year": {
  "en": "2025 —",
  "zh": "2025 —"
 },
 "res-r02-t": {
  "en": "Side-sleep posture and facial pressure marks",
  "zh": "侧睡姿态与面部压痕"
 },
 "res-r02-a": {
  "en": "A small field study on where pressure actually accumulates during side-sleeping. 42 questionnaire responses, two in-depth interviews, and nine structural variants — concluding that marks come from the shoulder–pillow height difference rather than firmness alone.",
  "zh": "一次小型田野研究，找侧睡时压力到底堆在哪里。42 份问卷、两次深度访谈、九版结构——结论是压痕主要来自肩和枕头的高度差，而不是枕头软硬。"
 },
 "res-r02-tag": {
  "en": "COMPLETED · SELF-INITIATED",
  "zh": "已完成 · 自选课题"
 },
 "res-r02-year": {
  "en": "2025",
  "zh": "2025"
 },
 "res-r03-t": {
  "en": "The ordering grammar of a cha chaan teng",
  "zh": "茶餐厅的点单语法"
 },
 "res-r03-a": {
  "en": "Cantonese ordering shorthand behaves like a compressed protocol: drink, temperature, sweetness, ice, toppings. Documenting it as a rule set rather than a phrasebook produced a design that fits on one screen.",
  "zh": "粤语点单缩写像一种压缩协议：饮品、温度、甜度、冰量、加料。把它写成规则而不是短语手册，才做出能塞进一屏的设计。"
 },
 "res-r03-tag": {
  "en": "COMPLETED · FIELD STUDY",
  "zh": "已完成 · 田野研究"
 },
 "res-r03-year": {
  "en": "2025",
  "zh": "2025"
 },
 "res-r04-t": {
  "en": "Citation-first AI reading workflows",
  "zh": "引用优先的 AI 阅读工作流"
 },
 "res-r04-a": {
  "en": "Where LLM assistants fail researchers is provenance, not fluency. This study maps a reading workflow onto model capabilities and proposes a document structure where every claim keeps a page anchor.",
  "zh": "大模型助手在科研场景里掉链子的地方是溯源，不是流畅度。这项研究把阅读流程和模型能力对上号，提出一种文档结构：每个论断都留着页锚点。"
 },
 "res-r04-tag": {
  "en": "IN PROGRESS · CONCEPT",
  "zh": "进行中 · 概念"
 },
 "res-r04-year": {
  "en": "2026",
  "zh": "2026"
 },
 "res-r05-t": {
  "en": "A pattern is an interface for the body",
  "zh": "版型是身体的界面"
 },
 "res-r05-a": {
  "en": "An essay connecting apparel pattern-making to interface layout: both define how a body negotiates a system, both fail at the seam. Written as a bridge between two educations.",
  "zh": "一篇把服装打版和界面布局连起来的随笔：两者都在管身体怎么跟一套系统打交道，也都在接缝处出问题。写它，是为了把两段教育连起来。"
 },
 "res-r05-tag": {
  "en": "ESSAY · 2026",
  "zh": "随笔 · 2026"
 },
 "res-r05-year": {
  "en": "2026",
  "zh": "2026"
 }
};


  /* ---------------------------------------------------------- */
  /* 2. Entry curtain — lavender diagonal block wipe            */
  /* ---------------------------------------------------------- */
  function initCurtain() {
    var curtain = $('.jr-entry-curtain');
    if (!curtain) return;
    if (reduceMotion) { curtain.remove(); return; }
    var COLS = 12, ROWS = 7;
    var frag = document.createDocumentFragment();
    var r, c;
    for (r = 0; r < ROWS; r++) {
      for (c = 0; c < COLS; c++) {
        var b = document.createElement('div');
        b.className = 'jr-curtain-block';
        // Diagonal erase order: delay grows with (col + row).
        b.style.transitionDelay = ((c + r) * 42) + 'ms';
        frag.appendChild(b);
      }
    }
    curtain.appendChild(frag);
    // Swap the solid div background for the block grid (same
    // lavender, so the swap itself is invisible).
    curtain.classList.add('jr-blocks');
    requestAnimationFrame(function () {
      setTimeout(function () { curtain.classList.add('jr-erasing'); }, 120);
    });
    // Last block delay (11+6)*42 = 714ms + 450ms fade.
    setTimeout(function () { curtain.remove(); }, 1600);
    // Hard safety: never leave the curtain in the DOM.
    setTimeout(function () { if (curtain.isConnected) curtain.remove(); }, 6000);
  }

  /* ---------------------------------------------------------- */
  /* 10. Esc closes the lightbox (bundle had no handler)        */
  /* ---------------------------------------------------------- */
  function initEsc() {
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var lb = $('.jg-lightbox.is-open');
      if (lb) lb.classList.remove('is-open');
    });
  }

  /* ---------------------------------------------------------- */
  /* 7. Archive: row names revealed letter by letter            */
  /* ---------------------------------------------------------- */
  function initArchiveReveal() {
    if (reduceMotion) return;
    var names = $$('.jg-archive-row__name-inner');
    if (!names.length) return;
    names.forEach(function (el) {
      var text = el.textContent;
      el.setAttribute('aria-label', text);
      el.textContent = '';
      var i = 0;
      Array.prototype.forEach.call(text, function (ch) {
        var s = document.createElement('span');
        s.className = 'jr-char';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = ch === ' ' ? '\u00a0' : ch;
        s.style.transitionDelay = (i * 26) + 'ms';
        el.appendChild(s);
        i++;
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('jr-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    names.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------- */
  /* 9. Nav highlight — one sliding lavender rounded square     */
  /* ---------------------------------------------------------- */
  function initNavIndicator() {
    var nav = $('.jg-nav');
    if (!nav) return;
    var links = $$('.jg-nav__link', nav);
    if (!links.length) return;
    var ind = document.createElement('span');
    ind.className = 'jr-nav-indicator';
    ind.setAttribute('aria-hidden', 'true');
    nav.appendChild(ind);
    var hovering = null;
    function place(el) {
      if (!el) { ind.classList.remove('jr-on'); return; }
      ind.style.width = el.offsetWidth + 'px';
      ind.style.height = el.offsetHeight + 'px';
      ind.style.transform = 'translate(' + el.offsetLeft + 'px,' + el.offsetTop + 'px)';
      ind.classList.add('jr-on');
    }
    function activeLink() {
      for (var i = 0; i < links.length; i++) {
        if (links[i].classList.contains('is-active')) return links[i];
      }
      return null;
    }
    function update() { place(hovering || activeLink()); }
    links.forEach(function (l) {
      l.addEventListener('mouseenter', function () { hovering = l; update(); });
      l.addEventListener('mouseleave', function () { hovering = null; update(); });
    });
    nav.addEventListener('mouseleave', function () { hovering = null; update(); });
    // The bundle toggles is-active on scroll; follow it.
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    var mo = new MutationObserver(onScroll);
    links.forEach(function (l) { mo.observe(l, { attributes: true, attributeFilter: ['class'] }); });
    update();
  }

  /* ---------------------------------------------------------- */
  /* v2.4 §3 + v2.5. Header theme by SECTION + nav scroll-fill */
  /*   v2.5: the header colour is set from scroll POSITION     */
  /*   (which section the y=40 probe line is in) — the overlay */
  /*   writes html.jr-hdr-dark / jr-hdr-light and the CSS      */
  /*   forces the colours with !important, overriding both     */
  /*   bundle mechanisms (Dc's .is-light-text and th's         */
  /*   body.is-hero-dark). No scroll direction is consulted    */
  /*   anywhere in this function.                              */
  /*   v2.4 §3: each nav link gets a duplicate lavender text   */
  /*   layer (.jr-nav-fill), clipped left-to-right by its      */
  /*   section's scroll progress — strictly 1:1, no jumps.    */
  /*   The fill sits above the lavender indicator square, so   */
  /*   its tone is deeper than the square.                     */
  /* ---------------------------------------------------------- */
  function initHeaderTheme() {
    var header = $('.site-header.jg-header');
    if (!header) return;
    var sections = [
      { id: 'top', theme: 'light' },
      { id: 'info', theme: 'dark' },
      { id: 'work', theme: 'dark' },
      { id: 'research', theme: 'light' },
      { id: 'contact', theme: 'light' }
    ].map(function (s) {
      var el = document.getElementById(s.id);
      return el ? { el: el, theme: s.theme } : null;
    }).filter(Boolean);
    if (!sections.length) return; // project pages: bundle behaviour stays
    var nav = $('.jg-nav');
    var navLinks = nav ? $$('.jg-nav__link', nav) : [];
    var targets = {};
    sections.forEach(function (s) { targets[s.el.id] = s.el; });
    function syncFillText(link) {
      // The bundle splits the label into .stagger-row is-1/is-2
      // (row 2 is a hidden duplicate); read only row 1.
      var row = link.querySelector('.stagger-row.is-1');
      var t = row ? row.textContent : link.textContent;
      if (link._jrFill) link._jrFill.textContent = (t || '').replace(/\s+/g, ' ').trim();
    }
    navLinks.forEach(function (link) {
      var fill = document.createElement('span');
      fill.className = 'jr-nav-fill';
      fill.setAttribute('aria-hidden', 'true');
      link.appendChild(fill);
      link._jrFill = fill;
      syncFillText(link);
    });
    if (window.MutationObserver) {
      navLinks.forEach(function (link) {
        new MutationObserver(function () { syncFillText(link); })
          .observe(link, { childList: true, characterData: true, subtree: true });
      });
    }
    // A pinned section is position:fixed while its pin-spacer
    // occupies the section's scroll length — measure the spacer.
    function measureEl(el) {
      var p = el.parentElement;
      return (p && p.classList && p.classList.contains('pin-spacer')) ? p : el;
    }
    function update() {
      // v2.5: theme from POSITION — which section the y=40 probe
      // line is inside. No scroll direction is consulted.
      var found = null;
      for (var i = 0; i < sections.length; i++) {
        var r = measureEl(sections[i].el).getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) { found = sections[i].theme; break; }
      }
      if (found) {
        var root = document.documentElement;
        var want = found === 'dark' ? 'jr-hdr-dark' : 'jr-hdr-light';
        var other = found === 'dark' ? 'jr-hdr-light' : 'jr-hdr-dark';
        if (!root.classList.contains(want)) {
          root.classList.remove(other);
          root.classList.add(want);
        }
      }
      // v2.6 §3: each nav link follows the section behind
      // THAT link. During a boundary crossing the four links
      // straddle two sections; the single y=40 header theme
      // leaves the lower links unreadable (black on black —
      // kasper's screenshot: "03 研究 / 04 联系" invisible
      // over dark Work). Probe per link centre so every link
      // is readable at every scroll position, in both
      // directions. (A hold-previous-theme alone cannot fix
      // this: the links already over the new section would
      // stay wrong-coloured for the whole straddle.)
      navLinks.forEach(function (link) {
        var lr = link.getBoundingClientRect();
        var cy = lr.top + lr.height / 2;
        var lt = null;
        for (var j = 0; j < sections.length; j++) {
          var sr = measureEl(sections[j].el).getBoundingClientRect();
          if (sr.top <= cy && sr.bottom > cy) { lt = sections[j].theme; break; }
        }
        if (lt) {
          var lwant = lt === 'dark' ? 'jr-link-dark' : 'jr-link-light';
          var lother = lt === 'dark' ? 'jr-link-light' : 'jr-link-dark';
          if (!link.classList.contains(lwant)) {
            link.classList.remove(lother);
            link.classList.add(lwant);
          }
        }
      });
      // v2.4 §3: fill = fraction of the section that has passed
      // through the viewport, 0 -> 1, strictly scroll-driven.
      var vh = window.innerHeight;
      navLinks.forEach(function (link) {
        var key = link.getAttribute('data-nav-target');
        var sec = targets[key];
        if (!sec || !link._jrFill) return;
        var rr = measureEl(sec).getBoundingClientRect();
        var prog = Math.min(1, Math.max(0, (vh - rr.top) / (rr.height + vh)));
        link._jrFill.style.clipPath = 'inset(0 ' + (100 - prog * 100).toFixed(1) + '% 0 0)';
      });
    }
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    update();
    // Re-check after the bundle / overlay pins settle (their
    // ScrollTrigger setup changes section geometry late).
    setTimeout(update, 500);
    setTimeout(update, 1500);
  }

  /* ---------------------------------------------------------- */
  /* 3. 3D "KK" letters (Three.js from CDN)                     */
  /* ---------------------------------------------------------- */
  /* v2.3 §2: moving CSS-3D "KK" fallback.
     The Three.js scene is CDN-only; when the CDN is blocked
     (all 14 CDN fetches failed in the preview audit) the page
     used to fall back to the bundle's 2D "K" canvas, which
     sways gently at idle but has NO scroll-driven rotation /
     scale — and the hero tear timeline fades it out. This
     fallback is a real moving mark instead: the outer span
     takes the same scroll-driven rotation/scale as the
     Three.js scene (vanilla scroll listener, no CDN), the
     inner span carries a CSS idle-sway animation, and the
     element moves to <body> as a fixed layer once the hero
     scrolls away, exactly like the Three.js canvas. It is
     never a static flat letter. Shown 1.2s after boot if the
     3D scene is not live yet (covers a hung CDN import),
     at once on mobile (initKK never runs Three.js there)
     and at once on any Three.js/WebGL/font failure; hidden
     again for good if the 3D scene later goes live. */
  var kkFallbackEl = null;
  function showKKFallback() {
    if (reduceMotion) return;
    if (document.documentElement.classList.contains('jr-kk-on')) return;
    document.documentElement.classList.add('jr-kk-css3d');
  }
  function initKKFallback() {
    if (reduceMotion) return;
    var cover = $('.jg-hero__cover');
    if (!cover) return;
    var hero = $('.jg-hero');
    var el = document.createElement('div');
    el.className = 'jr-kk-3d';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="jr-kk-3d__scroll"><span class="jr-kk-3d__sway"><span class="jr-kk-3d__text">KK</span></span></span>';
    cover.insertBefore(el, cover.firstChild);
    kkFallbackEl = el;
    // Show the moving fallback if the 3D scene has not gone
    // live shortly after boot (CDN blocked / import hanging /
    // slow font). It hides itself if Three.js later succeeds.
    setTimeout(function () {
      if (!document.documentElement.classList.contains('jr-kk-on')) showKKFallback();
    }, 1200);
    var scrollP = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    var rotY = 0, rotX = 0, sc = 1, px = 0;
    function smooth(x, a, b) {
      var t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    }
    function updateHome() {
      if (!hero) return;
      var bottom = hero.getBoundingClientRect().bottom;
      if (bottom <= -40 && el.parentElement !== document.body) {
        document.body.appendChild(el);
        el.classList.add('jr-in-body');
      } else if (bottom > 40 && el.parentElement !== cover) {
        cover.insertBefore(el, cover.firstChild);
        el.classList.remove('jr-in-body');
      }
    }
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        scrollP = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        updateHome();
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', function (e) {
      tmx = e.clientX / window.innerWidth - 0.5;
      tmy = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    onScroll();
    function tick(ts) {
      // Stop entirely once the Three.js scene is live.
      if (document.documentElement.classList.contains('jr-kk-on')) return;
      requestAnimationFrame(tick);
      if (document.hidden) return;
      var t = (ts || 0) / 1000;
      mx += (tmx - mx) * 0.05;
      my += (tmy - my) * 0.05;
      // Same scroll math as startKK: -0.55 -> +0.8 rad, 1 -> 2.9x.
      var late = smooth(scrollP, 0.55, 0.92);
      var targetRotY = -0.55 + scrollP * 1.35 + mx * 0.12 + Math.sin(t * 0.4) * 0.03;
      var targetRotX = 0.08 - scrollP * 0.14 + my * 0.07;
      var targetScale = 1 + late * 1.9;
      var targetX = -late * 12; // percent of element width
      rotY += (targetRotY - rotY) * 0.07;
      rotX += (targetRotX - rotX) * 0.07;
      sc += (targetScale - sc) * 0.06;
      px += (targetX - px) * 0.06;
      el.style.setProperty('--jr-kk-ry', (rotY * 57.2958).toFixed(2) + 'deg');
      el.style.setProperty('--jr-kk-rx', (rotX * 57.2958).toFixed(2) + 'deg');
      el.style.setProperty('--jr-kk-sc', sc.toFixed(3));
      el.style.setProperty('--jr-kk-x', px.toFixed(2) + '%');
    }
    requestAnimationFrame(tick);
  }

  var kkRetryDone = false;
  function initKK() {
    var cover = $('.jg-hero__cover');
    if (!cover || reduceMotion) return;
    // Mobile: no Three.js attempt at all — the moving CSS-3D
    // fallback (v2.3 §2) is the mark there, shown at once.
    if (!isDesktop()) { showKKFallback(); return; }
    var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
    var FONT_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json';

    Promise.all([
      import(THREE_URL),
      import('three/addons/loaders/FontLoader.js').catch(function () { return null; }),
      import('three/addons/geometries/TextGeometry.js').catch(function () { return null; })
    ]).then(function (mods) {
      var THREE = mods[0];
      var FontLoaderMod = mods[1];
      var TextGeometryMod = mods[2];
      if (!FontLoaderMod || !TextGeometryMod) throw new Error('three addons failed to load');
      return { THREE: THREE, FontLoader: FontLoaderMod.FontLoader, TextGeometry: TextGeometryMod.TextGeometry };
    }).then(function (lib) {
      var THREE = lib.THREE;
      // Create the canvas in the hero cover (same slot as the
      // bundle's 2D canvas): above the paper background, below
      // the split content and thumbnails.
      var canvas = document.createElement('canvas');
      canvas.id = 'jr-kk-canvas';
      cover.insertBefore(canvas, cover.firstChild);

      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch (err) {
        canvas.remove();
        console.warn('[jordan] WebGL unavailable, keeping the 2D K.', err);
        showKKFallback();
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0, 10);

      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      var key = new THREE.DirectionalLight(0xfff2e0, 1.6);
      key.position.set(-4, 6, 8);
      scene.add(key);
      var fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
      fill.position.set(4, -3, 6);
      scene.add(fill);

      return new lib.FontLoader().loadAsync(FONT_URL).then(function (font) {
        var geo = new lib.TextGeometry('KK', {
          font: font, size: 3.2, height: 0.55, curveSegments: 8,
          bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3
        });
        geo.center();
        var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
          color: 0xffffff, roughness: 0.3, metalness: 0.1
        }));
        scene.add(mesh);
        // Live: hide the bundle's 2D "K" (the fallback).
        document.documentElement.classList.add('jr-kk-on');
        startKK(THREE, renderer, scene, camera, mesh, canvas, cover);
      }).catch(function (err) {
        canvas.remove();
        console.warn('[jordan] KK font failed to load, keeping the 2D K.', err);
        showKKFallback();
      });
    }).catch(function (err) {
      console.warn('[jordan] Three.js failed to load, keeping the 2D K.', err);
      showKKFallback();
      // One overlay-owned retry (slow/flaky CDN): if the 3D
      // scene still is not live after 4s, try the imports once
      // more. The CSS-3D fallback keeps moving meanwhile, and
      // it hides itself if the retry succeeds (jr-kk-on).
      // NOTE: the clone has no 6s fallback timer (that was
      // preview-Space-only code) — nothing here can hide the
      // canvas after a late font load.
      if (!kkRetryDone) {
        kkRetryDone = true;
        setTimeout(function () {
          if (!document.documentElement.classList.contains('jr-kk-on')) initKK();
        }, 4000);
      }
    });
  }

  function startKK(THREE, renderer, scene, camera, mesh, canvas, cover) {
    var hero = $('.jg-hero');
    var scrollP = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    var rotY = 0, rotX = 0, sc = 1, px = 0;
    var clock = new THREE.Clock();

    function smooth(x, a, b) {
      var t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    }
    function sizeKK() {
      var w = canvas.clientWidth || window.innerWidth;
      var h = canvas.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    // Move the canvas between the hero cover and <body>:
    // in the cover it is visible in the hero; as a fixed
    // body-level layer it shows through the transparent
    // Archive / Footer backgrounds. The move happens while
    // the hero is off-screen, so it is invisible to the user.
    function updateHome() {
      if (!hero) return;
      var bottom = hero.getBoundingClientRect().bottom;
      if (bottom <= -40 && canvas.parentElement !== document.body) {
        document.body.appendChild(canvas);
        canvas.classList.add('jr-in-body');
        sizeKK();
      } else if (bottom > 40 && canvas.parentElement !== cover) {
        cover.insertBefore(canvas, cover.firstChild);
        canvas.classList.remove('jr-in-body');
        sizeKK();
      }
    }
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        scrollP = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        updateHome();
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { sizeKK(); onScroll(); });
    window.addEventListener('pointermove', function (e) {
      tmx = e.clientX / window.innerWidth - 0.5;
      tmy = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    onScroll();
    sizeKK();

    function tick() {
      requestAnimationFrame(tick);
      if (document.hidden) return;
      var t = clock.getElapsedTime();
      mx += (tmx - mx) * 0.05;
      my += (tmy - my) * 0.05;
      // Zoom to a close-up as the page approaches the Archive.
      var late = smooth(scrollP, 0.55, 0.92);
      var targetRotY = -0.55 + scrollP * 1.35 + mx * 0.12 + Math.sin(t * 0.4) * 0.03;
      var targetRotX = 0.08 - scrollP * 0.14 + my * 0.07;
      var targetScale = 1 + late * 1.9;
      var targetX = -late * 0.55;
      rotY += (targetRotY - rotY) * 0.07;
      rotX += (targetRotX - rotX) * 0.07;
      sc += (targetScale - sc) * 0.06;
      px += (targetX - px) * 0.06;
      mesh.rotation.set(rotX, rotY, 0);
      mesh.scale.setScalar(sc);
      mesh.position.x = px;
      renderer.render(scene, camera);
    }
    tick();
  }

  /* ---------------------------------------------------------- */
  /* 5 + 7. About pin / gothic pull-apart, Archive title fade   */
  /*    (own GSAP + ScrollTrigger from CDN, after bundle init)  */
  /* ---------------------------------------------------------- */
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  async function initGsap() {
    if (reduceMotion) return;
    var gsap;
    try {
      if (window.gsap && window.ScrollTrigger) {
        gsap = window.gsap;
      } else {
        await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js');
        await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js');
        window.gsap.registerPlugin(window.ScrollTrigger);
        gsap = window.gsap;
      }
    } catch (err) {
      console.warn('[jordan] GSAP failed to load; skipping pin/title effects.', err);
      return;
    }
    var ST = window.ScrollTrigger;
    var stage = $('.jg-info__about-stage');
    var gothic = $('.jg-info__gothic');
    // v2.2 §2: About is the backdrop of the whole Info section
    // (kasper's screenshot of jordangilroy.com Services). The
    // gothic was moved out of the stage in index.html: it is a
    // direct child of .jg-info, sticky top 0 (see overlay CSS),
    // so it stays behind the stage + services for the whole
    // section. Scrub-linked across the pin: it recedes —
    // opacity 1 -> 0.2 (mobile 0.12), letter-spacing 0 ->
    // 0.25em — and NEVER fades to 0; the section stays dark
    // (the v2 dark -> paper transition is deleted). Photos keep
    // their bundle parallax drift and fade to 0.7 (v2.6 §2 — the
    // old 0.15 floor let them vanish under the word). The services
    // watermark div was deleted from the HTML in v2, so only one
    // "About" remains. Everything is scrub 1:1, no timed
    // animation.
    // Two bundle behaviours cannot be killed from the overlay
    // (its GSAP is a different instance — see the file header):
    // (1) its About exit timeline would brighten the gothic
    // back to autoAlpha 0.35 as the stage scrolls away — that
    // is neutralised by .jr-about-locked (opacity !important),
    // toggled here once the pin completes; (2) its entry tween
    // for the gothic is skipped (the gothic is no longer inside
    // the stage, so ih() finds nothing), so the entrance is
    // re-implemented below with the overlay's GSAP.
    var aboutPhotos = $$('.jg-info__photo');
    function phase(p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); }
    function applyAboutFade(p) {
      var fade = phase(p, 0.55, 0.95);
      var floor = isDesktop() ? 0.2 : 0.12;
      if (gothic) {
        gothic.style.letterSpacing = (p * 0.25).toFixed(3) + 'em';
        gothic.style.opacity = (1 - (1 - floor) * fade).toFixed(3);
        // Lock the watermark level once the pin is complete, so
        // the bundle's exit timeline cannot brighten it again
        // while the services scroll over it.
        gothic.classList.toggle('jr-about-locked', p >= 1);
      }
      aboutPhotos.forEach(function (ph) {
        // v2.6 §2: photos must stay visibly ABOVE the About
        // word at every scroll position. The old 0.15 floor
        // (plus the bundle's black .jg-info__dim veil, now
        // neutralised in CSS) made them vanish while the
        // giant word stayed — kasper read that as the word
        // covering the photos. Floor 0.7: they still recede
        // a little, never disappear.
        ph.style.opacity = (1 - 0.3 * phase(p, 0.35, 0.8)).toFixed(3);
      });
    }
    // Gothic entrance (replaces the bundle's, skipped now that
    // the gothic lives outside the stage): rises + fades in as
    // the stage scrolls into view, finishing before the pin.
    var aboutPin = null;
    if (gothic && stage) {
      gsap.fromTo(gothic,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top 90%', end: 'top 34%', scrub: true } });
    }
    // Long pinned About track (desktop only). The gothic's
    // letters pull apart across the pin; the fade above runs
    // on the same progress.
    if (stage && isDesktop()) {
      aboutPin = ST.create({
        trigger: stage,
        start: 'top top',
        end: '+=120%',
        pin: true,
        anticipatePin: 1,
        onUpdate: function (self) { applyAboutFade(self.progress); }
      });
    } else if (stage) {
      // Mobile / no pin: the same fade, scrubbed to the
      // stage scrolling through the viewport.
      aboutPin = ST.create({
        trigger: stage,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: function (self) { applyAboutFade(self.progress); }
      });
    }
    // Page loaded already past the pin: make sure the backdrop
    // is locked at the watermark level (onUpdate may not have
    // fired for a past trigger yet).
    if (aboutPin && aboutPin.progress >= 1 && gothic) {
      gothic.style.opacity = (isDesktop() ? 0.2 : 0.12).toFixed(2);
      gothic.classList.add('jr-about-locked');
    }
    // "Archive" title fades as it scrolls out.
    var title = $('.jg-archive__title');
    if (title) {
      gsap.to(title, {
        opacity: 0, ease: 'none',
        scrollTrigger: { trigger: title, start: 'top 30%', end: 'top -10%', scrub: true }
      });
    }
    // Work wipe (pinned section, clip-path erase).
    initWorkWipe(gsap, ST);
    // Research rows (clip-path erase, v2 §6).
    initResearchReveal(gsap, ST);
    // Refresh the bundle's ScrollTriggers against the new layout.
    window.dispatchEvent(new Event('resize'));
    if (ST.refresh) ST.refresh();
  }

  /* ---------------------------------------------------------- */
  /* 6. Work wipe — pinned section, clip-path/inset erase       */
  /*    (Jordan's measured mechanism: the incoming slide is     */
  /*    revealed by a sharp boundary sweeping across; every     */
  /*    card, text, label, background and image window is      */
  /*    pre-fixed at its final position and never moves.        */
  /*    v2.6: the sweep direction is RANDOM per switch —       */
  /*    left-to-right, right-to-left or top-down; NO bottom-up */
  /*    (kasper 2026-12-06 22:38). ~1 viewport per switch,     */
  /*    short dwell with only the card image slowly moving.)    */
  /*    The bundle's own per-slide scrub timelines (ambient     */
  /*    parallax, title/meta drift) would freeze mid-way during */
  /*    the pin and drift a few px during the first switch, so  */
  /*    setup kills exactly those triggers (trigger element is  */
  /*    the slide itself) and resets their inline styles — the  */
  /*    title char-split reveal is a separate trigger on the    */
  /*    title element and is left alone. The kill is permanent: */
  /*    a desktop -> mobile resize without reload loses the     */
  /*    bundle's slide parallax (reload restores it).           */
  /*    Lenis: the bundle's instance is a closure variable      */
  /*    (not exposed on window), so lerp/wheelMultiplier        */
  /*    cannot be reconfigured without a second instance        */
  /*    (forbidden). The bundle already runs lerp 0.1 by        */
  /*    default with a 1.4s exponential duration;               */
  /*    wheelMultiplier stays 0.9 (Jordan: 0.7) — a small feel   */
  /*    difference, documented in the report.                   */
  /* ---------------------------------------------------------- */
  function initWorkWipe(gsap, ST) {
    var work = $('.jg-work');
    if (!work || reduceMotion) return;
    var slides = $$('.jg-work-slide', work);
    if (slides.length < 2) return;

    var wipeTl = null;

    function imgOf(slide) {
      return slide.querySelector('.jg-work-slide__card img');
    }

    function setupWipe() {
      try {
        // 1. Neutralise the bundle's per-slide scrub timelines
        // (trigger element is the slide itself) so the wipe's
        // content sits exactly at its final position.
        if (ST && ST.getAll) {
          ST.getAll().forEach(function (st) {
            var trg = st.trigger;
            if (trg && trg.classList && trg.classList.contains('jg-work-slide')) {
              st.kill();
            }
          });
        }
        slides.forEach(function (s) {
          var parts = s.querySelectorAll('.jg-work-slide__ambient, .jg-work-slide__title, .jg-work-slide__meta');
          Array.prototype.forEach.call(parts, function (el) {
            gsap.set(el, { clearProps: 'transform,opacity,visibility' });
          });
        });

        // 2. Stack the slides; later slides paint above earlier
        // ones. The wipe timeline's fromTo tweens render their
        // start values immediately, so slides 1..n start fully
        // clipped (each slide's random direction from-value =
        // nothing visible).
        work.classList.add('jr-wipe-on');
        slides.forEach(function (s, i) {
          gsap.set(s, { zIndex: i + 1 });
        });

        // 3. Timeline: segment lengths in viewports — entry
        // settle 0.5, each of the 5 switches 1.0 + dwell 0.25,
        // exit settle 0.5 → 7.25 viewports total, so one card
        // centre to the next is 1.25 viewports.
        var SWITCH = 1.0, DWELL = 0.25, SETTLE = 0.5;
        var tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: work,
            start: 'top top',
            end: function () {
              return '+=' + Math.round(window.innerHeight * 7.25);
            },
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        });
        var pos = 0;
        // Entry settle: slide 0 fully shown; only its image
        // slowly pans/zooms.
        var img0 = imgOf(slides[0]);
        if (img0) {
          tl.fromTo(img0,
            { scale: 1, yPercent: 0 },
            { scale: 1.06, yPercent: -2, duration: SETTLE, ease: 'none' },
            pos);
        }
        // v2.6 (kasper 2026-12-06 22:36 + 22:38): the switch
        // direction is RANDOM per switch — left-to-right,
        // right-to-left, or top-down (down-push). NO bottom-up
        // ("不要上推，很奇怪"). This reverses the v2.1
        // bottom-up-only correction. The wheel always scrolls
        // DOWN to drive the scrub; only the wipe direction
        // varies, and it never repeats the previous switch.
        // The clip-path/inset erase mechanism is unchanged:
        // content stays fixed at its final position; only the
        // sharp boundary sweeps across.
        var WIPE_DIRS = [
          { name: 'left-to-right', from: 'inset(0% 100% 0% 0%)' },
          { name: 'right-to-left', from: 'inset(0% 0% 0% 100%)' },
          { name: 'top-down',      from: 'inset(0% 0% 100% 0%)' }
        ];
        var prevDir = -1;
        function pickWipeDir() {
          var d;
          do { d = Math.floor(Math.random() * WIPE_DIRS.length); } while (d === prevDir);
          prevDir = d;
          return WIPE_DIRS[d];
        }
        pos += SETTLE;
        for (var k = 0; k < slides.length - 1; k++) {
          var next = slides[k + 1];
          var dir = pickWipeDir();
          tl.fromTo(next,
            { clipPath: dir.from },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: SWITCH, ease: 'none' },
            pos);
          pos += SWITCH;
          // Dwell: only the current card's image slowly moves —
          // except the UiMoments card (jr-ui-contained): its full
          // 9x4 icon sheet is shown with object-fit: contain, and
          // any scale would re-crop the edge icons, so its image
          // stays at scale 1.
          var img = imgOf(next);
          if (img && !next.classList.contains('jr-ui-contained')) {
            tl.fromTo(img,
              { scale: 1, yPercent: 0 },
              { scale: 1.06, yPercent: -2, duration: DWELL, ease: 'none' },
              pos);
          }
          pos += DWELL;
        }
        // Exit settle: the last slide stays put; its image keeps
        // drifting gently until the pin releases — unless it is
        // the UiMoments card (jr-ui-contained), whose image must
        // stay at scale 1 so the full icon sheet is never cropped.
        var lastSlide = slides[slides.length - 1];
        var imgLast = imgOf(lastSlide);
        if (imgLast && !lastSlide.classList.contains('jr-ui-contained')) {
          tl.to(imgLast,
            { scale: 1.09, yPercent: -3, duration: SETTLE, ease: 'none' },
            pos);
        }
        pos += SETTLE;
        wipeTl = tl;
        ST.refresh();
      } catch (err) {
        // Never leave the section stacked-but-unpinned: fall
        // back to the normal vertical list.
        teardownWipe();
        console.warn('[jordan] Work wipe setup failed; keeping the vertical list.', err);
      }
    }

    function teardownWipe() {
      if (wipeTl) {
        if (wipeTl.scrollTrigger) wipeTl.scrollTrigger.kill();
        wipeTl.kill();
        wipeTl = null;
      }
      slides.forEach(function (s) {
        gsap.set(s, { clearProps: 'clipPath,zIndex' });
        var parts = s.querySelectorAll('.jg-work-slide__ambient, .jg-work-slide__title, .jg-work-slide__meta');
        Array.prototype.forEach.call(parts, function (el) {
          gsap.set(el, { clearProps: 'transform,opacity,visibility' });
        });
        var img = imgOf(s);
        if (img) gsap.set(img, { clearProps: 'transform' });
      });
      work.classList.remove('jr-wipe-on');
      if (ST && ST.refresh) ST.refresh();
    }

    if (gsap.matchMedia) {
      var mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', function () {
        setupWipe();
        return function () { teardownWipe(); };
      });
    } else if (isDesktop()) {
      // Very old GSAP: one-time check, no resize handling.
      setupWipe();
    }
  }

  /* ---------------------------------------------------------- */
  /* 11. Project pages: hero image scales/crops on scroll       */
  /* ---------------------------------------------------------- */
  function initCaseHeroScale() {
    if (reduceMotion) return;
    var hero = $('.jg-case-hero');
    var bg = $('.jg-case-hero__bg');
    if (!hero || !bg) return;
    var ticking = false;
    function update() {
      ticking = false;
      var r = hero.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      bg.style.transform = 'scale(' + (1.06 + p * 0.12).toFixed(3) + ') translateY(' + (p * 5).toFixed(2) + '%)';
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------------------------------------------------------- */
  /* v2 §3. Scroll text reveals (fills the bundle's gaps)      */
  /*    The bundle already splits + reveals work titles,       */
  /*    service descs, case-block paragraphs, case images and  */
  /*    the next preview. What it does NOT cover: service-row  */
  /*    titles, Research titles, the Contact big title +       */
  /*    gothic. Those get a char-split rise here (same         */
  /*    language as the old archive name reveal). No reverse   */
  /*    animation on exit.                                     */
  /* ---------------------------------------------------------- */
  var CHAR_SPLIT_SEL = '.jg-service-row__title, .jg-footer__kicker, .jg-research__title, .jg-research-row__title';
  var LINE_SPLIT_SEL = '.jg-service-row__desc, .case-block p';

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function jrSplitChars(el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    var label = el.textContent;
    el.textContent = '';
    var i = 0;
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        Array.prototype.forEach.call(node.textContent, function (ch) {
          var s = document.createElement('span');
          s.className = 'jr-char';
          s.setAttribute('aria-hidden', 'true');
          s.textContent = ch === ' ' ? '\u00a0' : ch;
          s.style.transitionDelay = (i * 22) + 'ms';
          el.appendChild(s);
          i++;
        });
      } else if (node.nodeName === 'BR') {
        el.appendChild(document.createElement('br'));
      }
    });
    if (label) el.setAttribute('aria-label', label);
  }

  function jrRevealIO(els, threshold) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('jr-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: threshold || 0.2, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
    return io;
  }

  function initScrollReveals() {
    if (reduceMotion) return;
    var titles = $$(CHAR_SPLIT_SEL);
    titles.forEach(function (el) {
      if (el.dataset.jrSplit) return;
      el.dataset.jrSplit = '1';
      jrSplitChars(el);
    });
    var blocks = $$('.jr-footer-gothic, .jg-research__kicker, .jg-research__lead, .jg-research__count, .jg-info__intro');
    blocks.forEach(function (el) { el.classList.add('jr-reveal'); });
    jrRevealIO(titles.concat(blocks));
  }

  /* ---------------------------------------------------------- */
  /* v2.1 §2. Hero bottom-right 6-work thumbnail index          */
  /*    Six small cover thumbnails in a row; hover (or tap on   */
  /*    touch) swaps the hero portrait to that work's preview   */
  /*    image + name with a 0.6s clip-path wipe — the Work      */
  /*    section's erase language, not scroll driven. Slogan +  */
  /*    nav are untouched. Moving the mouse away does NOT      */
  /*    switch back: it stays on the last hovered work. The    */
  /*    four featured thumbs still link straight into their    */
  /*    project pages.                                         */
  /* ---------------------------------------------------------- */
  /* UiMoments card: full icon sheet, no crop (clone of the     */
  /* preview fix, 2026-12-06 22:21). The UiMoments cover is a  */
  /* complete 9x4 = 36 icon sheet (2048x1152); the 4:3 card    */
  /* window would slice its left/right columns under           */
  /* object-fit: cover. Only this card (and its hero-index     */
  /* thumbnail) is marked jr-ui-contained: CSS switches it to  */
  /* object-fit: contain on a #0E0F11 letterbox (sampled from  */
  /* the image edges), and the wipe timeline holds its image   */
  /* at scale 1 (see initWorkWipe). Runs at boot, before the   */
  /* wipe timeline is built, so the class is present when the  */
  /* dwell/exit tweens are created.                            */
  /* ---------------------------------------------------------- */
  function markUiMomentsContain() {
    var card = $('.jg-work-slide__card[href="./work/uimoment-studio.html"]');
    if (card) {
      var slide = card.closest('.jg-work-slide');
      if (slide) slide.classList.add('jr-ui-contained');
    }
    var thumb = $('.jr-hero-index__item[data-work="5"]');
    if (thumb) thumb.classList.add('jr-ui-contained');
  }

  function initHeroIndex() {
    var index = $('.jr-hero-index');
    var figure = $('.jg-hero__portrait');
    var cap = $('.jg-hero__portrait-cap span:last-child');
    if (!index || !figure) return;
    var baseImg = figure.querySelector('img');
    if (!baseImg) return;
    var swapImg = document.createElement('img');
    swapImg.className = 'jr-hero-swap-img';
    swapImg.alt = '';
    figure.appendChild(swapImg);
    var items = $$('.jr-hero-index__item', index);
    items.forEach(function (it) {
      var pre = new Image();
      pre.src = it.getAttribute('data-img');
    });
    var current = -1, busy = false;
    function show(i) {
      if (busy || i === current) return;
      var it = items[i];
      if (!it) return;
      busy = true;
      current = i;
      items.forEach(function (x, j) { x.classList.toggle('is-active', j === i); });
      var src = it.getAttribute('data-img');
      var title = it.getAttribute('data-title') || '';
      if (cap) {
        cap.style.opacity = '0';
        cap.style.transform = 'translateY(4px)';
        setTimeout(function () {
          cap.textContent = title;
          cap.style.opacity = '1';
          cap.style.transform = 'translateY(0)';
        }, 180);
      }
      swapImg.src = src;
      swapImg.alt = title;
      swapImg.style.transition = 'none';
      swapImg.style.clipPath = 'inset(0% 100% 0% 0%)';
      void swapImg.offsetWidth; // commit the hidden state first
      swapImg.style.transition = 'clip-path 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
      swapImg.style.clipPath = 'inset(0% 0% 0% 0%)';
      setTimeout(function () {
        baseImg.src = src;
        baseImg.alt = title;
        swapImg.style.transition = 'none';
        swapImg.style.clipPath = 'inset(0% 100% 0% 0%)';
        busy = false;
      }, 650);
    }
    items.forEach(function (it, i) {
      it.addEventListener('mouseenter', function () { show(i); });
      it.addEventListener('click', function () { show(i); });
      it.addEventListener('focus', function () { show(i); });
    });
    // For the i18n switch: the active work's name stays in
    // the caption (project names are language-neutral).
    window.__jrHeroIndex = {
      get current() { return current; },
      captionFor: function (i) {
        return items[i] ? items[i].getAttribute('data-title') || '' : '';
      }
    };
  }

  /* ---------------------------------------------------------- */
  /* v2 §5. Project pages: scroll-driven case reveals           */
  /*    The bundle already reveals [data-image-reveal] figures */
  /*    (fade + slow scale) and line-splits case-block          */
  /*    paragraphs. What it does NOT cover: the drawer title /  */
  /*    summary / meta, block numbers, captions, research      */
  /*    grids, insights, viz charts and the next-project        */
  /*    preview. Those rise + fade in per block on scroll.     */
  /*    Mobile: normal scroll, no pin (nothing here pins).     */
  /* ---------------------------------------------------------- */
  function initCaseReveals() {
    if (reduceMotion) return;
    if (!$('.case')) return; // project pages only
    var targets = $$('.jg-case-drawer__title, .jg-case-drawer__summary, .jg-case-drawer__meta, ' +
      '.case-block__no, .case-block__text, figcaption, .research__head, .research__lede, ' +
      '.research__source, .research-grid > div, .insights, .research-placeholder, .viz, .jg-case-next');
    if (!targets.length) return;
    targets.forEach(function (el) { el.classList.add('jr-reveal'); });
    $$('.research-grid > div').forEach(function (cell, i) {
      cell.style.transitionDelay = (Math.min(i, 8) * 70) + 'ms';
    });
    jrRevealIO(targets, 0.15);
  }

  /* ---------------------------------------------------------- */
  /* v2 §6. Research rows: clip-path erase on entry            */
  /*    Desktop: each row wipes in with a sharp vertical        */
  /*    boundary, alternating left->right / right->left         */
  /*    (kept from v2; this is Research, not the Work wipe),    */
  /*    ~0.5 viewport per row, one                            */
  /*    row finishing before the next starts. The section is    */
  /*    not pinned and flows straight into Contact. Mobile:    */
  /*    plain fade-in list. Row titles reveal char by char     */
  /*    (split in initScrollReveals, §3).                      */
  /* ---------------------------------------------------------- */
  function initResearchReveal(gsap, ST) {
    var rows = $$('.jg-research-row');
    if (!rows.length || reduceMotion) return;
    if (!isDesktop()) {
      rows.forEach(function (r) { r.classList.add('jr-reveal'); });
      jrRevealIO(rows, 0.15);
      return;
    }
    rows.forEach(function (row, i) {
      var from = (i % 2 === 0) ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)';
      gsap.fromTo(row,
        { clipPath: from },
        {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: row, start: 'top 88%', end: 'top 38%', scrub: true }
        });
    });
  }

  /* ---------------------------------------------------------- */
  /* v2 §7. Bilingual ZH / EN with sliding text transition     */
  /*    Dictionary: JR_I18N (generated, 520 keys) — every      */
  /*    [data-i18n] element, [data-i18n-alt] image, the page   */
  /*    <title> / meta description (by key suffix -title /     */
  /*    -desc), and the Research keys. Default EN; choice      */
  /*    persists in localStorage.                               */
  /*    Switch animation: ZH->EN the old text slides right     */
  /*    out and the new slides in from the left; EN->ZH the    */
  /*    mirror. Stagger ~25ms, old-then-new, no overlap, no    */
  /*    white flash, ~1s total. The font class flips at the    */
  /*    swap midpoint (text invisible), so the font travels    */
  /*    with the words instead of changing first.              */
  /*    Rebuild notes (the bundle captured its split nodes     */
  /*    at init, so a text swap must rebuild them):            */
  /*    • stagger elements: rebuild the two .stagger-row       */
  /*      char copies exactly as the bundle's Rc() does, then  */
  /*      rebind the double-roll hover + magnetic follow.      */
  /*    • line-split elements (.jg-service-row__desc,          */
  /*      .case-block p): re-split into .line / .line-mask     */
  /*      (same structure SplitType made) by measuring word    */
  /*      offsets; lines end in their final state (the         */
  /*      bundle's line reveal plays once on load).            */
  /*    • char-split titles: re-split into .jr-char spans;    */
  /*      the parent's .jr-in state decides visibility.        */
  /*    • SplitType autoSplit can revert a line-split element */
  /*      to its original text on resize — a debounced resize  */
  /*      handler re-applies the current language silently.    */
  /* ---------------------------------------------------------- */
  var JR_LANG_KEY = 'kasper:lang';
  var jrLang = 'en';

  function jrLineSplit(el) {
    var text = el.textContent;
    el.textContent = '';
    var words = text.split(/(\s+)/);
    var spans = [];
    words.forEach(function (w) {
      if (w === '') return;
      if (/^\s+$/.test(w)) {
        el.appendChild(document.createTextNode(w));
        return;
      }
      var s = document.createElement('span');
      s.className = 'jr-word';
      s.style.display = 'inline-block';
      s.textContent = w;
      el.appendChild(s);
      spans.push(s);
    });
    if (!spans.length) return;
    // Group word spans into lines by offsetTop.
    var lineOf = [], curTop = null, curLine = -1;
    spans.forEach(function (s) {
      var top = s.offsetTop;
      if (curTop === null || top !== curTop) {
        curTop = top;
        curLine++;
      }
      lineOf.push(curLine);
    });
    // Walk child nodes in order, wrapping each line's nodes
    // (words + the whitespace between them) in a mask + line.
    var children = Array.prototype.slice.call(el.childNodes);
    var spanIdx = 0, openLine = -1, mask = null, line = null;
    children.forEach(function (node) {
      var li;
      if (node.nodeType === 1 && node.className === 'jr-word') {
        li = lineOf[spanIdx++];
      } else {
        // Whitespace text node: belongs to the previous word's
        // line (or the first line if it leads).
        li = spanIdx > 0 ? lineOf[spanIdx - 1] : 0;
      }
      if (li !== openLine) {
        mask = document.createElement('span');
        mask.className = 'line-mask jr-line-mask';
        line = document.createElement('span');
        line.className = 'line jr-line';
        mask.appendChild(line);
        el.insertBefore(mask, node);
        openLine = li;
      }
      line.appendChild(node);
    });
  }

  function bindStaggerRoll(el) {
    var row1 = el.querySelectorAll('.is-1 .char');
    var row2 = el.querySelectorAll('.is-2 .char');
    if (!row1.length || !el.animate) return;
    function roll(chars, y, dur, stag, ease) {
      Array.prototype.forEach.call(chars, function (ch, i) {
        try { ch.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {}
        ch.animate([{ transform: 'translateY(' + y + '%)' }],
          { duration: dur, delay: i * stag, easing: ease, fill: 'forwards' });
      });
    }
    el.addEventListener('mouseenter', function () {
      roll(row1, -100, 420, 15, 'cubic-bezier(.22,1,.36,1)');
      roll(row2, -100, 420, 15, 'cubic-bezier(.22,1,.36,1)');
    });
    el.addEventListener('mouseleave', function () {
      roll(row1, 0, 360, 10, 'cubic-bezier(.65,0,.35,1)');
      roll(row2, 0, 360, 10, 'cubic-bezier(.65,0,.35,1)');
    });
  }

  function bindMagnetic(el) {
    var wrap = el.querySelector('.stagger-wrap');
    if (!wrap) return;
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var dx = Math.max(-24, Math.min(24, (e.clientX - r.left - r.width / 2) * 0.3));
      var dy = Math.max(-24, Math.min(24, (e.clientY - r.top - r.height / 2) * 0.3));
      wrap.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    });
    el.addEventListener('mouseleave', function () { wrap.style.transform = ''; });
  }

  function jrRebuildStagger(el, text) {
    var bg = el.querySelector('.jg-nav__bg');
    var prefix = bg ? bg.outerHTML : '';
    var chars = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      chars += '<span class="char">' + (ch === ' ' ? '&nbsp;' : escHtml(ch)) + '</span>';
    }
    el.innerHTML = prefix +
      '<span class="stagger-wrap"><span class="stagger-row is-1">' + chars +
      '</span><span class="stagger-row is-2" aria-hidden="true">' + chars + '</span></span>';
    el.classList.add('jr-stagger-rebuilt');
    bindStaggerRoll(el);
    bindMagnetic(el);
  }

  function applyLangText(lang) {
    var dict = (typeof JR_I18N !== 'undefined') ? JR_I18N : {};
    // Page <title> + meta description, by key name.
    Object.keys(dict).forEach(function (k) {
      var v = dict[k] && dict[k][lang];
      if (v == null) return;
      if (/^(idx|vw|ra|pl|ec|ct|um)-title$/.test(k)) {
        document.title = v;
      } else if (/^(idx|vw|ra|pl|ec|ct|um)-desc$/.test(k)) {
        var m = document.querySelector('meta[name="description"]');
        if (m) m.setAttribute('content', v);
      }
    });
    // Image alts (silent: animating an <img> would flash it).
    $$('[data-i18n-alt]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n-alt')];
      if (v && v[lang] != null) el.setAttribute('alt', v[lang]);
    });
    // Every marked element.
    $$('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var entry = dict[key];
      if (!entry || entry[lang] == null) return;
      var value = entry[lang];
      var mode = el.getAttribute('data-i18n-mode') || 'plain';
      // Hero caption: while the hero index has a selection,
      // the caption shows that work's name (language-neutral).
      if (key === 'idx-011' && window.__jrHeroIndex && window.__jrHeroIndex.current >= 0) return;
      if (mode === 'html') {
        el.innerHTML = value;
      } else if (mode === 'stagger') {
        jrRebuildStagger(el, value);
      } else {
        el.textContent = value;
      }
      if (el.matches(CHAR_SPLIT_SEL)) jrSplitChars(el);
      else if (el.matches(LINE_SPLIT_SEL)) jrLineSplit(el);
    });
  }

  function afterLangSwitch() {
    if (window.ScrollTrigger && window.ScrollTrigger.refresh) {
      window.ScrollTrigger.refresh();
    }
    window.dispatchEvent(new Event('resize'));
    // Re-split lines once the new fonts have arrived: line
    // breaks are measured, and Noto metrics differ from the
    // fallback the first measurement may have used.
    if (document.fonts) {
      var loads = [];
      try {
        // v2.3: load each really-used weight explicitly, so the
        // re-split measures the true Noto metrics (300/400/600/
        // 900 display, 400/500 body — exactly the weights in
        // the Google Fonts link; no unloaded weight anywhere).
        loads.push(document.fonts.load('300 16px "Noto Serif SC"'));
        loads.push(document.fonts.load('400 16px "Noto Serif SC"'));
        loads.push(document.fonts.load('600 16px "Noto Serif SC"'));
        loads.push(document.fonts.load('900 16px "Noto Serif SC"'));
        loads.push(document.fonts.load('400 16px "Noto Sans SC"'));
        loads.push(document.fonts.load('500 16px "Noto Sans SC"'));
      } catch (e) {}
      Promise.all(loads).then(function () { applyLangText(jrLang); }).catch(function () {});
    }
  }

  function switchLang(next) {
    var prev = jrLang;
    if (next === prev) return;
    jrLang = next;
    try { window.localStorage.setItem(JR_LANG_KEY, next); } catch (e) {}
    paintToggle();
    var els = $$('[data-i18n]');
    // ZH->EN: old slides right out, new in from the left.
    // EN->ZH: old slides left out, new in from the right.
    var outX = next === 'en' ? 28 : -28;
    var inX = -outX;
    var OUT_MS = 180, IN_MS = 300, STAGGER = 25, CAP = 220, GAP = 50;
    if (reduceMotion || !els.length || !document.body.animate) {
      applyLangText(next);
      document.documentElement.classList.toggle('jr-lang-zh', next === 'zh');
      afterLangSwitch();
      return;
    }
    els.forEach(function (el, i) {
      var delay = Math.min(i * STAGGER, CAP);
      el.classList.add('jr-swapping');
      el.animate(
        [{ transform: 'translateX(0px)', opacity: 1 },
         { transform: 'translateX(' + outX + 'px)', opacity: 0 }],
        { duration: OUT_MS, delay: delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    });
    setTimeout(function () {
      // Midpoint: text is invisible — swap content + font
      // together, so the font travels with the words.
      applyLangText(next);
      document.documentElement.classList.toggle('jr-lang-zh', next === 'zh');
      els.forEach(function (el, i) {
        var delay = Math.min(i * STAGGER, CAP);
        el.animate(
          [{ transform: 'translateX(' + inX + 'px)', opacity: 0 },
           { transform: 'translateX(0px)', opacity: 1 }],
          { duration: IN_MS, delay: delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      });
      setTimeout(function () {
        els.forEach(function (el) {
          el.classList.remove('jr-swapping');
          try { el.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {}
        });
        afterLangSwitch();
      }, CAP + IN_MS + 60);
    }, CAP + OUT_MS + GAP);
  }

  var jrToggle = null;
  function paintToggle() {
    if (!jrToggle) return;
    $$('.jr-lang-toggle__opt', jrToggle).forEach(function (o) {
      o.classList.toggle('is-on', o.getAttribute('data-lang') === jrLang);
    });
  }

  function initI18n() {
    try {
      var saved = window.localStorage.getItem(JR_LANG_KEY);
      if (saved === 'zh' || saved === 'en') jrLang = saved;
    } catch (e) {}
    jrToggle = $('.jr-lang-toggle');
    if (!jrToggle && document.body) {
      // Project pages have no header: inject a fixed toggle.
      jrToggle = document.createElement('button');
      jrToggle.className = 'jr-lang-toggle jr-lang-toggle--fixed';
      jrToggle.type = 'button';
      jrToggle.setAttribute('aria-label', 'Switch language / 切换语言');
      jrToggle.innerHTML = '<span class="jr-lang-toggle__opt is-on" data-lang="en">EN</span>' +
        '<span class="jr-lang-toggle__sep">/</span>' +
        '<span class="jr-lang-toggle__opt" data-lang="zh">中文</span>';
      document.body.appendChild(jrToggle);
    }
    // Saved language applies immediately, no animation.
    if (jrLang === 'zh') {
      document.documentElement.classList.add('jr-lang-zh');
      applyLangText('zh');
    }
    paintToggle();
    if (jrToggle) {
      jrToggle.addEventListener('click', function (e) {
        var opt = e.target && e.target.closest ? e.target.closest('[data-lang]') : null;
        var next = opt ? opt.getAttribute('data-lang') : (jrLang === 'en' ? 'zh' : 'en');
        switchLang(next);
      });
    }
    // The bundle's SplitType autoSplit can revert a line-split
    // element to its original text on resize — re-apply the
    // current language silently (idempotent when unchanged).
    var rsT = null;
    window.addEventListener('resize', function () {
      if (rsT) clearTimeout(rsT);
      rsT = setTimeout(function () { applyLangText(jrLang); }, 150);
    });
  }

  /* ---------------------------------------------------------- */
  /* v2.2. Services back to a list (undo the bundle's is-stage */
  /*    scene stack) so the rows scroll in over the About      */
  /*    backdrop exactly like jordangilroy.com (list + divider */
  /*    lines, several rows visible at once).                  */
  /*    The bundle's oh() already ran at bundle init: it moved */
  /*    the rows into a sticky .jg-scenes wrapper, hid rows 2-4 */
  /*    with GSAP inline styles, and attached a scrub timeline */
  /*    + a wheel Observer to the .jg-services element. The    */
  /*    overlay's GSAP is a different instance (CDN), so those */
  /*    bundle triggers cannot be killed by API. Instead the    */
  /*    whole .jg-services element is replaced by a cleaned    */
  /*    clone: the bundle's scrub trigger and wheel Observer   */
  /*    stay bound to the detached original (their listeners   */
  /*    never fire on a detached node; the timeline animates   */
  /*    detached rows), while the clone is a plain list.       */
  /*    Runs synchronously at boot, before any overlay init    */
  /*    that queries service rows.                             */
  /* ---------------------------------------------------------- */
  function undoServicesStage() {
    var services = $('.jg-services');
    if (!services || !services.classList.contains('is-stage')) return;
    var scenes = services.querySelector('.jg-scenes');
    if (!scenes) return;
    var clone = services.cloneNode(true);
    clone.classList.remove('is-stage');
    clone.style.removeProperty('--scene-count');
    var cloneScenes = clone.querySelector('.jg-scenes');
    var rows = clone.querySelectorAll('.jg-service-row');
    Array.prototype.forEach.call(rows, function (row) {
      // Move each row out of the scenes wrapper, back into the
      // section, in order.
      clone.insertBefore(row, cloneScenes);
      // Clear the bundle timeline's inline styles (rows 2-4
      // start hidden: autoAlpha 0 + yPercent 100).
      row.style.transform = '';
      row.style.opacity = '';
      row.style.visibility = '';
      // Strip the bundle's SplitType line spans from the desc:
      // their reveal tween targets the detached original, so
      // the clone's spans would stay hidden forever. The text
      // stays; the i18n rebuild re-splits lines on switch.
      var desc = row.querySelector('.jg-service-row__desc');
      if (desc) desc.textContent = desc.textContent;
    });
    cloneScenes.remove();
    services.parentNode.replaceChild(clone, services);
  }

  /* ---------------------------------------------------------- */
  /* Boot — this module runs after the bundle module (it is     */
  /* placed after it in the document), so the bundle has        */
  /* already initialised by the time these run.                 */
  /* ---------------------------------------------------------- */
  undoServicesStage(); // v2.2: services list, before anything queries the rows
  initCurtain();
  initEsc();
  initArchiveReveal(); // no-op since Archive was replaced by Research (v2 §6)
  initNavIndicator();
  initHeaderTheme(); // v2.4 §3 nav fill + v2.5 section-based header theme
  initCaseHeroScale();
  initKKFallback(); // v2.3 §2 moving CSS-3D KK (before initKK so it exists)
  initKK();
  initGsap();
  initScrollReveals(); // v2 §3
  markUiMomentsContain(); // UiMoments card: contain, no crop
  initHeroIndex(); // v2 §4
  initCaseReveals(); // v2 §5
  initI18n(); // v2 §7
})();
