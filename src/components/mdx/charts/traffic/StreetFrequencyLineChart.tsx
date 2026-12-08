import { useEffect, useMemo, useRef, useState } from "react";
import { scaleLinear, scalePoint } from "d3-scale";
import { line as d3Line } from "d3-shape";
import { motion, AnimatePresence } from "framer-motion";

import ArticleChartFrame from "@/components/case-study/ArticleChartFrame";
import { chartPalette, formatNumber } from "@/components/case-study/chartTheme";
import { cn } from "@/lib/utils";
import rawData from "@/data/traffic/yearly_accident_frequency_streets.json";
import { ChartTooltip } from "../shared/ChartTooltip";
import { useElementSize } from "../shared/useElementSize";

type StreetSeries = {
  name: string;
  x: number[];
  y: number[];
  color: string;
};

type RankedStreetRow = {
  name: string;
  value: number;
  rank: number;
  year: number;
};

const lineColors = [
  "#f46f88",
  "#68d3f5",
  "#7af298",
  "#9b8cff",
  "#f6c56d",
  "#8c98ad",
  "#63d3a6",
  "#e879f9",
  "#f97316",
  "#2dd4bf",
];

export default function StreetFrequencyLineChart({
  pureCanvas = false,
}: {
  pureCanvas?: boolean;
}) {
  const parsed = useMemo<{
    series: StreetSeries[];
    years: number[];
    rankingByYear: RankedStreetRow[][];
    positions: Map<
      string,
      Array<{ year: number; rank: number; value: number }>
    >;
  }>(() => {
    const series = (rawData as any[])
      .filter((entry) => entry.type === "scatter")
      .map(
        (entry, index) =>
          ({
            name: entry.name,
            x: entry.x,
            y: entry.y,
            color: lineColors[index % lineColors.length] ?? "#8c98ad",
          }) satisfies StreetSeries,
      );

    const years = series[0]?.x ?? [];
    const rankingByYear = years.map((year: number, yearIndex: number) =>
      [...series]
        .map((street) => ({
          name: street.name,
          value: street.y[yearIndex] ?? 0,
        }))
        .sort((left, right) => right.value - left.value)
        .map((row, rank) => ({ ...row, rank: rank + 1, year })),
    );

    const positions = new Map<
      string,
      Array<{ year: number; rank: number; value: number }>
    >();

    for (const rankedYear of rankingByYear) {
      for (const row of rankedYear) {
        if (!positions.has(row.name)) {
          positions.set(row.name, []);
        }
        positions.get(row.name)?.push({
          year: row.year,
          rank: row.rank,
          value: row.value,
        });
      }
    }

    return { series, years, rankingByYear, positions };
  }, []);

  const [selectedStreet, setSelectedStreet] = useState(
    parsed.series[0]?.name ?? "",
  );
  const [hoveredStreet, setHoveredStreet] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{
    anchor: DOMRect;
    title: string;
    value: string;
    year: number;
  } | null>(null);
  const [pinnedTooltip, setPinnedTooltip] = useState<{
    anchor: DOMRect;
    title: string;
    value: string;
    year: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(720);
  const canvasSize = useElementSize(canvasRef);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateWidth = () => {
      setContainerWidth(Math.max(element.clientWidth, 280));
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fallbackStreet = parsed.series[0];
  if (!fallbackStreet) {
    return null;
  }

  const activeStreetName = hoveredStreet ?? selectedStreet;
  const activeStreet =
    parsed.series.find((street) => street.name === activeStreetName) ??
    fallbackStreet;
  const activePositions = parsed.positions.get(activeStreetName) ?? [];

  const compact = pureCanvas && containerWidth < 560;
  const width = compact ? containerWidth : 720;
  // On a phone the chart fills the stage height instead of letterboxing a
  // fixed 248px drawing inside it.
  const height = compact
    ? canvasSize
      ? Math.min(Math.max(Math.round(canvasSize.height), 220), 420)
      : 248
    : 300;
  // The compact right margin holds the selected street's "#rank" label.
  const padding = compact
    ? { top: 24, right: 32, bottom: 34, left: 34 }
    : { top: 24, right: 160, bottom: 28, left: 48 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const xScale = scalePoint<number>()
    .domain(parsed.years)
    .range([padding.left, width - padding.right]);
  const yScale = scaleLinear()
    .domain([1, parsed.series.length])
    .range([padding.top, padding.top + innerHeight]);
  const rankLine = d3Line<{ year: number; rank: number }>()
    .x((point) => xScale(point.year) ?? padding.left)
    .y((point) => yScale(point.rank));

  const top2024 = parsed.rankingByYear.at(-1)?.slice(0, 8) ?? [];

  const handlePointEnter = (
    e: React.MouseEvent<SVGCircleElement>,
    streetName: string,
    year: number,
    rank: number,
    val: number,
  ) => {
    if (pinnedTooltip) {
      return;
    }

    // Anchor to the visible dot drawn just before the larger hit circle.
    const dot = e.currentTarget.previousElementSibling ?? e.currentTarget;
    setTooltip({
      anchor: dot.getBoundingClientRect(),
      title: streetName,
      value: `Rank #${rank} (${formatNumber(val, "en-US")} crashes)`,
      year: year,
    });
    setHoveredStreet(streetName);
  };

  const handlePointActivate = (
    e: React.MouseEvent<SVGCircleElement> | React.TouchEvent<SVGCircleElement>,
    streetName: string,
    year: number,
    rank: number,
    val: number,
  ) => {
    const dot = e.currentTarget.previousElementSibling ?? e.currentTarget;
    setPinnedTooltip({
      anchor: dot.getBoundingClientRect(),
      title: streetName,
      value: `Rank #${rank} (${formatNumber(val, "en-US")} crashes)`,
      year: year,
    });
    setTooltip(null);
    setHoveredStreet(null);
    setSelectedStreet(streetName);
  };

  const handlePointLeave = () => {
    if (pinnedTooltip) {
      return;
    }

    setTooltip(null);
    setHoveredStreet(null);
  };

  const activeTooltip = pinnedTooltip ?? tooltip;

  const dismissTooltip = () => {
    setPinnedTooltip(null);
    setTooltip(null);
    setHoveredStreet(null);
  };

  const tooltipBody = activeTooltip && (
    <>
      <div className="flex items-center gap-1.5 font-bold text-foreground">
        <span className="truncate">{activeTooltip.title}</span>
      </div>
      <div className="mt-1 text-[10px] text-muted-foreground">
        Year {activeTooltip.year} · {activeTooltip.value}
      </div>
      {pinnedTooltip && (
        <button
          type="button"
          className="mt-1 min-h-11 rounded-md px-2 text-[11px] font-medium text-muted-foreground"
          onClick={() => setPinnedTooltip(null)}
        >
          Dismiss
        </button>
      )}
    </>
  );

  const chartBody = (
    <div
      ref={containerRef}
      className={cn(
        "relative flex h-full min-h-0 w-full min-w-0 flex-col gap-2",
        !pureCanvas &&
          "rounded-2xl border border-border bg-card/35 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.16)]",
      )}
    >
      {pureCanvas && (
        <div className="pointer-events-auto flex min-h-11 items-center justify-between gap-2 border-b border-border/70 pb-2 text-[11px] font-semibold text-foreground">
          <p className="min-w-0 truncate text-sm font-medium text-foreground">
            {activeStreetName}
          </p>
          <select
            value={activeStreetName}
            onChange={(e) => setSelectedStreet(e.target.value)}
            className="min-h-9 max-w-[48%] cursor-pointer rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground"
            aria-label="Select corridor"
          >
            {top2024.map((row: RankedStreetRow) => (
              <option key={row.name} value={row.name}>
                {row.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div ref={canvasRef} className="relative min-h-0 flex-1">
        {compact ? (
          <AnimatePresence>
            {activeTooltip && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={cn(
                  "absolute inset-x-2 bottom-1 z-30 rounded-lg border border-border bg-popover/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-md",
                  pinnedTooltip ? "pointer-events-auto" : "pointer-events-none",
                )}
                role="status"
              >
                {tooltipBody}
              </motion.div>
            )}
          </AnimatePresence>
        ) : (
          <ChartTooltip
            anchor={activeTooltip?.anchor ?? null}
            onDismiss={dismissTooltip}
            interactive={Boolean(pinnedTooltip)}
          >
            {tooltipBody}
          </ChartTooltip>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-full w-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Street incident ranking from 2021 to 2024. ${activeStreetName} is selected.`}
        >
          {Array.from({ length: parsed.series.length }, (_, index) => {
            const y = yScale(index + 1);
            return (
              <g key={`rank-${index + 1}`}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  stroke={chartPalette.grid}
                />
                <text
                  x={padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  #{index + 1}
                </text>
              </g>
            );
          })}

          {parsed.years.map((year: number, index: number) => {
            const x =
              xScale(year) ??
              padding.left +
                (index / Math.max(parsed.years.length - 1, 1)) * innerWidth;
            return (
              <g key={year}>
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  {year}
                </text>
              </g>
            );
          })}

          {parsed.series.map((street) => {
            const points = parsed.positions.get(street.name) ?? [];
            const isHoveredActive = hoveredStreet !== null;
            const isHighlighted = isHoveredActive
              ? street.name === hoveredStreet
              : street.name === selectedStreet;
            // Emphasis, not identity: the focused street carries the accent,
            // every other street stays a quiet grey.
            const opacity = isHighlighted ? 1 : isHoveredActive ? 0.15 : 0.35;
            const color = isHighlighted
              ? "var(--viz-1)"
              : "hsl(var(--muted-foreground))";
            const path = rankLine(points) ?? "";

            return (
              // Opacity dims the marks only; the direct labels get their own,
              // so street names stay readable on the light card.
              <g key={street.name}>
                <path
                  d={path}
                  fill="none"
                  style={{ opacity, transition: "opacity 200ms ease" }}
                  stroke={color}
                  strokeWidth={isHighlighted ? 2.5 : 1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Thick invisible capture path */}
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={16}
                  onMouseEnter={() => setHoveredStreet(street.name)}
                  onMouseLeave={() => setHoveredStreet(null)}
                  onClick={() => setSelectedStreet(street.name)}
                  style={{ cursor: "pointer" }}
                />
                {/* Direct labels stay complete on wide canvases; narrow canvases
                  reserve the label space for the selected corridor. */}
                {(!compact || isHighlighted) &&
                  (() => {
                    const lastPoint =
                      points.find((p) => p.year === 2024) ||
                      points[points.length - 1];
                    if (!lastPoint) return null;
                    const lx = xScale(lastPoint.year) ?? 0;
                    const ly = yScale(lastPoint.rank);
                    return (
                      <text
                        x={compact ? lx + 9 : lx + 10}
                        y={ly + 3.5}
                        textAnchor="start"
                        className={cn(
                          "text-[11px] font-medium transition-all duration-200 pointer-events-none",
                          isHighlighted
                            ? "fill-foreground opacity-100"
                            : isHoveredActive
                              ? "fill-muted-foreground opacity-40"
                              : "fill-muted-foreground opacity-90",
                        )}
                      >
                        {compact
                          ? `#${lastPoint.rank}`
                          : street.name
                              .replace(" Caddesi", " Cd.")
                              .replace(" Bulvarı", " Blv.")}
                      </text>
                    );
                  })()}
                {points.map((point, index) => {
                  const x =
                    xScale(point.year) ??
                    padding.left +
                      (index / Math.max(parsed.years.length - 1, 1)) *
                        innerWidth;
                  const y = yScale(point.rank);
                  return (
                    <g key={`${street.name}-${point.year}`}>
                      <circle
                        cx={x}
                        cy={y}
                        r={isHighlighted ? 5 : 3.5}
                        fill={color}
                        stroke="hsl(var(--card))"
                        strokeWidth={2}
                        style={{
                          opacity,
                          transition: "r 180ms ease, opacity 200ms ease",
                        }}
                      />
                      {/* Interactive capture circles for hover tooltips */}
                      <circle
                        cx={x}
                        cy={y}
                        r={16}
                        fill="transparent"
                        onMouseEnter={(e) =>
                          handlePointEnter(
                            e,
                            street.name,
                            point.year,
                            point.rank,
                            point.value,
                          )
                        }
                        onMouseLeave={handlePointLeave}
                        onClick={(e) =>
                          handlePointActivate(
                            e,
                            street.name,
                            point.year,
                            point.rank,
                            point.value,
                          )
                        }
                        onTouchEnd={(e) => {
                          e.preventDefault();
                          handlePointActivate(
                            e,
                            street.name,
                            point.year,
                            point.rank,
                            point.value,
                          );
                        }}
                        tabIndex={isHighlighted ? 0 : -1}
                        role="button"
                        aria-label={`${street.name}, ${point.year}, rank ${point.rank}, ${point.value} crashes`}
                        onFocus={(e) =>
                          handlePointEnter(
                            e as unknown as React.MouseEvent<SVGCircleElement>,
                            street.name,
                            point.year,
                            point.rank,
                            point.value,
                          )
                        }
                        onBlur={handlePointLeave}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handlePointActivate(
                              e as unknown as React.MouseEvent<SVGCircleElement>,
                              street.name,
                              point.year,
                              point.rank,
                              point.value,
                            );
                          }
                        }}
                        className="cursor-pointer"
                      />
                      {compact && isHighlighted && (
                        <text
                          x={x}
                          y={Math.max(y - 12, 12)}
                          textAnchor="middle"
                          className="pointer-events-none fill-foreground text-[10px] font-bold"
                        >
                          {formatNumber(point.value, "en-US")}
                        </text>
                      )}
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

  if (pureCanvas) {
    return chartBody;
  }

  return (
    <ArticleChartFrame
      eyebrow="Street rankings"
      title="Which streets stay near the top?"
      description="Annual rankings show where reported crashes remain concentrated."
      takeaway="An upward line means a street moved closer to rank 1."
      primaryMetric={{
        label: "2024 focus",
        value: activeStreetName,
        detail: `${formatNumber(activeStreet.y.at(-1) ?? 0, "en-US")} records`,
      }}
      interactionHint="Select a point for details or choose another street from the list."
      density="explorer"
      aside={
        <div className="space-y-5">
          <div className="viz-stat-grid">
            <div className="viz-stat border-t-0 pt-0">
              <span className="viz-label">Focus corridor</span>
              <strong>{activeStreetName}</strong>
            </div>
            {activePositions[0] && activePositions.at(-1) && (
              <div className="viz-stat">
                <span className="viz-label">Rank movement</span>
                <strong>
                  #{activePositions[0].rank} → #{activePositions.at(-1)?.rank}
                </strong>
              </div>
            )}
            {activeStreet && (
              <div className="viz-stat">
                <span className="viz-label">2024 records</span>
                <strong>
                  {formatNumber(activeStreet.y.at(-1) ?? 0, "en-US")}
                </strong>
              </div>
            )}
          </div>

          <div className="viz-divider" />

          <div>
            <p className="viz-label">2024 top eight</p>
            <div className="viz-ranking-list mt-3">
              {top2024.map((row: RankedStreetRow) => (
                <button
                  key={row.name}
                  type="button"
                  className="viz-ranking-item text-left transition-all duration-200 hover:bg-muted"
                  data-active={row.name === activeStreetName}
                  aria-pressed={row.name === activeStreetName}
                  onClick={() => setSelectedStreet(row.name)}
                  onMouseEnter={() => setHoveredStreet(row.name)}
                  onMouseLeave={() => setHoveredStreet(null)}
                >
                  <span className="text-xs font-medium text-muted-foreground">
                    #{row.rank}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {row.name}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {formatNumber(row.value, "en-US")}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      }
      footer={
        <div className="viz-note">
          Tap a point to pin its tooltip on mobile. Clicking locks the corridor;
          a downward line means the corridor is moving toward a higher-risk
          rank.
        </div>
      }
    >
      {chartBody}
    </ArticleChartFrame>
  );
}
