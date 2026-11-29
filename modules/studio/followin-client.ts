// Followin Streamable HTTP MCP Client (https://mcp.followin.io/v2/mcp)
// 密钥仅通过环境变量 FOLLOWIN_API_KEY 注入，严禁写入 Git 仓库。

export interface FollowinArticleItem {
  title: string;
  link: string;
  summary: string;
  sourceId: string;
  sourceName: string;
  region: "overseas" | "cn";
  domain: "web3" | "macro-ai";
  publishedAt: string;
}

export interface FollowinFetchOptions {
  enabled: boolean;
  queries: string[];
  sources?: string[];
  limitPerQuery?: number;
  timeRange?: string;
  includeZhBreaking?: boolean;
}

const FOLLOWIN_MCP_URL = process.env.FOLLOWIN_MCP_URL?.trim() || "https://mcp.followin.io/v2/mcp";

function parseMcpResponse(raw: string): any {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) return JSON.parse(trimmed);
  const dataLines = trimmed
    .split(/\r?\n/)
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .filter(Boolean);
  for (let i = dataLines.length - 1; i >= 0; i--) {
    try {
      return JSON.parse(dataLines[i]!);
    } catch {
      // try previous event
    }
  }
  return null;
}

function hostLabel(url?: string): string {
  if (!url) return "Followin";
  try {
    const h = new URL(url).hostname.replace(/^www\./, "");
    return `Followin · ${h}`;
  } catch {
    return "Followin";
  }
}

