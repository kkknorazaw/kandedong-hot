// 「工作」模块真实后端服务（Fastify 路由 + MCP 暴露给 Antigravity + 兼容 Gemini/DeepSeek/千问/智谱 OpenAI 接口）。
// 数据持久化到 AIHOT_DATA_DIR/studio-state.json（Docker 挂载数据卷自动持久化），重启不丢。
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { defineServerModule } from "@aihot/backend/modules";
import {
  countChineseChars,
  DEFAULT_AGENTS,
  INITIAL_DRAFTS,
  INITIAL_INFOGRAPHICS,
  MORANDI_PALETTE,
  runComplianceCheck,
  type DraftArticle,
  type InfographicPost,
  type InfographicTemplate,
  type StudioAgent,
} from "./data.ts";

interface StudioState {
  agents: StudioAgent[];
  drafts: DraftArticle[];
  infographics: InfographicPost[];
  logs: Array<{ time: string; text: string }>;
}

const DATA_DIR = path.resolve(process.env.AIHOT_DATA_DIR || ".data");
const STATE_FILE = path.join(DATA_DIR, "studio-state.json");

const DEFAULT_LOGS = [
  { time: "08:00", text: "员工 1（总编）完成《第 1 期 · 财经科技日报》编排 → /daily" },
  { time: "08:14", text: "员工 7 + 员工 8 产出 2 篇 ≥1,600 字深度长文与 4 张高清插图 → /drafts" },
  { time: "08:22", text: "员工 9 完成 3 套不同版式《一图看懂》长图 → /infographics" },
  { time: "08:26", text: "员工 5（合规风控总监）完成全部待发内容红线体检" },
];

async function readState(): Promise<StudioState> {
  try {
    const raw = await readFile(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    return {
      agents: parsed.agents?.length ? parsed.agents : DEFAULT_AGENTS,
      drafts: parsed.drafts?.length ? parsed.drafts : INITIAL_DRAFTS,
      infographics: parsed.infographics?.length ? parsed.infographics : INITIAL_INFOGRAPHICS,
      logs: parsed.logs?.length ? parsed.logs : DEFAULT_LOGS,
    };
  } catch {
    return {
      agents: DEFAULT_AGENTS,
      drafts: INITIAL_DRAFTS,
      infographics: INITIAL_INFOGRAPHICS,
      logs: DEFAULT_LOGS,
    };
  }
}

async function writeState(state: StudioState): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
}

function nowHHMM(): string {
  return new Date().toLocaleTimeString("zh-CN", { hour12: false, hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" });
}

function todayDate(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" });
}

/** 统一调用 OpenAI 兼容大模型（支持 Gemini / DeepSeek / 千问 / 智谱 / 任意中转站）。 */
async function callStudioLLM(systemPrompt: string, userPrompt: string, maxTokens = 4000): Promise<string> {
  const apiKey = process.env.LLM_API_KEY?.trim();
  const baseUrl = (process.env.LLM_BASE_URL?.trim() || "https://api.deepseek.com/v1").replace(/\/+$/, "");
  const model = process.env.LLM_MODEL?.trim() || "deepseek-chat";
  if (!apiKey) {
    throw new Error("未配置 LLM_API_KEY：请在服务器 .env 中填入 Gemini / DeepSeek / 千问 / 智谱 API Key 后重启服务。");
  }

  let extra: Record<string, unknown> = {};
  if (process.env.LLM_EXTRA_JSON?.trim()) {
    try {
      extra = JSON.parse(process.env.LLM_EXTRA_JSON);
    } catch {
      extra = {};
    }
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      ...extra,
    }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`大模型接口返回 ${res.status}: ${errText.slice(0, 240)}`);
  }

  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("大模型返回内容为空");
  return content;
}

function extractJson<T>(raw: string): T {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : raw)!.trim();
  return JSON.parse(candidate) as T;
}

