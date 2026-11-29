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
    currentTask: "按 3 套历史高转发爆款版式（深海蓝金字塔 / 复古棉纸十宫格 / 黑顶高对比大表）+ 真实官方 Logo 制作 3:4 海报",
    lastOutputTitle: "一图看懂 · 3 套真 Logo 爆款版式（已去除 AI 味）",
    lastOutputLink: "/infographics",
    capabilities: ["深海蓝四层金字塔", "复古棉纸十宫格", "黑顶高对比大表", "真实官方 Logo 自动装配", "2x 高清 PNG 导出"],
    prompt: "你是「看得懂的李」一图看懂首席视觉设计师，严格复刻账号历史最高转发 3 大王牌版式：① 深海蓝四层金字塔（31转发《全球十大顶级资管》基因）、② 复古棉纸壹–拾莫兰迪十宫格（26转发《中国十大顶级财团》基因）、③ 黑顶高对比多维分组大表（12转发《全网最全 U 卡对比图》基因）。核心铁律：每一栏必须输出真实企业/机构官方域名 domain 以便自动装配真实官方彩色 Logo（严禁使用低幼 Emoji 凑数）；所有数据必须讲人话并带硬核量化指标；严格校对中英文拼写零错字；严格遵守公众号合规红线，禁投资引导与 AI 腔夸张词。",
    pixel: { hair: "#9D174D", skin: "#F7C9A6", shirt: "#059669", accent: "#6EE7B7", headphones: true, bubble: "配真Logo中…" },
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

// ── 一图看懂：3 套 1:1 复刻账号历史高转发原图的真 Logo 海报版式 ──────────────────────────────────

export type InfographicTemplate = "navy_pyramid" | "morandi_grid" | "black_table" | "layered_chain" | "mint_table";

export interface PyramidItem {
  rank: number; // 1..10 (Tier1: 1, Tier2: 2-3, Tier3: 4-6, Tier4: 7-10)
  name: string;
  enName?: string;
  region: string; // 如 "美国 · 芯片" / "中国台湾 · 代工"
  metric: string; // 如 "GPU 市占率 80%+" / "AUM $10.5万亿"
  tag: string; // 12字内核心定位
  domain?: string; // 官方域名用于自动拉取真实彩色 Logo
  imageUrl?: string; // 用户自定义图片或本地上传 DataURL
}

export interface PyramidCallout {
  side: "left" | "right" | "bottom";
  tier: 1 | 2 | 3 | 4;
  heading: string;
  body: string;
  domain?: string;
}

export interface MorandiCardItem {
  numeral: string;
  title: string;
  headerColor: string;
  iconKind: "chip" | "factory" | "memory" | "fiber" | "server" | "cooling" | "power" | "cloud" | "brain" | "robot";
  badgeColor: string;
  metricTag: string;
  leaders: string;
  summary: string;
  domain?: string; // 官方域名用于自动拉取真实彩色 Logo
  imageUrl?: string; // 用户自定义产品图/人物照/Logo URL
}

export interface BlackTableRow {
  entity: string;
  domain?: string;
  imageUrl?: string;
  mechanism: string;
  threshold: string;
  speed: string;
  fee: string;
  status: "check" | "cross" | "warn";
  statusNote: string;
}

