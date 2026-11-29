// GitHub Actions 定时抓取脚本：抓取 70/30 海外一手+国内商业 RSS → 两阶段硬过滤 → Gemini 精选 → 严格时间倒序 → 输出 apps/pages/public/live-feed.json
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  buildDefaultRadarConfig,
  buildEditorialSystemPrompt,
  formatBjtShort,
  isBlockedByRadar,
  sortItemsByRadar,
} from "../modules/studio/radar-config.ts";
import { fetchFollowinNews } from "../modules/studio/followin-client.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_FILE = path.join(ROOT, "apps/pages/public/live-feed.json");

interface RawFeedItem {
  title: string;
  link: string;
  summary: string;
  sourceId: string;
  sourceName: string;
  region: "overseas" | "cn";
  publishedAt: string;
}

function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRss(xml: string, sourceId: string, sourceName: string, region: "overseas" | "cn"): RawFeedItem[] {
  const items: RawFeedItem[] = [];
  const blocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) ?? [];
  for (const b of blocks.slice(0, 5)) {
    const title = decodeXml(b.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const link =
      b.match(/<link\b[^>]*href=["']([^"']+)["']/i)?.[1] ??
      decodeXml(b.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i)?.[1] ?? "");
    const desc = decodeXml(
      b.match(/<(?:description|summary|content)\b[^>]*>([\s\S]*?)<\/(?:description|summary|content)>/i)?.[1] ?? "",
    );
    const pub = decodeXml(
      b.match(/<(?:pubDate|published|updated)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i)?.[1] ?? "",
    );
    if (!title || !link) continue;
    let isoDate = new Date().toISOString();
    if (pub) {
      const parsed = new Date(pub);
      if (!Number.isNaN(parsed.getTime())) isoDate = parsed.toISOString();
    }
    items.push({
      title: title.slice(0, 180),
      link: link.trim(),
      summary: desc.slice(0, 260),
      sourceId,
      sourceName,
      region,
      publishedAt: isoDate,
    });
  }
  return items;
}

async function fetchAllFeeds() {
  const config = buildDefaultRadarConfig();
  const enabledSources = config.sources.filter((s) => s.enabled);
  const all: RawFeedItem[] = [];
  let okCount = 0;
  const [, followinRes] = await Promise.all([
    Promise.allSettled(
      enabledSources.map(async (s) => {
        const res = await fetch(s.url, {
          headers: { "User-Agent": "KanDeDongBot/1.0 (+https://github.com/kkknorazaw/kandedong-hot)" },
          signal: AbortSignal.timeout(12_000),
        });
        if (!res.ok) return;
        const xml = await res.text();
        const parsed = parseRss(xml, s.id, s.name, s.region);
        if (parsed.length > 0) {
          okCount++;
          all.push(...parsed);
        }
      }),
    ),
    fetchFollowinNews({
      enabled: config.followin.enabled,
      includeZhBreaking: config.followin.includeZhBreaking !== false,
      queries: config.followin.queries,
      sources: config.followin.sources,
      limitPerQuery: config.followin.limitPerQuery,
      timeRange: "12h",
    }),
  ]);
  if (followinRes.items.length > 0) {
    console.log(`Followin MCP fetched ${followinRes.items.length} live news items.`);
    all.push(...followinRes.items);
  }

  // 第一阶段硬过滤：时效窗口 + 屏蔽词 + 严格按时间倒序 + 70/30 配比
  const cutoff = Date.now() - config.maxAgeHours * 3600_000;
  const fresh = all.filter((it) => {
    const t = new Date(it.publishedAt).getTime();
    if (!Number.isNaN(t) && t < cutoff) return false;
    return !isBlockedByRadar(`${it.title} ${it.summary}`, config.blockedKeywords);
  });
  fresh.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const overseas = fresh.filter((i) => i.region === "overseas").slice(0, 14);
  const cn = fresh.filter((i) => i.region === "cn").slice(0, 6);
  const candidates = [...overseas, ...cn].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return { config, sourceCount: okCount, totalSources: enabledSources.length, items: candidates };
}

