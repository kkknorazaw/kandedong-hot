// 「看得懂」工作台 v2 核心数据：10 位像素员工配置、公众号合规预检引擎、≥1200 字深度长文库、3 套精细版式「一图看懂」图谱库。

export type AgentStatus = "Working" | "Browsing" | "Thinking" | "Auditing" | "Idle";
export type CarpetZone = "purple" | "red" | "blue" | "green";

export interface PixelAppearance {
  hair: string;
  skin: string;
  shirt: string;
  accent: string;
  glasses?: boolean;
  headphones?: boolean;
  hoodie?: boolean;
  tie?: boolean;
  bubble: string;
}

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
  pixel: PixelAppearance;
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
    currentTask: "统筹今日选题优先级，把关 08:00 财经科技日报与晚间复盘",
    lastOutputTitle: "第 1 期 · 财经科技日报",
    lastOutputLink: "/daily",
    capabilities: ["每日排期", "日报总述", "选题拍板"],
    prompt: "你是「看得懂」总编，负责统筹每日选题优先级、核对早晚报口径，确保每天产出 2 篇 ≥1200 字深度中文长文与 1 套高转发「一图看懂」图谱。",
    pixel: { hair: "#1F2937", skin: "#F7C9A6", shirt: "#334155", accent: "#38BDF8", glasses: true, tie: true, bubble: "统筹排期中…" },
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
    pixel: { hair: "#4B3621", skin: "#F3C39E", shirt: "#2563EB", accent: "#93C5FD", bubble: "盯紧美联储…" },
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
    pixel: { hair: "#111827", skin: "#F7C9A6", shirt: "#0D9488", accent: "#5EEAD4", glasses: true, bubble: "抓取算力源…" },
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
    pixel: { hair: "#7C2D12", skin: "#F8D2B4", shirt: "#7C3AED", accent: "#DDD6FE", bubble: "打磨切入点…" },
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
    lastOutputTitle: "已完成今日深度长文与 3 套图谱红线体检",
    lastOutputLink: "/drafts",
    capabilities: ["微信红线扫描", "禁投资引导检测", "去 AI 味词库校验", "手动稿件体检"],
    prompt: "你是中国大陆公众号合规风控总监，严格拦截虚拟货币行情分析、投资引导、未经司法定性的个人/企业指控、敏感政策臆测及夸张 AI 腔词汇，并给出安全替换句。",
    pixel: { hair: "#1E293B", skin: "#F4C4A0", shirt: "#991B1B", accent: "#FCA5A5", glasses: true, tie: true, bubble: "红线体检中!" },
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
    lastOutputTitle: "已生成 12 条发布前数据核对清单",
    lastOutputLink: "/drafts",
    capabilities: ["数字溯源", "财报口径比对", "生成核对清单"],
    prompt: "你是事实核验官，对稿件中出现的每一个数字、日期、机构名和引文标注来源并生成发布前勾选核对表，杜绝编造数据。",
    pixel: { hair: "#374151", skin: "#F7C9A6", shirt: "#B45309", accent: "#FDE68A", glasses: true, bubble: "核对数字中…" },
  },
  {
    id: "agent-7",
    number: 7,
    name: "员工 7",
    role: "深度长文主笔",
    department: "创作部",
    zone: "blue",
    status: "Working",
    currentTask: "撰写 ≥1,800 字深度长文，按五层逻辑讲透商业账本与风险边界",
    lastOutputTitle: "今日精选文章 · 2 篇深度长文（均 ≥1,800 字）",
    lastOutputLink: "/drafts",
    capabilities: ["≥1200字深度长文", "五层逻辑拆解", "去 AI 味表达"],
    prompt: "你是「看得懂的李」深度长文主笔。硬标准：每篇正文必须至少 1200 中文字符，深度选题写到 1800-2500 字，按「现象切口→拆账本→利益博弈→历史对照→风险边界」讲透，保留小标题，语气像懂行的人跟朋友聊天，禁用 AI 腔套话，绝不给投资建议。",
    pixel: { hair: "#0F172A", skin: "#F6C8A5", shirt: "#1D4ED8", accent: "#BFDBFE", bubble: "码字 1900字…" },
  },
  {
    id: "agent-8",
    number: 8,
    name: "员工 8",
    role: "文章插图与数据制图师",
    department: "视觉部",
    zone: "blue",
    status: "Working",
    currentTask: "为深度长文绘制高信息密度资金闭环图、成本拆解图与对比表",
    lastOutputTitle: "已生成 4 张可导出 2x 高清 PNG 文章配图",
    lastOutputLink: "/drafts",
    capabilities: ["商业机制流程图", "数据对比信息图", "2x 高清 PNG 导出"],
    prompt: "你是文章插图师，为每篇待发长文配 2 张高信息密度的原创图表/机制流程图（不放 K 线图与交易所界面），支持一键导出高清 PNG。",
    pixel: { hair: "#6B21A8", skin: "#F8D2B4", shirt: "#0284C7", accent: "#7DD3FC", headphones: true, bubble: "画配图中…" },
  },
  {
    id: "agent-9",
    number: 9,
    name: "员工 9",
    role: "一图看懂图谱设计师",
    department: "视觉部",
    zone: "green",
    status: "Working",
    currentTask: "按 3 套爆款版式（复古十宫格 / 产业链分层 / 薄荷对比表）制作长图",
    lastOutputTitle: "一图看懂 · 3 套不同版式高清长图",
    lastOutputLink: "/infographics",
    capabilities: ["复古十宫格图鉴", "产业链全景分层", "薄荷多维对比表", "1200px PNG 导出"],
    prompt: "你是「一图看懂」专职设计师，根据选题内容自动匹配最合适的版式（A 复古莫兰迪十宫格、B 上中下游产业链全景图、C 清爽薄荷风多维对比表），保证高信息密度与 1200px 高清导出。",
    pixel: { hair: "#9D174D", skin: "#F7C9A6", shirt: "#059669", accent: "#6EE7B7", headphones: true, bubble: "排长图中…" },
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
    pixel: { hair: "#1F2937", skin: "#F2C29B", shirt: "#15803D", accent: "#86EFAC", hoodie: true, bubble: "喝咖啡待命中" },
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
  score: number;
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
    pattern: /(比特币|\bBTC\b|\bETH\b|以太坊|\bUSDT\b|泰达币|数字人民币新方案)/gi,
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
      hits.push({ severity: rule.severity, category: rule.category, matched, advice: rule.advice, snippet });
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

/** 统计中文字符数（用于 ≥1200 字深度门槛校验）。 */
export function countChineseChars(text: string): number {
  return (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
}

// ── 今日精选文章（≥1,200 字深度长文库 + 高信息密度插图） ───────────────────────────────────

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
    category: "商业逻辑 · 深度拆解",
    status: "待审核",
    authorAgent: "员工 7 · 深度长文主笔 + 员工 8 · 插图师",
    titleOptions: [
      "稳定币背后，其实是一门美债生意",
      "利息越高越赚钱，用户却在离开：一家海外金融公司的两难",
      "那张「一比一」的承诺，到底靠什么撑着",
    ],
    selectedTitle: "稳定币背后，其实是一门美债生意",
    digest: "它自称是「数字美元」，干的却是一门很老的利差生意：吸收零息资金、买进短期美债、独吞全部利息。",
    coverPrompt: "深蓝灰底色，一张美国短期国债凭证与数字清算芯片叠加的极简商业杂志插画，克制有质感。",
    sections: [
      {
        heading: "一、为什么一条 81 亿美元的收缩记录值得拆开看",
        paragraphs: [
          "最近海外金融圈反复提到一组链上数据：过去 60 天里，全球规模最大的海外美元稳定币发行量收缩了大约 81 亿美元，单月净赎回创下近几年新高。如果把视野放大到整个美元稳定币市场，今年以来的累计收缩已经超过 200 亿美元。",
          "大多数讨论习惯性地把这组数字塞进「市场涨跌」的叙事里，顺手归咎于情绪恐慌。可如果你换一张报表来看——不看 K 线，只看发行商自己的资产负债表和损益表——会发现这根本不是一个关于「区块链革命」的故事，而是一门非常古老、甚至有点朴素的金融生意：吸收零息资金，买入短期美国国债，赚取无风险利差。",
          "看懂这笔账，才能真正理解为什么高利率环境对这类公司来说既是最好的时代，也是最拧巴的考验。",
        ],
      },
      {
        heading: "二、它干的其实是货币基金的活，只是不分红",
        paragraphs: [
          "美元稳定币的底层结构一点都不复杂。海外机构或个人把 1 美元现金交给发行商，发行商在链上铸造 1 枚对应的代币，同时承诺持有人随时可以按 1:1 的比例把代币退回来、换回美元现金。",
          "真正决定这门生意含金量的，是用户交上来的那 1 美元放在哪。发行商当然不会把上千亿美元现金塞在活期账户里发霉。按头部发行商 Tether 自己公布的季度储备鉴证报告，它把绝大部分储备资金拿去买了美国短期国债和逆回购协议，持有美债的规模一度突破 1,000 亿美元——这个体量已经超过了德国、墨西哥等不少主权国家的央行持有量。",
          "接下来的账就好算了。一只传统的美国货币市场基金（比如贝莱德或先锋集团旗下的产品），同样是把钱拿去买短期美债，但它会把绝大部分利息分给基金持有人，自己只收千分之几的管理费。而美元稳定币的持有人拿到的利息是零，国债产生的全部利息都留在了发行商自己的利润表里。",
          "更惊人的是它的成本结构。传统商业银行要花巨资铺设线下网点、养几万名客户经理、承担坏账拨备和存款保险费；而头部稳定币发行商的员工总数只有一百多人，几乎没有网点开销，也不承担放贷违约风险。2024 年，Tether 自报的净利润达到约 130 亿美元，人均创利远超华尔街几乎所有投行。说白了，这是把金融业最稳妥的吃息生意，装进了一套几乎零边际成本的软件壳子里。",
        ],
        illustrationId: "ill-treasury-flow",
      },
      {
        heading: "三、高利率是一把双刃剑：每块钱更赚钱，但钱在往外走",
        paragraphs: [
          "既然靠吃美债利息赚钱，按理说美联储利率越高，发行商应该越开心。事实只对了一半。",
          "本周美国商务部公布的最新宏观数据显示，10 月核心 PCE 物价指数同比升至 3.3%，创下两年来新高，同时第三季度实际 GDP 增速被上修至 4.3%。经济偏热叠加通胀黏性，让利率市场重新押注美联储在 12 月议息会议上维持偏紧立场，短期美债收益率随之居高不下。",
          "这时候，一个非常有意思的商业反差就出现了。对发行商而言，利率每往上走 25 个基点，账上每一美元储备一年就能多生出一笔可观的利息；但对海外持币人而言，账本却完全反过来了：把钱停在零息代币里，一分收益都没有，而换回美元买短期美债或传统货基，躺着就能拿到实打实的无风险回报。",
          "过去市场狂热时，交易者根本不在乎那几个点的年化利息，因为短线波动远大于国债收益。可一旦市场降温、资金找不到高回报去处，那几个点稳定的国债利息就立刻变得极具吸引力。于是资金开始成批赎回、代币被销毁，60 天内缩水 81 亿美元正是这个机会成本算术题的直接结果——同一个利率，一边把发行商的单位利润率推向新高，一边又把它的资金盘往外推。",
        ],
        illustrationId: "ill-rate-bar",
      },
      {
        heading: "四、为什么华盛顿反而乐见这门生意合规化",
        paragraphs: [
          "如果只把稳定币看成一家私营公司暴富的故事，格局就看小了。2025 年美国国会推进并落地稳定币联邦监管框架（GENIUS Act）时，最核心的一条硬规定就是：合规美元稳定币必须以现金或高流动性短期美国国债做 1:1 足额储备，并接受定期审计。",
          "换个财政视角读懂这条规则，就会明白其中的深意。过去二十年，美国财政部一直需要全球央行和主权基金持续购买美债来为联邦赤字融资；而在传统买家增持放缓的背景下，美元稳定币无意间充当了一个全新的「美债分销渠道」。全球任何地方的海外用户只要持有 1 美元稳定币，背后就有一笔实打实的美元资金被动地流进了美国短期国债。",
          "起初很多人以为链上技术是为了绕开传统美元体系，结果走到最后，它反而给最中心化的美元霸权接上了一根不经过传统商业银行、却依然把资金稳稳送回华盛顿财政部的新管道。这大概是整个金融科技史上最具反差感的一幕。",
        ],
      },
      {
        heading: "五、那张「一比一」的承诺，边界在哪里",
        paragraphs: [
          "把商业逻辑拆透之后，更不能忽略它的风险边界。首先，「随时 1:1 兑付美元」本质上只是一家私营机构的商业信用承诺，它不是受联邦存款保险覆盖的银行存款；历史上也曾出现过市场剧烈波动时二级市场短暂脱锚的情况。其次，中心化稳定币的智能合约内置了黑名单与冻结开关，发行方可以随时按海外执法部门清单冻结任意地址里的资产，所谓「绝对匿名、无人可管」从来只是外界的一厢情愿。",
          "更重要的一点是国内的法律红线。人民银行等十部门早在 2021 年就明确指出，虚拟货币不具有与法定货币等同的法律地位，相关业务活动属于非法金融活动；2025 年 11 月 28 日的多部门联合会议进一步明确：稳定币是虚拟货币的一种形式，无法有效满足客户身份识别与反洗钱要求，存在被用于洗钱、集资诈骗、违规跨境转移资金等非法活动的风险。境内参与相关活动不受法律保护，由此产生的损失需要自行承担。",
          "回到最初的问题：我们花时间拆解稳定币，从来不是为了去参与它，而是为了看穿商业世界里反复上演的包装术。下一次再听到各种眼花缭乱的「链上金融」「数字美元」新概念时，不妨先问自己三个最朴素的问题——底层的钱最后流去了哪里，利息归了谁，出了事又由谁兜底？把这三个问题想明白，绝大多数噪音也就自动失效了。",
        ],
      },
    ],
    illustrations: [
      {
        id: "ill-treasury-flow",
        title: "图 1｜海外美元稳定币的「美债利差」资金闭环",
        caption: "商业模式拆解：零息吸收资金 → 配置短期美债 → 利息全额归发行商",
        kind: "flow_treasury",
      },
      {
        id: "ill-rate-bar",
        title: "图 2｜高利率环境下的双向拉扯：宏观利率锚 vs 稳定币规模收缩",
        caption: "外部无风险收益率抬升，推高零息持有的机会成本",
        kind: "bar_capex",
      },
    ],
    factChecks: [
      { fact: "近 60 天主流美元稳定币收缩约 81 亿美元，年内全行业收缩超 200 亿美元", source: "CryptoQuant / KuCoin 公开统计报告" },
      { fact: "美国 10 月核心 PCE 同比 3.3%，三季度 GDP 上修至 4.3%", source: "美国商务部经济分析局 (BEA)" },
      { fact: "Tether 美债储备一度超 1000 亿美元，2024 年自报净利润约 130 亿美元", source: "Tether 公开储备鉴证报告" },
      { fact: "美国 2025 年通过 GENIUS Act 稳定币监管框架，要求 1:1 高流动性资产储备", source: "美国国会公开法案报道" },
      { fact: "境内虚拟货币与稳定币非法金融活动定性引文", source: "2021 十部门通知及 2025/11/28 多部门会议通稿" },
    ],
    disclaimer: "本文仅为海外金融市场与商业模式观察，不构成任何投资建议。境内参与虚拟货币相关交易属于非法金融活动，请远离。",
  },
  {
    id: "draft-2",
    date: "2026-11-28",
    category: "科技与算力 · 产业深度",
    status: "待审核",
    authorAgent: "员工 7 · 深度长文主笔 + 员工 8 · 插图师",
    titleOptions: [
      "SpaceX 把数据中心搬上太空，真正卡住 AI 的已经不是芯片",
      "FCC 批了太空算力牌照：科技巨头为什么开始抢天上的电",
      "从买 GPU 到抢电网：AI 基建下半场正在换战场",
    ],
    selectedTitle: "SpaceX 把数据中心搬上太空，真正卡住 AI 的已经不是芯片",
    digest: "北美地面电网并网排队拉长到 3–5 年，商业航天正试图用轨道太阳能与真空散热，接管下一代算力基建的增量账本。",
    coverPrompt: "近地轨道太阳翼卫星阵列与蓝色地球弧线，科技财经杂志极简风格。",
    sections: [
      {
        heading: "一、一张看似科幻的 FCC 批文，背后是极现实的电表焦虑",
        paragraphs: [
          "本周美国联邦通信委员会（FCC）正式批复了 SpaceX 部署轨道数据中心卫星星座的许可，这是美国监管机构首次为「太空算力基础设施」发放牌照。消息传出来后，社交媒体上很快分成两派：一派欢呼人类进入星际算力时代，另一派觉得这不过是马斯克讲给资本市场的又一个宏大故事。",
          "但如果把情绪放一边，去翻一翻北美几大云厂商过去四个季度的资本开支报表，再对照一下美国主要电网运营商的并网排队清单，你会发现「把机房搬上天」并不是凭空拍脑袋的科幻点子，而是地面基础设施撞上一堵硬墙后的被迫突围。",
          "过去两年，全行业都在抢英伟达的 GPU；可走到 2026 年，真正卡住大厂扩张速度的已经不再是芯片产能，而是两样最传统、最笨重的东西——稳定的电力配额，以及解决巨额发热的冷却资源。",
        ],
      },
      {
        heading: "二、地面智算中心的三笔硬账：电、水与五年排队期",
        paragraphs: [
          "传统互联网时代的数据中心，单机柜功耗普遍只有 5 到 10 千瓦，随便找块工业用地拉条常规工业电就能运转。但大模型推理和万卡训练集群彻底改写了物理规则：新一代液冷 AI 机柜的单柜功耗已经冲破 100 千瓦，一座大型智算中心的耗电量动辄堪比一座中等城市。",
          "电网的建设速度远远追不上芯片的迭代速度。在弗吉尼亚、德克萨斯等北美核心数据中心集群，大型变电站和高压输电线路的审批与并网排队时间已经拉长到 3 到 5 年。你可以今年花几十亿美元买回几万张最新芯片，但如果变电站接不通电，这批昂贵的硅片就只能躺在仓库里折旧。",
          "更隐蔽的账单是散热与供电损耗。在一座典型的大型地面数据中心里，真正用于 GPU 和服务器计算的电力大约只占六成出头，剩下接近三成电力花在空调制冷、液冷循环和冷却塔上，还有约一成损耗在变配电环节。为了给芯片降温，部分大型机房每天要消耗数百万升淡水，已经多次在欧美地方社区引发环评争议与审批阻挠。",
        ],
        illustrationId: "ill-orbital-flow",
      },
      {
        heading: "三、轨道太空算力，究竟想改写哪三项成本",
        paragraphs: [
          "理解了地面机房的痛点，再回头看 SpaceX 的轨道数据中心方案，商业逻辑就立刻清晰了。它瞄准的恰恰是地面数据中心最难压降的三项刚性成本。",
          "第一是能源获取。在特定的近地太阳同步轨道上，卫星几乎可以 24 小时不间断接收高强度太阳辐射，没有云层遮挡，也没有昼夜交替，单位面积太阳能板的发电效率远高于地面光伏电站，更不需要向地方电网排队买电。",
          "第二是散热与土地。太空本身接近绝对零度，卫星可以通过辐射散热板直接把服务器热量排向深空，完全不消耗淡水，也不存在地方土地审批和社区抗议问题。",
          "第三是网络协同。SpaceX 已经建成了全球最大的星链（Starlink）低轨通信网络，如果把边缘推理和遥感数据处理节点直接挂在星链的激光星间链路上，卫星拍到的地球观测数据、跨洋通信流量就不需要全部传回地面再算，可以直接在轨道上完成处理再下发结果。",
        ],
        illustrationId: "ill-security-bar",
      },
      {
        heading: "四、冷静看约束：它短期内能取代地面云机房吗",
        paragraphs: [
          "当然，商业分析最忌讳只算好处、不算硬约束。轨道数据中心眼下至少面临三道非常现实的物理与财务门槛。",
          "第一道门槛是发射与更换成本。哪怕重型可回收火箭把每公斤入轨成本压低一个数量级，把数以万计的高功耗服务器、巨型太阳翼和散热板送上太空，前期一次性资本开支依然极高；而且地面机房坏了一块主板或显卡，运维工程师十分钟就能拔下来换新，卫星上的芯片一旦被宇宙射线打穿，基本只能靠冗余设计硬扛，坏到一定比例就得整星报废。",
          "第二道门槛是抗辐射改造成本。消费级和普通数据中心级 GPU 并不是为强辐射环境设计的，要做宇航级加固和容错架构，单卡算力密度和性价比都会打折扣。第三道门槛是商业闭环速度：对于追求毫秒级低延迟的日常搜索、电商推荐和本地企业服务，地面机房依然具有不可替代的成本和运维优势。",
          "所以更客观的判断是：未来五到十年，太空算力绝不会消灭地面云厂商，它更可能先在「星上遥感实时处理、跨洲低延迟推理、离网极端场景」切出第一块高毛利市场，同时作为商业航天继星链通信之后的第二条现金流曲线。",
        ],
      },
      {
        heading: "五、留给普通观察者的两个长期视角",
        paragraphs: [
          "跳出 SpaceX 这家公司本身，这件事其实给了所有关注科技产业的人两个很实在的观察坐标。",
          "第一，AI 产业的价值重心正在从「纯软件叙事」快速向「硬物理基础设施」外溢。前两年市场只看谁的模型跑分高，接下来两三年，电力设备、变压器、核电/储能、液冷散热、光模块以及商业航天运力，这些看起来不那么性感的硬基建环节，反而掌握着更高的定价权和订单确定性。",
          "第二，看懂科技巨头的宏大计划，不要只听发布会口号，要盯住两个落地数字：一个是重型火箭每公斤入轨成本有没有真正跌破商业盈亏线，另一个是地面电网并网周期和工业电价有没有持续走高。这两个数字的剪刀差，才决定了「天上的机房」到底是一场昂贵的实验，还是一门真正跑得通的新生意。",
        ],
      },
    ],
    illustrations: [
      {
        id: "ill-orbital-flow",
        title: "图 1｜地面智算中心 vs 轨道太空算力：五维硬约束对比",
        caption: "电力、散热、审批、运维与适用场景的底层账本对照",
        kind: "flow_orbital",
      },
      {
        id: "ill-security-bar",
        title: "图 2｜大型传统数据中心典型电力去向拆解",
        caption: "散热与供电损耗合计占到传统机房近四成能耗，成为扩张硬瓶颈",
        kind: "bar_security",
      },
    ],
    factChecks: [
      { fact: "FCC 正式批准 SpaceX 轨道数据中心卫星星座部署许可", source: "FCC 官方公告 / 财新公开报道" },
      { fact: "北美核心数据中心集群电网并网排期已拉长至 3–5 年", source: "北美公开能源与电网研究机构报告" },
      { fact: "传统大型数据中心制冷与供电损耗约占总能耗 35%–40%（PUE 1.3–1.6 对应口径）", source: "Uptime Institute 行业公开统计" },
    ],
    disclaimer: "本文为科技产业与基础设施商业逻辑观察，不构成任何证券或投资建议。",
  },
];