export interface BlackTableGroup {
  groupName: string; // 左侧纯黑竖向分类脊名（3-6字）
  rows: BlackTableRow[];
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
  domain?: string;
  imageUrl?: string;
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
  // 样式 ①：深海蓝四层金字塔 + 两侧白卡注解（对标 31 转发《全球十大顶级资管》）
  pyramidItems?: PyramidItem[];
  pyramidCallouts?: PyramidCallout[];
  // 样式 ②：复古棉纸「壹–拾」莫兰迪十宫格（对标 26 转发《中国十大顶级财团》）
  cards?: MorandiCardItem[];
  // 样式 ③：黑顶高对比多维分组大表（对标 12 转发《全网最全 U 卡对比图》）
  blackTableHeaders?: [string, string, string, string, string, string];
  blackTableGroups?: BlackTableGroup[];
  blackTableTakeaway?: string;
  // 兼容旧缓存结构
  layers?: ChainLayer[];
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
  // 样式 ①：深海蓝四层金字塔 + 两侧白卡注解（1:1 复刻 31 转发《全球十大顶级资管》）
  {
    id: "info-navy-ai-compute",
    template: "navy_pyramid",
    templateLabel: "样式 ① · 深海蓝四层金字塔",
    date: "2026-11-29",
    status: "待发布",
    kicker: "一图看懂",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "全球十大 AI 算力巨头",
    subtitleBar: "从底层光刻机、先进制程代工到超大规模云厂与核电供给的四层权力金字塔",
    watermark: "公众号 · Web3.Chas00",
    footerSource: "资料口径：公开财报与行业研究整理 · 仅作产业科普，不构成任何投资建议",
    pyramidItems: [
      { rank: 1, name: "NVIDIA 英伟达", enName: "NVIDIA", region: "美国 · 算力芯片霸主", metric: "数据中心毛利 73%+", tag: "GPU 市占超 8 成 + CUDA 生态", domain: "nvidia.com" },
      { rank: 2, name: "TSMC 台积电", enName: "TSMC", region: "中国台湾 · 先进代工", metric: "3nm/2nm 独家底座", tag: "全球顶尖芯片总代工厂", domain: "tsmc.com" },
      { rank: 3, name: "Microsoft 微软", enName: "Microsoft", region: "美国 · 云与 AI 入口", metric: "年资本开支领跑", tag: "Azure 算力与企业软件双轮", domain: "microsoft.com" },
      { rank: 4, name: "SK Hynix", enName: "SK Hynix", region: "韩国 · 高带宽内存", metric: "HBM3E 核心主供", tag: "解决芯片内存墙咽喉", domain: "skhynix.com" },
      { rank: 5, name: "ASML 阿斯麦", enName: "ASML", region: "荷兰 · 光刻设备", metric: "EUV 全球唯一垄断", tag: "先进制程源头设备商", domain: "asml.com" },
      { rank: 6, name: "Broadcom 博通", enName: "Broadcom", region: "美国 · 定制 ASIC", metric: "云厂自研芯片推手", tag: "高速交换与定制芯片双王", domain: "broadcom.com" },
      { rank: 7, name: "AWS", enName: "AWS", region: "公有云龙头", metric: "自研 Trainium", tag: "全球最大云算力底座", domain: "aws.amazon.com" },
      { rank: 8, name: "Google Cloud", enName: "Google", region: "TPU 全栈生态", metric: "自研芯片 + 模型", tag: "软硬协同压低推理成本", domain: "google.com" },
      { rank: 9, name: "Vertiv 维谛", enName: "Vertiv", region: "液冷与电源", metric: "单柜功耗破百千瓦", tag: "智算中心散热核心卖水人", domain: "vertiv.com" },
      { rank: 10, name: "Constellation", enName: "Constellation", region: "核电基础设施", metric: "20 年长约锁供电", tag: "北美 AI 数据中心电力底座", domain: "constellationenergy.com" },
    ],
    pyramidCallouts: [
      { side: "left", tier: 1, heading: "为什么排第 1？", body: "卖芯片更卖 18 年沉淀的 CUDA 软件生态，让开发者极难迁移，收割全行业算力税。" },
      { side: "right", tier: 1, heading: "核心商业账本", body: "数据中心营收占比近九成，全球四大云巨头贡献过半采购订单，现金流壁垒极深。" },
      { side: "left", tier: 2, heading: "晶圆咽喉", body: "不管谁的模型赢，顶尖算力芯片几乎都要找台积电流片与先进封装。" },
      { side: "right", tier: 2, heading: "资本开支军备赛", body: "头部云巨头单年砸下数百亿美元买算力，抢占企业级 AI 基础设施入口。" },
      { side: "left", tier: 3, heading: "产能天花板", body: "HBM 堆叠内存与 EUV 光刻机决定全球每年能造出多少张算力卡。" },
      { side: "right", tier: 3, heading: "定制芯片潮", body: "云厂商联合博通自研 ASIC，试图在推理端降低对单一 GPU 的依赖。" },
      { side: "bottom", tier: 4, heading: "算力的尽头是电力与散热", body: "北美电网排队动辄数年，科技巨头直接签 20 年核电长约；液冷设备成为新建机房标配。" },
      { side: "bottom", tier: 4, heading: "商业逻辑结论", body: "越靠近金字塔顶端，竞争者越少、定价权越硬；下游应用混战时，上游卖水人先锁定利润。" },
    ],
    postIntro: "谈起 AI 大家总盯着哪家模型跑分高，但拆开全球算力产业链的四层权力金字塔就会发现：越往上走壁垒越硬，从光刻机、先进代工到 HBM 与液冷核电，这 10 家巨头才是真正握住全球 AI 基础设施命脉的卖水人。",
    postHashtags: ["#一图看懂", "#全球AI算力", "#算力产业链", "#商业逻辑", "#看得懂的李"],
  },

