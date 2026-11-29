// 财经科技与商业逻辑分类体系：类别、标签词表、机构/公司名录，以及防张冠李戴身份词典。
// 类别 key 会出现在网址里（/all?category=…），上线后不要再改；标签和名录可随时增减。

export const CATEGORIES = [
  { key: "macro", tagColor: "indigo", label: "宏观", feedLabel: "全球宏观", section: "宏观与货币", guide: "央行利率决议、通胀与就业数据、国债与汇率变动、关税贸易政策、海外金融基础设施与支付清算变化。只收客观事实与政策本身，不收喊单或短线行情预测。" },
  { key: "tech-ai", tagColor: "turquoise", label: "科技", feedLabel: "科技与算力", section: "科技与产业", guide: "AI 大模型、芯片与算力基建、商业航天、量子计算、机器人与能源等前沿技术的实质发布、开源、量产或商业落地进展。" },
  { key: "industry", tagColor: "orange", label: "商业", feedLabel: "公司与商业", section: "公司与商业格局", guide: "头部公司财报与资产负债表变化、重大融资并购、高层人事、商业模式转向、反垄断与合规监管进展。" },
  { key: "web3", tagColor: "purple", label: "数字金融", feedLabel: "数字金融与Web3", section: "数字金融与合规", guide: "稳定币、RWA、跨境支付基础设施、全球监管政策、传统金融机构与链上生态融合的行业深度洞察。严格过滤短线币价播报、合约爆仓与土狗喊单。" },
  { key: "security", tagColor: "violet", label: "安全", feedLabel: "数字安全", section: "安全与风险警示", guide: "重大网络安全事故、账号盗取与社会工程学攻击路径、数据泄露、新型骗局机制拆解与资产防护方法。只讲技术与机制，不点名未经司法定性的个人或企业。" },
  { key: "visual", tagColor: "green", label: "图谱", section: "数据与图谱", guide: "适合沉淀为「一图看懂」的产业链全景、公司版图对比、核心数据榜单、商业模式图解与可复用方法论。", commentary: true },
  { key: "opinion", tagColor: "purple", label: "洞察", section: "深度与观点", guide: "具备明确新事实、反常识视角或商业逻辑拆解的深度分析、人物访谈与行业复盘。空泛鸡汤和情绪化预测不入此列。", commentary: true },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/** 报头重点事件计数：宏观与商业领域的重大政策/财报/发布。 */
export const RELEASE: { category: string; tag: string; unit: string } | null = { category: "macro", tag: "宏观政策", unit: "项重要宏观动态" };

/** 周报月报总述免核对的行业通用词（小写）。 */
export const PLAIN_TERMS: readonly string[] = ["ai", "gdp", "cpi", "pce", "etf", "ipo", "roe", "gpu", "api", "ceo", "cfo", "fed", "sec", "bis", "imf"];

/** 内容类型枚举（与 prompts/content-understanding.md 及 selection-score.md 同步）。 */
export const ITEM_TYPES = [
  "macro_policy",
  "tech_launch",
  "business_event",
  "security_incident",
  "data_report",
  "opinion_analysis",
  "explainer_guide",
] as const;

// ── 标签词表 ────────────────────────────────────────────────────────────────────────────

/** 每篇资料的第一个标签必须是这些“分类标签”之一。 */
export const CATEGORY_TAGS = [
  "宏观政策",
  "科技发布",
  "商业动态",
  "财报数据",
  "安全事件",
  "监管合规",
  "产业链图谱",
  "深度拆解",
  "防坑指南",
  "行业趋势",
  "其他",
] as const;

/** 可选的主题标签。 */
export const TOPIC_TAGS = [
  "利率与美债",
  "美元与支付",
  "算力与芯片",
  "AI大模型",
  "商业航天",
  "量子计算",
  "具身智能",
  "跨境与供应链",
  "海外金融基建",
  "账号与钱包安全",
  "反诈与风控",
  "开源生态",
] as const;

/** 可选的实体标签（重点机构、央行与科技巨头）。 */
export const ENTITY_TAGS = [
  "美联储",
  "OpenAI",
  "NVIDIA",
  "Google",
  "Microsoft",
  "Apple",
  "Tesla",
  "SpaceX",
  "Anthropic",
  "DeepSeek",
  "华为",
  "阿里",
  "腾讯",
  "BlackRock",
  "Tether",
] as const;

/** 近义词归一化映射。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  "政策/监管": "监管合规",
  政策: "宏观政策",
  监管: "监管合规",
  法规: "监管合规",
  加息: "利率与美债",
  降息: "利率与美债",
  美债: "利率与美债",
  通胀: "利率与美债",
  财报: "财报数据",
  营收: "财报数据",
  融资: "商业动态",
  并购: "商业动态",
  收购: "商业动态",
  行业动态: "商业动态",
  公司动态: "商业动态",
  模型发布: "科技发布",
  产品更新: "科技发布",
  安全: "安全事件",
  黑客: "安全事件",
  漏洞: "安全事件",
  防骗: "防坑指南",
  反诈: "反诈与风控",
  教程: "防坑指南",
  科普: "深度拆解",
  观点: "深度拆解",
  大佬观点: "深度拆解",
  现象: "行业趋势",
  趋势: "行业趋势",
  一图看懂: "产业链图谱",
  图谱: "产业链图谱",
  芯片: "算力与芯片",
  算力: "算力与芯片",
  机器人: "具身智能",
  稳定币: "海外金融基建",
};

/** 网页前端展示的标签名。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "利率与美债": "利率美债",
  "美元与支付": "美元支付",
  "算力与芯片": "算力芯片",
  "跨境与供应链": "供应链",
  "海外金融基建": "金融基建",
  "账号与钱包安全": "账号安全",
  "反诈与风控": "反诈风控",
};

// ── 重点机构与公司名录 ───────────────────────────────────────────────────────────────────

export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  fed: { name: "美联储", displayTag: "美联储", aliases: ["美联储", "Federal Reserve", "Fed", "FOMC"], orgNames: ["Federal Reserve", "美联储"] },
  imf: { name: "国际货币基金组织 IMF", displayTag: null, aliases: ["IMF", "国际货币基金组织"], orgNames: ["IMF", "International Monetary Fund"] },
  bis: { name: "国际清算银行 BIS", displayTag: null, aliases: ["BIS", "国际清算银行"], orgNames: ["BIS", "Bank for International Settlements"] },
  nvidia: { name: "NVIDIA 英伟达", displayTag: "NVIDIA", aliases: ["NVIDIA", "英伟达"], orgNames: ["NVIDIA", "英伟达"] },
  openai: { name: "OpenAI", displayTag: "OpenAI", aliases: ["OpenAI", "ChatGPT", "Sora"], orgNames: ["OpenAI"] },
  google: { name: "Google / DeepMind", displayTag: "Google", aliases: ["Google", "Alphabet", "DeepMind", "Gemini", "谷歌"], orgNames: ["Google", "Alphabet", "Google DeepMind", "谷歌"] },
  microsoft: { name: "Microsoft 微软", displayTag: "Microsoft", aliases: ["Microsoft", "微软", "Azure", "Copilot"], orgNames: ["Microsoft", "微软"] },
  apple: { name: "Apple 苹果", displayTag: "Apple", aliases: ["Apple", "苹果"], orgNames: ["Apple", "苹果"] },
  anthropic: { name: "Anthropic", displayTag: "Anthropic", aliases: ["Anthropic", "Claude"], orgNames: ["Anthropic"] },
  deepseek: { name: "DeepSeek", displayTag: "DeepSeek", aliases: ["DeepSeek", "深度求索"], orgNames: ["DeepSeek", "深度求索"] },
  tesla: { name: "Tesla 特斯拉", displayTag: "Tesla", aliases: ["Tesla", "特斯拉"], orgNames: ["Tesla", "特斯拉"] },
  spacex: { name: "SpaceX", displayTag: "SpaceX", aliases: ["SpaceX", "Starlink", "星链"], orgNames: ["SpaceX"] },
  blackrock: { name: "BlackRock 贝莱德", displayTag: "BlackRock", aliases: ["BlackRock", "贝莱德"], orgNames: ["BlackRock", "贝莱德"] },
  tether: { name: "Tether", displayTag: "Tether", aliases: ["Tether", "USDT"], orgNames: ["Tether"] },
  huawei: { name: "华为", displayTag: "华为", aliases: ["华为", "Huawei", "昇腾", "鸿蒙"], orgNames: ["华为", "Huawei"] },
  alibaba: { name: "阿里巴巴", displayTag: "阿里", aliases: ["阿里", "阿里巴巴", "Alibaba", "阿里云", "千问", "Qwen"], orgNames: ["阿里巴巴", "阿里云", "Alibaba"] },
  tencent: { name: "腾讯", displayTag: "腾讯", aliases: ["腾讯", "Tencent", "微信"], orgNames: ["腾讯", "Tencent"] },
  cloudflare: { name: "Cloudflare", displayTag: null, aliases: ["Cloudflare"], orgNames: ["Cloudflare"] },
};

/** 身份词典：防止摘要/标题张冠李戴。 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "fed", name: "美联储", patterns: [/federal\s+reserve|\bfomc\b|美联储/i] },
  { id: "nvidia", name: "NVIDIA", patterns: [/nvidia|英伟达|\bcuda\b|\bblackwell\b/i] },
  { id: "openai", name: "OpenAI", patterns: [/openai|chatgpt|\bgpt-?[o\d]|\bsora\b/i] },
  { id: "google", name: "Google", patterns: [/google|alphabet|deepmind|\bgemini\b|谷歌/i] },
  { id: "microsoft", name: "Microsoft", patterns: [/microsoft|微软|\bazure\b|copilot/i] },
  { id: "apple", name: "Apple", patterns: [/\bapple\b|苹果|\biphone\b/i] },
  { id: "anthropic", name: "Anthropic", patterns: [/anthropic|\bclaude\b/i] },
  { id: "deepseek", name: "DeepSeek", patterns: [/deepseek|深度求索/i] },
  { id: "tesla", name: "Tesla", patterns: [/tesla|特斯拉/i] },
  { id: "spacex", name: "SpaceX", patterns: [/spacex|starlink|星链/i] },
  { id: "blackrock", name: "BlackRock", patterns: [/blackrock|贝莱德/i] },
  { id: "tether", name: "Tether", patterns: [/\btether\b|\busdt\b/i] },
  { id: "huawei", name: "华为", patterns: [/华为|huawei|昇腾|鸿蒙/i] },
  { id: "alibaba", name: "阿里巴巴", patterns: [/阿里|alibaba|\bqwen\b|千问/i] },
  { id: "tencent", name: "腾讯", patterns: [/腾讯|tencent|微信/i] },
  { id: "cloudflare", name: "Cloudflare", patterns: [/cloudflare/i] },
];

/** 官方域名归属映射。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "fed", domains: ["federalreserve.gov"] },
  { entityId: "imf", domains: ["imf.org"] },
  { entityId: "bis", domains: ["bis.org"] },
  { entityId: "nvidia", domains: ["nvidia.com"] },
  { entityId: "openai", domains: ["openai.com"] },
  { entityId: "google", domains: ["deepmind.google", "blog.google", "ai.google"] },
  { entityId: "microsoft", domains: ["microsoft.com"] },
  { entityId: "cloudflare", domains: ["cloudflare.com"] },
];

export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [];
