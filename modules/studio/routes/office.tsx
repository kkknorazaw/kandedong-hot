import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  DEFAULT_AGENTS,
  loadLocal,
  runComplianceCheck,
  saveLocal,
  type AgentStatus,
  type StudioAgent,
} from "../data";

export function meta() {
  return [{ title: "虚拟办公室（10 位 AI 员工联动台） · 看得懂" }];
}

const STORAGE_KEY = "kandedong_studio_agents_v1";

type LightMode = "Day" | "Evening" | "Night";

const STATUS_META: Record<AgentStatus, { label: string; color: string; dot: string }> = {
  Working: { label: "Working", color: "#A855F7", dot: "bg-purple-500" },
  Browsing: { label: "Browsing", color: "#10B981", dot: "bg-emerald-500" },
  Auditing: { label: "Auditing", color: "#EF4444", dot: "bg-rose-500" },
  Thinking: { label: "Thinking", color: "#F59E0B", dot: "bg-amber-500" },
  Idle: { label: "Idle", color: "#64748B", dot: "bg-slate-400" },
};

/** 10 张工位在等角房间里的坐标（分 4 块彩色地毯：紫 4 / 红 2 / 蓝 2 / 绿 2）。 */
const DESK_POSITIONS: Array<{ x: number; y: number }> = [
  // 紫色地毯（左上 4 工位：总编室 + 情报部 + 策划部）
  { x: 255, y: 158 },
  { x: 315, y: 126 },
  { x: 315, y: 190 },
  { x: 375, y: 158 },
  // 红色地毯（左下 2 工位：员工 5 合规风控 + 员工 6 事实核验）
  { x: 185, y: 268 },
  { x: 245, y: 300 },
  // 蓝色地毯（右上 2 工位：员工 7 长文主笔 + 员工 8 文章插图）
  { x: 475, y: 215 },
  { x: 535, y: 247 },
  // 绿色地毯（右下 2 工位：员工 9 一图看懂 + 员工 10 数字安全）
  { x: 595, y: 280 },
  { x: 655, y: 312 },
];

