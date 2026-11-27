// 精选的门槛。评分标准写在 prompts/selection-score.md；这里决定“多少分算入选”。
// 上线积累 100–200 条标注样本后，可用 scripts/eval-selection.ts 重新校准。

export const SELECTION = {
  /**
   * 信源分级 → 入选门槛（平均分）：
   *   T1 官方一手（央行、国际机构、巨头官方博客）· T1_5 准官方 · T2 财经科技媒体与个人
   */
  thresholds: { T1: 60, T1_5: 65, T2: 74 } as Record<string, number>,
  /**
   * 抬高门槛的信源类别：日常偏技术运维或快讯刷屏的源，只取大事。
   */
  classes: {
    fastwire: { label: "高频快讯源", threshold: 78 },
    tech_ops: { label: "底层工程与安全通报", threshold: 72 },
  } as Record<string, { label: string; threshold: number }>,
  /** 没入选但高于此分的条目，也走完整内容理解写法。 */
  understandFloor: 50,
  /** 浏览“全部动态”的最低分，过滤低质通稿与情绪刷屏。 */
  browseFloor: 40,
} as const;
