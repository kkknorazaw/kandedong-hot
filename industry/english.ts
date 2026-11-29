// 英文版用的行业词：类别、标签、主题和机构的英文名，与 taxonomy.ts、topics.json 同步。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  macro: { label: "Macro", feedLabel: "Global Macro", section: "Macro & monetary policy" },
  "tech-ai": { label: "Tech", feedLabel: "Tech & Compute", section: "Tech & industry" },
  industry: { label: "Business", feedLabel: "Business & Companies", section: "Companies & business" },
  web3: { label: "Digital Finance", feedLabel: "Digital Finance & Web3", section: "Digital finance & compliance" },
  security: { label: "Security", feedLabel: "Digital Security", section: "Security & risk alerts" },
  visual: { label: "Maps", feedLabel: "Data & Maps", section: "Data & industry maps" },
  opinion: { label: "Insights", feedLabel: "Insights", section: "Analysis & insights" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  宏观政策: "Macro policy",
  科技发布: "Tech launches",
  商业动态: "Business news",
  财报数据: "Earnings & data",
  安全事件: "Security incidents",
  监管合规: "Regulation",
  产业链图谱: "Industry maps",
  深度拆解: "Deep dives",
  防坑指南: "Safety guides",
  行业趋势: "Trends",
  其他: "Other",
  利率与美债: "Rates & Treasuries",
  利率美债: "Rates & Treasuries",
  美元与支付: "USD & payments",
  美元支付: "USD & payments",
  算力与芯片: "Compute & chips",
  算力芯片: "Compute & chips",
  AI大模型: "AI models",
  商业航天: "Commercial space",
  量子计算: "Quantum computing",
  具身智能: "Robotics & physical AI",
  跨境与供应链: "Supply chains",
  供应链: "Supply chains",
  海外金融基建: "Financial infra",
  金融基建: "Financial infra",
  账号与钱包安全: "Account security",
  账号安全: "Account security",
  反诈与风控: "Anti-fraud",
  反诈风控: "Anti-fraud",
  开源生态: "Open source",
  美联储: "Federal Reserve",
  华为: "Huawei",
  阿里: "Alibaba",
  腾讯: "Tencent",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  fed: { name: "Federal Reserve", definition: "Interest rate decisions, FOMC minutes and global USD liquidity signals." },
  nvidia: { name: "NVIDIA", definition: "AI chips, datacenter earnings, customer mix and global compute supply." },
  openai: { name: "OpenAI", definition: "OpenAI revenue, compute deals, valuation and product evolution." },
  google: { name: "Google / DeepMind", definition: "Google AI models, quantum computing, cloud and core business moves." },
  microsoft: { name: "Microsoft", definition: "Cloud CapEx, enterprise AI adoption and financial results." },
  spacex: { name: "SpaceX", definition: "Launches, Starlink commercialization and orbital compute." },
  blackrock: { name: "BlackRock", definition: "Global asset allocation, infrastructure funds and macro views." },
  tether: { name: "Tether", definition: "Reserve composition, US Treasury holdings and business model analysis." },
  huawei: { name: "Huawei", definition: "Domestic compute, HarmonyOS, smart EVs and supply chain moves." },
  alibaba: { name: "Alibaba", definition: "Alibaba Cloud, Qwen models and core commerce earnings." },
  "rates-treasury": { name: "Rates & Treasuries", definition: "Global interest rate cycles, Treasury yields and inflation data." },
  "dollar-payment": { name: "USD & Payments", definition: "SWIFT, cross-border settlement and global payment infrastructure." },
  "compute-chips": { name: "Compute & Chips", definition: "GPUs, optics, power and datacenter supply chains." },
  "ai-models": { name: "AI Models", definition: "Frontier model capabilities, pricing and commercialization." },
  quantum: { name: "Quantum Computing", definition: "Qubit breakthroughs, error correction and post-quantum migration." },
  "space-robotics": { name: "Space & Robotics", definition: "Satellite internet, orbital compute and physical AI manufacturing." },
  "supply-chain": { name: "Supply Chains", definition: "Tariffs, manufacturing shifts, energy corridors and global trade." },
  "account-security": { name: "Account & Asset Security", definition: "Social engineering, auth vulnerabilities and personal defense." },
  "macro-policy": { name: "Macro Policy", definition: "Central bank decisions, tariffs and regulatory rule changes." },
  earnings: { name: "Earnings & Data", definition: "Revenue, margins, cash flows and CapEx behind major companies." },
  "industry-maps": { name: "Industry Maps", definition: "Structured landscapes and business model breakdowns." },
  "deep-dive": { name: "Deep Dives", definition: "First-principles business logic and contrarian observations." },
  "safety-guide": { name: "Safety Guides", definition: "Fraud mechanism breakdowns and actionable protection steps." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Institutions & Giants", blurb: "Track central banks, asset managers and tech giants" },
  field: { name: "Core Tracks", blurb: "Follow the flow of capital and technology" },
  genre: { name: "Content Formats", blurb: "Browse by format: policy, earnings, maps, safety guides" },
};

/** 日报报头重点事件单位。 */
export const RELEASE_UNIT_EN = { one: "major macro update", many: "major macro updates" };
