// 站点身份和读者看得到的文案。已按「看得懂的李」财经科技与商业逻辑定位定制。
// 网页和后端都读它；改完重新构建（或重启开发服务）即可生效。
// 域名不在这里：部署时用环境变量 SITE_URL 设置。

import type { Founder } from "@aihot/contracts/site-config";

/** 英文版（/en/…）上本站自己写的文案；不做英文版就保持 null，网站只有中文版。 */
export const ENGLISH = null;

/**
 * 日报、周报、月报什么时候出（北京时间，HH:mm）：日报收这个时间之前的 24 小时，周报在每个自然周之后的周一出，
 * 月报在每月 1 日出。排程每半小时检查一次，所以写整点或半点。
 */
export const EDITION_TIMES = { daily: "08:00", weekly: "10:00", monthly: "10:30" };

/** “每天 08:00”“每周一 10:00”“每月 1 日 10:30”：写进句子里的出刊时间。 */
export const EDITION_WHEN = {
  daily: `每天 ${EDITION_TIMES.daily}`,
  weekly: `每周一 ${EDITION_TIMES.weekly}`,
  monthly: `每月 1 日 ${EDITION_TIMES.monthly}`,
};

export const SITE = {
  /** 站名：导航、页面标题、分享图、RSS、MCP、后台都用它。 */
  name: "看得懂",
  /**
   * 行业词：拼进默认说法里，比如“财经科技日报”“财经科技动态”。
   */
  subject: "财经科技",
  /** 首页的完整标题（浏览器标签、搜索结果）。 */
  homeTitle: "看得懂 — 财经科技与商业逻辑 · 每日精选与日报",
  /** 主题目录页（/topics）的标题。 */
  topicsTitle: "财经科技主题：重点机构与公司、核心赛道、内容形态的最新动态",
  /** 反馈表单输入框里的示例。 */
  feedbackExample: "例如：希望补充某个财经/科技信源，或者反馈某条信息的核实问题……",
  /** 反馈页标题下面的一句话。 */
  feedbackLead: "发现问题、想推荐高质量信源，或者对内容口径有建议，都可以告诉我。",
  /** 反馈表单邮箱框里的提示。 */
  feedbackEmailHint: "留下邮箱，方便我回信联系你",
  /** 一句话介绍：搜索引擎、分享卡片、RSS、llms.txt 会用。 */
  description: `替你盯着全球宏观、科技产业、商业格局与数字安全信源，剔除噪音、拆解逻辑，${EDITION_WHEN.daily} 出一份读得完的日报。`,
  /** llms.txt 里一句话介绍下面的一段详细介绍（选填）。 */
  llmsIntro: "本站聚焦全球宏观金融、AI与前沿科技产业、头部公司商业模式及数字资产安全机制，坚持只拆解事实与商业逻辑，不提供任何投资或交易建议。",
  /** 一行小字：分享图、海报下方。 */
  tagline: "把钱、科技与商业逻辑讲成人话",
  /** 搜索引擎读到的关键词（首页结构化数据）。 */
  keywords: ["财经科技", "商业逻辑", "宏观金融", "AI 产业", "一图看懂", "每日日报"] as string[],
  /** 搜索引擎站长平台的网站验证（选填）。 */
  siteVerification: {} as Record<string, string>,
  /** 网站开始收录的年份（选填）。 */
  since: "2026" as string | null,
  /** 界面语言（HTML lang、og:locale）。 */
  locale: "zh-CN",
  /** 默认域名，只在没设置 SITE_URL 时使用。 */
  defaultUrl: "http://localhost:3000",
  /** 标准图标以外也放在网站根目录的图标。 */
  rootIcons: [] as string[],
  /** MCP 工具名的前缀（小写字母、数字、下划线）。 */
  mcpPrefix: "kandedong",
  /** 公开接口（MCP、OpenAPI、llms.txt）的版本号，只升不降。 */
  interfaceVersion: "4.0.0",
  /** 对外联系邮箱（选填）。 */
  contactEmail: null as string | null,
  /** 关于页底部的一行小字（选填）。 */
  footerNote: "看得懂的李 · 仅作行业与商业观察，不构成任何投资建议",
  /** 中国大陆网站的 ICP 备案号（选填）。 */
  icp: null as string | null,
  /** 中国大陆网站的公安备案信息（选填）。 */
  psb: null as string | null,
  /** 源码的 GitHub 仓库地址（选填）。 */
  github: null as string | null,
  /** 页脚的“由 X 驱动”（选填）。 */
  poweredBy: null as { name: string; url: string } | null,
  /** 结构化数据里的网站运营者（搜索引擎用）。 */
  organization: {
    name: "看得懂的李",
    founder: null as Founder | null,
  },
  /** 抓取信源时报上的名字和版本（User-Agent 里用）。 */
  crawlerName: "KanDeDongBot/1.0",
} as const;

