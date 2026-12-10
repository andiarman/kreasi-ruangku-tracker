import { useMemo, useState } from 'react';
import type { Milestone, ProjectInfo } from '../types';

interface ProjectScheduleChartProps {
  project: ProjectInfo;
  milestones: Milestone[];
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  mei: 4,
  may: 4,
  jun: 5,
  jul: 6,
  agu: 7,
  aug: 7,
  sep: 8,
  okt: 9,
  oct: 9,
  nov: 10,
  des: 11,
  dec: 11,
};

const BAR_COLORS = [
  '#2A8C82', // Teal (matches Phase 1 in reference)
  '#5B9BD5', // Soft architectural blue
  '#3F3F40', // Charcoal
  '#DD5B2B', // Warm Rust
  '#B8330A', // Terracotta
  '#D97706', // Amber Ochre
  '#8F2607', // Deep Sienna
];

function parseTargetRange(
  target: string,
  projStart: Date,
  projEnd: Date,
  index: number,
  totalCount: number
): { start: Date; end: Date } {
  const projYear = projStart.getFullYear();
  const totalMs = Math.max(1, projEnd.getTime() - projStart.getTime());

  if (target) {
    const parts = target.split(/\s*[-–]\s*/);
    if (parts.length === 2) {
      const parsePart = (raw: string): Date | null => {
        const match = raw.trim().match(/^(\d{1,2})\s+([A-Za-z]+)/);
        if (!match) return null;
        const day = Number(match[1]);
        const monthKey = match[2].slice(0, 3).toLowerCase();
        const month = MONTH_MAP[monthKey];
        if (month === undefined || Number.isNaN(day)) return null;
        // Handle year rollover if project spans Dec -> Jan
        let year = projYear;
        if (
          projEnd.getFullYear() > projYear &&
          month < projStart.getMonth()
        ) {
          year = projEnd.getFullYear();
        }
        return new Date(year, month, day);
      };

      const s = parsePart(parts[0]);
      const e = parsePart(parts[1]);
      if (s && e && e >= s) {
        return { start: s, end: e };
      }
    }
  }

  // Fallback: evenly distribute across project timeline
  const slice = totalMs / Math.max(1, totalCount);
  return {
    start: new Date(projStart.getTime() + index * slice),
    end: new Date(projStart.getTime() + (index + 1) * slice),
  };
}

