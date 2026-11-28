// 「看得懂」内容生产工作室与 10 人虚拟办公室的核心数据结构、初始员工配置与合规预检引擎。
// 所有员工职责（Prompt）支持在网页端实时微调并保存在本机 localStorage，后续阶段 2-3 可直接同步至数据库与真实大模型流水线。

export type AgentStatus = "Working" | "Browsing" | "Thinking" | "Auditing" | "Idle";

export type CarpetZone = "purple" | "red" | "blue" | "green";

export interface StudioAgent {
  id: string;
  number: number;
  name: string;
  role: string;
  department: string;
  zone: CarpetZone;
  status: AgentStatus;
  currentTask: string;
  lastOutputTitle?: string;
  lastOutputLink?: string;
  capabilities: string[];
  prompt: string;
}

export const DEFAULT_AGENTS: StudioAgent[] = [
  {
    id: "agent-1",
    number: 1,
    name: "员工 1",
    role: "总编 · 值班总管",
    department: "总编室",
    zone: "purple",
    status: "Thinking",
    currentTask: "统筹今日选题优先级，汇总 08:00 财经科技日报与晚间复盘",
    lastOutputTitle: "第 1 期 · 财经科技日报",
    lastOutputLink: "/daily",
    capabilities: ["每日排期", "日报总述", "跨部门协调"],
    prompt: "你是「看得懂」总编，负责统筹每日选题优先级、核对早晚报口径，确保每天产出 2 篇高价值中文长文选题与 1 张一图看懂图谱。",
  },
  {
    id: "agent-2",
    number: 2,
    name: "员工 2",
    role: "全球宏观情报员",
    department: "情报部",
    zone: "purple",
    status: "Browsing",
    currentTask: "监控美联储、IMF、BIS、CNBC 与 WSJ 最新宏观与利率动态",
    lastOutputTitle: "美国 10 月核心 PCE 同比升至 3.3%",
    lastOutputLink: "/items/preview-1",
    capabilities: ["央行公告抓取", "利率与美债追踪", "汇率大宗监控"],
    prompt: "你是全球宏观情报员，重点盯紧美联储、央行决议、美债收益率、核心通胀与贸易政策变化，只提炼事实与资金流向。",
  },
  {
    id: "agent-3",
    number: 3,
    name: "员工 3",
    role: "科技与算力侦察员",
    department: "情报部",
    zone: "purple",
    status: "Browsing",
    currentTask: "追踪 NVIDIA、OpenAI、SpaceX 与全球算力/量子/机器人突破",
    lastOutputTitle: "FCC 批准 SpaceX 轨道数据中心卫星许可",
    lastOutputLink: "/items/preview-3",
    capabilities: ["科技巨头官方源", "算力产业链追踪", "专利与许可监测"],
    prompt: "你是科技与算力侦察员，关注芯片、AI 模型商业化、商业航天、量子计算与物理 AI，过滤公关通稿，只保留实质突破。",
  },
  {
    id: "agent-4",
    number: 4,
    name: "员工 4",
    role: "选题与商业逻辑策划",
    department: "策划部",
    zone: "purple",
    status: "Working",
    currentTask: "把海外原始新闻转译为适合中文互联网传播的商业拆解角度",
    lastOutputTitle: "稳定币背后，其实是一门美债生意",
    lastOutputLink: "/drafts",
    capabilities: ["反常识切入", "中文受众适配", "标题与摘要设计"],
    prompt: "你是选题策划，擅长从枯燥新闻里找到“钱从哪来、谁在赚钱、对普通人有什么影响”的反常识切入点，不做标题党。",
  },
  {
    id: "agent-5",
    number: 5,
    name: "员工 5",
    role: "公众号合规风控总监",
    department: "风控部",
    zone: "red",
    status: "Auditing",
    currentTask: "执行中国平台合规红线扫描（禁投资引导/行情分析/未定性点名/AI腔词）",
    lastOutputTitle: "已完成今日 2 篇待发长文与 2 张图谱体检",
    lastOutputLink: "/drafts",
    capabilities: ["微信红线扫描", "禁投资引导检测", "去 AI 味词库校验", "手动稿件体检"],
    prompt: "你是中国大陆公众号合规风控总监，严格拦截虚拟货币行情分析、投资引导、未经司法定性的个人/企业指控、敏感政策臆测及夸张 AI 腔词汇，并给出安全替换句。",
  },
  {
    id: "agent-6",
    number: 6,
    name: "员工 6",
    role: "事实与数据核验官",
    department: "风控部",
    zone: "red",
    status: "Auditing",
    currentTask: "逐条比对长文与图谱里的金额、百分比、日期与原始出处",
    lastOutputTitle: "已生成 14 条发布前数据核对清单",
    lastOutputLink: "/drafts",
    capabilities: ["数字溯源", "财报口径比对", "生成核对清单"],
    prompt: "你是事实核验官，对稿件中出现的每一个数字、日期、机构名和引文标注来源并生成发布前勾选核对表，杜绝编造数据。",
  },
  {
    id: "agent-7",
    number: 7,
    name: "员工 7",
    role: "深度长文主笔",
    department: "创作部",
    zone: "blue",
    status: "Working",
    currentTask: "撰写《稳定币背后，其实是一门美债生意》与《SpaceX 太空算力账本》",
    lastOutputTitle: "今日精选文章 · 2 篇待发初稿",
    lastOutputLink: "/drafts",
    capabilities: ["去 AI 味长文写作", "小标题结构化", "商业类比表达"],
    prompt: "你是「看得懂的李」长文主笔，保留清晰小标题与商业逻辑拆解内核，语气像懂行的人跟朋友聊天，禁用降维打击/重磅/炸裂等套话，不给投资建议。",
  },
  {
    id: "agent-8",
    number: 8,
    name: "员工 8",
    role: "文章插图与数据制图师",
    department: "视觉部",
    zone: "blue",
    status: "Working",
    currentTask: "为今日精选长文绘制信息流程图、对比柱状图与封面视觉",
    lastOutputTitle: "已生成 4 张可下载 PNG 文章配图",
    lastOutputLink: "/drafts",
    capabilities: ["商业机制流程图", "数据对比信息图", "高清 PNG 导出"],
    prompt: "你是文章插图师，为每篇待发长文配 2 张高信息密度的原创图表/机制流程图（不放 K 线图与交易所界面），支持一键导出高清 PNG。",
  },
  {
    id: "agent-9",
    number: 9,
    name: "员工 9",
    role: "一图看懂图谱设计师",
    department: "视觉部",
    zone: "green",
    status: "Working",
    currentTask: "按复古莫兰迪十宫格风格制作《全球 AI 算力产业链十大核心环节》",
    lastOutputTitle: "一图看懂 · 2 套待发高清长图",
    lastOutputLink: "/infographics",
    capabilities: ["十宫格长图排版", "莫兰迪复古配色", "公众号贴图文案"],
    prompt: "你是「一图看懂」专职设计师，严格延续账号高转发的复古米白底 + 莫兰迪分色标题条 + 壹至拾印章 + 双栏十宫格风格，并配齐贴图文案与标签。",
  },
  {
    id: "agent-10",
    number: 10,
    name: "员工 10",
    role: "数字安全与防坑研究员",
    department: "安全部",
    zone: "green",
    status: "Idle",
    currentTask: "整理近期社工盗号、好友辅助验证漏洞与防骗机制科普素材",
    lastOutputTitle: "拆解社交账号好友辅助验证绕过路径",
    lastOutputLink: "/items/preview-4",
    capabilities: ["黑灰产路径拆解", "账号防护指南", "不点名防骗科普"],
    prompt: "你是数字安全研究员，只拆解通用骗局机制与账号防护动作，绝不点名未经司法定性的个人或企业，确保高分享率且零侵权风险。",
  },
];