/** 使用规则和隐私说明两页（正文在 pages/ 里）。 */
export const POLICY = {
  terms: {
    name: "使用规则",
    description: "本站网页、RSS、公开 API 与 MCP 的使用规则及免责声明。",
    covers: null as string | null,
    notes: null as null | { rss: string; api: string },
    license: null as null | { llms: string; agent: string },
    headers: null as null | Record<string, string>,
  },
  privacy: {
    description: "本站如何处理浏览器本地数据、反馈资料与访问日志。",
    covers: null as string | null,
  },
  xPostIsFullText: true,
} as const;

/** 导航（电脑侧栏、手机底栏、“我的”页）。 */
export const NAV = {
  hidden: [] as Array<"/hot" | "/topics">,
};

/** 条目卡片和详情页上的几处说法和显示。 */
export const ITEM_COPY = {
  reasonLabel: "为什么值得看",
  showScore: true,
};

interface ContactCard {
  kind: string;
  title: string;
  note: string;
  alias?: string;
}

/** 关于页的文案。 */
export const ABOUT = {
  kicker: `关于 ${SITE.name}`,
  description: `关于 ${SITE.name}：${SITE.description}`,
  headline: ["每天噪音很多，", "真正影响钱与格局的，只有几条。"] as [string, string],
  lead: `${SITE.name} 替你 24 小时盯着{sources}个精选信源：自动抓取、事件归并、逻辑筛选，${EDITION_WHEN.daily} 出一份日报。免费，不用注册。`,
  sourcesFallback: "二十",
  steps: {
    collect: "央行与监管公告、科技巨头官方博客、海外财经媒体与安全研究源都在看；更新越勤的源看得越勤。",
    store: "抓到的资料先存下来，把不同来源说的同一件事归并成一个事件，热点榜按独立来源数实时计算。",
    select: `模型按商业份量、信息增量和证据强度独立打两次分，写出直击重点的中文摘要和${ITEM_COPY.reasonLabel}；情绪喊单、营销软文和重复通稿进不来。`,
    publish: `${EDITION_WHEN.daily} 出日报，${EDITION_WHEN.weekly} 出周报，${EDITION_WHEN.monthly} 出月报。`,
  },
  maker: {
    name: "看得懂的李",
    avatarSourceId: null as string | null,
    greeting: [
      "你好，我是「看得懂的李」。做这个站，最初是为了给自己建一个 24 小时不停转的选题雷达。",
      "我们不生产焦虑，也不做行情预测，只盯住全球宏观、科技产业、商业版图和数字安全里真正发生的变化，把复杂的事讲成人话。",
    ],
  } as null | {
    name: string;
    avatarSourceId?: string | null;
    greeting: string[];
    wechat?: ContactCard;
    feishu?: ContactCard;
  },
  copyright: [`${SITE.name} 是公开资讯聚合摘要与阅读索引，原文版权归各来源所有，本站内容不构成任何投资建议。如果你是来源方，希望更正、下架或调整展示方式，可以通过`, "联系我们。"] as [string, string],
  termsAnchor: null as string | null,
} as const;

export const ADMIN = {
  feedbackNote: null as string | null,
  banNote: null as string | null,
  budgetNote: null as string | null,
};

export const AGENT = {
  search: { scope: "按公司、央行、赛道或事件搜最近 7 天", ask: "英伟达或美联储最近有什么新动作？" },
};

export const REPORTS = {
  imprint: "看得懂 · 观察台",
  motto: SITE.subject as string,
  descriptions: {
    daily: `${SITE.name} ${subjectAfter(`${EDITION_WHEN.daily}（北京时间）发布的`, "精编日报")}`,
    weekly: subjectAfter("每周", "深度回顾"),
    monthly: subjectAfter("每月", "格局盘点"),
  },
  entry: { measure: "件", noun: "大事" },
  metricUnits: { sourcesCount: "个来源", firstPartyEvents: "件一手动态", selectedCount: "条精选", reportsCovered: "期日报" },
  shareUnit: "件大事",
  quiet: { title: "今日安静，无重大异动", paragraph: `${subjectAfter("北京时间 {start} 至 {end}，没有新的", "大事")}。` },
};

export const ALERTS = {
  quietMinutes: 360,
  quietWhileFetchingMinutes: 720,
  usualFlow: null as string | null,
  workerLogs: "看 worker 的日志（docker compose logs worker）",
};

