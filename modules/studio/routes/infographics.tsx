import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  INITIAL_INFOGRAPHICS,
  loadLocal,
  runComplianceCheck,
  saveLocal,
  type InfographicPost,
} from "../data";

export function meta() {
  return [{ title: "一图看懂（待发布图谱库） · 看得懂" }];
}

const STORAGE_KEY = "kandedong_studio_infographics_v1";

/** 自动换行绘制中文文字，返回绘制结束后的 y 坐标。 */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 5,
) {
  let line = "";
  let curY = y;
  let linesDrawn = 0;
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      linesDrawn++;
      if (linesDrawn >= maxLines) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = ch;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

/** 100% 还原账号原有复古莫兰迪十宫格风格，导出 1080×1560 高清 PNG 长图。 */
function exportInfographicPng(post: InfographicPost) {
  const W = 1080;
  const H = 1560;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const font = "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";

  // 1. 米白纸张质感背景 + 外框
  ctx.fillStyle = "#F6F3EC";
  ctx.fillRect(0, 0, W, H);

  // 细微底纹点阵
  ctx.fillStyle = "rgba(120, 110, 95, 0.05)";
  for (let gx = 20; gx < W; gx += 24) {
    for (let gy = 20; gy < H; gy += 24) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  ctx.strokeStyle = "#8C8478";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // 2. 顶部区域：左上「一图看懂」，右上创作者标签，居中超大黑体标题
  ctx.strokeStyle = "#B8B0A4";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, 152, 48);
  ctx.fillStyle = "#1F2937";
  ctx.font = `700 28px ${font}`;
  ctx.textAlign = "center";
  ctx.fillText(post.kicker, 112, 70);

  // 右上创作者徽章
  ctx.beginPath();
  ctx.arc(856, 60, 20, 0, Math.PI * 2);
  ctx.fillStyle = "#176B75";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 18px ${font}`;
  ctx.fillText("李", 856, 67);
  ctx.textAlign = "left";
  ctx.fillStyle = "#1F2937";
  ctx.font = `700 18px ${font}`;
  ctx.fillText(post.creatorName, 886, 56);
  ctx.fillStyle = "#6B7280";
  ctx.font = `500 14px ${font}`;
  ctx.fillText(post.creatorHandle, 886, 76);

  // 超大主标题
  ctx.textAlign = "center";
  ctx.fillStyle = "#111827";
  ctx.font = `900 58px ${font}`;
  ctx.fillText(post.mainTitle, W / 2, 160);

  // 3. 2 列 × 5 行 莫兰迪十宫格卡片
  const startY = 195;
  const colGap = 18;
  const rowGap = 16;
  const cardW = (W - 72 - colGap) / 2; // 495
  const cardH = 248;

  post.cards.slice(0, 10).forEach((card, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 36 + col * (cardW + colGap);
    const y = startY + row * (cardH + rowGap);

    // 卡片白底 + 细边框
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = "#C9C2B8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, cardW, cardH);

    // 顶部莫兰迪色条
    const barH = 48;
    ctx.fillStyle = card.headerColor;
    ctx.fillRect(x, y, cardW, barH);

    // 左上角繁体数字印章（壹..拾）
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 12, y + 10, 28, 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 17px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(card.numeral, x + 26, y + 30);

    // 卡片标题
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 24px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(card.title, x + cardW / 2 + 12, y + 33);

    // 左侧圆形徽章
    const cx = x + 76;
    const cy = y + barH + (cardH - barH) / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = card.headerColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = card.badgeColor;
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 22px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(card.monogram, cx, cy + 8);

    // 右侧正文简介
    ctx.textAlign = "left";
    ctx.fillStyle = "#262626";
    ctx.font = `500 20px ${font}`;
    drawWrappedText(ctx, card.summary, x + 144, y + barH + 38, cardW - 162, 31, 5);
  });

  // 4. 底部右下角水印
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(100, 116, 139, 0.72)";
  ctx.font = `600 18px ${font}`;
  ctx.fillText(post.watermark, W - 40, H - 32);

  const a = document.createElement("a");
  a.download = `${post.mainTitle}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

export default function InfographicsPage() {
  const [posts, setPosts] = useState<InfographicPost[]>(() => loadLocal(STORAGE_KEY, INITIAL_INFOGRAPHICS));
  const [activeId, setActiveId] = useState<string>(posts[0]?.id ?? "");
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const active = posts.find((p) => p.id === activeId) ?? posts[0]!;

  const updatePost = (patch: Partial<InfographicPost>) => {
    const next = posts.map((p) => (p.id === active.id ? { ...p, ...patch } : p));
    setPosts(next);
    saveLocal(STORAGE_KEY, next);
  };

  const fullCopyText = useMemo(() => {
    const list = active.cards.map((c) => `${c.numeral}、${c.title}：${c.summary}`).join("\n");
    return `${active.kicker}：${active.mainTitle}\n\n${active.postIntro}\n\n${list}\n\n${active.postHashtags.join(" ")}`;
  }, [active]);

  const compliance = useMemo(() => runComplianceCheck(fullCopyText), [fullCopyText]);

  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(fullCopyText);
      setToast("已复制公众号贴图文案与话题标签");
      setTimeout(() => setToast(null), 2600);
    } catch {
      setToast("复制失败，请手动复制");
      setTimeout(() => setToast(null), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-[1080px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <div className="text-xs font-medium tracking-wide text-accent">待发布图谱库 · 员工 9（一图看懂设计师）按你原有的莫兰迪十宫格风格制作</div>
          <h1 className="mt-1 text-2xl font-bold text-ink">一图看懂</h1>
          <p className="mt-1 text-sm text-ink-3">延续你账号自然流量最好的「复古米白底 + 莫兰迪分色标题条 + 壹至拾印章」长图模板，点击任意卡片即可微调文字并一键导出 1080px 高清 PNG。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportInfographicPng(active)}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            一键导出高清 PNG 长图
          </button>
          <button
            type="button"
            onClick={copyCaption}
            className="rounded-lg border border-line bg-bg-elevated px-3.5 py-2 text-sm font-medium text-ink hover:bg-bg-sunk"
          >
            复制公众号贴图文案
          </button>
        </div>
      </div>

      {toast && (
        <div className="mb-4 rounded-lg bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {toast}
        </div>
      )}

      {/* 图谱切换 */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {posts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActiveId(p.id);
                setEditingIdx(null);
              }}
              className={`rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                p.id === active.id
                  ? "border-accent bg-accent/10 text-ink"
                  : "border-line bg-bg-elevated text-ink-3 hover:text-ink"
              }`}
            >
              {p.kicker}：{p.mainTitle}（{p.status}）
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`rounded-full px-2.5 py-1 font-semibold ${
              compliance.level === "safe"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
            }`}
          >
            员工 5 合规分 {compliance.score}
          </span>
          <Link to="/office" className="text-accent hover:underline">
            查看员工 9
          </Link>
        </div>
      </div>

      {/* 主体：左长图预览（100% 还原原有视觉），右快速编辑与文案 */}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* 复古莫兰迪十宫格预览画布 */}
        <div className="overflow-hidden rounded-xl border-2 border-[#8C8478] bg-[#F6F3EC] p-4 text-[#1F2937] shadow-sm sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="border border-[#B8B0A4] px-3 py-1 text-base font-bold tracking-wider text-[#1F2937]">
              {active.kicker}
            </span>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#176B75] text-xs font-bold text-white">李</span>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#1F2937]">{active.creatorName}</div>
                <div className="text-[10px] text-[#6B7280]">{active.creatorHandle}</div>
              </div>
            </div>
          </div>

          <h2 className="mb-4 text-center text-2xl font-black tracking-tight text-[#111827] sm:text-3xl">
            {active.mainTitle}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {active.cards.map((card, idx) => (
              <div
                key={idx}
                onClick={() => setEditingIdx(idx)}
                title="点击在右侧微调这张卡片的标题和简介"
                className={`cursor-pointer overflow-hidden border bg-white transition-all ${
                  editingIdx === idx ? "border-accent ring-2 ring-accent/40" : "border-[#C9C2B8] hover:border-[#8C8478]"
                }`}
              >
                <div
                  className="relative flex items-center justify-center py-1.5 text-white"
                  style={{ backgroundColor: card.headerColor, paddingLeft: 34, paddingRight: 12 }}
                >
                  <span
                    className="flex items-center justify-center border border-white/75 text-[11px] font-bold"
                    style={{ position: "absolute", left: 8, width: 20, height: 20 }}
                  >
                    {card.numeral}
                  </span>
                  <span className="truncate text-sm font-bold tracking-wide">{card.title}</span>
                </div>
                <div className="flex items-center gap-3 p-3">
                  <div
                    className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 bg-white p-1"
                    style={{ borderColor: card.headerColor }}
                  >
                    <span
                      className="flex size-full items-center justify-center rounded-full text-xs font-extrabold text-white"
                      style={{ backgroundColor: card.badgeColor }}
                    >
                      {card.monogram}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#262626]">{card.summary}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 text-right text-[11px] font-medium text-[#64748B]">{active.watermark}</div>
        </div>

        {/* 右侧：在线编辑卡片 + 公众号贴图文案 */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="text-sm font-bold text-ink">主标题与状态微调</div>
            <label className="mt-3 block text-xs text-ink-3">
              主标题
              <input
                value={active.mainTitle}
                onChange={(e) => updatePost({ mainTitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-sm text-ink outline-none focus:border-accent"
              />
            </label>
            <div className="mt-3 flex gap-1.5">
              {(["待发布", "已微调", "已发布"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updatePost({ status: st })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    active.status === st ? "bg-accent text-white" : "border border-line bg-bg text-ink-3 hover:text-ink"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {editingIdx !== null && active.cards[editingIdx] ? (
            <div className="rounded-xl border border-accent bg-bg-elevated p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-ink">
                  正在编辑卡片「{active.cards[editingIdx]!.numeral}」
                </div>
                <button type="button" onClick={() => setEditingIdx(null)} className="text-xs text-ink-3 hover:text-ink">
                  完成
                </button>
              </div>
              <label className="mt-2.5 block text-xs text-ink-3">
                卡片标题
                <input
                  value={active.cards[editingIdx]!.title}
                  onChange={(e) => {
                    const nextCards = active.cards.map((c, i) => (i === editingIdx ? { ...c, title: e.target.value } : c));
                    updatePost({ cards: nextCards, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
              <label className="mt-2.5 block text-xs text-ink-3">
                徽章短词（2–4 字）
                <input
                  value={active.cards[editingIdx]!.monogram}
                  onChange={(e) => {
                    const nextCards = active.cards.map((c, i) => (i === editingIdx ? { ...c, monogram: e.target.value } : c));
                    updatePost({ cards: nextCards, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
              <label className="mt-2.5 block text-xs text-ink-3">
                白话简介
                <textarea
                  rows={4}
                  value={active.cards[editingIdx]!.summary}
                  onChange={(e) => {
                    const nextCards = active.cards.map((c, i) => (i === editingIdx ? { ...c, summary: e.target.value } : c));
                    updatePost({ cards: nextCards, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg p-2 text-xs leading-relaxed text-ink outline-none focus:border-accent"
                />
              </label>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-bg-elevated p-4 text-xs text-ink-3">
              提示：点击左侧十宫格里的任意一张卡片，即可直接修改它的标题、徽章字和白话简介，改完点击右上角「一键导出高清 PNG 长图」。
            </div>
          )}

          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="text-sm font-bold text-ink">配套公众号贴图文案</div>
            <p className="mt-2 text-xs leading-relaxed text-ink">{active.postIntro}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {active.postHashtags.map((tag) => (
                <span key={tag} className="rounded bg-bg-sunk px-2 py-0.5 text-[11px] text-accent">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