// ── 一图看懂：3 套还原账号历史爆款的精细版式数据结构 ──────────────────────────────────────────

export type InfographicTemplate = "morandi_grid" | "layered_chain" | "mint_table";

export interface MorandiCardItem {
  numeral: string;
  title: string;
  headerColor: string;
  iconKind: "chip" | "factory" | "memory" | "fiber" | "server" | "cooling" | "power" | "cloud" | "brain" | "robot";
  badgeColor: string;
  metricTag: string; // 核心数字/壁垒标签，如 "毛利率 70%+"
  leaders: string; // 代表企业，如 "英伟达 / AMD"
  summary: string;
}

export interface ChainLayer {
  layerName: string;
  subtitle: string;
  accentColor: string;
  bgTint: string;
  nodes: Array<{
    title: string;
    barrier: string;
    margin: string;
    companies: string[];
  }>;
}

export interface MintTableRow {
  entity: string;
  cardVisual: {
    bgFrom: string;
    bgTo: string;
    accent: string;
    label: string;
    tier: string;
  };
  productName: string;
  threshold: string;
  benefits: string;
  fee: string;
}

export interface InfographicPost {
  id: string;
  template: InfographicTemplate;
  templateLabel: string;
  date: string;
  status: "待发布" | "已微调" | "已发布";
  kicker: string;
  creatorName: string;
  creatorHandle: string;
  mainTitle: string;
  subtitleBar: string;
  watermark: string;
  footerSource: string;
  postIntro: string;
  postHashtags: string[];
  // 版式 A：复古十宫格深度图鉴
  cards?: MorandiCardItem[];
  // 版式 B：产业链全景分层图
  layers?: ChainLayer[];
  // 版式 C：清爽薄荷风·多维对比表格图鉴（支持自适应配色）
  tableTheme?: "mint_pink" | "sky_teal" | "gold_ink";
  tableHeaders?: [string, string, string, string, string];
  tableRows?: MintTableRow[];
}