export const studioServerModule = defineServerModule({
  name: "studio",

  // ── 暴露给 Antigravity 的 MCP 工具与 /api/v1/agent 端点（云端自动生成 + Antigravity 深度精修） ──
  agent: {
    abilities: [
      {
        path: "/drafts",
        title: "今日待发布深度长文草稿",
        ask: "查看云端生成的最新公众号待发长文草稿，方便精修",
        etagPrefix: "studio-drafts",
        cacheControl: "no-store",
        answer: async () => {
          const { drafts } = await readState();
          return [
            "# 今日精选文章（云端待发布长文库）",
            ...drafts.slice(0, 5).map((d) => {
              const chars = countChineseChars(d.sections.map((s) => `${s.heading}\n${s.paragraphs.join("\n")}`).join("\n"));
              return `## ${d.selectedTitle}\n- 日期：${d.date} | 栏目：${d.category} | 状态：${d.status} | 约 ${chars} 中文字符\n- 摘要：${d.digest}\n\n${d.sections.map((s) => `### ${s.heading}\n${s.paragraphs.join("\n\n")}`).join("\n\n")}`;
            }),
          ].join("\n\n---\n\n");
        },
        mcp: {
          tool: "get_drafts",
          use: "to read cloud-generated WeChat draft articles for deep editing",
          description: "读取云端工作台「今日精选文章」中的待发布深度长文初稿（供 Antigravity 深度精修与合规把关）。",
          input: z.object({}),
          run: async () => {
            const { drafts } = await readState();
            const text = drafts.slice(0, 5).map((d) => `【${d.status}】${d.selectedTitle}（${d.date}）\n摘要：${d.digest}`).join("\n\n");
            return { text, structured: { count: drafts.length, drafts: drafts.slice(0, 5) } };
          },
        },
      },
      {
        path: "/infographics",
        title: "一图看懂待发布图谱",
        ask: "查看云端生成的一图看懂图谱与贴图文案",
        etagPrefix: "studio-infographics",
        cacheControl: "no-store",
        answer: async () => {
          const { infographics } = await readState();
          return [
            "# 一图看懂（待发布图谱库）",
            ...infographics.slice(0, 5).map((g) => `## ${g.kicker}${g.mainTitle}（${g.templateLabel}）\n- 状态：${g.status}\n- 配文：${g.postIntro}\n- 标签：${g.postHashtags.join(" ")}`),
          ].join("\n\n");
        },
        mcp: {
          tool: "get_infographics",
          use: "to inspect ready-to-publish infographic charts and captions",
          description: "读取云端工作台「一图看懂」的待发布图谱结构与公众号贴图文案。",
          input: z.object({}),
          run: async () => {
            const { infographics } = await readState();
            const text = infographics.slice(0, 5).map((g) => `【${g.templateLabel}】${g.mainTitle}：${g.postIntro}`).join("\n\n");
            return { text, structured: { count: infographics.length, infographics: infographics.slice(0, 5) } };
          },
        },
      },
    ],
  },

  // ── Studio HTTP 接口（/api/studio/*） ──────────────────────────────────────────────
  http(app) {
    app.get("/api/studio/status", async () => ({
      llmConfigured: Boolean(process.env.LLM_API_KEY?.trim()),
      model: process.env.LLM_MODEL?.trim() || "未配置",
      baseUrlHost: process.env.LLM_BASE_URL ? new URL(process.env.LLM_BASE_URL).host : "api.deepseek.com",
    }));

    app.get("/api/studio/state", async () => readState());

    app.put("/api/studio/agents", async (req, reply) => {
      const body = req.body as { agents?: StudioAgent[] };
      if (!Array.isArray(body?.agents) || body.agents.length === 0) {
        return reply.code(400).send({ error: "agents 不能为空" });
      }
      const state = await readState();
      state.agents = body.agents;
      state.logs = [{ time: nowHHMM(), text: "已更新 10 位像素员工职责与 Prompt 配置（已持久化到服务端）" }, ...state.logs.slice(0, 19)];
      await writeState(state);
      return { ok: true, agents: state.agents };
    });

    app.post("/api/studio/generate-draft", async (req, reply) => {
      const body = (req.body ?? {}) as { topic?: string; category?: string; notes?: string };
      const topic = body.topic?.trim();
      if (!topic) return reply.code(400).send({ error: "请输入选题或新闻标题" });

      const state = await readState();
      const writer = state.agents.find((a) => a.number === 7);
      const complianceOfficer = state.agents.find((a) => a.number === 5);

      const sys = [
        writer?.prompt || "你是「看得懂的李」深度长文主笔。",
        "严格遵守中国大陆公众号合规红线：绝不给任何投资建议、绝不做虚拟货币行情分析或交易诱导、绝不点名指控未经司法定性的个人或企业、绝不使用降维打击/重磅/炸裂/史诗级等 AI 腔词汇。",
        "字数硬标准：正文中文字符总数必须在 1500 至 2200 字之间，分 4–5 个推进式小标题讲透商业逻辑与风险边界。",
        "只返回合法 JSON，结构如下：",
        `{"titleOptions":["标题1","标题2","标题3"],"digest":"60字内摘要","coverPrompt":"封面图构思","sections":[{"heading":"小标题","paragraphs":["段落1","段落2"]}],"factChecks":[{"fact":"关键事实","source":"出处说明"}],"disclaimer":"免责声明"}`,
      ].join("\n");

      const user = `选题方向：${topic}\n栏目：${body.category || "商业逻辑"}\n补充背景或要求：${body.notes || "按五层深度商业拆解结构写透，语言平实克制，像懂行的人跟朋友聊。"}\n风控提醒（${complianceOfficer?.role ?? "员工 5"}）：严禁任何投资引导与行情预测。`;

      try {
        const raw = await callStudioLLM(sys, user, 4500);
        const parsed = extractJson<{
          titleOptions: string[];
          digest: string;
          coverPrompt: string;
          sections: Array<{ heading: string; paragraphs: string[] }>;
          factChecks: Array<{ fact: string; source: string }>;
          disclaimer?: string;
        }>(raw);

        const newDraft: DraftArticle = {
          id: `draft-${Date.now()}`,
          date: todayDate(),
          category: body.category || "深度商业拆解",
          status: "待审核",
          authorAgent: "员工 7 · 深度长文主笔（云端大模型实生成）",
          titleOptions: parsed.titleOptions?.length ? parsed.titleOptions : [topic],
          selectedTitle: parsed.titleOptions?.[0] || topic,
          digest: parsed.digest || "",
          coverPrompt: parsed.coverPrompt || "极简财经科技杂志风格插画",
          sections: (parsed.sections ?? []).map((s, idx) => ({
            ...s,
            illustrationId: idx === 1 ? "ill-treasury-flow" : idx === 2 ? "ill-rate-bar" : undefined,
          })),
          illustrations: INITIAL_DRAFTS[0]!.illustrations,
          factChecks: parsed.factChecks ?? [],
          disclaimer: parsed.disclaimer || "本文仅为商业模式与行业观察，不构成任何投资建议。",
        };

        state.drafts = [newDraft, ...state.drafts.slice(0, 19)];
        const chars = countChineseChars(newDraft.sections.map((s) => `${s.heading}\n${s.paragraphs.join("\n")}`).join("\n"));
        state.logs = [{ time: nowHHMM(), text: `员工 7 完成新深度长文《${newDraft.selectedTitle}》（${chars} 字）→ /drafts` }, ...state.logs.slice(0, 19)];
        await writeState(state);
        return { ok: true, draft: newDraft };
      } catch (err) {
        return reply.code(503).send({ error: err instanceof Error ? err.message : String(err) });
      }
    });

    app.post("/api/studio/generate-infographic", async (req, reply) => {
      const body = (req.body ?? {}) as { topic?: string; template?: InfographicTemplate };
      const topic = body.topic?.trim();
      const template: InfographicTemplate = body.template ?? "mint_table";
      if (!topic) return reply.code(400).send({ error: "请输入一图看懂选题" });

      const state = await readState();
      const designer = state.agents.find((a) => a.number === 9);

      const schemaHint =
        template === "mint_table"
          ? `{"mainTitle":"14字内主标题","subtitleBar":"一句副标题","tableHeaders":["主体","产品/方案","核心门槛/指标","核心亮点","费用/结论"],"tableRows":[{"entity":"名称","productName":"产品名","threshold":"指标","benefits":"亮点30字内","fee":"结论","tier":"PRO"}],"postIntro":"80字内贴图导语","postHashtags":["#一图看懂","#商业逻辑"]}`
          : template === "layered_chain"
            ? `{"mainTitle":"16字内主标题","subtitleBar":"一句副标题","layers":[{"layerName":"上游·名称","subtitle":"定位","nodes":[{"title":"环节","barrier":"壁垒25字内","margin":"毛利/特征","companies":["公司1","公司2"]}]}],"postIntro":"80字内贴图导语","postHashtags":["#一图看懂","#产业链"]}`
            : `{"mainTitle":"14字内主标题","subtitleBar":"一句副标题","cards":[{"title":"环节名","metricTag":"核心数字标签","leaders":"代表公司1 / 公司2","summary":"50字内白话拆解"}],"postIntro":"80字内贴图导语","postHashtags":["#一图看懂","#商业逻辑"]}`;

      const sys = [
        designer?.prompt || "你是「一图看懂」专职设计师。",
        "严格合规：不含投资建议、不含虚拟货币行情引导、不点名未经司法定性的个人或企业。",
        template === "morandi_grid" ? "cards 必须恰好返回 10 项。" : template === "mint_table" ? "tableRows 返回 8–10 项。" : "layers 返回 4 层（上游/中游/下游/终端），每层 2–3 个节点。",
        `只返回合法 JSON：${schemaHint}`,
      ].join("\n");

      try {
        const raw = await callStudioLLM(sys, `请为选题「${topic}」制作一套高信息密度的一图看懂内容。`, 3500);
        const parsed = extractJson<any>(raw);
        const numerals = ["壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖", "拾"];
        const icons = ["chip", "factory", "memory", "fiber", "server", "cooling", "power", "cloud", "brain", "robot"] as const;
        const badgeColors = ["#4338CA", "#991B1B", "#0F766E", "#15803D", "#B45309", "#7E22CE", "#C2410C", "#047857", "#BE123C", "#1D4ED8"];
        const layerColors = [
          { accentColor: "#1D4ED8", bgTint: "#EFF6FF" },
          { accentColor: "#0F766E", bgTint: "#F0FDFA" },
          { accentColor: "#B45309", bgTint: "#FFFBEB" },
          { accentColor: "#9D174D", bgTint: "#FDF2F8" },
        ];

        const post: InfographicPost = {
          id: `info-${Date.now()}`,
          template,
          templateLabel: template === "mint_table" ? "版式 C · 清爽多维对比表" : template === "layered_chain" ? "版式 B · 产业链全景分层图" : "版式 A · 复古十宫格深度图鉴",
          date: todayDate(),
          status: "待发布",
          kicker: template === "mint_table" ? "一图看懂：" : "一图看懂",
          creatorName: "看得懂的李",
          creatorHandle: "@Web3.Chas00",
          mainTitle: parsed.mainTitle || topic,
          subtitleBar: parsed.subtitleBar || "",
          watermark: "公众号 · 看得懂的李",
          footerSource: "资料整理：公开行业资料与财报口径 · 仅作知识科普，不构成投资建议",
          postIntro: parsed.postIntro || "",
          postHashtags: Array.isArray(parsed.postHashtags) ? parsed.postHashtags : ["#一图看懂", "#看得懂的李"],
          ...(template === "mint_table"
            ? {
                tableTheme: "mint_pink" as const,
                tableHeaders: (parsed.tableHeaders?.slice(0, 5) ?? ["主体", "方案", "门槛/指标", "核心亮点", "结论"]) as [string, string, string, string, string],
                tableRows: (parsed.tableRows ?? []).slice(0, 10).map((r: any, i: number) => ({
                  entity: r.entity || `项目 ${i + 1}`,
                  productName: r.productName || "",
                  threshold: r.threshold || "",
                  benefits: r.benefits || "",
                  fee: r.fee || "",
                  cardVisual: {
                    bgFrom: "#18181B",
                    bgTo: "#1E293B",
                    accent: badgeColors[i % badgeColors.length]!,
                    label: String(r.entity || "CARD").slice(0, 8),
                    tier: r.tier || "PRO",
                  },
                })),
              }
            : template === "layered_chain"
              ? {
                  layers: (parsed.layers ?? []).slice(0, 4).map((l: any, i: number) => ({
                    layerName: l.layerName || `第 ${i + 1} 层`,
                    subtitle: l.subtitle || "",
                    ...layerColors[i % 4]!,
                    nodes: l.nodes ?? [],
                  })),
                }
              : {
                  cards: (parsed.cards ?? []).slice(0, 10).map((c: any, i: number) => ({
                    numeral: numerals[i]!,
                    title: c.title || `核心点 ${i + 1}`,
                    headerColor: MORANDI_PALETTE[i % 10]!,
                    iconKind: icons[i % 10]!,
                    badgeColor: badgeColors[i % 10]!,
                    metricTag: c.metricTag || "核心观察",
                    leaders: c.leaders || "行业代表企业",
                    summary: c.summary || "",
                  })),
                }),
        };

        state.infographics = [post, ...state.infographics.slice(0, 14)];
        state.logs = [{ time: nowHHMM(), text: `员工 9 生成新图谱《${post.mainTitle}》（${post.templateLabel}）→ /infographics` }, ...state.logs.slice(0, 19)];
        await writeState(state);
        return { ok: true, infographic: post };
      } catch (err) {
        return reply.code(503).send({ error: err instanceof Error ? err.message : String(err) });
      }
    });

    app.post("/api/studio/compliance-check", async (req, reply) => {
      const body = (req.body ?? {}) as { text?: string; useLLM?: boolean };
      const text = body.text?.trim();
      if (!text) return reply.code(400).send({ error: "请输入待体检文本" });

      const localReport = runComplianceCheck(text);
      if (!body.useLLM || !process.env.LLM_API_KEY?.trim()) {
        return { ...localReport, aiNote: null };
      }

      try {
        const raw = await callStudioLLM(
          "你是中国大陆公众号合规风控总监。审查输入稿件是否存在隐晦的投资引导、虚拟货币行情分析、未经司法定性的个人/企业指控或政治敏感表述。只返回 JSON：{\"aiNote\":\"80字以内具体风险复核结论与改写建议\"}",
          text.slice(0, 4000),
          500,
        );
        const parsed = extractJson<{ aiNote?: string }>(raw);
        return { ...localReport, aiNote: parsed.aiNote ?? null };
      } catch {
        return { ...localReport, aiNote: null };
      }
    });
  },
});