async function callFollowinNewsQuery(
  apiKey: string,
  params: {
    query: string;
    sources: string[];
    limit: number;
    timeRange: string;
    sourceLang?: string;
    domain: "web3" | "macro-ai";
  },
): Promise<FollowinArticleItem[]> {
  const args: Record<string, unknown> = {
    query: params.query,
    sources: params.sources,
    time_range: params.timeRange,
    sort_by: "time",
    limit: params.limit,
    verbosity: "concise",
  };
  if (params.sourceLang) args.source_lang = params.sourceLang;

  const res = await fetch(FOLLOWIN_MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now() + Math.floor(Math.random() * 1000),
      method: "tools/call",
      params: {
        name: "news",
        arguments: args,
      },
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Followin MCP HTTP ${res.status}`);
  const rpc = parseMcpResponse(await res.text());
  const textPayload = rpc?.result?.content?.find((c: any) => c.type === "text")?.text;
  if (!textPayload) return [];
  const parsed = JSON.parse(textPayload);
  const articles: any[] = parsed?.results?.articles ?? [];
  return articles
    .filter((a) => a?.title && a?.source_url)
    .map((a) => {
      const ts = Number(a.published_ts);
      const iso = Number.isFinite(ts) && ts > 1_000_000_000_000 ? new Date(ts).toISOString() : new Date().toISOString();
      const lang = String(a.source_lang || "").toLowerCase();
      const urlLower = String(a.source_url).toLowerCase();
      const isWeb3Host =
        params.domain === "web3" ||
        /panews|odaily|blockbeats|foresight|chaincatcher|jinse|coindesk|cointelegraph|decrypt|theblock|wu-?block/i.test(urlLower);
      return {
        title: String(a.title).trim().slice(0, 180),
        link: String(a.source_url).trim(),
        summary: String(a.content || a.title).replace(/\s+/g, " ").trim().slice(0, 280),
        sourceId: isWeb3Host ? "mcp-followin-web3" : "mcp-followin-news",
        sourceName: hostLabel(a.source_url),
        region: lang.startsWith("zh") ? "cn" : "overseas",
        domain: isWeb3Host ? "web3" : "macro-ai",
        publishedAt: iso,
      };
    });
}

export async function fetchFollowinNews(opts: FollowinFetchOptions): Promise<{
  configured: boolean;
  ok: boolean;
  items: FollowinArticleItem[];
  error?: string;
}> {
  const apiKey = process.env.FOLLOWIN_API_KEY?.trim();
  if (!apiKey) return { configured: false, ok: false, items: [] };
  if (!opts.enabled) return { configured: true, ok: true, items: [] };

  const queries = (opts.queries ?? []).map((q) => q.trim()).filter(Boolean).slice(0, 4);
  const sources = opts.sources?.length ? opts.sources : ["media", "research"];
  const limit = Math.min(Math.max(opts.limitPerQuery || 10, 4), 16);
  const timeRange = opts.timeRange || "12h";

  const tasks: Array<Promise<FollowinArticleItem[]>> = queries.map((q) =>
    callFollowinNewsQuery(apiKey, {
      query: q,
      sources,
      limit,
      timeRange,
      domain: /stablecoin|rwa|web3|crypto|defi|etf/i.test(q) ? "web3" : "macro-ai",
    }),
  );

  // 中文 Web3/数字金融分钟级快讯流（覆盖 Foresight / 链捕手 / 律动 / Odaily / 金色财经 / PANews）
  if (opts.includeZhBreaking !== false) {
    tasks.push(
      callFollowinNewsQuery(apiKey, {
        query: "",
        sources: ["media"],
        limit: Math.min(limit + 4, 16),
        timeRange: "12h",
        sourceLang: "zh-cn",
        domain: "web3",
      }),
    );
  }

  if (!tasks.length) return { configured: true, ok: true, items: [] };
  const results = await Promise.allSettled(tasks);

  const seen = new Set<string>();
  const merged: FollowinArticleItem[] = [];
  let firstError: string | undefined;

  for (const r of results) {
    if (r.status === "fulfilled") {
      for (const item of r.value) {
        const key = item.link || item.title;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
      }
    } else if (!firstError) {
      firstError = r.reason instanceof Error ? r.reason.message : String(r.reason);
    }
  }

  return {
    configured: true,
    ok: merged.length > 0 || !firstError,
    items: merged,
    error: firstError,
  };
}

export interface FollowinTrendItem {
  title: string;
  link: string;
  summary: string;
  sourceName: string;
  publishedAt: string;
  isTwitter: boolean;
}

export async function fetchFollowinHotTrends(): Promise<{
  configured: boolean;
  items: FollowinTrendItem[];
}> {
  const apiKey = process.env.FOLLOWIN_API_KEY?.trim();
  if (!apiKey) return { configured: false, items: [] };

  const callHot = async (sources: string[] | undefined, timeRange: string, isTwitter: boolean): Promise<FollowinTrendItem[]> => {
    const args: Record<string, unknown> = {
      query: "",
      sort_by: "hot",
      time_range: timeRange,
      limit: 15,
      verbosity: "concise",
    };
    if (sources) args.sources = sources;
    const res = await fetch(FOLLOWIN_MCP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now() + Math.floor(Math.random() * 1000),
        method: "tools/call",
        params: { name: "news", arguments: args },
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return [];
    const rpc = parseMcpResponse(await res.text());
    const textPayload = rpc?.result?.content?.find((c: any) => c.type === "text")?.text;
    if (!textPayload) return [];
    const parsed = JSON.parse(textPayload);
    const out: FollowinTrendItem[] = [];
    for (const a of parsed?.results?.articles ?? []) {
      if (!a?.title) continue;
      const ts = Number(a.published_ts);
      const iso = Number.isFinite(ts) && ts > 1_000_000_000_000 ? new Date(ts).toISOString() : new Date().toISOString();
      out.push({
        title: String(a.title).trim().slice(0, 180),
        link: String(a.source_url || "").trim(),
        summary: String(a.content || a.title).replace(/\s+/g, " ").trim().slice(0, 240),
        sourceName: hostLabel(a.source_url),
        publishedAt: iso,
        isTwitter: false,
      });
    }
    const socialList = [
      ...(parsed?.results?.tweets ?? []),
      ...(parsed?.results?.social ?? []),
      ...(parsed?.results?.twitter ?? []),
    ];
    for (const tw of socialList) {
      const text = String(tw?.text || tw?.content || tw?.title || "").replace(/\s+/g, " ").trim();
      if (!text) continue;
      const author = String(tw?.author || tw?.user_name || tw?.username || "X/Twitter");
      const ts = Number(tw?.published_ts || tw?.created_at_ts);
      const iso = Number.isFinite(ts) && ts > 1_000_000_000_000 ? new Date(ts).toISOString() : new Date().toISOString();
      out.push({
        title: text.slice(0, 140),
        link: String(tw?.url || tw?.source_url || "").trim(),
        summary: text.slice(0, 240),
        sourceName: `X · ${author}`,
        publishedAt: iso,
        isTwitter: true,
      });
    }
    return isTwitter ? out.map((x) => ({ ...x, isTwitter: true })) : out;
  };

  const results = await Promise.allSettled([
    callHot(undefined, "24h", false),
    callHot(["twitter"], "12h", true),
  ]);
  const seen = new Set<string>();
  const items: FollowinTrendItem[] = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    for (const it of r.value) {
      const k = it.link || it.title;
      if (seen.has(k)) continue;
      seen.add(k);
      items.push(it);
    }
  }
  return { configured: true, items };
}
