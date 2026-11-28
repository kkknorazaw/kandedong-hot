// GitHub Actions 云端自动更新脚本：抓取 industry/sources.json 的 19 个免费 RSS，
// 用加密 Secrets 里的 GEMINI_API_KEY (Gemini 2.5 Flash) 筛选、写中文标题摘要和每日导读，输出 apps/pages/public/data/live.json。
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCES_PATH = path.join(ROOT, "industry/sources.json");
const OUT_FILE = path.join(ROOT, "apps/pages/public/data/live.json");

interface RawFeedItem {
  title: string;
  link: string;
  summary: string;
  source: string;
  publishedAt: string;
}

function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRss(xml: string, sourceName: string): RawFeedItem[] {
  const items: RawFeedItem[] = [];
  const blocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) ?? [];
  for (const b of blocks.slice(0, 4)) {
    const title = decodeXml(b.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const link =
      b.match(/<link\b[^>]*href=["']([^"']+)["']/i)?.[1] ??
      decodeXml(b.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i)?.[1] ?? "");
    const desc = decodeXml(
      b.match(/<(?:description|summary|content)\b[^>]*>([\s\S]*?)<\/(?:description|summary|content)>/i)?.[1] ?? "",
    );
    const pub = decodeXml(b.match(/<(?:pubDate|published|updated)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i)?.[1] ?? "");
    if (!title || !link) continue;
    items.push({
      title: title.slice(0, 160),
      link: link.trim(),
      summary: desc.slice(0, 260),
      source: sourceName,
      publishedAt: pub ? new Date(pub).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
    });
  }
  return items;
}

async function fetchAllFeeds(): Promise<{ sourceCount: number; items: RawFeedItem[] }> {
  const json = JSON.parse(await readFile(SOURCES_PATH, "utf8")) as { sources: Array<{ name: string; config?: { feedUrl?: string } }> };
  const results = await Promise.allSettled(
    json.sources.map(async (s) => {
      const url = s.config?.feedUrl;
      if (!url) return [];
      const res = await fetch(url, {
        headers: { "User-Agent": "KanDeDongBot/1.0 (+https://github.com/kkknorazaw/kandedong-hot)" },
        signal: AbortSignal.timeout(12_000),
      });
      if (!res.ok) return [];
      const xml = await res.text();
      return parseRss(xml, s.name);
    }),
  );
  const all: RawFeedItem[] = [];
  for (const r of results) if (r.status === "fulfilled") all.push(...r.value);
  return { sourceCount: json.sources.length, items: all.slice(0, 28) };
}

async function curateWithGemini(rawItems: RawFeedItem[]) {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || process.env.LLM_API_KEY?.trim();
  if (!apiKey || rawItems.length === 0) return null;

  const baseUrl = (process.env.LLM_BASE_URL?.trim() || "https://generativelanguage.googleapis.com/v1beta/openai").replace(/\/+$/, "");
  const primary = process.env.LLM_MODEL?.trim() || "gemini-3.1-flash-lite";
  const candidates = Array.from(new Set([primary, "gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"]));

  for (const model of candidates) {
    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 4000,
          reasoning_effort: "low",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `你是「看得懂」财经科技与商业逻辑总编。请从输入的最新 RSS 新闻中，筛选出最有价值的 10–12 条，翻译并改写成平实克制的中文精选（严禁任何投资引导、虚拟货币行情预测或 AI 腔夸张词）。
类别 key 只能是：macro / tech-ai / industry / security / visual / opinion。
只返回 JSON：{"dailyHeadline":"今日一句话总标题","dailyLead":"80字内今日导读","items":[{"title":"中文标题","summary":"80字内中文摘要","reason":"50字内为什么值得看","source":"原信源名","url":"原链接","publishedAt":"YYYY-MM-DD","category":"macro","score":85,"tags":["标签1","标签2"]}]}`,
            },
            { role: "user", content: JSON.stringify(rawItems.slice(0, 14)) },
          ],
        }),
        signal: AbortSignal.timeout(45_000),
      });
      if (!res.ok) {
        console.warn(`Gemini curation (${model}) skipped (${res.status})`);
        continue;
      }
      const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
      const text = data.choices?.[0]?.message?.content?.trim() ?? "";
      const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
      console.log(`Gemini curation succeeded with model: ${model}`);
      return JSON.parse((fenced ? fenced[1] : text)!.trim());
    } catch (e) {
      console.warn(`Gemini curation (${model}) failed:`, e instanceof Error ? e.message : String(e));
    }
  }
  return null;
}

async function main() {
  const { sourceCount, items } = await fetchAllFeeds();
  console.log(`Fetched ${items.length} raw RSS items from ${sourceCount} sources.`);

  const nowStr = new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false }).slice(0, 16) + " (北京时间)";
  const curated = await curateWithGemini(items).catch((e) => {
    console.warn("Curation failed, falling back to raw RSS:", e);
    return null;
  });

  const payload = curated?.items?.length
    ? {
        updatedAt: nowStr,
        sourceCount,
        dailyHeadline: curated.dailyHeadline || "今日全球财经科技与商业逻辑精选",
        dailyLead: curated.dailyLead || "以下为系统自动从全球精选信源汇总的最新高价值动态。",
        items: curated.items.map((it: any, idx: number) => ({ id: `live-${idx + 1}`, ...it })),
      }
    : {
        updatedAt: nowStr,
        sourceCount,
        dailyHeadline: "今日全球财经科技与商业动态汇总",
        dailyLead: "以下为最新抓取的公开信源动态（配置 GEMINI_API_KEY 后将自动翻译精选并生成中文深度摘要）。",
        items: items.slice(0, 12).map((it, idx) => ({
          id: `raw-${idx + 1}`,
          title: it.title,
          summary: it.summary || it.title,
          reason: "来自定制监控信源的最新一手动态。",
          source: it.source,
          url: it.link,
          publishedAt: it.publishedAt,
          category: "industry",
          score: 78,
          tags: [it.source],
        })),
      };

  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(payload, null, 2), "utf8");
  console.log(`Wrote ${payload.items.length} items to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
