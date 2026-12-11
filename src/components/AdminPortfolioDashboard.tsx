import {
  ArrowRight16Regular,
  ArrowSync20Regular,
  Building20Regular,
  CheckmarkCircle20Regular,
  DataTrending20Regular,
  Location16Regular,
  Person16Regular,
} from '@fluentui/react-icons';
import { useMemo } from 'react';
import type { ProjectDocument, ProjectSummary } from '../types';
import { formatDateNice } from '../utils/format';

interface AdminPortfolioDashboardProps {
  projectsIndex: ProjectSummary[];
  projectsMap: Record<string, ProjectDocument>;
  activeProjectId: string;
  isLoadingAll: boolean;
  onSelectProject: (projectId: string) => void;
  onRefreshAll: () => void;
}

const PROJECT_CURVE_COLORS = [
  '#B8330A', // Terracotta
  '#2A8C82', // Teal
  '#2563EB', // Cobalt Blue
  '#D97706', // Amber Ochre
  '#3F3F40', // Charcoal
  '#DD5B2B', // Rust
];

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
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

function computeProjectSCurve(doc: ProjectDocument) {
  const ms = doc.milestones || [];
  const totalMs = ms.length;
  const overallPct =
    totalMs > 0
      ? Math.round(
          ms.reduce((s, m) => s + Number(m.progress || 0), 0) / totalMs
        )
      : 0;

  const completed = ms.filter((m) => m.status === 'Selesai').length;
  const inProgress = ms.filter((m) => m.status === 'Dalam Proses').length;

  // Build normalized 0..100% timeline S-curve for this project
  const weights = ms.map((_, i) => {
    if (totalMs <= 2) return 1;
    return 0.6 + 0.8 * Math.sin((i / (totalMs - 1)) * Math.PI);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

  const slice = 100 / Math.max(1, totalMs);
  let frontierPct = 0;
  ms.forEach((m, i) => {
    const prog = Math.max(0, Math.min(100, Number(m.progress || 0)));
    if (prog > 0) {
      frontierPct = Math.max(frontierPct, i * slice + (prog / 100) * slice);
    }
  });

  const samples = 20;
  const pts: { x: number; y: number }[] = [];
  for (let s = 0; s <= samples; s++) {
    const tPct = (s / samples) * 100;
    if (tPct > frontierPct && frontierPct > 0) break;
    let aSum = 0;
    ms.forEach((m, i) => {
      const prog = Math.max(0, Math.min(100, Number(m.progress || 0)));
      if (prog <= 0) return;
      const startPct = i * slice;
      const aSpan = Math.max(0.1, slice * (prog / 100));
      const ratio = Math.max(0, Math.min(1, (tPct - startPct) / aSpan));
      aSum += weights[i] * prog * smoothstep(ratio);
    });
    pts.push({ x: tPct, y: 100 - aSum / totalWeight });
  }

  if (frontierPct > 0) {
    let fSum = 0;
    ms.forEach((m, i) => {
      const prog = Math.max(0, Math.min(100, Number(m.progress || 0)));
      fSum += weights[i] * prog;
    });
    const last = pts[pts.length - 1];
    if (!last || Math.abs(last.x - frontierPct) > 0.4) {
      pts.push({ x: frontierPct, y: 100 - fSum / totalWeight });
    }
  } else {
    pts.push({ x: 0, y: 100 });
  }

  return {
    overallPct,
    completed,
    inProgress,
    totalMs,
    path: toCatmullRomPath(pts),
    endPoint: pts[pts.length - 1],
  };
}

export function AdminPortfolioDashboard({
  projectsIndex,
  projectsMap,
  activeProjectId,
  isLoadingAll,
  onSelectProject,
  onRefreshAll,
}: AdminPortfolioDashboardProps) {
  const portfolio = useMemo(() => {
    const items = projectsIndex.map((summary, idx) => {
      const doc = projectsMap[summary.id];
      const curve = doc ? computeProjectSCurve(doc) : null;
      return {
        summary,
        doc,
        curve,
        color: PROJECT_CURVE_COLORS[idx % PROJECT_CURVE_COLORS.length],
      };
    });

    const loaded = items.filter((i) => i.curve !== null);
    const avgOverall =
      loaded.length > 0
        ? Math.round(
            loaded.reduce((s, i) => s + (i.curve?.overallPct || 0), 0) /
              loaded.length
          )
        : 0;
    const finishedCount = loaded.filter(
      (i) => (i.curve?.overallPct || 0) >= 100
    ).length;
    const activeCount = loaded.length - finishedCount;

    // Reference Ideal S-Curve (0 -> 100%)
    const idealPts: { x: number; y: number }[] = [];
    for (let s = 0; s <= 20; s++) {
      const t = s / 20;
      idealPts.push({ x: t * 100, y: 100 - smoothstep(t) * 100 });
    }

    return {
      items,
      avgOverall,
      finishedCount,
      activeCount,
      idealPath: toCatmullRomPath(idealPts),
    };
  }, [projectsIndex, projectsMap]);

  return (
    <div className="space-y-6">
      {/* Portfolio KPI Cards */}
      <section className="bg-white border border-[#E6DED5] rounded-md p-5 md:p-6 shadow-neo space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6DED5] pb-3.5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#B8330A]">
              Admin Portfolio Overview
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-[#2E2D2C] flex items-center gap-2 mt-0.5">
              <DataTrending20Regular className="w-6 h-6 text-[#B8330A]" />
              Dashboard Perkembangan Semua Proyek
            </h2>
          </div>
          <button
            type="button"
            onClick={onRefreshAll}
            disabled={isLoadingAll}
            className="bg-[#F6F4EF] hover:bg-[#F5DFD3] text-[#2E2D2C] border border-[#E6DED5] px-3.5 py-2 rounded-sm text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition self-start sm:self-auto disabled:opacity-60"
          >
            <ArrowSync20Regular
              className={`w-4 h-4 ${isLoadingAll ? 'animate-spin text-[#B8330A]' : 'text-[#73706B]'}`}
            />
            <span>{isLoadingAll ? 'Memuat Semua Proyek...' : 'Muat Semua Data'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-[#F6F4EF] border border-[#E6DED5] p-3.5 rounded-md">
            <span className="text-[11px] font-semibold text-[#73706B] uppercase block">
              Total Proyek
            </span>
            <span className="text-2xl md:text-3xl font-extrabold text-[#2E2D2C] mt-1 block">
              {projectsIndex.length}
            </span>
          </div>
          <div className="bg-[#B8330A] text-white p-3.5 rounded-md">
            <span className="text-[11px] font-semibold text-white/85 uppercase block">
              Rata-rata Progres
            </span>
            <span className="text-2xl md:text-3xl font-extrabold mt-1 block">
              {portfolio.avgOverall}%
            </span>
          </div>
          <div className="bg-[#DD5B2B] text-white p-3.5 rounded-md">
            <span className="text-[11px] font-semibold text-white/85 uppercase block">
              Sedang Berjalan
            </span>
            <span className="text-2xl md:text-3xl font-extrabold mt-1 block">
              {portfolio.activeCount}
            </span>
          </div>
          <div className="bg-[#F5DFD3] border border-[#E6C7B5] text-[#8F2607] p-3.5 rounded-md">
            <span className="text-[11px] font-semibold uppercase block">
              Selesai (100%)
            </span>
            <span className="text-2xl md:text-3xl font-extrabold mt-1 block">
              {portfolio.finishedCount}
            </span>
          </div>
        </div>

        {/* Combined Multi-Project S-Curve Comparison Graph */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#2E2D2C]">
              Perbandingan Kurva-S Seluruh Proyek (0% – 100% Durasi Proyek)
            </h3>
            <span className="text-[11px] text-[#73706B] font-medium">
              Garis putus-putus = Kurva S Ideal
            </span>
          </div>

          <div className="bg-[#F6F4EF]/75 border border-[#E6DED5] rounded-sm p-4 pr-10 relative">
            <div className="relative h-56">
              {/* Horizontal Gridlines */}
              {[0, 25, 50, 75, 100].map((pct) => (
                <div
                  key={pct}
                  style={{ top: `${100 - pct}%` }}
                  className="absolute left-0 right-0 border-t border-[#E6DED5] pointer-events-none"
                >
                  <span className="absolute -right-9 -top-2 text-[9px] font-bold text-[#73706B]">
                    {pct}%
                  </span>
                </div>
              ))}

              {/* Vertical Quarter Gridlines */}
              {[25, 50, 75].map((pct) => (
                <div
                  key={`v-${pct}`}
                  style={{ left: `${pct}%` }}
                  className="absolute top-0 bottom-0 border-l border-[#E6DED5] pointer-events-none"
                />
              ))}

              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
              >
                {/* Reference Ideal S-Curve */}
                <path
                  d={portfolio.idealPath}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Each Project's Actual S-Curve */}
                {portfolio.items.map(
                  (item) =>
                    item.curve && (
                      <path
                        key={item.summary.id}
                        d={item.curve.path}
                        fill="none"
                        stroke={item.color}
                        strokeWidth="2.4"
                        vectorEffect="non-scaling-stroke"
                      />
                    )
                )}
              </svg>

              {/* Endpoints */}
              {portfolio.items.map(
                (item) =>
                  item.curve?.endPoint && (
                    <div
                      key={`dot-${item.summary.id}`}
                      style={{
                        left: `${item.curve.endPoint.x}%`,
                        top: `${item.curve.endPoint.y}%`,
                        backgroundColor: item.color,
                      }}
                      title={`${item.summary.title}: ${item.curve.overallPct}%`}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 border-2 border-white rounded-full shadow-xs pointer-events-none"
                    />
                  )
              )}
            </div>

            {/* X-Axis Labels */}
            <div className="flex justify-between text-[9px] font-bold text-[#73706B] mt-2">
              <span>Awal Proyek (0%)</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>Target Selesai (100%)</span>
            </div>
          </div>

          {/* Graph Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
            {portfolio.items.map((item) => (
              <button
                key={`leg-${item.summary.id}`}
                type="button"
                onClick={() => onSelectProject(item.summary.id)}
                className="inline-flex items-center gap-1.5 bg-[#F6F4EF] hover:bg-[#F5DFD3] border border-[#E6DED5] px-2.5 py-1 rounded-sm cursor-pointer transition text-[#2E2D2C]"
              >
                <span
                  style={{ backgroundColor: item.color }}
                  className="w-3 h-2 inline-block shrink-0"
                />
                <span className="truncate max-w-[180px]">
                  {item.summary.title}
                </span>
                {item.curve && (
                  <span className="text-[#B8330A] font-bold">
                    ({item.curve.overallPct}%)
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Individual Project Progress Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {portfolio.items.map((item) => {
          const isSelected = item.summary.id === activeProjectId;
          const pct = item.curve?.overallPct ?? 0;

          return (
            <div
              key={item.summary.id}
              className={`bg-white border rounded-md p-5 shadow-neo flex flex-col justify-between gap-4 hover-bounce ${
                isSelected ? 'border-[#B8330A]' : 'border-[#E6DED5]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-[#F5DFD3] text-[#8F2607] border border-[#E6C7B5] text-[10px] font-bold px-2 py-0.5 rounded-sm">
                      {item.summary.code}
                    </span>
                    <span className="text-[11px] font-semibold text-[#73706B]">
                      {item.summary.type}
                    </span>
                  </div>
                  <span
                    style={{ backgroundColor: item.color }}
                    className="text-white text-xs font-bold px-2.5 py-0.5 rounded-sm shrink-0"
                  >
                    {item.curve ? `${pct}%` : 'Memuat...'}
                  </span>
                </div>

                <h3 className="text-base md:text-lg font-bold text-[#2E2D2C] flex items-center gap-2">
                  <Building20Regular className="w-5 h-5 text-[#B8330A] shrink-0" />
                  <span>{item.summary.title}</span>
                </h3>

                {item.doc && (
                  <div className="text-xs text-[#73706B] space-y-1">
                    <p className="flex items-center gap-1.5">
                      <Location16Regular className="w-3.5 h-3.5 text-[#DD5B2B] shrink-0" />
                      <span className="truncate">{item.doc.project.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Person16Regular className="w-3.5 h-3.5 text-[#73706B] shrink-0" />
                      <span>
                        PM: <strong className="text-[#2E2D2C]">{item.doc.project.pm}</strong>{' '}
                        &bull; Target: {formatDateNice(item.doc.project.endDate)}
                      </span>
                    </p>
                  </div>
                )}

                {/* Progress Bar + Mini S-Curve Sparkline */}
                {item.curve && (
                  <div className="grid grid-cols-12 gap-3 items-center pt-1">
                    <div className="col-span-8 space-y-1.5">
                      <div className="w-full bg-[#F6F4EF] border border-[#E6DED5] h-2.5 rounded-sm overflow-hidden">
                        <div
                          style={{
                            width: `${pct}%`,
                            backgroundColor: item.color,
                          }}
                          className="h-full transition-all duration-500"
                        />
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-[#73706B] font-semibold">
                        <span className="flex items-center gap-1">
                          <CheckmarkCircle20Regular className="w-3.5 h-3.5 text-[#B8330A]" />
                          {item.curve.completed}/{item.curve.totalMs} Selesai
                        </span>
                        <span>{item.curve.inProgress} Berjalan</span>
                        <span>{item.doc?.logs.length || 0} Foto</span>
                      </div>
                    </div>

                    {/* Mini S-Curve Sparkline */}
                    <div className="col-span-4 h-12 bg-[#F6F4EF] border border-[#E6DED5] rounded-sm p-1.5 relative">
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="w-full h-full overflow-visible"
                      >
                        <path
                          d={portfolio.idealPath}
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                          strokeDasharray="3 2"
                          vectorEffect="non-scaling-stroke"
                        />
                        <path
                          d={item.curve.path}
                          fill="none"
                          stroke={item.color}
                          strokeWidth="2.2"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectProject(item.summary.id)}
                className="w-full bg-[#3F3F40] hover:bg-[#B8330A] text-white py-2 px-3 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <span>Buka &amp; Kelola Proyek Ini</span>
                <ArrowRight16Regular className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