  // 样式 ②：复古棉纸「壹–拾」莫兰迪十宫格（1:1 复刻 26 转发《中国十大顶级财团》）
  {
    id: "info-morandi-giants",
    template: "morandi_grid",
    templateLabel: "样式 ② · 复古棉纸莫兰迪十宫格",
    date: "2026-11-29",
    status: "待发布",
    kicker: "一图看懂",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "全球十大商业与金融巨头",
    subtitleBar: "从万亿资管、全球支付清算到芯片与科技入口：十张真实官方 Logo 卡片看懂谁在掌握全球资金与算力命脉",
    watermark: "公众号 · Web3.Chas00",
    footerSource: "资料整理：公开上市公司财报与权威机构年报 · 仅作知识科普，不构成任何投资建议",
    cards: [
      { numeral: "壹", title: "BlackRock 贝莱德", domain: "blackrock.com", headerColor: MORANDI_PALETTE[0], iconKind: "cloud", badgeColor: "#8B7E8A", metricTag: "资管规模超 $10 万亿", leaders: "iShares ETF / 阿拉丁系统", summary: "全球最大资管“隐形房东”。靠低费率 ETF 与阿拉丁风控系统，把全球养老金与主权基金装进自家平台。" },
      { numeral: "贰", title: "NVIDIA 英伟达", domain: "nvidia.com", headerColor: MORANDI_PALETTE[1], iconKind: "chip", badgeColor: "#9E887E", metricTag: "算力芯片毛利 73%+", leaders: "Blackwell / CUDA 生态", summary: "AI 时代的超级“卖铲人”。靠硬件迭代加软件生态锁死全行业开发者，把单卡生意升级成整座 AI 工厂。" },
      { numeral: "叁", title: "TSMC 台积电", domain: "tsmc.com", headerColor: MORANDI_PALETTE[2], iconKind: "factory", badgeColor: "#6A9B8E", metricTag: "先进制程全球主导", leaders: "3nm / CoWoS 封装", summary: "全球顶尖芯片的“总制造厂”。苹果、英伟达、高通都得排着队抢它的先进制程与封装产能。" },
      { numeral: "肆", title: "J.P. Morgan 摩根大通", domain: "jpmorganchase.com", headerColor: MORANDI_PALETTE[3], iconKind: "server", badgeColor: "#729463", metricTag: "美国第一大商业银行", leaders: "投行 / 零售 / JPM Coin", summary: "华尔街最稳的全能金融航母。手握数万亿美元存款与全球企业清算网络，还在推进银行机构私链结算。" },
      { numeral: "伍", title: "Visa 国际清算网", domain: "visa.com", headerColor: MORANDI_PALETTE[4], iconKind: "fiber", badgeColor: "#B69A52", metricTag: "净利率常年超 50%", leaders: "全球刷卡过路费生意", summary: "不自己放贷、不扛坏账风险，只负责在银行与商户间架高速清算管网，每刷一笔卡稳稳收过路费。" },
      { numeral: "陆", title: "Apple 苹果", domain: "apple.com", headerColor: MORANDI_PALETTE[5], iconKind: "robot", badgeColor: "#9F6B99", metricTag: "22 亿+ 活跃终端", leaders: "iPhone + 高毛利服务", summary: "消费电子与现金流教科书。靠硬件建立全球高端入口，再用应用商店、云与支付服务源源不断收复购。" },
      { numeral: "柒", title: "Microsoft 微软", domain: "microsoft.com", headerColor: MORANDI_PALETTE[6], iconKind: "cloud", badgeColor: "#AD7463", metricTag: "企业软件与云双垄断", leaders: "Azure / Office 365", summary: "全球白领桌面与企业云的“水电煤”。把 AI 能力直接塞进数亿企业付费账号里，商业变现路径最清晰。" },
      { numeral: "捌", title: "招商局集团", domain: "cmbchina.com", headerColor: MORANDI_PALETTE[7], iconKind: "power", badgeColor: "#649A74", metricTag: "百年实体+金融双轮", leaders: "招商银行 / 港口物流", summary: "横跨百年历史的“全能财团”。既管着国内顶级零售银行，又掌控全球重要港口、航运与高速公路网络。" },
      { numeral: "玖", title: "中国平安", domain: "pingan.com", headerColor: MORANDI_PALETTE[8], iconKind: "cooling", badgeColor: "#A65F73", metricTag: "综合金融 + 医疗生态", leaders: "寿险 / 平安银行 / 好医生", summary: "国内罕见的综合金融与医疗健康大平台，用海量个人客户数据打通保险、银行与医疗服务闭环。" },
      { numeral: "拾", title: "OpenAI", domain: "openai.com", headerColor: MORANDI_PALETTE[9], iconKind: "brain", badgeColor: "#5E83A8", metricTag: "生成式 AI 超级入口", leaders: "ChatGPT / 企业 API", summary: "用一款对话产品点燃全球 AI 浪潮。目前正处在从研究实验室向全球级消费与企业计算平台转型的关键战。" },
    ],
    postIntro: "看懂商业世界最好的方式，不是每天追杂乱消息，而是先把真正掌握全球资金、算力、清算和入口的顶级巨头装进脑子里。10 张真实官方 Logo 卡片，用大白话一次讲清它们的赚钱逻辑。",
    postHashtags: ["#一图看懂", "#商业巨头", "#金融逻辑", "#商业认知", "#看得懂的李"],
  },

