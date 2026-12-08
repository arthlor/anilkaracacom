import { useMemo, useState } from "react";
import { motion } from "framer-motion";

import ArticleChartFrame from "@/components/case-study/ArticleChartFrame";
import { formatNumber } from "@/components/case-study/chartTheme";
import data from "@/data/fire-service/itfaiye_processed.json";
import { ChartTooltip } from "../shared/ChartTooltip";

const activityLabelsTr: Record<string, string> = {
  search_rescue: "Arama ve Kurtarma",
  animal_rescue: "Hayvan Kurtarma",
  water_evacuation: "Su Tahliyesi",
  danger_elimination: "Tehlike Bertarafı",
  support_assignment: "Destek ve Tedbir",
  decontamination: "Dekontaminasyon",
  detection: "Gaz Kaçağı/Tehlike Tespiti",
  no_action: "Faaliyet yapılmadı",
};

const activityShortLabelsTr: Record<string, string> = {
  search_rescue: "Arama",
  animal_rescue: "Hayvan",
  water_evacuation: "Su",
  danger_elimination: "Tehlike",
  support_assignment: "Destek",
  decontamination: "Dekon.",
  detection: "Tespit",
  no_action: "İşlemsiz",
};

const turkishMonthNames = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

export default function ItfaiyeSeasonalityHeatmap({
  pureCanvas = false,
}: {
  pureCanvas?: boolean;
}) {
  const activities = useMemo(() => data.activity_columns, []);
  const monthlyData = useMemo(() => data.monthly_totals, []);
  const months = useMemo(() => turkishMonthNames, []);

  // States
  const [scaleMode, setScaleMode] = useState<"relative" | "global">("relative");
  const [hoveredCell, setHoveredCell] = useState<{
    activity: string;
    monthIndex: number;
    value: number;
  } | null>(null);
  const [selectedCell, setSelectedCell] = useState({
    activity: "animal_rescue",
    monthIndex: 5,
    value:
      (data.monthly_totals[5] as Record<string, number> | undefined)
        ?.animal_rescue ?? 0,
  });

  const [tooltip, setTooltip] = useState<{
    anchor: DOMRect;
    title: string;
    content: string;
  } | null>(null);

  // Compute maximums for scaling
  const limits = useMemo(() => {
    let globalMax = 0;
    const categoryMaxes: Record<string, number> = {};

    activities.forEach((act) => {
      let catMax = 0;
      monthlyData.forEach((monthRow: any) => {
        const val = monthRow[act] ?? 0;
        globalMax = Math.max(globalMax, val);
        catMax = Math.max(catMax, val);
      });
      categoryMaxes[act] = catMax || 1;
    });

    return {
      globalMax: globalMax || 1,
      categoryMaxes,
    };
  }, [activities, monthlyData]);

  // SVG parameters (Compacted: row height reduced from 36 to 30)
  const width = 740;
  const rowHeight = 30;
  const padding = { top: 30, right: 20, bottom: 15, left: 190 };
  const cellWidth = (width - padding.left - padding.right) / 12;
  const height = padding.top + padding.bottom + activities.length * rowHeight;

  // Tooltip triggers
  const handleCellEnter = (
    e: React.MouseEvent<SVGRectElement>,
    activity: string,
    monthName: string,
    monthIndex: number,
    value: number,
  ) => {
    const anchor = e.currentTarget.getBoundingClientRect();
    const activityLabel = activityLabelsTr[activity] ?? activity;

    setHoveredCell({ activity, monthIndex, value });
    setTooltip({
      anchor,
      title: `${monthName} · ${activityLabel}`,
      content: `Aylık ortalama ${formatNumber(value, "tr-TR")} görev`,
    });
  };

  const handleCellLeave = () => {
    setHoveredCell(null);
    setTooltip(null);
  };

  // Cell coloring helper
  // One hue for every row: a heatmap encodes magnitude, not category.
  const getCellColor = (activity: string, value: number) => {
    const baseColor = "#2a78d6";

    let ratio = 0;
    if (scaleMode === "global") {
      ratio = value / limits.globalMax;
    } else {
      const catMax = limits.categoryMaxes[activity] ?? 1;
      ratio = value / catMax;
    }
    const scaleRatio = Math.sqrt(ratio);
    return {
      fill: baseColor,
      opacity: 0.04 + scaleRatio * 0.92,
    };
  };
  const activeCell = hoveredCell ?? selectedCell;

  // Roving focus: one cell is in the tab order, arrow keys move between cells.
  const handleGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const row = Math.min(
      Math.max(activities.indexOf(selectedCell.activity) + move[0], 0),
      activities.length - 1,
    );
    const monthIndex = Math.min(
      Math.max(selectedCell.monthIndex + move[1], 0),
      monthlyData.length - 1,
    );
    const activity = activities[row] ?? selectedCell.activity;
    const value =
      (monthlyData[monthIndex] as Record<string, number> | undefined)?.[
        activity
      ] ?? 0;
    setSelectedCell({ activity, monthIndex, value });
    setHoveredCell({ activity, monthIndex, value });
    event.currentTarget
      .querySelector<HTMLButtonElement>(
        `[data-fire-heat-cell="${activity}-${monthIndex}"]`,
      )
      ?.focus();
  };

  if (pureCanvas) {
    return (
      <div className="flex h-full min-h-0 w-full min-w-0 flex-col gap-2">
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="flex min-w-0 flex-1 basis-56 items-baseline gap-2 text-sm text-foreground">
            <span className="truncate">
              {months[activeCell.monthIndex]} ·{" "}
              {activityLabelsTr[activeCell.activity] ?? activeCell.activity}
            </span>
            <strong className="shrink-0 font-mono text-sm font-medium tabular-nums">
              {formatNumber(activeCell.value, "tr-TR")}
            </strong>
          </p>
          <div
            className="ml-auto flex shrink-0 items-center rounded-full border border-border bg-background/80 p-0.5"
            role="group"
            aria-label="Renk ölçeği"
          >
            {(["relative", "global"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className="min-h-9 rounded-full px-3 text-xs font-medium text-muted-foreground data-[active=true]:bg-foreground data-[active=true]:text-background"
                data-active={scaleMode === mode}
                aria-pressed={scaleMode === mode}
                onClick={() => setScaleMode(mode)}
              >
                {mode === "relative" ? "Göreli" : "Mutlak"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[64px_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-x-2 gap-y-1.5 py-2">
          <span aria-hidden="true" />
          <div
            className="grid h-5 items-end gap-[2px]"
            style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))" }}
            aria-hidden="true"
          >
            {months.map((month) => (
              <span
                key={month}
                className="truncate text-center font-mono text-[10px] text-muted-foreground max-sm:even:invisible"
              >
                {month.slice(0, 3)}
              </span>
            ))}
          </div>

          <div
            className="grid min-h-0 gap-[3px]"
            style={{ gridTemplateRows: "repeat(8, minmax(0, 1fr))" }}
            aria-hidden="true"
          >
            {activities.map((activity) => (
              <span
                key={activity}
                className="flex min-h-0 items-center justify-end truncate text-[11px] text-muted-foreground"
              >
                {activityShortLabelsTr[activity] ?? activity}
              </span>
            ))}
          </div>

          <div
            className="grid min-h-0 gap-[3px]"
            style={{
              gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
              gridTemplateRows: "repeat(8, minmax(0, 1fr))",
            }}
            role="group"
            aria-label="Aylara göre yangın dışı görev yoğunluğu. Hücreler arasında ok tuşlarıyla gezinin."
            onKeyDown={handleGridKeyDown}
          >
            {activities.flatMap((activity) =>
              monthlyData.map((monthRow: any, monthIndex: number) => {
                const value = monthRow[activity] ?? 0;
                const color = getCellColor(activity, value);
                const alpha = Math.round(color.opacity * 255)
                  .toString(16)
                  .padStart(2, "0");
                const isSelected =
                  selectedCell.activity === activity &&
                  selectedCell.monthIndex === monthIndex;
                const label = `${months[monthIndex]}, ${activityLabelsTr[activity] ?? activity}, aylık ortalama ${formatNumber(value, "tr-TR")} görev`;

                return (
                  <button
                    key={`${activity}-${monthIndex}`}
                    type="button"
                    className="min-h-0 min-w-0 rounded-[3px] outline-none hover:z-10 hover:ring-1 hover:ring-foreground/50 focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-foreground"
                    style={{
                      background: `${color.fill}${alpha}`,
                      boxShadow: isSelected
                        ? "inset 0 0 0 1.5px hsl(var(--foreground))"
                        : "none",
                    }}
                    data-fire-heat-cell={`${activity}-${monthIndex}`}
                    aria-label={label}
                    aria-pressed={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    title={label}
                    onMouseEnter={() =>
                      setHoveredCell({ activity, monthIndex, value })
                    }
                    onMouseLeave={() => setHoveredCell(null)}
                    onFocus={() =>
                      setHoveredCell({ activity, monthIndex, value })
                    }
                    onBlur={() => setHoveredCell(null)}
                    onClick={() =>
                      setSelectedCell({ activity, monthIndex, value })
                    }
                  />
                );
              }),
            )}
          </div>
        </div>

        <div className="flex min-h-7 items-center justify-between gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-2">
            Az
            <span
              className="h-1.5 w-20 rounded-full"
              style={{
                background: "linear-gradient(90deg, #2a78d60a, #2a78d6)",
              }}
            />
            Çok
          </span>
          <span>
            {scaleMode === "relative"
              ? "Her satır kendi en yüksek ayına göre"
              : "Tüm satırlar aynı ölçekte"}
          </span>
        </div>
      </div>
    );
  }

  const chartCore = (
    <div className="relative overflow-x-auto rounded-xl border border-border bg-card/70 p-3 shadow-[0_8px_30px_hsl(var(--foreground)/0.08)] backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
      <p className="viz-scroll-hint">Kaydırarak tüm ayları görün →</p>
      <ChartTooltip
        anchor={tooltip?.anchor ?? null}
        onDismiss={handleCellLeave}
        className="max-w-[220px]"
      >
        {tooltip && (
          <>
            <div className="mb-1 border-b border-border pb-0.5 font-bold text-foreground">
              {tooltip.title}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {tooltip.content}
            </div>
          </>
        )}
      </ChartTooltip>

      <div className="min-w-[620px] h-[340px] relative mt-4">
        {/* Draw SVG Heatmap */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-full w-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Month headers */}
          {months.map((mName, mIdx) => {
            const x = padding.left + mIdx * cellWidth + cellWidth / 2;
            return (
              <text
                key={`month-hdr-${mName}`}
                x={x}
                y={padding.top - 8}
                textAnchor="middle"
                className="fill-foreground text-[10px] font-semibold"
              >
                {mName.slice(0, 3)}
              </text>
            );
          })}

          {/* Heatmap Rows */}
          {activities.map((activity, rIdx) => {
            const y = padding.top + rIdx * rowHeight;
            const values = monthlyData.map((d: any) => d[activity] ?? 0);

            return (
              <g key={`heatmap-row-${activity}`}>
                {/* Row label */}
                <text
                  x={padding.left - 10}
                  y={y + rowHeight / 2 + 4}
                  textAnchor="end"
                  className="fill-muted-foreground text-[11px] font-medium"
                >
                  {activityLabelsTr[activity] ?? activity}
                </text>

                {/* Heatmap cells */}
                {values.map((val: number, mIdx: number) => {
                  const x = padding.left + mIdx * cellWidth;
                  const isHovered =
                    hoveredCell?.activity === activity &&
                    hoveredCell?.monthIndex === mIdx;
                  const style = getCellColor(activity, val);

                  return (
                    <g key={`cell-${activity}-${mIdx}`}>
                      <motion.rect
                        x={x}
                        y={y}
                        width={cellWidth - 2}
                        height={rowHeight - 2}
                        rx={3}
                        fill={style.fill}
                        animate={{
                          fillOpacity: style.opacity,
                        }}
                        transition={{ duration: 0.15 }}
                      />

                      {/* Stroke border overlay for hover */}
                      <motion.rect
                        x={x}
                        y={y}
                        width={cellWidth - 2}
                        height={rowHeight - 2}
                        rx={3}
                        fill="transparent"
                        animate={{
                          stroke: isHovered
                            ? "hsl(var(--foreground))"
                            : "hsla(0, 0%, 0%, 0)",
                          strokeWidth: isHovered ? 1.5 : 0,
                        }}
                      />

                      {/* Interactive area */}
                      <rect
                        x={x}
                        y={y}
                        width={cellWidth}
                        height={rowHeight}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={(e) =>
                          handleCellEnter(
                            e,
                            activity,
                            months[mIdx] ?? "",
                            mIdx,
                            val,
                          )
                        }
                        onMouseLeave={handleCellLeave}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );

  const chartBody = (
    <div className="w-full flex flex-col gap-3">
      {pureCanvas && (
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/35 p-2 text-xs">
          <span className="text-[11px] font-medium text-muted-foreground">
            Renk Ölçeği
          </span>
          <div
            className="viz-toggle-group"
            role="group"
            aria-label="Renk ölçeği"
          >
            <button
              key="btn-relative-pure"
              type="button"
              className="relative viz-toggle z-10 text-[10px] px-3 py-1 font-semibold"
              data-active={scaleMode === "relative"}
              aria-pressed={scaleMode === "relative"}
              onClick={() => setScaleMode("relative")}
            >
              <span className="relative z-20">Göreli</span>
              {scaleMode === "relative" && (
                <motion.div
                  layoutId="itfaiye-scale-highlight-pure"
                  className="absolute inset-0 z-10 rounded-full bg-foreground/[0.08]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
            <button
              key="btn-global-pure"
              type="button"
              className="relative viz-toggle z-10 text-[10px] px-3 py-1 font-semibold"
              data-active={scaleMode === "global"}
              aria-pressed={scaleMode === "global"}
              onClick={() => setScaleMode("global")}
            >
              <span className="relative z-20">Mutlak</span>
              {scaleMode === "global" && (
                <motion.div
                  layoutId="itfaiye-scale-highlight-pure"
                  className="absolute inset-0 z-10 rounded-full bg-foreground/[0.08]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          </div>
        </div>
      )}
      {chartCore}
    </div>
  );

  return (
    <ArticleChartFrame
      eyebrow="Aylık görev matrisi"
      title="Hangi görev hangi ayda yoğunlaşıyor?"
      description="Her hücre, beş yıllık aylık ortalamayı gösterir."
      takeaway="Su tahliyesi kış aylarında, hayvan kurtarma haziranda öne çıkıyor."
      primaryMetric={{
        label: "Hayvan kurtarma zirvesi",
        value: "Haziran",
        detail: "Aylık ortalama 3.327 kayıt",
      }}
      interactionHint="Bir hücre seçin. Göreli ölçek kategori içindeki, mutlak ölçek tüm kayıtlardaki farkı gösterir."
      density="compact"
      controls={
        <div className="viz-controls">
          <div
            className="viz-toggle-group"
            role="group"
            aria-label="Renk ölçeği"
          >
            <button
              key="btn-relative"
              type="button"
              className="relative viz-toggle z-10"
              data-active={scaleMode === "relative"}
              aria-pressed={scaleMode === "relative"}
              onClick={() => setScaleMode("relative")}
            >
              <span className="relative z-20">Göreli</span>
              {scaleMode === "relative" && (
                <motion.div
                  layoutId="itfaiye-scale-highlight"
                  className="absolute inset-0 z-10 rounded-full bg-foreground/[0.08]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
            <button
              key="btn-global"
              type="button"
              className="relative viz-toggle z-10"
              data-active={scaleMode === "global"}
              aria-pressed={scaleMode === "global"}
              onClick={() => setScaleMode("global")}
            >
              <span className="relative z-20">Mutlak</span>
              {scaleMode === "global" && (
                <motion.div
                  layoutId="itfaiye-scale-highlight"
                  className="absolute inset-0 z-10 rounded-full bg-foreground/[0.08]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          </div>
        </div>
      }
      aside={
        <div className="space-y-4">
          <div className="viz-stat-grid">
            <div className="viz-stat border-t-0 pt-0">
              <span className="viz-label">Renk ölçeği</span>
              <strong className="text-xs">
                {scaleMode === "relative"
                  ? "Göreli (Kategori İçi)"
                  : "Mutlak (Tüm Hacim)"}
              </strong>
            </div>
            {hoveredCell ? (
              <div className="viz-stat border-t pt-3">
                <span className="viz-label">Seçili hücre</span>
                <p className="text-xs font-bold truncate text-foreground">
                  {activityLabelsTr[hoveredCell.activity] ??
                    hoveredCell.activity}
                </p>
                <p className="text-[10px] text-muted-foreground font-medium">
                  {months[hoveredCell.monthIndex]} ortalaması:
                </p>
                <strong className="text-xs font-display text-foreground">
                  {formatNumber(hoveredCell.value, "tr-TR")} görev
                </strong>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 p-3 py-4 text-center">
                <p className="text-xs text-muted-foreground italic">
                  Bir hücre seçerek ortalamayı görün.
                </p>
              </div>
            )}
          </div>
        </div>
      }
      footer={
        <div className="viz-note">
          Renk yoğunluğu normalize edilmiş hacmi gösterir. Kategoriye göre
          ölçeklendirmede en yüksek doygunluk, o kategorinin 5 yıllık süreçteki
          zirve ayını temsil eder.
        </div>
      }
    >
      {chartBody}
    </ArticleChartFrame>
  );
}
