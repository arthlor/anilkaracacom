import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

/**
 * One tooltip for every chart.
 *
 * It renders into <body> with fixed positioning, so no chart frame with
 * overflow: hidden or a scroll container can clip it. It sits above the
 * anchor, flips below when the anchor is near the top of the screen (or
 * under the sticky header), and is clamped inside the viewport edges.
 */

/** Space kept clear at the top for the sticky site header. */
const HEADER_CLEARANCE = 64;
const GAP = 10;
const EDGE = 8;

type Placement = { left: number; top: number; below: boolean };

export function ChartTooltip({
  anchor,
  onDismiss,
  children,
  className = "",
  interactive = false,
}: {
  /** The hovered or focused element's box, from getBoundingClientRect(). */
  anchor: DOMRect | null;
  /** Called when the page scrolls or resizes, since the anchor has moved. */
  onDismiss?: () => void;
  children: ReactNode;
  className?: string;
  /** Lets the pointer reach buttons inside, for pinned tooltips. */
  interactive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!anchor || !node) {
      setPlacement(null);
      return;
    }
    const { width, height } = node.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;

    const centre = anchor.left + anchor.width / 2;
    const left = Math.min(
      Math.max(centre - width / 2, EDGE),
      viewportWidth - width - EDGE,
    );

    const above = anchor.top - GAP - height;
    const fitsAbove = above >= HEADER_CLEARANCE;
    const below = anchor.bottom + GAP;
    const fitsBelow = below + height <= viewportHeight - EDGE;
    const useBelow = !fitsAbove && fitsBelow;

    setPlacement({
      left,
      top: useBelow ? below : Math.max(above, HEADER_CLEARANCE),
      below: useBelow,
    });
  }, [anchor, children]);

  useEffect(() => {
    if (!anchor || !onDismiss) return;
    const dismiss = () => onDismiss();
    window.addEventListener("scroll", dismiss, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", dismiss);
    return () => {
      window.removeEventListener("scroll", dismiss, { capture: true });
      window.removeEventListener("resize", dismiss);
    };
  }, [anchor, onDismiss]);

  if (!mounted || !anchor) return null;

  return createPortal(
    <div
      ref={ref}
      role={interactive ? "dialog" : "tooltip"}
      className={`chart-tooltip ${interactive ? "pointer-events-auto" : "pointer-events-none"} fixed z-[90] max-w-[260px] rounded-lg border border-border bg-popover/95 px-3 py-2 text-xs text-popover-foreground shadow-2xl backdrop-blur-md ${className}`}
      data-placement={placement?.below ? "below" : "above"}
      data-ready={placement ? "" : undefined}
      style={{
        left: placement?.left ?? -9999,
        top: placement?.top ?? -9999,
      }}
    >
      {children}
    </div>,
    document.body,
  );
}

/**
 * A box in SVG user units (the chart's viewBox), as a screen rectangle.
 * Use it to anchor a tooltip to a data point rather than to a hover strip.
 */
export function svgBoxToRect(
  svg: SVGSVGElement,
  x: number,
  y: number,
  width = 0,
  height = 0,
): DOMRect {
  const matrix = svg.getScreenCTM();
  if (!matrix) return svg.getBoundingClientRect();
  const start = new DOMPoint(x, y).matrixTransform(matrix);
  const end = new DOMPoint(x + width, y + height).matrixTransform(matrix);
  return new DOMRect(start.x, start.y, end.x - start.x, end.y - start.y);
}