export const MORANDI_PALETTE = [
  "#8B7E8A",
  "#9E887E",
  "#6A9B8E",
  "#729463",
  "#B69A52",
  "#9F6B99",
  "#AD7463",
  "#649A74",
  "#A65F73",
  "#5E83A8",
] as const;

export const INITIAL_INFOGRAPHICS: InfographicPost[] = [
  // 版式 C：清爽薄荷风·多维对比表格图鉴（对标《国内顶级银行卡之借记卡》）
  {
    id: "info-mint-banks",
    template: "mint_table",
    templateLabel: "版式 C · 清爽多维对比表",
    date: "2026-11-28",
    status: "待发布",
    kicker: "一图看懂：",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "国内主流私行借记卡权益对比",
    subtitleBar: "整理 10 家主流银行私人银行级借记卡资产门槛、核心权益与年费政策（以各行最新官方公告为准）",
    watermark: "公众号 · 看得懂的李",
    footerSource: "数据口径：各银行公开私人银行服务手册整理，具体达标规则以当地分行最新政策为准",
    tableTheme: "mint_pink",
    tableHeaders: ["银行", "卡种", "资产门槛", "核心权益", "年费"],
    tableRows: [
      {
        entity: "工商银行",
        cardVisual: { bgFrom: "#1A1A1D", bgTo: "#3B2F2F", accent: "#D4AF37", label: "ICBC 私人银行", tier: "BLACK" },
        productName: "工银私行钻石卡",
        threshold: "日均金融资产 ≥600万元",
        benefits: "全球机场贵宾厅、家族信托、高端医疗绿色通道",
        fee: "通常免年费",
      },
      {
        entity: "建设银行",
        cardVisual: { bgFrom: "#1E293B", bgTo: "#0F172A", accent: "#94A3B8", label: "CCB 私人银行", tier: "DIAMOND" },
        productName: "建行私人银行卡（钻石级）",
        threshold: "日均金融资产 ≥600万元",
        benefits: "全球 CIP 通道、三甲医院绿通、艺术品鉴赏",
        fee: "1800元/年（可减免）",
      },
      {
        entity: "中国银行",
        cardVisual: { bgFrom: "#111827", bgTo: "#3F1D2B", accent: "#E11D48", label: "BOC 私享", tier: "PRIVATE" },
        productName: "中银私享卡",
        threshold: "日均金融资产 ≥800万元",
        benefits: "Priority Pass 无限次贵宾厅、跨境金融绿色通道",
        fee: "3600元/年",
      },
      {
        entity: "农业银行",
        cardVisual: { bgFrom: "#0F172A", bgTo: "#134E4A", accent: "#5EEAD4", label: "ABC 尊然白金", tier: "PLATINUM" },
        productName: "农行尊然白金卡（私行级）",
        threshold: "日均金融资产 ≥1000万元",
        benefits: "特需门诊预约、高端体检、全球机场贵宾厅",
        fee: "2000元/年",
      },
      {
        entity: "招商银行",
        cardVisual: { bgFrom: "#18181B", bgTo: "#27272A", accent: "#F59E0B", label: "CMB 私人银行", tier: "SUNFLOWER" },
        productName: "私人银行卡（钻石级）",
        threshold: "日均金融资产 ≥1000万元",
        benefits: "家族办公室、全球资产配置、专属投顾与礼宾",
        fee: "1000元/年（可减免）",
      },
      {
        entity: "交通银行",
        cardVisual: { bgFrom: "#0C192C", bgTo: "#1E3A5F", accent: "#38BDF8", label: "BOCOM 沃德", tier: "FORTUNE" },
        productName: "沃德财富钻石卡",
        threshold: "日均金融资产 ≥600万元",
        benefits: "私人银行管家服务、高端信用卡权益联动",
        fee: "2000元/年",
      },
      {
        entity: "中信银行",
        cardVisual: { bgFrom: "#1F2937", bgTo: "#374151", accent: "#E5E7EB", label: "CITIC 私行", tier: "DIAMOND" },
        productName: "私人银行钻石卡",
        threshold: "日均金融资产 ≥800万元",
        benefits: "全球机场 CIP 通道、专属理财、健康管理",
        fee: "1500元/年",
      },
      {
        entity: "光大银行",
        cardVisual: { bgFrom: "#1E1B4B", bgTo: "#312E81", accent: "#C084FC", label: "CEB 私人银行", tier: "PRIVATE" },
        productName: "私人银行钻石卡",
        threshold: "日均金融资产 ≥1000万元",
        benefits: "全球紧急救援、高端医疗、机场贵宾厅",
        fee: "免年费（达标客户）",
      },
      {
        entity: "民生银行",
        cardVisual: { bgFrom: "#171717", bgTo: "#2E2E2E", accent: "#FBBF24", label: "CMBC 私行", tier: "DIAMOND" },
        productName: "私人银行钻石卡",
        threshold: "日均金融资产 ≥1000万元",
        benefits: "家族信托、全球资产配置、高端社交活动",
        fee: "2000元/年",
      },
      {
        entity: "平安银行",
        cardVisual: { bgFrom: "#1C1917", bgTo: "#44403C", accent: "#FB923C", label: "PAB 私人银行", tier: "DIAMOND" },
        productName: "私人银行钻石卡",
        threshold: "AUM ≥600万元",
        benefits: "高端体检、全球紧急救援、平安好医生服务",
        fee: "免年费（达标客户）",
      },
    ],
    postIntro: "很多人分不清普通储蓄卡和私人银行借记卡的差别。一图梳理国内 10 家主流银行私行级借记卡的资产门槛、核心权益与年费减免规则，看看不同银行的「隐形服务」到底卷在哪里。",
    postHashtags: ["#一图看懂", "#银行卡权益", "#私人银行", "#财经科普", "#看得懂的李"],
  },

  // 版式 A：复古莫兰迪十宫格深度图鉴（升级版，带核心标签 + 代表公司 + 定制行业图标）
  {
    id: "info-morandi-ai",
    template: "morandi_grid",
    templateLabel: "版式 A · 复古十宫格深度图鉴",
    date: "2026-11-28",
    status: "待发布",
    kicker: "一图看懂",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "全球AI算力产业链十大环节",
    subtitleBar: "从 GPU 芯片、先进封装到光模块与电力配套：看懂谁在 AI 基建里拿到最稳的现金流",
    watermark: "公众号 · 看得懂的李",
    footerSource: "资料整理：公开半导体与云厂商财报口径 · 仅作产业科普，不构成任何投资建议",
    cards: [
      { numeral: "壹", title: "GPU 与 AI 芯片设计", headerColor: MORANDI_PALETTE[0], iconKind: "chip", badgeColor: "#4338CA", metricTag: "毛利率 70%+ · 利润皇冠", leaders: "英伟达 / AMD / 博通", summary: "算力链条里的绝对核心。决定大模型训练与推理效率天花板，软件生态（CUDA）形成极高切换壁垒。" },
      { numeral: "贰", title: "先进晶圆代工封装", headerColor: MORANDI_PALETTE[1], iconKind: "factory", badgeColor: "#991B1B", metricTag: "3nm/2nm + CoWoS 阀门", leaders: "台积电 / 三星 / 中芯", summary: "把芯片图纸变成真实硅片的超级工厂。先进制程与 CoWoS 封装产能直接决定全球算力卡的交付速度。" },
      { numeral: "叁", title: "HBM 高带宽内存", headerColor: MORANDI_PALETTE[2], iconKind: "memory", badgeColor: "#0F766E", metricTag: "产能排至明年 · 强周期", leaders: "SK 海力士 / 三星 / 美光", summary: "模型参数越大越怕「内存墙」。通过 3D 堆叠把数据高速喂给 GPU，直接决定单卡能装多大的模型。" },
      { numeral: "肆", title: "光模块与高速互联", headerColor: MORANDI_PALETTE[3], iconKind: "fiber", badgeColor: "#15803D", metricTag: "800G/1.6T 放量升级", leaders: "中际旭创 / 新易盛 / Coherent", summary: "万卡集群之间的光纤高速公路。把上万张算力卡连成一台超级计算机，中国供应链在此环节占全球核心份额。" },
      { numeral: "伍", title: "AI 服务器整机组装", headerColor: MORANDI_PALETTE[4], iconKind: "server", badgeColor: "#B45309", metricTag: "百亿美元级总装订单", leaders: "工业富联 / 超微 / 浪潮", summary: "把芯片、内存、主板与高压电源集成进机柜的总装龙头，直接承接微软、谷歌、Meta 的巨额资本开支。" },
      { numeral: "陆", title: "液冷与散热系统", headerColor: MORANDI_PALETTE[5], iconKind: "cooling", badgeColor: "#7E22CE", metricTag: "单柜功耗破 100kW 刚需", leaders: "维谛 / 英维克 / 曙光数创", summary: "传统风冷已压不住高密算力发热。冷板式与浸没式液冷成为新建智算中心标配，直接决定机房 PUE 能耗账单。" },
      { numeral: "柒", title: "电力设备与稳定能源", headerColor: MORANDI_PALETTE[6], iconKind: "power", badgeColor: "#C2410C", metricTag: "北美电网排队 3–5 年", leaders: "GE Vernova / 伊顿 / 思源", summary: "「AI 的尽头是电力」。高压变压器、燃气轮机、核电与储能配套成为北美最紧缺资源，排队甚至比等芯片还久。" },
      { numeral: "捌", title: "云厂商与智算中心", headerColor: MORANDI_PALETTE[7], iconKind: "cloud", badgeColor: "#047857", metricTag: "年资本开支超千亿美元", leaders: "微软 Azure / AWS / 阿里云", summary: "全球最大的算力包租公。每年砸下巨额资本开支建万卡集群，再通过 API 和云主机按小时租给企业与开发者。" },
      { numeral: "玖", title: "基础大模型层", headerColor: MORANDI_PALETTE[8], iconKind: "brain", badgeColor: "#BE123C", metricTag: "从比跑分转向比 ROI", leaders: "OpenAI / Anthropic / DeepSeek", summary: "处于聚光灯中央的大脑制造商。核心竞争从单纯拼参数转向推理成本、长上下文与企业级可靠交付。" },
      { numeral: "拾", title: "行业应用与物理 AI", headerColor: MORANDI_PALETTE[9], iconKind: "robot", badgeColor: "#1D4ED8", metricTag: "决定全链条能否赚回本", leaders: "Cursor / 特斯拉 / 宇树", summary: "整条算力链条的商业终点站。覆盖编程智能体、企业工作流、自动驾驶与工业机器人，正在接受真实付费检验。" },
    ],
    postIntro: "很多人谈起 AI 只盯着大模型谁更聪明，但真正先赚到确定性现金流的，往往是藏在背后的「卖铲子」产业链。从芯片、光模块到电力和液冷，一图理清全球 AI 算力十大核心环节的商业分工与代表玩家。",
    postHashtags: ["#一图看懂", "#AI算力产业链", "#芯片与算力", "#商业逻辑", "#看得懂的李"],
  },

  // 版式 B：产业链全景分层图（对标《中国 AI 产业链全景图》《英伟达业务全景图》）
  {
    id: "info-chain-physical-ai",
    template: "layered_chain",
    templateLabel: "版式 B · 产业链全景分层图",
    date: "2026-11-28",
    status: "待发布",
    kicker: "一图看懂",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "中国「物理 AI」与具身智能产业链全景图",
    subtitleBar: "从核心零部件、感知决策系统到整机制造与工厂场景：拆解制造业大国的新护城河",
    watermark: "公众号 · 看得懂的李",
    footerSource: "资料整理：公开产业白皮书与上市公司主营业务梳理 · 仅作行业研究参考",
    layers: [
      {
        layerName: "上游 · 核心硬件与动力执行层",
        subtitle: "决定机器人精度、寿命与单机降本速度（占整机 BOM 成本超 60%）",
        accentColor: "#1D4ED8",
        bgTint: "#EFF6FF",
        nodes: [
          { title: "精密减速器", barrier: "谐波/RV/行星丝杠，决定关节定位精度", margin: "高壁垒 · 毛利 35%–45%", companies: ["绿的谐波", "双环传动", "中大力德"] },
          { title: "伺服电机与空心杯", barrier: "灵巧手与关节驱动核心，追求高扭矩密度", margin: "中高端国产替代加速", companies: ["汇川技术", "鸣志电器", "雷赛智能"] },
          { title: "力矩与视觉传感器", barrier: "六维力传感器 + 3D 视觉，赋予机器触觉", margin: "高弹性 · 单机用量大", companies: ["柯力传感", "奥比中光", "速腾聚创"] },
        ],
      },
      {
        layerName: "中游 · 具身大模型与运动控制层",
        subtitle: "让机器人从「按固定代码重复」升级为「看懂环境自主干活」",
        accentColor: "#0F766E",
        bgTint: "#F0FDFA",
        nodes: [
          { title: "多模态具身大脑", barrier: "视觉-语言-动作 (VLA) 端到端模型", margin: "数据闭环决定代差", companies: ["华为盘古", "千问", "DeepSeek生态"] },
          { title: "仿真训练与合成数据", barrier: "物理引擎虚拟试错，降低真机训练成本", margin: "算力与算法双重门槛", companies: ["NVIDIA Isaac", "宇树仿真", "智元平台"] },
        ],
      },
      {
        layerName: "下游 · 整机制造与系统集成层",
        subtitle: "供应链整合能力 + 规模化量产降本的正面战场",
        accentColor: "#B45309",
        bgTint: "#FFFBEB",
        nodes: [
          { title: "人形与四足机器人整机", barrier: "将单台成本从百万级压向十万级商用线", margin: "拼量产与供应链整合", companies: ["宇树科技", "优必选", "智元机器人", "众擎"] },
          { title: "工业机械臂与产线集成", barrier: "已跑通汽车、3C 电子与新能源产线 ROI", margin: "现金流最稳 · 持续放量", companies: ["埃斯顿", "汇川工业", "新松", "库卡(美的)"] },
        ],
      },
      {
        layerName: "终端 · 真实场景与产线数据飞轮",
        subtitle: "中国制造业最大护城河：海量真实工厂工位持续反哺模型迭代",
        accentColor: "#9D174D",
        bgTint: "#FDF2F8",
        nodes: [
          { title: "汽车与 3C 装配产线", barrier: "标准化程度高，率先规模上岗搬运与质检", margin: "头部车企率先买单", companies: ["比亚迪工厂", "蔚来/极氪", "富士康"] },
          { title: "智慧物流与特种巡检", barrier: "仓储分拣、电力/矿山高危巡检刚需替代", margin: "回本周期 1.5–2.5 年", companies: ["京东物流", "顺丰", "国家电网"] },
        ],
      },
    ],
    postIntro: "软件大模型的下半场卷向「物理 AI」。相比纯数字世界，中国庞大的工厂网络和完整机电供应链，正在把具身智能从实验室演示推向产线规模落地。一图拆清上游核心部件、中游大脑到下游整机与场景的完整版图。",
    postHashtags: ["#一图看懂", "#物理AI", "#具身智能", "#机器人产业链", "#看得懂的李"],
  },
];

// ── 本地持久化工具（SSR 安全，不依赖 window 全局类型） ─────────────────────────────────────────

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
