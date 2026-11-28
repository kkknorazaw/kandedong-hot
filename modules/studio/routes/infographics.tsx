import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  INITIAL_INFOGRAPHICS,
  loadLocal,
  runComplianceCheck,
  saveLocal,
  type InfographicPost,
  type MorandiCardItem,
} from "../data";

export function meta() {
  return [{ title: "一图看懂（三套高转发精细版式） · 看得懂" }];
}

const STORAGE_KEY = "kandedong_studio_infographics_v2";

const TABLE_THEMES = {
  mint_pink: {
    label: "薄荷玫红（金融卡风）",
    outerGrad: "linear-gradient(135deg, #FCE4EC 0%, #E0F7FA 50%, #FCE4EC 100%)",
    dashBorder: "#54B9C6",
    bannerBg: "#8FD9D2",
    kickerColor: "#E12D74",
    headerBg: "#CCF4EE",
    headerText: "#E12D74",
    gridLine: "#54B9C6",
    zebraBg: "#F1FCFA",
    canvasOuterA: "#FCE4EC",
    canvasOuterB: "#E0F7FA",
  },
  sky_teal: {
    label: "雾蓝深青（科技对比风）",
    outerGrad: "linear-gradient(135deg, #E0F2FE 0%, #EEF2FF 100%)",
    dashBorder: "#3B82F6",
    bannerBg: "#BAE6FD",
    kickerColor: "#0369A1",
    headerBg: "#DBEAFE",
    headerText: "#1D4ED8",
    gridLine: "#60A5FA",
    zebraBg: "#F8FAFC",
    canvasOuterA: "#E0F2FE",
    canvasOuterB: "#EEF2FF",
  },
  gold_ink: {
    label: "暖金墨黑（资管财团风）",
    outerGrad: "linear-gradient(135deg, #FEF3C7 0%, #F5F5F4 100%)",
    dashBorder: "#B45309",
    bannerBg: "#FDE68A",
    kickerColor: "#92400E",
    headerBg: "#FEF3C7",
    headerText: "#92400E",
    gridLine: "#D97706",
    zebraBg: "#FFFBEB",
    canvasOuterA: "#FEF3C7",
    canvasOuterB: "#F5F5F4",
  },
} as const;

/** 定制矢量行业图标（彻底告别干瘪三字母）。 */
function IndustryIcon({ kind, size = 24 }: { kind: MorandiCardItem["iconKind"]; size?: number }) {
  const props = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "#FFFFFF", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "chip":
      return <svg {...props}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5" /></svg>;
    case "factory":
      return <svg {...props}><path d="M2 20h20V9l-6 4V9l-6 4V4H2v16Z" /><path d="M6 16h2M12 16h2M17 16h2" /></svg>;
    case "memory":
      return <svg {...props}><rect x="3" y="5" width="18" height="4" rx="1" /><rect x="3" y="11" width="18" height="4" rx="1" /><rect x="3" y="17" width="18" height="4" rx="1" /></svg>;
    case "fiber":
      return <svg {...props}><circle cx="5" cy="12" r="2.5" /><circle cx="19" cy="6" r="2.5" /><circle cx="19" cy="18" r="2.5" /><path d="M7.5 11l9-4M7.5 13l9 4" /></svg>;
    case "server":
      return <svg {...props}><rect x="3" y="3" width="18" height="7" rx="1.5" /><rect x="3" y="14" width="18" height="7" rx="1.5" /><circle cx="7" cy="6.5" r="1" fill="#fff" /><circle cx="7" cy="17.5" r="1" fill="#fff" /></svg>;
    case "cooling":
      return <svg {...props}><path d="M12 2v20M4.93 4.93l14.14 14.14M2 12h20M4.93 19.07L19.07 4.93" /></svg>;
    case "power":
      return <svg {...props}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>;
    case "cloud":
      return <svg {...props}><path d="M17.5 19H9a5 5 0 1 1 1.2-9.85A6 6 0 0 1 21 12.5 4.5 4.5 0 0 1 17.5 19Z" /></svg>;
    case "brain":
      return <svg {...props}><circle cx="12" cy="12" r="8" /><path d="M9 10a3 3 0 0 1 6 0c0 2-3 2-3 4M12 17h.01" /></svg>;
    case "robot":
      return <svg {...props}><rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6" /></svg>;
  }
}

function drawWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
  maxLines = 4,
) {
  let line = "";
  let cy = y;
  let count = 0;
  for (const ch of text) {
    const next = line + ch;
    if (ctx.measureText(next).width > maxW && line.length > 0) {
      count++;
      if (count >= maxLines) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, cy);
        return cy + lineH;
      }
      ctx.fillText(line, x, cy);
      line = ch;
      cy += lineH;
    } else {
      line = next;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineH;
  }
  return cy;
}