async function curateWithGemini(rawItems: RawFeedItem[], systemPrompt: string) {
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
          temperature: 0.35,
          max_tokens: 4500,
          reasoning_effort: "low",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: JSON.stringify(rawItems) },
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
  const { config, sourceCount, totalSources, items } = await fetchAllFeeds();
  console.log(`Fetched ${items.length} filtered RSS candidates from ${sourceCount}/${totalSources} sources.`);

  const rawByUrl = new Map(items.map((r) => [r.link, r]));
  const nowStr = new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false }).slice(0, 16) + " (北京时间)";
  const curated = await curateWithGemini(items, buildEditorialSystemPrompt(config)).catch((e) => {
    console.warn("Curation failed, falling back to raw RSS:", e);
    return null;
  });

  const normalizedItems = curated?.items?.length
    ? curated.items
        .map((it: any, idx: number) => {
          const matched = rawByUrl.get(it.url);
          const iso = matched?.publishedAt || it.publishedAt || new Date().toISOString();
          return {
            id: `live-${idx + 1}`,
            title: it.title || matched?.title || "实时要闻",
            summary: it.summary || "",
            reason: it.reason || "",
            source: it.source || matched?.sourceName || "公开信源",
            url: it.url || matched?.link || "",
            publishedAt: iso,
            displayTime: formatBjtShort(iso),
            category: it.category || "industry",
            score: Number(it.score) || 82,
            tags: Array.isArray(it.tags) ? it.tags : [],
          };
        })
        .filter((it: any) => !isBlockedByRadar(`${it.title} ${it.summary}`, config.blockedKeywords))
    : items.slice(0, 12).map((it, idx) => ({
        id: `raw-${idx + 1}`,
        title: it.title,
        summary: it.summary || it.title,
        reason: "来自 70/30 定制信源池的最新一手动态。",
        source: it.sourceName,
        url: it.link,
        publishedAt: it.publishedAt,
        displayTime: formatBjtShort(it.publishedAt),
        category: "industry",
        score: 78,
        tags: [it.region === "cn" ? "国内中文" : "海外一手", it.sourceName],
      }));

  // 严格按真实发布时间倒序（29 号全部在 28 号前），并把未进单批但已清洗的中文快讯一并补入至 50 条
  const seenUrls = new Set(normalizedItems.map((x: any) => x.url));
  const extraZh = items
    .filter((it) => !seenUrls.has(it.link) && /[\u4e00-\u9fa5]{4,}/.test(it.title))
    .slice(0, 35)
    .map((it, idx) => ({
      id: `zh-${idx + 1}`,
      title: it.title,
      summary: it.summary || it.title,
      reason: "来自 23 源实时监控与 Followin 中文快讯流。",
      source: it.sourceName,
      url: it.link,
      publishedAt: it.publishedAt,
      displayTime: formatBjtShort(it.publishedAt),
      category: /panews|wublock|odaily|blockbeats|foresight|chaincatcher|jinse/i.test(it.link) ? "web3" : "industry",
      score: 76,
      tags: ["实时快讯", it.sourceName],
    }));
  const sortedItems = sortItemsByRadar([...normalizedItems, ...extraZh], config.sortMode).slice(0, 50);

  const payload = {
    updatedAt: nowStr,
    sourceCount,
    totalSources,
    sortMode: config.sortMode,
    dailyHeadline: curated?.dailyHeadline || "今日全球宏观金融与科技商业逻辑精选",
    dailyLead: curated?.dailyLead || "以下为系统按 70/30 海外一手与国内商业信源池实时汇总并严格按时间倒序排列的最新动态。",
    items: sortedItems,
  };

  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(payload, null, 2), "utf8");
  console.log(`Wrote ${payload.items.length} time-sorted items to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