function getMonthTicks(start: Date, end: Date): { label: string; pct: number }[] {
  const totalMs = Math.max(1, end.getTime() - start.getTime());
  const ticks: { label: string; pct: number }[] = [];

  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  if (cursor < start) {
    ticks.push({
      label: start
        .toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
        .toUpperCase(),
      pct: 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  while (cursor <= end) {
    const pct = ((cursor.getTime() - start.getTime()) / totalMs) * 100;
    if (pct >= 0 && pct <= 98) {
      ticks.push({
        label: cursor
          .toLocaleDateString('id-ID', { month: 'short' })
          .toUpperCase(),
        pct,
      });
    }
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return ticks;
}

export function ProjectScheduleChart({
  project,
  milestones,
}: ProjectScheduleChartProps) {
  const [viewMode, setViewMode] = useState<'combined' | 'gantt' | 'scurve'>(
    'combined'
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chartData = useMemo(() => {
    const start = project.startDate
      ? new Date(`${project.startDate}T00:00:00`)
      : new Date();
    const end = project.endDate
      ? new Date(`${project.endDate}T23:59:59`)
      : new Date(start.getTime() + 90 * 86400000);

    const safeEnd =
      end.getTime() > start.getTime()
        ? end
        : new Date(start.getTime() + 30 * 86400000);
    const totalMs = safeEnd.getTime() - start.getTime();

    const bars = milestones.map((ms, idx) => {
      const range = parseTargetRange(
        ms.target,
        start,
        safeEnd,
        idx,
        milestones.length
      );
      const rawLeft = ((range.start.getTime() - start.getTime()) / totalMs) * 100;
      const rawRight = ((range.end.getTime() - start.getTime()) / totalMs) * 100;
      const leftPct = Math.max(0, Math.min(94, rawLeft));
      const rightPct = Math.max(leftPct + 5, Math.min(100, rawRight));

      return {
        ms,
        idx,
        leftPct,
        widthPct: rightPct - leftPct,
        color: BAR_COLORS[idx % BAR_COLORS.length],
      };
    });

    const monthTicks = getMonthTicks(start, safeEnd);

    // Build S-Curve points (11 sample points from 0% to 100% of timeline)
    const sampleCount = 10;
    const plannedPoints: { x: number; y: number }[] = [];
    const actualPoints: { x: number; y: number }[] = [];

    for (let i = 0; i <= sampleCount; i++) {
      const tPct = (i / sampleCount) * 100;
      const tMs = start.getTime() + (i / sampleCount) * totalMs;

      // Planned cumulative % across milestones
      let plannedSum = 0;
      let actualSum = 0;

      bars.forEach((b) => {
        const bStartMs = start.getTime() + (b.leftPct / 100) * totalMs;
        const bEndMs =
          start.getTime() + ((b.leftPct + b.widthPct) / 100) * totalMs;
        const span = Math.max(1, bEndMs - bStartMs);
        const elapsedRatio = Math.max(0, Math.min(1, (tMs - bStartMs) / span));

        plannedSum += elapsedRatio * 100;
        // Actual progress contributes proportionally along elapsed timeline up to its reported %
        const msProgress = Number(b.ms.progress || 0);
        actualSum += Math.min(msProgress, elapsedRatio * 100);
      });

      const count = Math.max(1, bars.length);
      const plannedAvg = Math.round(plannedSum / count);
      const actualAvg = Math.round(actualSum / count);

      plannedPoints.push({ x: tPct, y: 100 - plannedAvg });
      actualPoints.push({ x: tPct, y: 100 - actualAvg });
    }

    const toSmoothPath = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      return pts.reduce((acc, p, i, arr) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = arr[i - 1];
        const cx = (prev.x + p.x) / 2;
        return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
      }, '');
    };

    const nowMs = Date.now();
    const todayPct =
      nowMs >= start.getTime() && nowMs <= safeEnd.getTime()
        ? ((nowMs - start.getTime()) / totalMs) * 100
        : null;

    const overallActual =
      milestones.length > 0
        ? Math.round(
            milestones.reduce((s, m) => s + Number(m.progress || 0), 0) /
              milestones.length
          )
        : 0;

    return {
      bars,
      monthTicks,
      plannedPath: toSmoothPath(plannedPoints),
      actualPath: toSmoothPath(actualPoints),
      actualAreaPath: `${toSmoothPath(actualPoints)} L 100 100 L 0 100 Z`,
      todayPct,
      overallActual,
    };
  }, [project.startDate, project.endDate, milestones]);

  if (milestones.length === 0) return null;

  const showGantt = viewMode === 'combined' || viewMode === 'gantt';
  const showSCurve = viewMode === 'combined' || viewMode === 'scurve';

  return (
    <section className="bg-white border border-[#E6DED5] rounded-md p-5 md:p-6 shadow-neo space-y-4">
      {/* Editorial Top Header (inspired by reference chart) */}
      <div className="border-b border-[#E6DED5] pb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#73706B]">
            <span>Timeline &amp; Data Visualization</span>
            <span>&bull;</span>
            <span className="text-[#B8330A]">Time Schedule &amp; S-Curve</span>
          </div>
          <h3 className="text-lg md:text-xl font-bold text-[#2E2D2C] mt-0.5">
            Jadwal Pelaksanaan &amp; Kurva-S ({project.title})
          </h3>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-[#F6F4EF] border border-[#E6DED5] p-1 rounded-sm self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('combined')}
            className={`px-2.5 py-1 rounded-sm text-[11px] font-semibold cursor-pointer transition ${
              viewMode === 'combined'
                ? 'bg-[#B8330A] text-white'
                : 'text-[#73706B] hover:text-[#2E2D2C]'
            }`}
          >
            Gabungan
          </button>
          <button
            type="button"
            onClick={() => setViewMode('gantt')}
            className={`px-2.5 py-1 rounded-sm text-[11px] font-semibold cursor-pointer transition ${
              viewMode === 'gantt'
                ? 'bg-[#B8330A] text-white'
                : 'text-[#73706B] hover:text-[#2E2D2C]'
            }`}
          >
            Time Schedule
          </button>
          <button
            type="button"
            onClick={() => setViewMode('scurve')}
            className={`px-2.5 py-1 rounded-sm text-[11px] font-semibold cursor-pointer transition ${
              viewMode === 'scurve'
                ? 'bg-[#B8330A] text-white'
                : 'text-[#73706B] hover:text-[#2E2D2C]'
            }`}
          >
            S-Curve
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-semibold text-[#73706B]">
        <div className="flex flex-wrap items-center gap-4">
          {showGantt && (
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-2.5 bg-[#2A8C82] inline-block" />
              Durasi Tahapan (Time Schedule)
            </span>
          )}
          {showSCurve && (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-[#3F3F40] inline-block" />
                Kurva Rencana (Planned)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-[#B8330A] inline-block" />
                Kurva Aktual ({chartData.overallActual}%)
              </span>
            </>
          )}
        </div>
        {hoveredIdx !== null && chartData.bars[hoveredIdx] && (
          <span className="bg-[#F5DFD3] text-[#8F2607] border border-[#E6C7B5] px-2.5 py-0.5 rounded-sm">
            {chartData.bars[hoveredIdx].ms.title} &bull;{' '}
            {chartData.bars[hoveredIdx].ms.target} (
            {chartData.bars[hoveredIdx].ms.progress}%)
          </span>
        )}
      </div>

      {/* Chart Canvas */}
      <div className="overflow-x-auto">
        <div className="min-w-[600px] bg-[#F6F4EF]/65 border border-[#E6DED5] rounded-sm p-4 relative">
          {/* Month Header Row */}
          <div className="relative h-6 border-b border-[#E6DED5] mb-3">
            {chartData.monthTicks.map((tick, i) => (
              <span
                key={`${tick.label}-${i}`}
                style={{ left: `${tick.pct}%` }}
                className="absolute top-0 text-[10px] font-bold tracking-wider text-[#73706B] pl-1.5 border-l border-[#D6CCC2] h-full"
              >
                {tick.label}
              </span>
            ))}
          </div>

          {/* Plot Area */}
          <div className="relative" style={{ minHeight: `${Math.max(220, chartData.bars.length * 46)}px` }}>
            {/* Vertical Month Gridlines */}
            {chartData.monthTicks.map((tick, i) => (
              <div
                key={`grid-${i}`}
                style={{ left: `${tick.pct}%` }}
                className="absolute top-0 bottom-0 border-l border-[#E6DED5] pointer-events-none"
              />
            ))}

            {/* Today Vertical Marker */}
            {chartData.todayPct !== null && (
              <div
                style={{ left: `${chartData.todayPct}%` }}
                className="absolute top-0 bottom-0 border-l-2 border-dashed border-[#B8330A]/50 pointer-events-none z-20"
              >
                <span className="bg-[#B8330A] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm -translate-x-1/2 inline-block">
                  Hari Ini
                </span>
              </div>
            )}

            {/* Staggered Gantt Phase Bars (Matching Uploaded Reference) */}
            {showGantt && (
              <div className="relative z-10 space-y-2 py-2">
                {chartData.bars.map((bar) => (
                  <div
                    key={`${bar.ms.title}-${bar.idx}`}
                    className="relative h-10"
                    onMouseEnter={() => setHoveredIdx(bar.idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <div
                      style={{
                        left: `${bar.leftPct}%`,
                        width: `${bar.widthPct}%`,
                      }}
                      className="absolute top-0 group cursor-pointer"
                    >
                      {/* Main Phase Bar with Multiply Blend */}
                      <div
                        style={{ backgroundColor: bar.color }}
                        className="h-5 opacity-85 mix-blend-multiply relative overflow-hidden transition-opacity group-hover:opacity-100"
                      >
                        {/* Inner Progress Indicator */}
                        <div
                          style={{ width: `${bar.ms.progress}%` }}
                          className="h-full bg-black/20"
                        />
                      </div>

                      {/* Phase Label Underneath Left Edge (like "Phase 1" in reference) */}
                      <div className="mt-1 flex items-center gap-1.5 whitespace-nowrap">
                        <span className="text-[11px] font-bold text-[#2E2D2C]">
                          {bar.ms.title.length > 26
                            ? `${bar.ms.title.slice(0, 26)}…`
                            : bar.ms.title}
                        </span>
                        <span className="text-[10px] font-semibold text-[#73706B]">
                          ({bar.ms.progress}%)
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* S-Curve SVG Overlay */}
            {showSCurve && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={`${
                  showGantt
                    ? 'absolute inset-0 w-full h-full pointer-events-none z-20'
                    : 'w-full h-56'
                }`}
              >
                {/* Horizontal percentage reference lines when S-Curve only */}
                {!showGantt &&
                  [25, 50, 75].map((pct) => (
                    <line
                      key={pct}
                      x1="0"
                      y1={100 - pct}
                      x2="100"
                      y2={100 - pct}
                      stroke="#E6DED5"
                      strokeWidth="0.4"
                    />
                  ))}

                {/* Soft Terracotta Area Under Actual Curve */}
                <path
                  d={chartData.actualAreaPath}
                  fill="rgba(184, 51, 10, 0.08)"
                />

                {/* Planned S-Curve (Dashed Charcoal) */}
                <path
                  d={chartData.plannedPath}
                  fill="none"
                  stroke="#3F3F40"
                  strokeWidth="0.9"
                  strokeDasharray="2 1.5"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Actual S-Curve (Solid Terracotta) */}
                <path
                  d={chartData.actualPath}
                  fill="none"
                  stroke="#B8330A"
                  strokeWidth="2.4"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}

            {/* Right-side S-Curve % Axis Labels */}
            {showSCurve && (
              <div className="absolute right-1 top-1 bottom-1 flex flex-col justify-between text-[9px] font-bold text-[#73706B] pointer-events-none z-30">
                <span className="bg-white/80 px-1">100%</span>
                <span className="bg-white/80 px-1">50%</span>
                <span className="bg-white/80 px-1">0%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