// ── 员工 5 · 公众号合规预检引擎 ──────────────────────────────────────────────────────────

export type ComplianceSeverity = "high" | "medium" | "style";

export interface ComplianceHit {
  severity: ComplianceSeverity;
  category: string;
  matched: string;
  advice: string;
  snippet: string;
}

export interface ComplianceReport {
  score: number; // 0-100, 100 = completely clean
  level: "safe" | "caution" | "high_risk";
  summary: string;
  hits: ComplianceHit[];
}

const COMPLIANCE_RULES: Array<{
  severity: ComplianceSeverity;
  category: string;
  pattern: RegExp;
  advice: string;
}> = [
  {
    severity: "high",
    category: "投资引导 / 交易诱导红线",
    pattern: /(抄底|加杠杆|稳赚不赔|暴富|赶紧上车|全仓|梭哈|买涨|买跌|做多|做空|带单|喊单|目标价|建议买入|建议卖出|可以进了)/g,
    advice: "微信平台严禁无资质投资引导与交易诱导，请删除操作指令，改为客观陈述事实与风险。",
  },
  {
    severity: "high",
    category: "虚拟货币行情 / 交易推广红线",
    pattern: /(币安|欧易|OKX|Bybit|Deribit|火币|交易所下载|注册链接|发币|ICO|挖矿教程|合约爆仓|K线走势|拉盘|砸盘|山寨币)/gi,
    advice: "平台明令禁止虚拟货币交易、行情走势分析与交易所导流，请删除交易平台名和行情表述，仅保留宏观/商业模式观察。",
  },
  {
    severity: "high",
    category: "政治与地区表述红线",
    pattern: /(台湾国|Top\s*\d+\s*国家[^。\n]*台湾|主权国家[^。\n]*香港)/gi,
    advice: "涉及港澳台时不得混称为「国家」，请统一改写为「国家/地区」或「核心市场」。",
  },
  {
    severity: "medium",
    category: "高敏感币圈词汇（建议降频或改写）",
    pattern: /(比特币|BTC|ETH|以太坊|USDT|泰达币|数字人民币新方案)/gi,
    advice: "账号已有历史违规记录，建议避免在标题中出现具体币种，正文如必须提及请严格限定在海外商业模式或官方引文语境，并附明确风险提示。",
  },
  {
    severity: "medium",
    category: "潜在名誉权 / 未定性指控风险",
    pattern: /(骗子|跑路|传销|资金盘头目|黑幕|勾结|洗钱帝国|割韭菜)/g,
    advice: "若无生效司法判决或官方通报，切勿对具体企业/个人使用定性指控词，建议改为「拆解通用运作机制」。",
  },
  {
    severity: "style",
    category: "AI 腔 / 夸张情绪词（去 AI 味）",
    pattern: /(降维打击|史诗级|彻夜难眠|炸裂|重磅|划时代|颠覆性|黑暗森林|时代落幕|冰冷的|残酷的现实|必看|必读|不容错过)/g,
    advice: "去掉夸张套话与 AI 腔，直接用具体数字和日常说话的语气描述事实。",
  },
];

