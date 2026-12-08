import { useMemo, useRef, useState } from "react";
import { scaleLinear, scalePoint } from "d3-scale";
import { line as d3Line } from "d3-shape";
import { motion } from "framer-motion";

import ArticleChartFrame from "@/components/case-study/ArticleChartFrame";
import { chartPalette, formatNumber } from "@/components/case-study/chartTheme";
import data from "@/data/fire-service/itfaiye_processed.json";
import { useElementSize } from "../shared/useElementSize";
import { ChartTooltip, svgBoxToRect } from "../shared/ChartTooltip";

// Heat-progression colors for the years 2021-2025 (dimmer to brighter Sky Blue)
// Ordered years read light → dark (dark mode: dark → light). See --seq-* in global.css.
const yearColors: Record<number, string> = {
  2021: "var(--seq-1)",
  2022: "var(--seq-2)",
  2023: "var(--seq-3)",
  2024: "var(--seq-4)",
  2025: "var(--seq-5)",
};

// Month Names for X Axis (Turkish)
const monthLabels = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

const fullMonthNames = [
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

export default function ItfaiyeAnimalRescueFocus({
  pureCanvas = false,
}: {
  pureCanvas?: boolean;
}) {
  const years = useMemo(() => [2021, 2022, 2023, 2024, 2025], []);

  // States
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedMonth, setSelectedMonth] = useState(6);
  const [activeYears, setActiveYears] = useState<Record<number, boolean>>({
    2021: true,
    2022: true,
    2023: true,
    2024: true,
    2025: true,
  });

  const [tooltip, setTooltip] = useState<{
    anchor: DOMRect;
    monthName: string;
    monthNum: number;
    items: Array<{ year: number; value: number; color: string }>;
  } | null>(null);

  // Filter raw data to extract animal rescue counts by year and month
  const seriesData = useMemo(() => {
    const yearsMap: Record<
      number,
      Array<{ monthNum: number; value: number }>
    > = {
      2021: [],
      2022: [],
      2023: [],
      2024: [],
      2025: [],
    };

    data.raw_records.forEach((row: any) => {
      const yr = row.year as number;
      const targetArray = yearsMap[yr];
      if (targetArray) {
        targetArray.push({
          monthNum: row.month_num,
          value: row.animal_rescue ?? 0,
        });
      }
    });

    // Sort by month number
    Object.keys(yearsMap).forEach((yrStr) => {
      const yr = parseInt(yrStr);
      const targetArray = yearsMap[yr];
      if (targetArray) {
        targetArray.sort((a, b) => a.monthNum - b.monthNum);
      }
    });

    return yearsMap;
  }, []);

  const maxVal = useMemo(() => {
    let max = 0;
    Object.entries(seriesData).forEach(([yrStr, rows]) => {
      const yr = parseInt(yrStr);
      if (activeYears[yr]) {
        rows.forEach((r) => {
          max = Math.max(max, r.value);
        });
      }
    });
    return max || 4000;
  }, [seriesData, activeYears]);

  // Specific year summaries
  const yearStats = useMemo(() => {
    const yrTotal =
      data.yearly_totals.find((d: any) => d.year === selectedYear)
        ?.animal_rescue ?? 0;
    const currentYearTotalRow = data.yearly_totals.find(
      (d: any) => d.year === selectedYear,
    ) as any;
    const overallTotal = currentYearTotalRow
      ? (currentYearTotalRow.no_action ?? 0) +
        (currentYearTotalRow.search_rescue ?? 0) +
        (currentYearTotalRow.animal_rescue ?? 0) +
        (currentYearTotalRow.water_evacuation ?? 0) +
        (currentYearTotalRow.danger_elimination ?? 0) +
        (currentYearTotalRow.support_assignment ?? 0) +
        (currentYearTotalRow.detection ?? 0) +
        (currentYearTotalRow.decontamination ?? 0)
      : 10000;

    const share = ((yrTotal / overallTotal) * 100).toFixed(1).replace(".", ",");

    // June value for this year
    const juneVal =
      seriesData[selectedYear]?.find((r) => r.monthNum === 6)?.value ?? 0;
    // Winter avg (Jan & Feb)
    const janVal =
      seriesData[selectedYear]?.find((r) => r.monthNum === 1)?.value ?? 0;
    const febVal =
      seriesData[selectedYear]?.find((r) => r.monthNum === 2)?.value ?? 0;
    const winterAvg = Math.round((janVal + febVal) / 2);

    const ratio = (juneVal / (winterAvg || 1)).toFixed(1).replace(".", ",");

    return {
      total: yrTotal,
      share,
      juneVal,
      ratio,
    };
  }, [selectedYear, seriesData]);

  // Toggle active years
  const toggleYear = (yr: number) => {
    setActiveYears((prev) => {
      const activeCount = Object.values(prev).filter(Boolean).length;
      if (activeCount <= 1 && prev[yr]) return prev;
      return { ...prev, [yr]: !prev[yr] };
    });
  };

  // SVG parameters. In the story stage the chart lays out at the stage's real
  // size, so labels keep their pixel size instead of shrinking with a fixed viewBox.
  const svgRef = useRef<SVGSVGElement>(null);
  const measured = useElementSize(svgRef);
  const width =
    pureCanvas && measured ? Math.max(Math.round(measured.width), 280) : 720;
  const height = pureCanvas
    ? measured
      ? Math.max(Math.round(measured.height), 200)
      : 300
    : 220;
  const padding = { top: 15, right: 30, bottom: 25, left: 55 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  // Scales
  const xScale = scalePoint<number>()
    .domain([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    .range([padding.left + 20, width - padding.right - 20]);

  const yScale = scaleLinear()
    .domain([0, maxVal * 1.08])
    .range([height - padding.bottom, padding.top]);

  const lineGenerator = d3Line<{ monthNum: number; value: number }>()
    .x((d) => xScale(d.monthNum) ?? 0)
    .y((d) => yScale(d.value));

  const activeYearCount = years.filter((yr) => activeYears[yr]).length;

  // On a narrow chart a floating tooltip covers most of the plot, whatever
  // its position. There the year buttons under the chart show the month's
  // values instead, and a guide line marks the month.
  const readout = pureCanvas && width < 520;
  const monthValue = (yr: number, monthNum: number) =>
    seriesData[yr]?.find((r) => r.monthNum === monthNum)?.value ?? 0;

  // Multi-line tooltip display on hovering or focusing columns
  const showMonthTooltip = (target: SVGElement, monthNum: number) => {
    const svgElement = target.closest("svg");
    if (!svgElement) return;

    const items: Array<{ year: number; value: number; color: string }> = [];
    years.forEach((yr) => {
      if (activeYears[yr]) {
        items.push({
          year: yr,
          value: monthValue(yr, monthNum),
          color: yearColors[yr] ?? "#8c98ad",
        });
      }
    });

    items.sort((a, b) => b.value - a.value);

    // Anchor above the month's highest point, not the full-height hover strip.
    const peak = Math.max(0, ...items.map((item) => item.value));
    const anchor = svgBoxToRect(
      svgElement,
      xScale(monthNum) ?? 0,
      yScale(peak),
    );

    setTooltip({
      anchor,
      monthName: fullMonthNames[monthNum - 1] ?? "",
      monthNum,
      items,
    });
  };

  const handleXHover = (
    e: React.MouseEvent<SVGRectElement>,
    monthNum: number,
  ) => {
    showMonthTooltip(e.currentTarget, monthNum);
  };

  const handleMonthKeyDown = (
    e: React.KeyboardEvent<SVGRectElement>,
    monthNum: number,
  ) => {
    if (e.key !== "Enter" && e.key !== " ") {
      return;
    }
    e.preventDefault();
    setSelectedMonth(monthNum);
    showMonthTooltip(e.currentTarget, monthNum);
  };

  const handleLeave = () => {
    setTooltip(null);
  };
  const activeMonth = tooltip?.monthNum ?? selectedMonth;
  const activeMonthValue = monthValue(selectedYear, activeMonth);
  const guideMonth = readout ? activeMonth : (tooltip?.monthNum ?? null);
  const guideX = guideMonth === null ? 0 : (xScale(guideMonth) ?? 0);

  const chartBody = (
    <div
      className={`flex w-full min-w-0 flex-col ${
        pureCanvas ? "h-full gap-2" : ""
      }`}
    >
      {pureCanvas && (
        <div className="flex min-h-11 items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sm text-foreground">
            {fullMonthNames[activeMonth - 1]} {selectedYear}{" "}
            <strong className="font-mono font-medium tabular-nums">
              {formatNumber(activeMonthValue, "tr-TR")}
            </strong>
          </p>
          <select
            value={selectedYear}
            onChange={(event) => setSelectedYear(Number(event.target.value))}
            className="min-h-9 shrink-0 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground"
            aria-label="Odak yılı"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      )}
      <div
        className={
          pureCanvas
            ? "relative min-h-0 flex-1 overflow-hidden border-y border-border/65 py-1"
            : "relative overflow-x-auto rounded-xl border border-border bg-card/70 p-3 shadow-[0_8px_30px_hsl(var(--foreground)/0.08)] backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        }
      >
        {!pureCanvas && (
          <p className="viz-scroll-hint">Kaydırarak tüm ayları görün →</p>
        )}
        <ChartTooltip
          anchor={readout ? null : (tooltip?.anchor ?? null)}
          onDismiss={handleLeave}
        >
          {tooltip && (
            <>
              <div className="mb-1 border-b border-border pb-0.5 font-bold text-foreground">
                {tooltip.monthName} Ayı Karşılaştırmalı Vakalar
              </div>
              <div className="space-y-1">
                {tooltip.items.map((item) => (
                  <div
                    key={item.year}
                    className="flex items-center justify-between gap-4"
                    style={{ opacity: selectedYear === item.year ? 1 : 0.6 }}
                  >
                    <div className="flex items-center gap-1 font-semibold text-foreground">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.year}</span>
                    </div>
                    <span className="font-bold text-foreground">
                      {formatNumber(item.value, "tr-TR")}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </ChartTooltip>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className={
            pureCanvas
              ? "h-full w-full overflow-visible"
              : "h-auto w-full min-w-[620px] overflow-visible"
          }
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`${selectedYear} hayvan kurtarma vakalarının aylık seyri`}
        >
          {/* Y Axis Grid Lines */}
          {yScale.ticks(4).map((val) => {
            const y = yScale(val);
            return (
              <g key={`grid-y-${val}`}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  stroke={chartPalette.grid}
                />
                <text
                  x={padding.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  {formatNumber(val, "tr-TR")}
                </text>
              </g>
            );
          })}

          {/* X Axis Months & Vertical Hover Targets */}
          {monthLabels.map((label, idx) => {
            const monthNum = idx + 1;
            const x = xScale(monthNum) ?? 0;
            // Three-letter months need ~28px each; on a phone, label every other one.
            const showLabel = innerWidth / 12 >= 28 || idx % 2 === 0;
            return (
              <g key={`grid-x-${monthNum}`}>
                {showLabel && (
                  <text
                    x={x}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-muted-foreground font-mono text-[10px]"
                  >
                    {label}
                  </text>
                )}

                {/* Vertical hover capture stripe */}
                <rect
                  x={x - innerWidth / 24}
                  y={padding.top}
                  width={innerWidth / 12}
                  height={innerHeight}
                  fill="transparent"
                  role="button"
                  tabIndex={0}
                  aria-label={`${fullMonthNames[monthNum - 1]} ayı karşılaştırmasını göster`}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={(e) => handleXHover(e, monthNum)}
                  onFocus={(e) => showMonthTooltip(e.currentTarget, monthNum)}
                  onClick={(e) => {
                    setSelectedMonth(monthNum);
                    showMonthTooltip(e.currentTarget, monthNum);
                  }}
                  onKeyDown={(e) => handleMonthKeyDown(e, monthNum)}
                  onMouseLeave={handleLeave}
                  onBlur={handleLeave}
                />
              </g>
            );
          })}

          {guideMonth !== null && (
            <line
              x1={guideX}
              x2={guideX}
              y1={padding.top}
              y2={height - padding.bottom}
              stroke="hsl(var(--foreground) / 0.3)"
              strokeDasharray="3 3"
              className="pointer-events-none"
            />
          )}

          {/* The lines, with the focus year drawn last so it sits on top. */}
          {[...years]
            .sort(
              (a, b) =>
                Number(a === selectedYear) - Number(b === selectedYear),
            )
            .map((yr) => {
              if (!activeYears[yr]) return null;
              const isSelected = selectedYear === yr;

              return (
                // The lines let the pointer through to the month strips
                // under them, or a hover or tap on a line would miss.
                <motion.path
                  key={`line-${yr}`}
                  className="pointer-events-none"
                  d={lineGenerator(seriesData[yr] ?? []) ?? ""}
                  fill="none"
                  stroke={yearColors[yr] ?? "#8c98ad"}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animate={{
                    opacity: isSelected ? 1 : 0.5,
                  }}
                  transition={{ duration: 0.2 }}
                />
              );
            })}

          {/* The other years' points on the guide line. The focus year has
              a point at every month, drawn after these so it stays on top. */}
          {guideMonth !== null &&
            years.map((yr) =>
              activeYears[yr] && yr !== selectedYear ? (
                <circle
                  key={`guide-${yr}`}
                  cx={guideX}
                  cy={yScale(monthValue(yr, guideMonth))}
                  r={3}
                  fill={yearColors[yr] ?? "#8c98ad"}
                  stroke="hsl(var(--card))"
                  strokeWidth={1.5}
                  className="pointer-events-none"
                />
              ) : null,
            )}

          {activeYears[selectedYear] &&
            (seriesData[selectedYear] ?? []).map((pt) => (
              <circle
                key={`point-${pt.monthNum}`}
                cx={xScale(pt.monthNum) ?? 0}
                cy={yScale(pt.value)}
                r={4}
                fill={yearColors[selectedYear] ?? "#8c98ad"}
                stroke="hsl(var(--card))"
                strokeWidth={2}
                className="pointer-events-none"
              />
            ))}
        </svg>
      </div>

      {/* Interactive Legend with Highlights */}
      <div
        className={
          pureCanvas
            ? "grid grid-cols-5 gap-1"
            : "mt-3 flex flex-wrap justify-center gap-2.5 rounded-xl border border-border bg-muted/35 p-2"
        }
        role="group"
        aria-label="Yıl görünürlüğü ve odak yılı"
      >
        {years.map((yr) => {
          const isActive = activeYears[yr];
          const isSelected = selectedYear === yr;
          const color = yearColors[yr] ?? "#8c98ad";
          const isLocked = activeYearCount <= 1 && isActive;

          return pureCanvas ? (
            <button
              key={`legend-${yr}`}
              type="button"
              className={`flex min-w-0 items-center justify-center border border-border px-1 font-mono text-[11px] text-muted-foreground data-[active=true]:text-foreground ${
                readout ? "min-h-11 rounded-xl" : "min-h-9 rounded-full"
              }`}
              data-active={isActive}
              aria-pressed={isActive}
              disabled={isLocked}
              onClick={() => toggleYear(yr)}
            >
              {/* The month's value sits under the year, on its left edge. */}
              <span className="grid grid-cols-[auto_auto] items-center gap-x-1.5 gap-y-1 text-left leading-none">
                <span
                  className="h-[2px] w-3"
                  style={{ background: color, opacity: isActive ? 1 : 0.25 }}
                />
                <span>{yr}</span>
                {readout && (
                  <span
                    className={`col-start-2 tabular-nums ${
                      isSelected ? "font-semibold" : ""
                    }`}
                  >
                    {formatNumber(monthValue(yr, activeMonth), "tr-TR")}
                  </span>
                )}
              </span>
            </button>
          ) : (
            <div key={`legend-${yr}`} className="flex items-center gap-1">
              <button
                type="button"
                className="flex h-3.5 w-3.5 items-center justify-center rounded border border-border text-[8px] text-foreground transition-colors hover:bg-muted"
                aria-pressed={isActive}
                aria-label={`${yr} yılını ${isActive ? "gizle" : "göster"}`}
                disabled={isLocked}
                onClick={() => toggleYear(yr)}
              >
                {isActive ? "✓" : ""}
              </button>

              <button
                type="button"
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold select-none transition-colors"
                style={{
                  color: isSelected ? chartPalette.text : chartPalette.muted,
                  backgroundColor: isSelected
                    ? chartPalette.accentSoft
                    : "transparent",
                }}
                disabled={!isActive}
                aria-pressed={isSelected}
                aria-label={`${yr} yılını odakla`}
                onClick={() => setSelectedYear(yr)}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: color,
                    opacity: isActive ? 1 : 0.2,
                  }}
                />
                <span>{yr}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (pureCanvas) return chartBody;

  return (
    <ArticleChartFrame
      eyebrow="Hayvan kurtarma"
      title="Haziran neden öne çıkıyor?"
      description="Hayvan kurtarma kayıtları beş yılın tamamında haziranda 3 binin üzerine çıkıyor."
      takeaway="Veri artışın zamanını gösteriyor; nedenini açıklamıyor."
      primaryMetric={{
        label: `${selectedYear} toplamı`,
        value: formatNumber(yearStats.total, "tr-TR"),
        detail: `Toplam görevlerin %${yearStats.share}'i`,
      }}
      interactionHint="Ayları karşılaştırın ve odak yılını göstergeden seçin."
      density="compact"
      aside={
        <div className="space-y-3">
          <div className="viz-stat-grid">
            <div className="viz-stat border-t-0 pt-0">
              <span className="viz-label">Odak yıl</span>
              <strong>{selectedYear}</strong>
            </div>
            <div className="viz-stat">
              <span className="viz-label">Haziran kayıtları</span>
              <strong>{formatNumber(yearStats.juneVal, "tr-TR")}</strong>
            </div>
            <div className="viz-stat">
              <span className="viz-label">Haziran / kış oranı</span>
              <strong>{yearStats.ratio} kat</strong>
            </div>
          </div>

          <div className="viz-divider" />

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <strong>Haziran/kış oranı</strong>, haziran kayıtlarının ocak ve
            şubat ortalamasına oranıdır. {selectedYear} haziranında kayıt sayısı
            kış ortalamasının{" "}
            <strong className="text-foreground">{yearStats.ratio} katı</strong>.
          </p>
        </div>
      }
      footer={
        <div className="viz-note flex flex-wrap gap-x-4 gap-y-1">
          <span>Beş yıllık aylık karşılaştırma</span>
          <span>•</span>
          <span>Bir yılı vurgulamak için göstergedeki noktayı seçin</span>
        </div>
      }
    >
      {chartBody}
    </ArticleChartFrame>
  );
}
