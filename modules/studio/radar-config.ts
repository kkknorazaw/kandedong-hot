import sourcesJson from "../../industry/sources.json" with { type: "json" };

export interface RadarSource {
  id: string;
  name: string;
  url: string;
  region: "overseas" | "cn";
  enabled: boolean;
  tags: string[];
}

export interface RadarTrack {
  key: string;
  label: string;
  desc: string;
  weight: number; // 1-5
  enabled: boolean;
}

export interface FollowinRadarConfig {
  enabled: boolean;
  queries: string[];
  sources: string[];
  limitPerQuery: number;
  includeZhBreaking?: boolean;
}

export interface RadarConfig {
  sources: RadarSource[];
  tracks: RadarTrack[];
  blockedKeywords: string[];
  sortMode: "time_desc" | "today_score";
  maxAgeHours: number;
  overseasRatio: number;
  web3Ratio: number;
  followin: FollowinRadarConfig;
}

export const DEFAULT_TRACKS: RadarTrack[] = [
  { key: "macro", label: "宏观金融与流动性", desc: "美联储利率、美债、汇率、美元潮汐、央行政策", weight: 5, enabled: true },
  { key: "ai-biz", label: "AI 商业化与算力产业链", desc: "芯片、大模型变现、云厂商财报、AI 应用落地", weight: 5, enabled: true },
  { key: "digital-fin", label: "跨境支付与合规数字金融", desc: "稳定币监管、RWA、银行体系融合（严禁炒币行情）", weight: 5, enabled: true },
  { key: "biz-model", label: "巨头商业模式与护城河", desc: "头部科技/互联网/消费公司商业逻辑与财报真相", weight: 4, enabled: true },
  { key: "geopolitics", label: "地缘经济与供应链博弈", desc: "关税、芯片出口、全球能源与产业链重构", weight: 4, enabled: true },
];

export const DEFAULT_BLOCKED_KEYWORDS: string[] = [
  "沙特",
  "2030愿景",
  "Saudi",
  "NEOM",
  "Q-Dir",
  "DesktopOK",
  "pCloud",
  "password manager",
  "密码管理器",
  "地方选举",
  "市长",
  "county",
  "municipal",
  "ransomware",
  "malware",
  "勒索软件",
  "爆仓",
  "插针",
  "土狗",
  "Meme币",
  "喊单",
  "短线突破",
  "24小时涨",
  "24小时跌",
  "liquidation",
  "memecoin",
  "price prediction",
  "暴涨",
  "暴跌",
];

export function buildDefaultRadarConfig(): RadarConfig {
  const sources: RadarSource[] = (sourcesJson.sources as any[])
    .filter((s) => s.config?.feedUrl)
    .map((s) => {
      const tags: string[] = Array.isArray(s.tags) ? s.tags : [];
      const isCn = tags.some((t) => t.includes("中文") || t.includes("国内"));
      return {
        id: String(s.id),
        name: String(s.name),
        url: String(s.config.feedUrl),
        region: isCn ? "cn" : "overseas",
        enabled: true,
        tags,
      };
    });
  return {
    sources,
    tracks: DEFAULT_TRACKS.map((t) => ({ ...t })),
    blockedKeywords: [...DEFAULT_BLOCKED_KEYWORDS],
    sortMode: "time_desc",
    maxAgeHours: 72,
    overseasRatio: 70,
    web3Ratio: 40,
    followin: {
      enabled: true,
      includeZhBreaking: true,
      queries: [
        "Federal Reserve macro economy treasury tariff supply chain",
        "AI compute Nvidia OpenAI stablecoin RWA regulation",
      ],
      sources: ["media", "research"],
      limitPerQuery: 10,
    },
  };
}

export function isBlockedByRadar(text: string, blockedKeywords: string[]): boolean {
  if (!text || !blockedKeywords.length) return false;
  const lower = text.toLowerCase();
  return blockedKeywords.some((kw) => {
    const k = kw.trim().toLowerCase();
    return k.length > 0 && lower.includes(k);
  });
}

export function bjtDayKey(iso?: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  const valid = Number.isNaN(d.getTime()) ? new Date() : d;
  return valid.toLocaleDateString("en-CA", { timeZone: "Asia/Shanghai" });
}

export function formatBjtShort(iso?: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("month")}-${get("day")} ${get("hour")}:${get("minute")}`;
}

export function sortItemsByRadar<T extends { publishedAt?: string | null; score?: number | null }>(
  items: T[],
  sortMode: "time_desc" | "today_score" = "time_desc",
): T[] {
  return [...items].sort((a, b) => {
    const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    const safeA = Number.isNaN(ta) ? 0 : ta;
    const safeB = Number.isNaN(tb) ? 0 : tb;
    if (sortMode === "today_score") {
      const dayA = bjtDayKey(a.publishedAt);
      const dayB = bjtDayKey(b.publishedAt);
      if (dayA !== dayB) return dayB.localeCompare(dayA);
      const scoreDiff = (Number(b.score) || 0) - (Number(a.score) || 0);
      if (scoreDiff !== 0) return scoreDiff;
    }
    return safeB - safeA;
  });
}

export function buildEditorialSystemPrompt(config: RadarConfig): string {
  const activeTracks = config.tracks
    .filter((t) => t.enabled)
    .map((t, i) => `${i + 1}. 【${t.label}】（权重 ${t.weight}/5）：${t.desc}`)
    .join("\n");
  const blocked = config.blockedKeywords.slice(0, 25).join("、");
  return `你是公众号「看得懂的李」的财经科技与商业逻辑总编。
请对输入的这一批最新 RSS 与 Followin 快讯，尽可能多地保留所有有行业价值与时效性的动态（每批输出 12–16 条，不要过度删减），全部翻译并改写成平实克制的中文精选。

【五大核心主攻赛道（必须优先命中）】
${activeTracks}

【一票否决（严禁入选）】
- 短线币价播报、24小时涨跌幅播报、合约爆仓/清算、Meme土狗币、喊单与价格预测
- 离中国读者太远的区域政经琐事（如中东地方基建细节、欧美地方市政/选举新闻）
- 普通小众软件/个人工具漏洞（如密码管理器、小工具木马）
- 明确命中屏蔽词的内容：${blocked || "无"}

【绝对合规红线】
- 严禁任何投资建议、目标价、买卖引导、虚拟货币行情涨跌预测；
- 严禁使用「降维打击、重磅、炸裂、史诗级、黑暗森林」等 AI 腔夸张词。

【字段规范】
- category 只能是：macro / tech-ai / industry / web3 / security / visual / opinion。
  凡涉及稳定币、RWA、跨境链上支付、加密监管政策、交易所/机构数字金融布局的内容，category 必须填 "web3"。
- tags 的第 1 个标签必须是命中的核心赛道名（如 "宏观金融与流动性"、"AI 商业化与算力产业链"、"跨境支付与合规数字金融"、"巨头商业模式与护城河"、"地缘经济与供应链博弈"）。
- url 与 publishedAt 必须原样保留输入里的精确值，禁止篡改或截断时间戳。
只返回合法 JSON：{"dailyHeadline":"今日一句话头条","dailyLead":"80字内今日导读","items":[{"title":"中文标题","summary":"90字内中文摘要","reason":"50字内为什么值得看","source":"原信源名","sourceId":"原sourceId","url":"原链接","publishedAt":"原ISO时间","category":"macro","score":85,"tags":["核心赛道名","关键词"]}]}`;
}