export default function VirtualOfficePage() {
  const [agents, setAgents] = useState<StudioAgent[]>(() => loadLocal(STORAGE_KEY, DEFAULT_AGENTS));
  const [selectedId, setSelectedId] = useState<string>(agents[4]?.id ?? agents[0]!.id); // 默认聚焦员工 5（合规风控）
  const [lightMode, setLightMode] = useState<LightMode>("Night");
  const [running, setRunning] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [saveTip, setSaveTip] = useState<string | null>(null);
  const [auditInput, setAuditInput] = useState("");
  const [activityLog, setActivityLog] = useState<Array<{ time: string; text: string }>>([
    { time: "08:00", text: "员工 1 完成《第 1 期 · 财经科技日报》编排并推送到 /daily" },
    { time: "08:12", text: "员工 7 + 员工 8 产出 2 篇待发长文与 4 张原创插图 → /drafts" },
    { time: "08:20", text: "员工 9 完成 2 套莫兰迪十宫格《一图看懂》长图 → /infographics" },
    { time: "08:25", text: "员工 5（合规风控）完成全部待发内容红线体检，0 处高危项" },
  ]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const active = agents.find((a) => a.id === selectedId) ?? agents[0]!;
  const auditReport = useMemo(() => (auditInput.trim() ? runComplianceCheck(auditInput) : null), [auditInput]);

  const updateAgent = (id: string, patch: Partial<StudioAgent>) => {
    const next = agents.map((a) => (a.id === id ? { ...a, ...patch } : a));
    setAgents(next);
    saveLocal(STORAGE_KEY, next);
  };

  const runCycleOnce = () => {
    const nowStr = new Date().toTimeString().slice(0, 5);
    const statuses: AgentStatus[] = ["Working", "Browsing", "Thinking", "Auditing", "Working"];
    const next = agents.map((a, idx) => ({
      ...a,
      status: a.number === 5 ? "Auditing" : statuses[(idx + elapsedSec) % statuses.length]!,
    }));
    setAgents(next);
    saveLocal(STORAGE_KEY, next);
    setActivityLog((prev) => [
      { time: nowStr, text: "已触发全员 10 位员工同步巡检：信源采集 → 选题 → 长文/图谱 → 员工 5 合规预检" },
      ...prev.slice(0, 7),
    ]);
  };

  const resetDefaults = () => {
    setAgents(DEFAULT_AGENTS);
    saveLocal(STORAGE_KEY, DEFAULT_AGENTS);
    setSaveTip("已恢复 10 位员工默认职责配置");
    setTimeout(() => setSaveTip(null), 2200);
  };

  const bgPalette =
    lightMode === "Day"
      ? { canvas: "#0F172A", floor: "#C89B6E", floorSide: "#9C734B", glow: 0.25 }
      : lightMode === "Evening"
        ? { canvas: "#0B1020", floor: "#9B6F4B", floorSide: "#734F34", glow: 0.55 }
        : { canvas: "#060B14", floor: "#724F35", floorSide: "#4D3321", glow: 0.9 };

  const formatClock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
      {/* 顶部栏 */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B1220] px-4 py-3 text-slate-100">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2 text-base font-bold">
            <span className="inline-block size-2.5 rounded-full bg-emerald-400" />
            虚拟办公室 · 10 位 AI 员工联动台
          </span>
          <span className="text-xs text-slate-400">
            {running ? `协同运行中 ${formatClock(elapsedSec)}` : "已暂停"} · 阶段 1 已就绪（职责可随时细分微调）
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex overflow-hidden rounded-lg border border-slate-700 text-xs">
            {(["Day", "Evening", "Night"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLightMode(m)}
                className={`px-2.5 py-1 font-medium ${lightMode === m ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-300 hover:bg-slate-800"}`}
              >
                {m === "Day" ? "白天" : m === "Evening" ? "黄昏" : "夜间"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={runCycleOnce}
            className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            让全员巡检一轮
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              running ? "bg-rose-600 text-white hover:bg-rose-500" : "bg-emerald-600 text-white hover:bg-emerald-500"
            }`}
          >
            {running ? "暂停联动" : "恢复联动"}
          </button>
        </div>
      </div>

      {/* 主体：左 3D 等角虚拟办公室 + 活动流，右选中员工职责微调 + 员工 5 合规入口 */}
      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.9fr]">
        <div className="space-y-5">
          {/* 等角 3D 虚拟办公室舞台 */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#060B14] p-3 text-slate-100">
            <div className="mb-2 flex items-center justify-between px-1 text-xs text-slate-400">
              <span>3D 等角虚拟办公室 · 10 个工位（4 色部门地毯 + 讨论桌 + 玻璃会议室）</span>
              <span>点击任意工位聚焦并微调职责</span>
            </div>

            <svg viewBox="0 0 860 470" className="h-auto w-full rounded-lg" style={{ background: bgPalette.canvas }}>
              <defs>
                <filter id="screenGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* 等角木地板主体 + 厚度边 */}
              <polygon points="430,36 800,226 430,432 60,226" fill={bgPalette.floor} stroke="#2B1D12" strokeWidth="2" />
              <polygon points="60,226 430,432 430,448 60,242" fill={bgPalette.floorSide} />
              <polygon points="800,226 430,432 430,448 800,242" fill="#3B2618" />

              {/* 四块部门彩色地毯 */}
              {/* 紫地毯：总编/情报/策划（4 工位） */}
              <polygon points="315,92 435,156 315,222 195,156" fill="#6D28D9" fillOpacity="0.62" stroke="#A78BFA" strokeOpacity="0.5" />
              {/* 红地毯：风控与事实核验（2 工位） */}
              <polygon points="215,222 308,272 215,326 122,272" fill="#BE123C" fillOpacity="0.62" stroke="#FDA4AF" strokeOpacity="0.5" />
              {/* 蓝地毯：长文与插图（2 工位） */}
              <polygon points="505,172 600,222 505,274 410,222" fill="#1D4ED8" fillOpacity="0.62" stroke="#93C5FD" strokeOpacity="0.5" />
              {/* 绿地毯：一图看懂与安全（2 工位） */}
              <polygon points="625,238 720,288 625,340 530,288" fill="#15803D" fillOpacity="0.62" stroke="#86EFAC" strokeOpacity="0.5" />

              {/* 圆形讨论桌 */}
              <ellipse cx="365" cy="316" rx="34" ry="20" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
              <circle cx="332" cy="316" r="7" fill="#1E293B" />
              <circle cx="398" cy="316" r="7" fill="#1E293B" />
              <circle cx="365" cy="292" r="7" fill="#1E293B" />
              <circle cx="365" cy="340" r="7" fill="#1E293B" />

              {/* 玻璃会议室 */}
              <polygon points="485,305 585,358 495,408 395,355" fill="#38BDF8" fillOpacity="0.12" stroke="#7DD3FC" strokeOpacity="0.65" strokeWidth="1.5" />
              <polygon points="395,355 495,408 495,362 395,309" fill="#38BDF8" fillOpacity="0.08" stroke="#7DD3FC" strokeOpacity="0.5" />
              <polygon points="585,358 495,408 495,362 585,312" fill="#38BDF8" fillOpacity="0.06" stroke="#7DD3FC" strokeOpacity="0.45" />
              {/* 会议室长桌 */}
              <polygon points="490,338 538,363 496,386 448,361" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />

              {/* 10 个工位与员工 */}
              {agents.slice(0, 10).map((agent, idx) => {
                const pos = DESK_POSITIONS[idx]!;
                const meta = STATUS_META[agent.status];
                const isSelected = agent.id === active.id;
                return (
                  <g
                    key={agent.id}
                    onClick={() => setSelectedId(agent.id)}
                    className="cursor-pointer"
                  >
                    {/* 选中高亮光环 */}
                    {isSelected && (
                      <ellipse cx={pos.x} cy={pos.y + 8} rx="32" ry="18" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="4 3" />
                    )}
                    {/* 办公桌 */}
                    <polygon
                      points={`${pos.x},${pos.y - 12} ${pos.x + 26},${pos.y + 2} ${pos.x},${pos.y + 16} ${pos.x - 26},${pos.y + 2}`}
                      fill="#E5C8A8"
                      stroke="#5C4028"
                      strokeWidth="1.2"
                    />
                    {/* 发光显示器 */}
                    <rect
                      x={pos.x - 10}
                      y={pos.y - 18}
                      width="20"
                      height="13"
                      rx="2"
                      fill={meta.color}
                      fillOpacity={0.35 + bgPalette.glow * 0.65}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                      filter="url(#screenGlow)"
                    />
                    {/* 员工头像圆点 + 编号 */}
                    <circle cx={pos.x} cy={pos.y + 14} r="10" fill="#0F172A" stroke={meta.color} strokeWidth="2" />
                    <text x={pos.x} y={pos.y + 18} textAnchor="middle" fontSize="10" fontWeight="700" fill="#F8FAFC">
                      {agent.number}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* 图例 */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
              <div className="flex flex-wrap gap-3">
                {(Object.keys(STATUS_META) as AgentStatus[]).map((st) => (
                  <span key={st} className="flex items-center gap-1.5">
                    <span className={`inline-block size-2 rounded-full ${STATUS_META[st].dot}`} />
                    {STATUS_META[st].label}
                  </span>
                ))}
              </div>
              <button type="button" onClick={resetDefaults} className="text-slate-400 hover:text-slate-200">
                重置默认职责
              </button>
            </div>
          </div>

          {/* 10 人团队清单 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-bold text-ink">Team · 团队（10 人）</div>
              <span className="text-xs text-ink-3">点击任意成员查看产出或微调职责</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {agents.map((a) => {
                const on = a.id === active.id;
                const meta = STATUS_META[a.status];
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                      on ? "border-accent bg-accent/10" : "border-line bg-bg hover:bg-bg-sunk"
                    }`}
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      {a.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-ink">
                          {a.name} · {a.role}
                        </span>
                        <span className="shrink-0 rounded-full border border-line px-1.5 py-0.5 text-[10px] text-ink-3">
                          {meta.label}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-ink-3">{a.currentTask}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 最近协作日志 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="mb-2 text-sm font-bold text-ink">真实任务协同日志</div>
            <ul className="space-y-1.5 text-xs text-ink-3">
              {activityLog.map((log, i) => (
                <li key={i} className="flex gap-2">
                  <span className="shrink-0 font-mono text-accent">{log.time}</span>
                  <span className="text-ink">{log.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 右侧：当前聚焦员工详情/职责编辑 + 员工 5 合规预检独立端口 */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-accent">{active.department} · 工位 #{active.number}</div>
                <h2 className="text-base font-bold text-ink">
                  {active.name} · {active.role}
                </h2>
              </div>
              <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-ink">
                {active.status}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {active.capabilities.map((cap) => (
                <span key={cap} className="rounded bg-bg-sunk px-2 py-0.5 text-[11px] text-ink-3">
                  {cap}
                </span>
              ))}
            </div>

            {active.lastOutputTitle && active.lastOutputLink && (
              <div className="mt-3 rounded-lg border border-line bg-bg p-2.5 text-xs">
                <div className="text-ink-3">最近产出（点击直达）：</div>
                <Link to={active.lastOutputLink} className="mt-0.5 block font-semibold text-accent hover:underline">
                  → {active.lastOutputTitle}
                </Link>
              </div>
            )}

            <label className="mt-3 block text-xs font-medium text-ink-3">
              岗位名称（可随时细化）
              <input
                value={active.role}
                onChange={(e) => updateAgent(active.id, { role: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            <label className="mt-3 block text-xs font-medium text-ink-3">
              当前任务描述
              <input
                value={active.currentTask}
                onChange={(e) => updateAgent(active.id, { currentTask: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            <label className="mt-3 block text-xs font-medium text-ink-3">
              专属 Prompt / 职责说明（自动保存，阶段 2 接入模型直接生效）
              <textarea
                rows={4}
                value={active.prompt}
                onChange={(e) => updateAgent(active.id, { prompt: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-bg p-2.5 text-xs leading-relaxed text-ink outline-none focus:border-accent"
              />
            </label>

            {saveTip && <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">{saveTip}</div>}
          </div>

          {/* 员工 5 专属：独立合规风控手动导入端口 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-ink">员工 5 · 公众号合规预检口</div>
              <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                红线防封
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-3">
              把任意待发稿件或草稿粘贴进来，员工 5 自动检查投资引导、币圈行情、名誉侵权和 AI 腔词：
            </p>
            <textarea
              rows={5}
              value={auditInput}
              onChange={(e) => setAuditInput(e.target.value)}
              placeholder="粘贴标题或正文草稿（例如试试输入“抄底”“降维打击”查看拦截效果）……"
              className="mt-2.5 w-full rounded-lg border border-line bg-bg p-2.5 text-xs text-ink outline-none focus:border-accent"
            />
            {auditReport && (
              <div className="mt-3 rounded-lg border border-line bg-bg p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">预检得分：{auditReport.score} / 100</span>
                  <span
                    className={`font-semibold ${
                      auditReport.level === "safe"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : auditReport.level === "caution"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {auditReport.level === "safe" ? "通过" : auditReport.level === "caution" ? "建议微调" : "高危拦截"}
                  </span>
                </div>
                <p className="mt-1 text-ink-3">{auditReport.summary}</p>
                {auditReport.hits.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {auditReport.hits.map((h, i) => (
                      <li key={i} className="rounded border border-line bg-bg-elevated p-2">
                        <span className="font-semibold text-rose-600 dark:text-rose-400">[{h.category}]</span> 「{h.matched}」
                        <div className="mt-0.5 text-ink-3">{h.advice}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