  // 样式 ③：黑顶高对比多维分组大表（1:1 复刻 12 转发《全网最全 U 卡对比图》）
  {
    id: "info-black-payment-table",
    template: "black_table",
    templateLabel: "样式 ③ · 黑顶高对比多维大表",
    date: "2026-11-29",
    status: "待发布",
    kicker: "一图看懂",
    creatorName: "看得懂的李",
    creatorHandle: "@Web3.Chas00",
    mainTitle: "全球跨境支付与合规稳定币对比表",
    subtitleBar: "剥离投机噪音，用传统金融账本视角横向对比 9 种主流跨境清算与代币化通道",
    watermark: "公众号 · Web3.Chas00",
    footerSource: "资料整理：BIS 与公开机构白皮书 · 仅作行业科普研究，严禁参与任何非法换汇",
    blackTableHeaders: ["方案 / 机构", "底层机制", "准入门槛", "清算速度", "综合成本", "合规评价"],
    blackTableGroups: [
      {
        groupName: "传统跨境清算",
        rows: [
          { entity: "SWIFT 电汇", domain: "swift.com", mechanism: "全球银行代理行网络", threshold: "银行开户 + 合规审核", speed: "1–3 工作日", fee: "$15–$45/笔", status: "check", statusNote: "最主流" },
          { entity: "Visa 国际卡网", domain: "visa.com", mechanism: "持牌发卡与卡组织清算", threshold: "银行发卡实名审核", speed: "秒授权/T+2", fee: "1.5%–3.0%", status: "check", statusNote: "消费强" },
          { entity: "Wise 跨境账户", domain: "wise.com", mechanism: "多国本地资金池对冲", threshold: "实名 KYC 验证", speed: "几分钟–1天", fee: "0.4%–1.2%", status: "check", statusNote: "透明低费" },
        ],
      },
      {
        groupName: "合规美元稳定币",
        rows: [
          { entity: "Circle (USDC)", domain: "circle.com", mechanism: "100% 现金 + 短期美债", threshold: "欧美多地持牌监管", speed: "7×24h 秒级", fee: "<$0.05 (L2)", status: "check", statusNote: "审计透明" },
          { entity: "PayPal (PYUSD)", domain: "paypal.com", mechanism: "支付巨头生态稳定币", threshold: "PayPal 账户实名", speed: "生态内即时", fee: "生态内免佣", status: "check", statusNote: "商户切入" },
          { entity: "Tether (USDT)", domain: "tether.to", mechanism: "美债为主 + 多元储备", threshold: "离岸合规发行架构", speed: "7×24h 秒级", fee: "$0.1–$1", status: "warn", statusNote: "体量最大" },
        ],
      },
      {
        groupName: "机构代币化方案",
        rows: [
          { entity: "JPM Coin", domain: "jpmorganchase.com", mechanism: "摩根大通机构专属私链", threshold: "大型跨国企业客户", speed: "7×24h 实时", fee: "机构协议费", status: "check", statusNote: "银行级" },
          { entity: "贝莱德 BUIDL", domain: "blackrock.com", mechanism: "代币化短期美债基金", threshold: "合格机构投资者", speed: "链上即时赎回", fee: "0.2%–0.5%", status: "check", statusNote: "生息底仓" },
          { entity: "非法地下换汇", mechanism: "无监管个人场外对敲", threshold: "无合规保障（极高危）", speed: "极不确定", fee: "隐性高点差", status: "cross", statusNote: "极易冻卡" },
        ],
      },
    ],
    blackTableTakeaway: "传统 SWIFT 胜在银行主权信用但周末停摆且费率高；合规稳定币与银行代币化本质是「全天候可编程美元清算层」，正被传统金融巨头加速吸收进主流基础设施。普通人务必远离一切地下场外换汇通道。",
    postIntro: "跨境资金到底是怎么在全球流转的？一图横向对比传统银行 SWIFT、卡组织、合规美元稳定币与摩根大通/贝莱德机构代币化方案的底层机制、速度、成本与合规边界，收藏这张表就够了。",
    postHashtags: ["#一图看懂", "#跨境支付", "#金融基础设施", "#合规科普", "#看得懂的李"],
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