export function runComplianceCheck(text: string): ComplianceReport {
  const hits: ComplianceHit[] = [];
  const seen = new Set<string>();

  for (const rule of COMPLIANCE_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      const matched = m[0];
      const key = `${rule.category}::${matched}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const start = Math.max(0, m.index - 18);
      const end = Math.min(text.length, m.index + matched.length + 22);
      const snippet = `${start > 0 ? "…" : ""}${text.slice(start, end).replace(/\s+/g, " ")}${end < text.length ? "…" : ""}`;
      hits.push({
        severity: rule.severity,
        category: rule.category,
        matched,
        advice: rule.advice,
        snippet,
      });
    }
  }

  let penalty = 0;
  for (const h of hits) {
    if (h.severity === "high") penalty += 25;
    else if (h.severity === "medium") penalty += 10;
    else penalty += 4;
  }
  const score = Math.max(0, 100 - penalty);
  const highCount = hits.filter((h) => h.severity === "high").length;
  const medCount = hits.filter((h) => h.severity === "medium").length;

  let level: ComplianceReport["level"] = "safe";
  let summary = "员工 5 · 合规风控总监预检通过：未发现明显平台红线词，核对完数据出处后可准备发布。";
  if (highCount > 0) {
    level = "high_risk";
    summary = `员工 5 拦截预警：发现 ${highCount} 处高危红线项，强烈建议修改后再发布，避免触发限流或违规。`;
  } else if (medCount > 0 || hits.length > 0) {
    level = "caution";
    summary = `员工 5 提示：无硬红线，但存在 ${hits.length} 处敏感词或 AI 腔建议优化项，微调后更稳妥。`;
  }

  return { score, level, summary, hits };
}

// ── 今日精选文章（待发布长文库 + 配图定义） ─────────────────────────────────────────────────

export interface ArticleIllustration {
  id: string;
  title: string;
  caption: string;
  kind: "flow_treasury" | "bar_capex" | "flow_orbital" | "bar_security";
}

export interface DraftArticle {
  id: string;
  date: string;
  category: string;
  status: "待审核" | "已微调" | "已发布" | "已弃用";
  authorAgent: string;
  titleOptions: string[];
  selectedTitle: string;
  digest: string;
  coverPrompt: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    illustrationId?: string;
  }>;
  illustrations: ArticleIllustration[];
  factChecks: Array<{ fact: string; source: string; checked?: boolean }>;
  disclaimer: string;
}

export const INITIAL_DRAFTS: DraftArticle[] = [
  {
    id: "draft-1",
    date: "2026-11-28",
    category: "商业逻辑",
    status: "待审核",
    authorAgent: "员工 7 · 深度长文主笔 + 员工 8 · 插图师",
    titleOptions: [
      "稳定币背后，其实是一门美债生意",
      "利息越高越赚钱，用户却在离开：一家海外金融公司的两难",
      "那张「一比一」的承诺，到底靠什么撑着",
    ],
    selectedTitle: "稳定币背后，其实是一门美债生意",
    digest: "它自称是「数字美元」，干的却是一门很老的利差生意。",
    coverPrompt: "深蓝灰背景，一张美元短期国债凭证与数字芯片叠加的极简扁平商业插画，干净克制。",
    sections: [
      {
        heading: "它其实更像一只货币基金",
        paragraphs: [
          "这个月有条数据在海外金融圈被反复提起：近两个月，全球最大的海外美元稳定币发行量收缩了约 81 亿美元。多数讨论都把它和市场涨跌绑在一起，但拆开发行商的资产负债表，会看到一个和「技术革命」关系不大、却和美国国债关系很大的故事。",
          "这门生意的底层机制非常简单：海外用户交上来 1 美元，拿到 1 枚代币，发行方承诺随时 1:1 换回美元。关键在于，收上来的这 1 美元并不会躺在金库里不动——按公开储备报告，大头被拿去买了美国短期国债，持有规模一度超过 1000 亿美元，比不少国家的央行持有得还多。",
          "国债产生的利息全部归发行公司，持有人一分也拿不到。所以本质上，它干的是货币基金的活，却把全部收益留给了自己。一门几乎没有获客和网点成本的利差生意，被包装成了前沿金融科技。",
        ],
        illustrationId: "ill-treasury-flow",
      },
      {
        heading: "高利率是一把双刃剑",
        paragraphs: [
          "这门生意最怕的不是利率高，而是资金走。本周美国公布的 10 月核心 PCE 同比升至 3.3%，创两年来新高，市场普遍预期美联储 12 月仍将维持偏紧立场。",
          "对发行商来说，利率越高，账上每一块钱国债生的利息就越多；可对持有人来说，账就反过来了：把钱留在零息代币里没有任何回报，换回美元去买短期美债或传统货币基金，就能拿到实打实的利息。同一个利率，一边让它每块钱更赚钱，一边又把资金往外推。",
        ],
        illustrationId: "ill-rate-bar",
      },
      {
        heading: "那张「一比一」的承诺，谁来兜底",
        paragraphs: [
          "说到底，「随时 1:1 兑付」只是一家私营机构的商业承诺。它不是银行存款，没有存款保险，储备透明度长期存在争议，发行方在技术上也拥有冻结任意地址的权限。",
          "在国内，监管态度一直非常明确：人民银行等多部门多次重申，虚拟货币不具有与法定货币等同的法律地位，稳定币属于虚拟货币的一种形式，相关业务活动属于非法金融活动，参与其中不受法律保护。",
          "拆开来看，它并没有发明什么新东西。吸收零息资金、买入国债、赚取利差，这是金融业最古老的生意之一。看懂它，不是为了参与它，而是下次再听到各种新概念包装时，能多问一句：钱最后去了哪里，利息又归了谁？",
        ],
      },
    ],
    illustrations: [
      {
        id: "ill-treasury-flow",
        title: "图 1｜海外美元稳定币的「美债利差」资金闭环",
        caption: "资金流向示意：零息吸收资金 → 配置短期美债 → 利息归发行商",
        kind: "flow_treasury",
      },
      {
        id: "ill-rate-bar",
        title: "图 2｜近 60 天海外主流稳定币规模变动与核心通胀对照",
        caption: "高利率抬升持有机会成本，资金加速回流传统生息资产",
        kind: "bar_capex",
      },
    ],
    factChecks: [
      { fact: "近 60 天海外主流稳定币收缩约 81 亿美元", source: "CryptoQuant 公开统计报告" },
      { fact: "美国 10 月核心 PCE 同比 3.3%，三季度 GDP 上修至 4.3%", source: "美国商务部经济分析局 (BEA)" },
      { fact: "发行商美债储备规模一度超过 1000 亿美元", source: "发行商季度公开储备鉴证报告" },
      { fact: "境内虚拟货币及稳定币监管定性引文", source: "2021 十部门通知及 2025/11/28 多部门会议通稿" },
    ],
    disclaimer: "本文仅为海外金融市场与商业模式观察，不构成任何投资建议。境内参与虚拟货币相关交易属于非法金融活动，请远离。",
  },
  {
    id: "draft-2",
    date: "2026-11-28",
    category: "科技与算力",
    status: "待审核",
    authorAgent: "员工 7 · 深度长文主笔 + 员工 8 · 插图师",
    titleOptions: [
      "SpaceX 把数据中心搬上太空，真正卡住 AI 的已经不是芯片",
      "FCC 批了太空算力牌照：科技巨头为什么开始抢天上的电",
      "从买 GPU 到买电网：AI 基建的下半场正在换战场",
    ],
    selectedTitle: "SpaceX 把数据中心搬上太空，真正卡住 AI 的已经不是芯片",
    digest: "地面电网排期长达数年，商业航天正在试图用太空太阳能和真空散热接管下一代算力基建。",
    coverPrompt: "近地轨道太阳翼卫星阵列与蓝色地球弧线，科技财经杂志极简风格。",
    sections: [
      {
        heading: "算力的瓶颈，从芯片转移到了电表",
        paragraphs: [
          "本周美国联邦通信委员会（FCC）正式批复了 SpaceX 部署轨道数据中心卫星星座的许可。很多人把这当成又一个科幻噱头，但如果翻一翻北美几大云厂商过去一年的财报和电网排队清单，就会发现这是一笔很现实的基建账。",
          "过去两年大家都在抢 GPU，但现在最稀缺的已经不是芯片本身，而是能立刻通电、能解决巨额散热的土地与电网配额。在美国核心数据中心集群，新建变电站的并网排期已经拉长到 3 到 5 年。",
        ],
        illustrationId: "ill-orbital-flow",
      },
      {
        heading: "太空数据中心算的是哪三笔账",
        paragraphs: [
          "把服务器放进近地轨道，听起来疯狂，其实直指地面数据中心最贵的三项运营成本：第一是电费，太空太阳能没有昼夜和阴雨损耗；第二是冷却水与空调能耗，地面机房近三成电力花在散热上；第三是土地与审批周期。",
          "当然，这门生意目前依然面临发射成本、抗辐射芯片损耗和在轨维护的硬约束。它短期内不可能取代地面云机房，但只要火箭回收把每公斤入轨成本继续压低，太空算力就会成为商业航天继通信之后的第二条现金流曲线。",
        ],
        illustrationId: "ill-security-bar",
      },
    ],
    illustrations: [
      {
        id: "ill-orbital-flow",
        title: "图 1｜地面数据中心 vs 轨道太空算力：成本结构对照",
        caption: "从电力获取、散热方案到通信回传的底层差异",
        kind: "flow_orbital",
      },
      {
        id: "ill-security-bar",
        title: "图 2｜大型数据中心典型能耗拆分（算力 vs 散热 vs 供电损耗）",
        caption: "散热与供电损耗合计占到传统机房近四成能耗",
        kind: "bar_security",
      },
    ],
    factChecks: [
      { fact: "FCC 正式批准 SpaceX 轨道数据中心卫星星座许可", source: "FCC 官方公告 / 财新公开报道" },
      { fact: "北美核心数据中心电网并网排期达 3–5 年", source: "公开能源研究机构报告" },
    ],
    disclaimer: "本文为科技产业与基础设施观察，不构成任何证券或投资建议。",
  },
];

// ── 一图看懂（100% 还原账号原有复古莫兰迪十宫格风格） ────────────────────────────────────────

export interface InfographicCardItem {
  numeral: string; // 壹..拾
  title: string;
  headerColor: string;
  monogram: string;
  badgeColor: string;
  summary: string;
}

export interface InfographicPost {
  id: string;
  date: string;
  status: "待发布" | "已微调" | "已发布";
  kicker: string; // 一图看懂
  creatorName: string;
  creatorHandle: string;
  mainTitle: string;
  watermark: string;
  cards: InfographicCardItem[];
  postIntro: string;
  postHashtags: string[];
  factChecks: Array<{ fact: string; source: string }>;
}

export const MORANDI_PALETTE = [
  "#8B7E8A", // 壹 灰紫
  "#9E887E", // 贰 暖褐
  "#6A9B8E", // 叁 灰青
  "#729463", // 肆 橄榄绿
  "#B69A52", // 伍 姜黄
  "#9F6B99", // 陆 梅紫
  "#AD7463", // 柒 陶土红
  "#649A74", // 捌 苔绿
  "#A65F73", // 玖 玫红
  "#5E83A8", // 拾 钢蓝
] as const;

export const INITIAL_INFOGRAPHICS: InfographicPost[] = [
  {
    id: "info-1",
    date: "2026-11-28",
    status: "待发布",
    kicker: "一图看懂",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "全球AI算力产业链十大环节",
    watermark: "公众号 · 看得懂的李",
    cards: [
      { numeral: "壹", title: "GPU 与 AI 芯片设计", headerColor: MORANDI_PALETTE[0], monogram: "GPU", badgeColor: "#4F46E5", summary: "算力链条里的「利润皇冠」。以英伟达、AMD 及云厂商自研 ASIC 为代表，决定大模型训练与推理的效率天花板，毛利率常年领跑全产业链。" },
      { numeral: "贰", title: "先进晶圆代工", headerColor: MORANDI_PALETTE[1], monogram: "FAB", badgeColor: "#B91C1C", summary: "负责把芯片图纸变成真实硅片的「超级工厂」。台积电等龙头掌握 3nm/2nm 与 CoWoS 先进封装产能，是全球算力供给的物理总阀门。" },
      { numeral: "叁", title: "HBM 高带宽内存", headerColor: MORANDI_PALETTE[2], monogram: "HBM", badgeColor: "#0F766E", summary: "大模型参数越来越大，算得快不如「喂数据快」。SK 海力士、三星、美光主导的 HBM 堆叠内存，直接决定单卡能装下多大的模型。" },
      { numeral: "肆", title: "光模块与高速互联", headerColor: MORANDI_PALETTE[3], monogram: "OPT", badgeColor: "#15803D", summary: "万卡集群之间的「光纤高速公路」。800G/1.6T 光模块与 CPO 封装负责把上万张 GPU 连成一台超级计算机，中国供应链在此环节占重要份额。" },
      { numeral: "伍", title: "AI 服务器整机组装", headerColor: MORANDI_PALETTE[4], monogram: "SRV", badgeColor: "#B45309", summary: "把芯片、内存、主板、电源集成进机柜的「总装厂」。工业富联、超微、浪潮等巨头承接全球云厂商的巨额资本开支订单。" },
      { numeral: "陆", title: "液冷与散热系统", headerColor: MORANDI_PALETTE[5], monogram: "COOL", badgeColor: "#7E22CE", summary: "单机柜功耗突破百千瓦后，传统风冷已经压不住热量。冷板式与浸没式液冷成为新建智算中心的标配，直接决定机房能耗账单。" },
      { numeral: "柒", title: "电力设备与稳定能源", headerColor: MORANDI_PALETTE[6], monogram: "PWR", badgeColor: "#C2410C", summary: "「AI 的尽头是电力」。变压器、燃气轮机、核电与储能配套成为北美最紧缺资源，电网并网排队时间甚至比等芯片还长。" },
      { numeral: "捌", title: "云厂商与智算中心", headerColor: MORANDI_PALETTE[7], monogram: "CLD", badgeColor: "#047857", summary: "全球最大的「算力包租公」。微软 Azure、AWS、谷歌云与阿里云每年砸下数百亿美元资本开支，再把算力按小时租给企业和开发者。" },
      { numeral: "玖", title: "基础大模型层", headerColor: MORANDI_PALETTE[8], monogram: "LLM", badgeColor: "#BE123C", summary: "处于聚光灯中央的「大脑制造商」。OpenAI、Anthropic、DeepSeek、千问等比拼推理能力与单位 Token 成本，商业模式正从尝鲜走向企业订阅。" },
      { numeral: "拾", title: "行业应用与物理 AI", headerColor: MORANDI_PALETTE[9], monogram: "APP", badgeColor: "#1D4ED8", summary: "决定整条产业链能否真正赚回投资的「终点站」。覆盖编程智能体、企业工作流、自动驾驶与工业机器人，正进入拼真实 ROI 的下半场。" },
    ],
    postIntro: "很多人谈起 AI 只盯着大模型谁更聪明，但真正先赚到确定性现金流的，往往是藏在背后的「卖铲子」产业链。从芯片、光模块到电力和液冷，一图理清全球 AI 算力十大核心环节的商业分工。",
    postHashtags: ["#一图看懂", "#AI算力产业链", "#芯片与算力", "#商业逻辑", "#看得懂的李"],
    factChecks: [
      { fact: "CoWoS 封装、HBM 内存、800G/1.6T 光模块为当前主流算力配套环节", source: "公开半导体产业链研报" },
      { fact: "不涉及任何个股推荐或价格预测", source: "员工 5 合规预检通过" },
    ],
  },
  {
    id: "info-2",
    date: "2026-11-28",
    status: "待发布",
    kicker: "一图看懂",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "普通人必防的十大高发骗局机制",
    watermark: "公众号 · 看得懂的李",
    cards: [
      { numeral: "壹", title: "好友辅助验证盗号", headerColor: MORANDI_PALETTE[0], monogram: "社交", badgeColor: "#4F46E5", summary: "黑产提前数月潜伏进你的通讯录和微信群，深夜发起异地登录并配合完成「好友辅助验证」，绕过短信验证码直接接管账号向熟人借钱。" },
      { numeral: "贰", title: "高息返利资金盘", headerColor: MORANDI_PALETTE[1], monogram: "返利", badgeColor: "#B91C1C", summary: "打着消费返利、新能源、AI 算力租赁旗号承诺日息/月息，本质是用新人的本金给老人发利息，拉新一旦放缓立刻锁仓停提。" },
      { numeral: "叁", title: "虚假「解冻资产」", headerColor: MORANDI_PALETTE[2], monogram: "解冻", badgeColor: "#0F766E", summary: "伪造红头文件或冒充官方专班，谎称交一笔手续费/个人所得税就能领取巨额「扶贫款」或解冻历史投资本金，专门二次收割受害者。" },
      { numeral: "肆", title: "屏幕共享远程控机", headerColor: MORANDI_PALETTE[3], monogram: "共享", badgeColor: "#15803D", summary: "冒充客服称「百万保障/会员即将扣费」，诱导下载小众会议软件开启屏幕共享，实时偷看银行短信验证码并转空余额。" },
      { numeral: "伍", title: "假冒老师带单群", headerColor: MORANDI_PALETTE[4], monogram: "带单", badgeColor: "#B45309", summary: "群里 50 个人有 48 个是托。先免费讲课建立信任，再引导下载仿冒的境外投资 App，前期让你小额提现，大额入金后直接后台改数据锁死。" },
      { numeral: "陆", title: "钓鱼链接与恶意授权", headerColor: MORANDI_PALETTE[5], monogram: "钓鱼", badgeColor: "#7E22CE", summary: "通过仿冒域名、假空投或「高速下载器」诱导点击，一旦签名授予无限权限或安装木马，账户里的资金可在几秒内被自动划走。" },
      { numeral: "柒", title: "刷单兼职升级版", headerColor: MORANDI_PALETTE[6], monogram: "刷单", badgeColor: "#C2410C", summary: "先给几十元小红包让你放松警惕，随后派发「联单任务」要求垫资，以操作失误、信誉分不足为由逼你不断追加本金。" },
      { numeral: "捌", title: "AI 换脸与拟声诈骗", headerColor: MORANDI_PALETTE[7], monogram: "AI伪造", badgeColor: "#047857", summary: "截取你或亲友在短视频平台公开的几秒画面和声音，合成实时视频通话或语音，制造「紧急垫资/出事借钱」的紧迫感。" },
      { numeral: "玖", title: "陌生快递附带二维码", headerColor: MORANDI_PALETTE[8], monogram: "快递", badgeColor: "#BE123C", summary: "收到没买过的廉价小礼品（如杯子、纸巾），内附「扫码领现金/退费」刮刮卡，扫码后会被精准拉入刷单或虚假投资引流群。" },
      { numeral: "拾", title: "「内部渠道」高价代办", headerColor: MORANDI_PALETTE[9], monogram: "代办", badgeColor: "#1D4ED8", summary: "声称有内部关系可低分录取、消除征信记录、办理特殊额度信用卡，收完定金和资料后不仅失联，还会倒卖你的个人隐私信息。" },
    ],
    postIntro: "骗局的外衣每年都在换，从以前的线下讲座变成现在的 AI 换脸、屏幕共享和好友辅助验证，但底层的心理剧本其实就那十套。不点名任何个人或机构，一图拆透十种高发骗局的运作机制，建议收藏发给家人防坑。",
    postHashtags: ["#一图看懂", "#防坑指南", "#反诈科普", "#账号安全", "#看得懂的李"],
    factChecks: [
      { fact: "全部为通用作案机制科普，未点名任何具体企业或个人", source: "员工 5 合规预检通过" },
    ],
  },
];

// ── 本地持久化工具（localStorage，SSR 安全） ────────────────────────────────────────────────

type StorageLike = { getItem(key: string): string | null; setItem(key: string, value: string): void };

function getStorage(): StorageLike | null {
  const g = globalThis as { localStorage?: StorageLike };
  return g.localStorage ?? null;
}

export function loadLocal<T>(key: string, fallback: T): T {
  const store = getStorage();
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveLocal<T>(key: string, value: T): void {
  const store = getStorage();
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}