/** 三套版式统一的高清 1200px PNG 长图导出引擎（所见即所得）。 */
function exportInfographicPng(post: InfographicPost) {
  const font = "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const W = 1200;

  if (post.template === "mint_table" && post.tableRows && post.tableHeaders) {
    const theme = TABLE_THEMES[post.tableTheme ?? "mint_pink"];
    const rowH = 112;
    const headerH = 58;
    const topH = 210;
    const H = topH + headerH + post.tableRows.length * rowH + 86;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;

    // 渐变外底 + 虚线描边
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.canvasOuterA);
    grad.addColorStop(0.5, theme.canvasOuterB);
    grad.addColorStop(1, theme.canvasOuterA);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.setLineDash([10, 7]);
    ctx.strokeStyle = theme.dashBorder;
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.restore();

    // 顶部圆角薄荷栏
    ctx.fillStyle = theme.bannerBg;
    ctx.fillRect(36, 36, W - 72, 148);
    ctx.fillStyle = theme.kickerColor;
    ctx.font = `900 36px ${font}`;
    ctx.textAlign = "left";
    ctx.fillText(post.kicker, 58, 86);

    // 右上创作者头像
    ctx.beginPath();
    ctx.arc(976, 68, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#176B75";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 20px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText("李", 976, 75);
    ctx.textAlign = "left";
    ctx.fillStyle = "#111827";
    ctx.font = `700 18px ${font}`;
    ctx.fillText(post.creatorName, 1006, 65);
    ctx.fillStyle = "#475569";
    ctx.font = `500 14px ${font}`;
    ctx.fillText(post.creatorHandle, 1006, 84);

    // 主标题
    ctx.textAlign = "center";
    ctx.fillStyle = "#111827";
    ctx.font = `900 58px ${font}`;
    ctx.fillText(post.mainTitle, W / 2, 160);

    // 表格主体
    const tx = 36;
    const tw = W - 72; // 1128
    const cols = [150, 320, 210, 288, 160];
    const colX = [tx, tx + 150, tx + 470, tx + 680, tx + 968];

    // 表头
    ctx.fillStyle = theme.headerBg;
    ctx.fillRect(tx, topH, tw, headerH);
    ctx.fillStyle = theme.headerText;
    ctx.font = `900 25px ${font}`;
    ctx.textAlign = "center";
    post.tableHeaders.forEach((h, i) => {
      ctx.fillText(h, colX[i]! + cols[i]! / 2, topH + 38);
    });

    // 数据行
    post.tableRows.forEach((row, idx) => {
      const ry = topH + headerH + idx * rowH;
      ctx.fillStyle = idx % 2 === 0 ? "#FFFFFF" : theme.zebraBg;
      ctx.fillRect(tx, ry, tw, rowH);

      // Col 1: 银行名
      ctx.fillStyle = "#111827";
      ctx.font = `800 24px ${font}`;
      ctx.textAlign = "center";
      ctx.fillText(row.entity, colX[0]! + cols[0]! / 2, ry + 64);

      // Col 2: 微缩卡面 + 卡种名
      const cx = colX[1]! + 14;
      const cy = ry + 18;
      const cw = 122;
      const ch = 76;
      const cg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
      cg.addColorStop(0, row.cardVisual.bgFrom);
      cg.addColorStop(1, row.cardVisual.bgTo);
      ctx.fillStyle = cg;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = row.cardVisual.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.fillStyle = row.cardVisual.accent;
      ctx.font = `700 12px ${font}`;
      ctx.textAlign = "left";
      ctx.fillText(row.cardVisual.label, cx + 8, cy + 22);
      ctx.fillStyle = "#E5E7EB";
      ctx.font = `700 10px ${font}`;
      ctx.fillText(row.cardVisual.tier, cx + 8, cy + 64);

      ctx.fillStyle = "#111827";
      ctx.font = `700 20px ${font}`;
      drawWrapped(ctx, row.productName, cx + cw + 14, ry + 48, cols[1]! - cw - 34, 28, 3);

      // Col 3: 资产门槛
      ctx.fillStyle = "#111827";
      ctx.font = `700 20px ${font}`;
      drawWrapped(ctx, row.threshold, colX[2]! + 14, ry + 48, cols[2]! - 28, 28, 3);

      // Col 4: 核心权益
      ctx.fillStyle = "#1F2937";
      ctx.font = `500 19px ${font}`;
      drawWrapped(ctx, row.benefits, colX[3]! + 14, ry + 38, cols[3]! - 28, 27, 3);

      // Col 5: 年费
      ctx.fillStyle = "#111827";
      ctx.font = `700 19px ${font}`;
      drawWrapped(ctx, row.fee, colX[4]! + 12, ry + 48, cols[4]! - 24, 27, 3);
    });

    // 表格网格线
    ctx.strokeStyle = theme.gridLine;
    ctx.lineWidth = 1.8;
    const totalTableH = headerH + post.tableRows.length * rowH;
    ctx.strokeRect(tx, topH, tw, totalTableH);
    for (let i = 1; i < cols.length; i++) {
      ctx.beginPath();
      ctx.moveTo(colX[i]!, topH);
      ctx.lineTo(colX[i]!, topH + totalTableH);
      ctx.stroke();
    }
    for (let r = 0; r <= post.tableRows.length; r++) {
      const y = topH + headerH + r * rowH;
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx + tw, y);
      ctx.stroke();
    }

    // 底部来源与水印
    ctx.fillStyle = "#64748B";
    ctx.font = `500 15px ${font}`;
    ctx.textAlign = "left";
    ctx.fillText(post.footerSource, tx, H - 36);
    ctx.textAlign = "right";
    ctx.font = `700 18px ${font}`;
    ctx.fillText(post.watermark, W - 38, H - 34);

    const a = document.createElement("a");
    a.download = `${post.mainTitle}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    return;
  }

  if (post.template === "layered_chain" && post.layers) {
    const H = 1520;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(36, 36, W - 72, 165);
    ctx.fillStyle = "#38BDF8";
    ctx.font = `700 22px ${font}`;
    ctx.textAlign = "left";
    ctx.fillText(`${post.kicker} · 产业全景分层图`, 64, 78);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 46px ${font}`;
    ctx.fillText(post.mainTitle, 64, 136);
    ctx.fillStyle = "#CBD5E1";
    ctx.font = `500 19px ${font}`;
    ctx.fillText(post.subtitleBar, 64, 174);

    let y = 224;
    post.layers.forEach((layer) => {
      const layerH = 290;
      ctx.fillStyle = layer.bgTint;
      ctx.fillRect(36, y, W - 72, layerH);
      ctx.strokeStyle = layer.accentColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(36, y, W - 72, layerH);

      ctx.fillStyle = layer.accentColor;
      ctx.fillRect(36, y, W - 72, 50);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 24px ${font}`;
      ctx.textAlign = "left";
      ctx.fillText(layer.layerName, 56, y + 34);
      ctx.font = `500 16px ${font}`;
      ctx.textAlign = "right";
      ctx.fillText(layer.subtitle, W - 56, y + 32);

      const nGap = 16;
      const nW = (W - 104 - nGap * (layer.nodes.length - 1)) / layer.nodes.length;
      layer.nodes.forEach((node, nIdx) => {
        const nx = 52 + nIdx * (nW + nGap);
        const ny = y + 66;
        const nh = 206;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(nx, ny, nW, nh);
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(nx, ny, nW, nh);

        ctx.textAlign = "left";
        ctx.fillStyle = "#0F172A";
        ctx.font = `800 22px ${font}`;
        ctx.fillText(node.title, nx + 16, ny + 34);

        ctx.fillStyle = layer.accentColor;
        ctx.font = `700 15px ${font}`;
        ctx.fillText(node.margin, nx + 16, ny + 62);

        ctx.fillStyle = "#334155";
        ctx.font = `500 17px ${font}`;
        drawWrapped(ctx, node.barrier, nx + 16, ny + 94, nW - 32, 24, 3);

        ctx.fillStyle = "#0F172A";
        ctx.font = `700 15px ${font}`;
        ctx.fillText(`代表：${node.companies.join(" / ")}`, nx + 16, ny + 186);
      });

      y += layerH + 18;
    });

    ctx.fillStyle = "#64748B";
    ctx.font = `500 15px ${font}`;
    ctx.textAlign = "left";
    ctx.fillText(post.footerSource, 38, H - 36);
    ctx.textAlign = "right";
    ctx.font = `700 18px ${font}`;
    ctx.fillText(post.watermark, W - 38, H - 34);

    const a = document.createElement("a");
    a.download = `${post.mainTitle}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    return;
  }

  // 版式 A：升级版复古莫兰迪十宫格深度图鉴
  const cards = post.cards ?? [];
  const H = 1760;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#F6F3EC";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#8C8478";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.strokeStyle = "#C9C2B8";
  ctx.lineWidth = 1;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  ctx.strokeStyle = "#8C8478";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(44, 42, 154, 48);
  ctx.fillStyle = "#1F2937";
  ctx.font = `800 28px ${font}`;
  ctx.textAlign = "center";
  ctx.fillText(post.kicker, 121, 76);

  ctx.beginPath();
  ctx.arc(976, 66, 22, 0, Math.PI * 2);
  ctx.fillStyle = "#176B75";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 19px ${font}`;
  ctx.fillText("李", 976, 73);
  ctx.textAlign = "left";
  ctx.fillStyle = "#1F2937";
  ctx.font = `700 18px ${font}`;
  ctx.fillText(post.creatorName, 1006, 62);
  ctx.fillStyle = "#6B7280";
  ctx.font = `500 14px ${font}`;
  ctx.fillText(post.creatorHandle, 1006, 82);

  ctx.textAlign = "center";
  ctx.fillStyle = "#111827";
  ctx.font = `900 58px ${font}`;
  ctx.fillText(post.mainTitle, W / 2, 162);

  ctx.fillStyle = "#E8E2D5";
  ctx.fillRect(44, 182, W - 88, 40);
  ctx.fillStyle = "#374151";
  ctx.font = `600 18px ${font}`;
  ctx.fillText(post.subtitleBar, W / 2, 208);

  const startY = 242;
  const colGap = 20;
  const rowGap = 18;
  const cardW = (W - 88 - colGap) / 2;
  const cardH = 272;

  cards.slice(0, 10).forEach((card, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 44 + col * (cardW + colGap);
    const y = startY + row * (cardH + rowGap);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = "#C9C2B8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, cardW, cardH);

    ctx.fillStyle = card.headerColor;
    ctx.fillRect(x, y, cardW, 50);

    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 12, y + 11, 28, 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 17px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(card.numeral, x + 26, y + 31);

    ctx.font = `800 24px ${font}`;
    ctx.fillText(card.title, x + cardW / 2 + 12, y + 34);

    // 核心数字高亮条
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(x + 12, y + 60, cardW - 24, 30);
    ctx.fillStyle = card.badgeColor;
    ctx.font = `700 16px ${font}`;
    ctx.textAlign = "left";
    ctx.fillText(`★ ${card.metricTag}`, x + 22, y + 81);

    // 左侧双环徽标
    const cx = x + 64;
    const cy = y + 162;
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = card.headerColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 33, 0, Math.PI * 2);
    ctx.fillStyle = card.badgeColor;
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 22px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(card.numeral, cx, cy + 8);

    // 正文
    ctx.textAlign = "left";
    ctx.fillStyle = "#1F2937";
    ctx.font = `500 19px ${font}`;
    drawWrapped(ctx, card.summary, x + 122, y + 124, cardW - 138, 28, 4);

    // 底部代表巨头栏
    ctx.fillStyle = "#F3EFE6";
    ctx.fillRect(x, y + cardH - 36, cardW, 36);
    ctx.fillStyle = "#4B5563";
    ctx.font = `700 15px ${font}`;
    ctx.fillText(`代表玩家：${card.leaders}`, x + 14, y + cardH - 12);
  });

  ctx.fillStyle = "#64748B";
  ctx.font = `500 15px ${font}`;
  ctx.textAlign = "left";
  ctx.fillText(post.footerSource, 44, H - 36);
  ctx.textAlign = "right";
  ctx.font = `700 18px ${font}`;
  ctx.fillText(post.watermark, W - 44, H - 34);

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
  const [genTopic, setGenTopic] = useState("");
  const [genTemplate, setGenTemplate] = useState<InfographicPost["template"]>("mint_table");
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [liveItems, setLiveItems] = useState<Array<{ id: string; title: string }>>([]);

  useEffect(() => {
    fetch("/api/studio/live-news")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.items) setLiveItems(d.items.slice(0, 4)); })
      .catch(() => {});
  }, []);

  const active = posts.find((p) => p.id === activeId) ?? posts[0]!;

  const generateNewInfographic = async (overrideTopic?: string) => {
    const topicText = (overrideTopic ?? genTopic).trim();
    if (!topicText || genLoading) return;
    setGenLoading(true);
    setGenError(null);
    try {
      const res = await fetch("/api/studio/generate-infographic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topicText, template: genTemplate }),
      });
      const data = (await res.json()) as { ok?: boolean; infographic?: InfographicPost; error?: string };
      if (!res.ok || !data.infographic) throw new Error(data.error || "生成失败，请确认云端已配置 LLM_API_KEY");
      const next = [data.infographic, ...posts];
      setPosts(next);
      saveLocal(STORAGE_KEY, next);
      setActiveId(data.infographic.id);
      if (!overrideTopic) setGenTopic("");
      setToast("员工 9 已生成新图谱，可直接导出 1200px PNG");
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      setGenError(e instanceof Error ? e.message : String(e));
    } finally {
      setGenLoading(false);
    }
  };

  const updatePost = (patch: Partial<InfographicPost>) => {
    const next = posts.map((p) => (p.id === active.id ? { ...p, ...patch } : p));
    setPosts(next);
    saveLocal(STORAGE_KEY, next);
  };

  const fullCopyText = useMemo(() => {
    let lines = "";
    if (active.template === "mint_table" && active.tableRows) {
      lines = active.tableRows.map((r) => `• ${r.entity}｜${r.productName}（${r.threshold}）：${r.benefits}，${r.fee}`).join("\n");
    } else if (active.template === "morandi_grid" && active.cards) {
      lines = active.cards.map((c) => `${c.numeral}、${c.title}（${c.metricTag}）：${c.summary}`).join("\n");
    } else if (active.template === "layered_chain" && active.layers) {
      lines = active.layers.map((l) => `【${l.layerName}】${l.nodes.map((n) => `${n.title}（${n.companies.join("/")}）`).join("；")}`).join("\n");
    }
    return `${active.kicker}${active.mainTitle}\n\n${active.postIntro}\n\n${lines}\n\n${active.postHashtags.join(" ")}`;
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

  const mintTheme = TABLE_THEMES[active.tableTheme ?? "mint_pink"];

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <div className="text-xs font-medium tracking-wide text-accent">工作 · 一图看懂图谱库（员工 9 按账号 3 套历史爆款版式制作）</div>
          <h1 className="mt-1 text-2xl font-bold text-ink">一图看懂</h1>
          <p className="mt-1 text-sm text-ink-3">内置 3 套专业高转发版式：清爽薄荷多维对比表、复古莫兰迪十宫格深度图鉴、产业链全景分层图。支持按内容自适应配色、在线微调与 1200px 超清 PNG 导出。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportInfographicPng(active)}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            一键导出 1200px 高清 PNG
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

      {/* 云端大模型一键生成一图看懂 */}
      <div className="mb-5 rounded-xl border border-line bg-bg-elevated p-4">
        <div className="mb-2 text-xs font-bold text-ink">员工 9 · 云端大模型一键生成一图看懂（选定版式后自动排版并支持 1200px 导出）</div>
        <div className="flex flex-wrap gap-2">
          <input
            value={genTopic}
            onChange={(e) => setGenTopic(e.target.value)}
            placeholder="输入图谱选题（例如：2026 全球十大主权财富基金对比 / 商业航天产业链全景）……"
            className="min-w-[240px] flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent"
          />
          <select
            value={genTemplate}
            onChange={(e) => setGenTemplate(e.target.value as InfographicPost["template"])}
            className="rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink"
          >
            <option value="mint_table">版式 C · 清爽多维对比表</option>
            <option value="morandi_grid">版式 A · 复古十宫格深度图鉴</option>
            <option value="layered_chain">版式 B · 产业链全景分层图</option>
          </select>
          <button
            type="button"
            disabled={genLoading || !genTopic.trim()}
            onClick={() => void generateNewInfographic()}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {genLoading ? "员工 9 制图中…" : "AI 生成图谱"}
          </button>
        </div>
        {liveItems.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="self-center text-[11px] text-ink-3">实时热点一键做图：</span>
            {liveItems.map((it) => (
              <button
                key={it.id}
                type="button"
                disabled={genLoading}
                onClick={() => void generateNewInfographic(it.title)}
                className="max-w-[240px] truncate rounded-full border border-line bg-bg px-2.5 py-1 text-[11px] text-ink hover:border-accent hover:text-accent disabled:opacity-50"
              >
                + {it.title}
              </button>
            ))}
          </div>
        )}
        {genError && <div className="mt-2 text-xs text-rose-600 dark:text-rose-400">{genError}</div>}
      </div>

      {/* 三套版式切换卡片 */}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {posts.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setActiveId(p.id);
              setEditingIdx(null);
            }}
            className={`rounded-xl border p-3.5 text-left transition-colors ${
              p.id === active.id ? "border-accent bg-accent/10" : "border-line bg-bg-elevated hover:bg-bg-sunk"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold text-accent">
              <span>{p.templateLabel}</span>
              <span className="text-ink-3">{p.status}</span>
            </div>
            <div className="mt-1 line-clamp-1 text-sm font-bold text-ink">{p.mainTitle}</div>
          </button>
        ))}
      </div>

      {/* 主体：左高清版式预览，右在线编辑与配色切换 */}
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          {/* ── 版式 C：清爽薄荷风·多维对比表格图鉴 ── */}
          {active.template === "mint_table" && active.tableRows && active.tableHeaders && (
            <div
              className="rounded-2xl p-3 shadow-sm sm:p-4"
              style={{ background: mintTheme.outerGrad }}
            >
              <div
                className="rounded-xl p-3 sm:p-4"
                style={{ border: `2px dashed ${mintTheme.dashBorder}` }}
              >
                {/* 顶部薄荷绿标题横幅 */}
                <div className="mb-3 rounded-xl px-4 py-3" style={{ backgroundColor: mintTheme.bannerBg }}>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black tracking-wide sm:text-xl" style={{ color: mintTheme.kickerColor }}>
                      {active.kicker}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-full bg-[#176B75] text-xs font-bold text-white">李</span>
                      <div className="leading-tight">
                        <div className="text-xs font-bold text-[#111827]">{active.creatorName}</div>
                        <div className="text-[10px] text-[#475569]">{active.creatorHandle}</div>
                      </div>
                    </div>
                  </div>
                  <h2 className="mt-1 text-center text-2xl font-black tracking-tight text-[#111827] sm:text-3xl">
                    {active.mainTitle}
                  </h2>
                </div>

                {/* 多维表格 */}
                <div className="overflow-x-auto rounded-lg bg-white" style={{ border: `1.5px solid ${mintTheme.gridLine}` }}>
                  <table className="w-full border-collapse text-left text-xs text-[#111827]">
                    <thead>
                      <tr style={{ backgroundColor: mintTheme.headerBg }}>
                        {active.tableHeaders.map((h, i) => (
                          <th
                            key={i}
                            className="px-2.5 py-2.5 text-center text-sm font-black"
                            style={{ color: mintTheme.headerText, borderBottom: `1.5px solid ${mintTheme.gridLine}`, borderRight: i < 4 ? `1px solid ${mintTheme.gridLine}` : undefined }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {active.tableRows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          onClick={() => setEditingIdx(rIdx)}
                          title="点击在右侧微调这一行内容"
                          className={`cursor-pointer transition-colors ${editingIdx === rIdx ? "ring-2 ring-inset ring-accent" : ""}`}
                          style={{ backgroundColor: rIdx % 2 === 0 ? "#FFFFFF" : mintTheme.zebraBg }}
                        >
                          <td className="px-2 py-2.5 text-center font-extrabold whitespace-nowrap" style={{ borderBottom: `1px solid ${mintTheme.gridLine}`, borderRight: `1px solid ${mintTheme.gridLine}` }}>
                            {row.entity}
                          </td>
                          <td className="px-2 py-2" style={{ borderBottom: `1px solid ${mintTheme.gridLine}`, borderRight: `1px solid ${mintTheme.gridLine}` }}>
                            <div className="flex items-center gap-2">
                              <div
                                className="flex h-10 w-16 shrink-0 flex-col justify-between rounded px-1.5 py-1 text-[8px] font-bold"
                                style={{
                                  background: `linear-gradient(135deg, ${row.cardVisual.bgFrom}, ${row.cardVisual.bgTo})`,
                                  border: `1px solid ${row.cardVisual.accent}`,
                                  color: row.cardVisual.accent,
                                }}
                              >
                                <span className="truncate">{row.cardVisual.label}</span>
                                <span className="text-[7px] text-slate-200">{row.cardVisual.tier}</span>
                              </div>
                              <span className="font-bold leading-snug">{row.productName}</span>
                            </div>
                          </td>
                          <td className="px-2.5 py-2 font-semibold leading-snug" style={{ borderBottom: `1px solid ${mintTheme.gridLine}`, borderRight: `1px solid ${mintTheme.gridLine}` }}>
                            {row.threshold}
                          </td>
                          <td className="px-2.5 py-2 leading-snug text-[#1F2937]" style={{ borderBottom: `1px solid ${mintTheme.gridLine}`, borderRight: `1px solid ${mintTheme.gridLine}` }}>
                            {row.benefits}
                          </td>
                          <td className="px-2 py-2 text-center font-semibold leading-snug" style={{ borderBottom: `1px solid ${mintTheme.gridLine}` }}>
                            {row.fee}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
                  <span>{active.footerSource}</span>
                  <span className="font-bold">{active.watermark}</span>
                </div>
              </div>
            </div>
          )}

          {/* ── 版式 A：升级版复古莫兰迪十宫格深度图鉴 ── */}
          {active.template === "morandi_grid" && active.cards && (
            <div className="overflow-hidden rounded-xl border-2 border-[#8C8478] bg-[#F6F3EC] p-4 text-[#1F2937] shadow-sm sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="border border-[#8C8478] px-3 py-1 text-base font-extrabold tracking-wider text-[#1F2937]">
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

              <h2 className="text-center text-2xl font-black tracking-tight text-[#111827] sm:text-3xl">{active.mainTitle}</h2>
              <div className="my-3 rounded bg-[#E8E2D5] px-3 py-1.5 text-center text-xs font-medium text-[#374151]">
                {active.subtitleBar}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {active.cards.map((card, idx) => (
                  <div
                    key={idx}
                    onClick={() => setEditingIdx(idx)}
                    title="点击在右侧微调这张卡片"
                    className={`cursor-pointer overflow-hidden border bg-white transition-all ${
                      editingIdx === idx ? "border-accent ring-2 ring-accent/40" : "border-[#C9C2B8] hover:border-[#8C8478]"
                    }`}
                  >
                    <div
                      className="relative flex items-center justify-center py-1.5 text-white"
                      style={{ backgroundColor: card.headerColor, paddingLeft: 36, paddingRight: 12 }}
                    >
                      <span
                        className="flex items-center justify-center border border-white/80 text-[11px] font-bold"
                        style={{ position: "absolute", left: 8, width: 20, height: 20 }}
                      >
                        {card.numeral}
                      </span>
                      <span className="truncate text-sm font-bold tracking-wide">{card.title}</span>
                    </div>

                    <div className="border-b border-[#EFECE6] bg-[#FAF9F6] px-3 py-1 text-[11px] font-bold" style={{ color: card.badgeColor }}>
                      ★ {card.metricTag}
                    </div>

                    <div className="flex items-center gap-3 p-3">
                      <div
                        className="flex size-13 shrink-0 items-center justify-center rounded-full border-2 bg-white p-1"
                        style={{ borderColor: card.headerColor }}
                      >
                        <span
                          className="flex size-full items-center justify-center rounded-full"
                          style={{ backgroundColor: card.badgeColor }}
                        >
                          <IndustryIcon kind={card.iconKind} size={22} />
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#262626]">{card.summary}</p>
                    </div>

                    <div className="bg-[#F3EFE6] px-3 py-1 text-[11px] font-semibold text-[#4B5563]">
                      代表玩家：{card.leaders}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                <span>{active.footerSource}</span>
                <span className="font-bold">{active.watermark}</span>
              </div>
            </div>
          )}

          {/* ── 版式 B：产业链全景分层图 ── */}
          {active.template === "layered_chain" && active.layers && (
            <div className="overflow-hidden rounded-xl border-2 border-slate-300 bg-slate-50 p-4 text-slate-900 shadow-sm sm:p-5">
              <div className="mb-4 rounded-xl px-5 py-4 text-white" style={{ backgroundColor: "#0F172A" }}>
                <div className="flex items-center justify-between text-xs text-sky-400">
                  <span className="font-bold">{active.kicker} · 产业全景分层图</span>
                  <span className="text-slate-300">{active.creatorName} {active.creatorHandle}</span>
                </div>
                <h2 className="mt-1.5 text-xl font-black sm:text-2xl">{active.mainTitle}</h2>
                <p className="mt-1 text-xs text-slate-300">{active.subtitleBar}</p>
              </div>

              <div className="space-y-3">
                {active.layers.map((layer, lIdx) => (
                  <div key={lIdx} className="overflow-hidden rounded-lg border-2" style={{ borderColor: layer.accentColor, backgroundColor: layer.bgTint }}>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-white" style={{ backgroundColor: layer.accentColor }}>
                      <span className="text-sm font-extrabold">{layer.layerName}</span>
                      <span className="text-[11px] opacity-90">{layer.subtitle}</span>
                    </div>
                    <div className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3">
                      {layer.nodes.map((node, nIdx) => (
                        <div key={nIdx} className="rounded-lg border border-slate-200 bg-white p-3">
                          <div className="text-sm font-bold text-slate-900">{node.title}</div>
                          <div className="mt-0.5 text-[11px] font-bold" style={{ color: layer.accentColor }}>{node.margin}</div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{node.barrier}</p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {node.companies.map((co) => (
                              <span key={co} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                {co}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>{active.footerSource}</span>
                <span className="font-bold">{active.watermark}</span>
              </div>
            </div>
          )}
        </div>

        {/* 右侧：控制面板 + 配色切换 + 在线微调 */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-ink">图谱配置与状态</div>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                员工 5 合规 {compliance.score}
              </span>
            </div>

            <label className="mt-3 block text-xs text-ink-3">
              主标题
              <input
                value={active.mainTitle}
                onChange={(e) => updatePost({ mainTitle: e.target.value, status: "已微调" })}
                className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            {active.template === "mint_table" && (
              <div className="mt-3">
                <div className="mb-1.5 text-xs text-ink-3">按内容自适应切换表格配色：</div>
                <div className="flex flex-col gap-1.5">
                  {(Object.keys(TABLE_THEMES) as Array<keyof typeof TABLE_THEMES>).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updatePost({ tableTheme: key })}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium ${
                        (active.tableTheme ?? "mint_pink") === key
                          ? "border-accent bg-accent/10 text-ink"
                          : "border-line bg-bg text-ink-3 hover:text-ink"
                      }`}
                    >
                      {TABLE_THEMES[key].label}
                    </button>
                  ))}
                </div>
              </div>
            )}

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

          {/* 点击行/卡片后的实时编辑器 */}
          {editingIdx !== null && active.template === "mint_table" && active.tableRows?.[editingIdx] && (
            <div className="rounded-xl border border-accent bg-bg-elevated p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-ink">编辑第 {editingIdx + 1} 行：{active.tableRows[editingIdx]!.entity}</div>
                <button type="button" onClick={() => setEditingIdx(null)} className="text-xs text-ink-3 hover:text-ink">完成</button>
              </div>
              <label className="mt-2 block text-xs text-ink-3">
                产品/卡种名称
                <input
                  value={active.tableRows[editingIdx]!.productName}
                  onChange={(e) => {
                    const nextRows = active.tableRows!.map((r, i) => (i === editingIdx ? { ...r, productName: e.target.value } : r));
                    updatePost({ tableRows: nextRows, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-ink"
                />
              </label>
              <label className="mt-2 block text-xs text-ink-3">
                核心门槛/指标
                <input
                  value={active.tableRows[editingIdx]!.threshold}
                  onChange={(e) => {
                    const nextRows = active.tableRows!.map((r, i) => (i === editingIdx ? { ...r, threshold: e.target.value } : r));
                    updatePost({ tableRows: nextRows, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-ink"
                />
              </label>
              <label className="mt-2 block text-xs text-ink-3">
                核心权益/亮点
                <textarea
                  rows={3}
                  value={active.tableRows[editingIdx]!.benefits}
                  onChange={(e) => {
                    const nextRows = active.tableRows!.map((r, i) => (i === editingIdx ? { ...r, benefits: e.target.value } : r));
                    updatePost({ tableRows: nextRows, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg p-2 text-xs text-ink"
                />
              </label>
            </div>
          )}

          {editingIdx !== null && active.template === "morandi_grid" && active.cards?.[editingIdx] && (
            <div className="rounded-xl border border-accent bg-bg-elevated p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-ink">编辑卡片「{active.cards[editingIdx]!.numeral}」</div>
                <button type="button" onClick={() => setEditingIdx(null)} className="text-xs text-ink-3 hover:text-ink">完成</button>
              </div>
              <label className="mt-2 block text-xs text-ink-3">
                标题
                <input
                  value={active.cards[editingIdx]!.title}
                  onChange={(e) => {
                    const nextCards = active.cards!.map((c, i) => (i === editingIdx ? { ...c, title: e.target.value } : c));
                    updatePost({ cards: nextCards, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-ink"
                />
              </label>
              <label className="mt-2 block text-xs text-ink-3">
                核心数字标签
                <input
                  value={active.cards[editingIdx]!.metricTag}
                  onChange={(e) => {
                    const nextCards = active.cards!.map((c, i) => (i === editingIdx ? { ...c, metricTag: e.target.value } : c));
                    updatePost({ cards: nextCards, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-ink"
                />
              </label>
              <label className="mt-2 block text-xs text-ink-3">
                白话拆解
                <textarea
                  rows={3}
                  value={active.cards[editingIdx]!.summary}
                  onChange={(e) => {
                    const nextCards = active.cards!.map((c, i) => (i === editingIdx ? { ...c, summary: e.target.value } : c));
                    updatePost({ cards: nextCards, status: "已微调" });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-bg p-2 text-xs text-ink"
                />
              </label>
            </div>
          )}

          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-ink">配套公众号贴图文案</div>
              <Link to="/office" className="text-xs text-accent hover:underline">调教员工 9</Link>
            </div>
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
