import { ArrowBidirectionalLeftRight16Regular } from '@fluentui/react-icons';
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
  '#2A8C82',
  '#5B9BD5',
  '#3F3F40',
  '#DD5B2B',
  '#B8330A',
  '#D97706',
  '#8F2607',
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

/** Smoothstep S-shaped easing for realistic S-Curve progression */
function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function toCatmullRomPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = Math.max(0, Math.min(100, p1.y + (p2.y - p0.y) / 6));
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = Math.max(0, Math.min(100, p2.y - (p3.y - p1.y) / 6));

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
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
      const leftPct = Math.max(0, Math.min(92, rawLeft));
      const rightPct = Math.max(leftPct + 6, Math.min(100, rawRight));

      return {
        ms,
        idx,
        leftPct,
        widthPct: rightPct - leftPct,
        color: BAR_COLORS[idx % BAR_COLORS.length],
      };
    });

    const monthTicks = getMonthTicks(start, safeEnd);

    // Classic sigmoidal S-Curve: middle phases carry higher weight than mobilization & handover
    const weights = bars.map((_, i) => {
      const n = bars.length;
      if (n <= 2) return 1;
      const norm = i / (n - 1); // 0..1
      return 0.6 + 0.8 * Math.sin(norm * Math.PI);
    });
    const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

    const sampleCount = 30;
    const plannedPoints: { x: number; y: number }[] = [];
    const actualPoints: { x: number; y: number }[] = [];

    let actualFrontierPct = 0;
    bars.forEach((b) => {
      const prog = Math.max(0, Math.min(100, Number(b.ms.progress || 0)));
      if (prog > 0) {
        const reachedPct = b.leftPct + (prog / 100) * b.widthPct;
        if (reachedPct > actualFrontierPct) {
          actualFrontierPct = reachedPct;
        }
      }
    });

    const computeActualAtPct = (tPct: number) => {
      let actualWeighted = 0;
      bars.forEach((b, idx) => {
        const w = weights[idx];
        const prog = Math.max(0, Math.min(100, Number(b.ms.progress || 0)));
        if (prog <= 0) return;

        // Actual progress for this stage unfolds smoothly from its start
        // up to its achieved frontier (leftPct + prog% of widthPct)
        const stageActualSpan = Math.max(0.1, b.widthPct * (prog / 100));
        const ratio = Math.max(
          0,
          Math.min(1, (tPct - b.leftPct) / stageActualSpan)
        );
        actualWeighted += w * prog * smoothstep(ratio);
      });
      return 100 - actualWeighted / totalWeight;
    };

    for (let i = 0; i <= sampleCount; i++) {
      const tPct = (i / sampleCount) * 100;

      let plannedWeighted = 0;
      bars.forEach((b, idx) => {
        const w = weights[idx];
        const ratio = Math.max(
          0,
          Math.min(1, (tPct - b.leftPct) / Math.max(0.1, b.widthPct))
        );
        const eased = smoothstep(ratio);
        plannedWeighted += w * eased * 100;
      });

      const plannedPct = plannedWeighted / totalWeight;
      plannedPoints.push({ x: tPct, y: 100 - plannedPct });

      if (tPct <= actualFrontierPct) {
        actualPoints.push({ x: tPct, y: computeActualAtPct(tPct) });
      }
    }

    const overallActual =
      milestones.length > 0
        ? Math.round(
            milestones.reduce((s, m) => s + Number(m.progress || 0), 0) /
              milestones.length
          )
        : 0;

    if (actualFrontierPct > 0) {
      const lastPt = actualPoints[actualPoints.length - 1];
      if (!lastPt || Math.abs(lastPt.x - actualFrontierPct) > 0.3) {
        actualPoints.push({
          x: actualFrontierPct,
          y: computeActualAtPct(actualFrontierPct),
        });
      }
    }

    const nowMs = Date.now();
    const todayPct =
      nowMs >= start.getTime() && nowMs <= safeEnd.getTime()
        ? ((nowMs - start.getTime()) / totalMs) * 100
        : null;

    const actualPath = toCatmullRomPath(actualPoints);
    const actualLastX =
      actualPoints.length > 0 ? actualPoints[actualPoints.length - 1].x : 0;

    return {
      bars,
      monthTicks,
      plannedPath: toCatmullRomPath(plannedPoints),
      actualPath,
      actualAreaPath:
        actualPoints.length > 1
          ? `${actualPath} L ${actualLastX.toFixed(2)} 100 L 0 100 Z`
          : '',
      actualEndPoint:
        actualPoints.length > 0 ? actualPoints[actualPoints.length - 1] : null,
      todayPct,
      overallActual,
    };
  }, [project.startDate, project.endDate, milestones]);

  if (milestones.length === 0) return null;

  const showGantt = viewMode === 'combined' || viewMode === 'gantt';
  const showSCurve = viewMode === 'combined' || viewMode === 'scurve';

  return (
    <section className="bg-white border border-[#E6DED5] rounded-md p-5 md:p-6 shadow-neo space-y-4">
      {/* Header */}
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
        <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-[#F6F4EF] border border-[#E6DED5] p-1 rounded-sm w-full sm:w-auto">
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

      {/* Legend + Hover Tooltip */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-semibold text-[#73706B]">
        <div className="flex flex-wrap items-center gap-4">
          {showGantt && (
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-2.5 bg-[#2A8C82] inline-block" />
              Durasi Tahapan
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

      {/* Mobile Horizontal Scroll Hint */}
      <p className="sm:hidden text-[11px] font-medium text-[#73706B] flex items-center justify-center gap-1.5 bg-[#F6F4EF] border border-[#E6DED5] py-1 rounded-sm">
        <ArrowBidirectionalLeftRight16Regular className="w-4 h-4 text-[#B8330A]" />
        Geser grafik ke samping untuk melihat jadwal lengkap
      </p>

      {/* Time Schedule + S-Curve Table/Grid */}
      <div className="overflow-x-auto -mx-1 px-1">
        <div className="min-w-[640px] border border-[#E6DED5] rounded-sm bg-[#F6F4EF]/50 flex">
          {/* Left Column: Stage Names (always clear, never overlaps bars) */}
          {showGantt && (
            <div className="w-44 sm:w-56 md:w-64 shrink-0 border-r border-[#E6DED5] bg-white">
              <div className="h-8 px-3 border-b border-[#E6DED5] flex items-center text-[10px] font-bold uppercase tracking-wider text-[#73706B] bg-[#F6F4EF]">
                Tahapan Pekerjaan
              </div>
              {chartData.bars.map((bar) => (
                <div
                  key={`label-${bar.idx}`}
                  onMouseEnter={() => setHoveredIdx(bar.idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`h-10 px-3 border-b border-[#E6DED5]/60 last:border-b-0 flex items-center justify-between gap-2 text-[11px] cursor-pointer transition ${
                    hoveredIdx === bar.idx ? 'bg-[#F5DFD3]/45' : ''
                  }`}
                >
                  <span className="font-semibold text-[#2E2D2C] truncate">
                    {bar.ms.title}
                  </span>
                  <span className="font-bold text-[#B8330A] shrink-0 text-[10px]">
                    {bar.ms.progress}%
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Right Area: Timeline Grid + Bars + S-Curve */}
          <div className="flex-grow relative pr-9">
            {/* Month Header */}
            <div className="relative h-8 border-b border-[#E6DED5] bg-[#F6F4EF]">
              {chartData.monthTicks.map((tick, i) => (
                <span
                  key={`${tick.label}-${i}`}
                  style={{ left: `${tick.pct}%` }}
                  className="absolute top-0 bottom-0 flex items-center text-[10px] font-bold tracking-wider text-[#73706B] pl-2 border-l border-[#D6CCC2]"
                >
                  {tick.label}
                </span>
              ))}
            </div>

            {/* Plot Canvas */}
            <div
              className="relative"
              style={{
                height: showGantt
                  ? `${chartData.bars.length * 40}px`
                  : '230px',
              }}
            >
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
                  className="absolute top-0 bottom-0 border-l-2 border-dashed border-[#B8330A]/45 pointer-events-none z-20"
                >
                  <span className="bg-[#B8330A] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm -translate-x-1/2 inline-block">
                    Hari Ini
                  </span>
                </div>
              )}

              {/* Horizontal Row Lines + Staggered Gantt Bars */}
              {showGantt &&
                chartData.bars.map((bar) => (
                  <div
                    key={`row-${bar.idx}`}
                    onMouseEnter={() => setHoveredIdx(bar.idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={`h-10 border-b border-[#E6DED5]/60 last:border-b-0 relative flex items-center transition ${
                      hoveredIdx === bar.idx ? 'bg-[#F5DFD3]/30' : ''
                    }`}
                  >
                    <div
                      style={{
                        left: `${bar.leftPct}%`,
                        width: `${bar.widthPct}%`,
                        backgroundColor: bar.color,
                      }}
                      className="absolute h-4 opacity-85 mix-blend-multiply overflow-hidden cursor-pointer"
                    >
                      <div
                        style={{ width: `${bar.ms.progress}%` }}
                        className="h-full bg-black/25"
                      />
                    </div>
                  </div>
                ))}

              {/* S-Curve SVG Overlay */}
              {showSCurve && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                >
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

                  {chartData.actualAreaPath && (
                    <path
                      d={chartData.actualAreaPath}
                      fill="rgba(184, 51, 10, 0.08)"
                    />
                  )}

                  <path
                    d={chartData.plannedPath}
                    fill="none"
                    stroke="#3F3F40"
                    strokeWidth="1.3"
                    strokeDasharray="3 2"
                    vectorEffect="non-scaling-stroke"
                  />

                  {chartData.actualPath && (
                    <path
                      d={chartData.actualPath}
                      fill="none"
                      stroke="#B8330A"
                      strokeWidth="2.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                </svg>
              )}

              {/* Actual S-Curve End Point */}
              {showSCurve && chartData.actualEndPoint && (
                <div
                  style={{
                    left: `${chartData.actualEndPoint.x}%`,
                    top: `${chartData.actualEndPoint.y}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-[#B8330A] border-2 border-white rounded-full shadow-xs pointer-events-none z-30"
                />
              )}

              {/* Right Y-Axis % Gutter */}
              {showSCurve && (
                <div className="absolute -right-8 top-1 bottom-1 w-7 flex flex-col justify-between items-end text-[9px] font-bold text-[#73706B] pointer-events-none z-30">
                  <span>100%</span>
                  <span>50%</span>
                  <span>0%</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