export const SOURCE_DEFAULTS = {
  siteFulltext: false,
};

export const COMMUNITY_FEEDS: { dev: string[]; hn: string[] } = {
  dev: [],
  hn: [],
};

export const CARDS: Record<string, { kicker: string; title: string; subtitle: string; accent?: "hot" | "amber" }> = {
  site: { kicker: subjectAfter("每日", "精选"), title: SITE.tagline, subtitle: SITE.description },
  all: { kicker: subjectAfter("全部", "动态"), title: "所有信源的最新动态，一站看完", subtitle: "按时间汇总全球宏观、科技、商业与安全信源，可按类别与标签筛选。" },
  hot: { kicker: "热点榜", title: "过去 48 小时，大家在关注什么", subtitle: "按独立来源数计算的热度指数与事件进展。", accent: "hot" },
  daily: { kicker: withSubject("日报"), title: subjectAfter(`每天 ${spokenTime(EDITION_TIMES.daily)}，一份读得完的`, "日报"), subtitle: `${subjectAfter("前一天值得关注的", "大事")}。` },
  weekly: { kicker: withSubject("周报"), title: `一周${REPORTS.entry.noun}，一次看清`, subtitle: "本周的宏观主线、产业变动与商业逻辑复盘。" },
  monthly: { kicker: withSubject("月报"), title: "一个月的格局变化", subtitle: "月度主线与关键事件盘点。" },
  about: { kicker: "关于", title: `关于 ${SITE.name}`, subtitle: SITE.description },
  terms: { kicker: "使用规则", title: `${SITE.name} 使用规则`, subtitle: "网页、API、RSS 与 MCP 的使用范围及免责说明。" },
  privacy: { kicker: "隐私说明", title: `${SITE.name} 隐私说明`, subtitle: "访问日志、浏览器本地数据与反馈资料的处理方式。" },
  changelog: { kicker: "更新日志", title: `${SITE.name} 更新日志`, subtitle: "功能更新、优化、公告与下线记录。" },
  feedback: { kicker: "反馈", title: "告诉我们哪里可以更好", subtitle: "信源推荐、功能建议，或来源方的更正与下架请求。" },
  agent: { kicker: "Agent 接入", title: `把 ${SITE.name} 接进你的 Agent`, subtitle: "MCP、RSS、API 三种方式，匿名只读，无需 API Key。" },
};

export const ACCESS = {
  ratePerMinute: null as number | null,
  userAgent: null as string | null,
};

export const DEPLOYMENT = {
  credentialsDir: null as string | null,
  credentialFiles: {} as Partial<Record<string, string>>,
  requiredSecrets: [] as const,
  originHost: null as string | null,
  loginReturnHeader: null as string | null,
  imageUpstreamBudget: null as null | { mbPerMinute: number; gbPerDay: number },
  directFetchHosts: [] as string[],
  selectionGold: null as null | { file: string; sample: number; split: string; sweep: [number, number] },
};

export const FEED_COPY = {
  allLeavesOut: [] as string[],
};

export const PUBLIC_CATEGORIES = {
  merge: {},
  feedLabels: {},
} as const;

export function withSubject(noun: string): string {
  return /[A-Za-z0-9]$/.test(SITE.subject) ? `${SITE.subject} ${noun}` : `${SITE.subject}${noun}`;
}

export function subjectAfter(text: string, noun?: string): string {
  const gap = /^[A-Za-z0-9]/.test(SITE.subject) ? " " : "";
  return `${text}${gap}${noun ? withSubject(noun) : SITE.subject}`;
}

function spokenTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number) as [number, number];
  return `${hour} 点${minute ? ` ${minute} 分` : ""}`;
}

export const SEO_TITLES = {
  hot: `${withSubject("热点榜")}：今日热门事件排行`,
  all: `${subjectAfter("最新", "动态")}：24 小时实时更新`,
  agent: `${withSubject("资讯")} API、MCP 与 RSS：接进你的 Agent`,
  about: `关于 ${SITE.name}：${SITE.tagline}`,
  latestReport: (kind: "daily" | "weekly" | "monthly", date: string): string =>
    ({ daily: `${withSubject("日报")}：${subjectAfter("每日", "要闻")}（${date}）`, weekly: `${withSubject("周报")}：一周大事回顾（${date}）`, monthly: `${withSubject("月报")}：${date} 格局盘点` })[kind],
  topic: (name: string, group: "company" | "field" | "genre", updated: string | null): string =>
    `${name} ${group === "company" ? "最新动态与商业拆解" : "最新动态与进展"}${updated ? `（${updated}更新）` : ""}`,
};
