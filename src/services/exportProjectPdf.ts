import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { ProjectDocument } from '../types';
import { calculateDurationDays, formatDateNice } from '../utils/format';

const FALLBACK_PHONE = '+62 822-3755-4346';

function stripEmojis(str: string): string {
  if (!str) return '';
  return str
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeWhatsAppDigits(rawPhone?: string): string {
  const digits = (rawPhone || FALLBACK_PHONE).replace(/\D/g, '');
  if (!digits) return '6282237554346';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

function loadImageForPdf(
  src: string,
  maxWidth = 1200,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg',
  alpha = 1
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        let w = img.naturalWidth || img.width || 200;
        let h = img.naturalHeight || img.height || 200;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL(format, 0.85),
          width: w,
          height: h,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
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

function parseBarSpan(
  target: string,
  projStart: Date,
  projEnd: Date,
  index: number,
  totalCount: number
): { leftPct: number; widthPct: number } {
  const projYear = projStart.getFullYear();
  const totalMs = Math.max(1, projEnd.getTime() - projStart.getTime());

  let start = new Date(
    projStart.getTime() + (index / Math.max(1, totalCount)) * totalMs
  );
  let end = new Date(
    projStart.getTime() + ((index + 1) / Math.max(1, totalCount)) * totalMs
  );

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
        if (projEnd.getFullYear() > projYear && month < projStart.getMonth()) {
          year = projEnd.getFullYear();
        }
        return new Date(year, month, day);
      };
      const s = parsePart(parts[0]);
      const e = parsePart(parts[1]);
      if (s && e && e >= s) {
        start = s;
        end = e;
      }
    }
  }

  const rawLeft = ((start.getTime() - projStart.getTime()) / totalMs) * 100;
  const rawRight = ((end.getTime() - projStart.getTime()) / totalMs) * 100;
  const leftPct = Math.max(0, Math.min(92, rawLeft));
  const rightPct = Math.max(leftPct + 6, Math.min(100, rawRight));
  return { leftPct, widthPct: rightPct - leftPct };
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export async function exportProjectToPdf(
  projectDoc: ProjectDocument
): Promise<void> {
  // Read-only PDF security: anyone can open & print, editing/copying is locked
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    encryption: {
      userPassword: '',
      ownerPassword: `PA-${projectDoc.id}-${Date.now().toString(36)}`,
      userPermissions: ['print'],
    },
  });

  const pageW = pdf.internal.pageSize.getWidth(); // 210mm
  const pageH = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentW = pageW - margin * 2;
  const bottomLimit = pageH - 14;

  const { project, milestones, logs } = projectDoc;
  const cleanTitle = stripEmojis(project.title);
  const cleanType = stripEmojis(projectDoc.type) || 'Architecture & Interior';
  const cleanAddress = stripEmojis(project.address);
  const cleanPm = stripEmojis(project.pm);
  const displayPhone = project.pmPhone?.trim() || FALLBACK_PHONE;
  const waDigits = normalizeWhatsAppDigits(displayPhone);
  const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Halo ${cleanPm || 'Petative Atelier'}, saya ingin bertanya mengenai proyek "${cleanTitle}".`
  )}`;
  const igUrl = 'https://www.instagram.com/petative_atelier/';

  const baseUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://andiarman.github.io/kreasi-ruangku-tracker/';
  const projectWebUrl = `${baseUrl}?project=${encodeURIComponent(projectDoc.id)}`;

  const [logoPng, watermarkPng, qrDataUrl] = await Promise.all([
    loadImageForPdf(
      `${import.meta.env.BASE_URL}logo-petative.svg`,
      256,
      'image/png',
      1
    ),
    loadImageForPdf(
      `${import.meta.env.BASE_URL}logo-watermark.svg`,
      900,
      'image/png',
      0.075
    ),
    QRCode.toDataURL(projectWebUrl, {
      width: 300,
      margin: 1,
      color: { dark: '#2E2D2C', light: '#FFFFFF' },
    }).catch(() => null),
  ]);

  const addPageHeader = (subtitle: string) => {
    // Warm Alabaster Canvas Background (matches website #F6F4EF)
    pdf.setFillColor(246, 244, 239);
    pdf.rect(0, 0, pageW, pageH, 'F');

    // Full-page Zoomed & Slightly Cropped Logo Watermark at bottom-right (matches website)
    if (watermarkPng) {
      const wmSize = 165;
      pdf.addImage(
        watermarkPng.dataUrl,
        'PNG',
        pageW - 115,
        pageH - 115,
        wmSize,
        wmSize
      );
    }

    pdf.setFillColor(184, 51, 10); // #B8330A
    pdf.rect(0, 0, pageW, 2.5, 'F');

    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 2.5, pageW, 17, 'F');

    pdf.setDrawColor(230, 222, 213);
    pdf.line(0, 19.5, pageW, 19.5);

    let textStartX = margin;
    if (logoPng) {
      pdf.addImage(logoPng.dataUrl, 'PNG', margin, 5.5, 11, 11);
      textStartX = margin + 14;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11.5);
    pdf.setTextColor(184, 51, 10);
    pdf.text('PETATIVE ATELIER', textStartX, 10.5);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    pdf.setTextColor(115, 112, 107);
    pdf.text(`Architecture & Interior  |  ${subtitle}`, textStartX, 15.5);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(46, 45, 44);
    pdf.text(`ID: ${projectDoc.code}`, pageW - margin, 10.5, {
      align: 'right',
    });
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(115, 112, 107);
    pdf.text(
      `Diekspor: ${new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}`,
      pageW - margin,
      15.5,
      { align: 'right' }
    );
  };

  // ==================== PAGE 1: OVERVIEW, QR VERIFICATION, CHART & MILESTONES ====================
  addPageHeader('Laporan Arsip Proyek');
  let y = 24.5;

  // Reserve right column on top block for QR Code Verification Box
  const qrBoxW = qrDataUrl ? 34 : 0;
  const infoTextW = qrDataUrl ? contentW - qrBoxW - 5 : contentW;

  // Category Pill
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  const badgeLines = pdf.splitTextToSize(cleanType, infoTextW - 8) as string[];
  const badgeW =
    badgeLines.length === 1
      ? Math.min(infoTextW, pdf.getTextWidth(badgeLines[0]) + 7)
      : infoTextW;
  const badgeH = 3.2 + badgeLines.length * 3.4;
  pdf.setFillColor(245, 223, 211);
  pdf.setDrawColor(230, 199, 181);
  pdf.rect(margin, y, badgeW, badgeH, 'FD');
  pdf.setTextColor(143, 38, 7);
  pdf.text(badgeLines, margin + 3.5, y + 4.3);

  let infoY = y + badgeH + 6.5;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(15);
  pdf.setTextColor(46, 45, 44);
  const titleLines = pdf.splitTextToSize(cleanTitle, infoTextW) as string[];
  pdf.text(titleLines, margin, infoY);
  infoY += titleLines.length * 5.8;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(115, 112, 107);
  const addrLines = pdf.splitTextToSize(cleanAddress, infoTextW) as string[];
  pdf.text(addrLines, margin, infoY);
  infoY += addrLines.length * 4 + 2;

  // Draw QR Code Verification Card on the right side
  let qrBottomY = y;
  if (qrDataUrl) {
    const qrX = pageW - margin - qrBoxW;
    const qrBoxH = 38;
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(221, 91, 43);
    pdf.rect(qrX, y, qrBoxW, qrBoxH, 'FD');

    pdf.addImage(qrDataUrl, 'PNG', qrX + 4, y + 2.5, 26, 26);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.2);
    pdf.setTextColor(184, 51, 10);
    pdf.text('VERIFIKASI ONLINE', qrX + qrBoxW / 2, y + 31.8, {
      align: 'center',
    });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(5.6);
    pdf.setTextColor(115, 112, 107);
    pdf.text('Scan QR / Klik', qrX + qrBoxW / 2, y + 35.4, {
      align: 'center',
    });

    pdf.link(qrX, y, qrBoxW, qrBoxH, { url: projectWebUrl });
    qrBottomY = y + qrBoxH + 2;
  }

  y = Math.max(infoY, qrBottomY) + 1;

  // 4 Metadata Boxes
  const durationDays = calculateDurationDays(project.startDate, project.endDate);
  const metaItems = [
    { label: 'TANGGAL MULAI', value: formatDateNice(project.startDate) },
    { label: 'TARGET SELESAI', value: formatDateNice(project.endDate) },
    { label: 'TOTAL DURASI', value: `${durationDays} Hari` },
    { label: 'PENANGGUNG JAWAB', value: cleanPm },
  ];
  const boxGap = 2.5;
  const boxW = (contentW - boxGap * 3) / 4;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.8);
  const metaWrapped = metaItems.map(
    (item) => pdf.splitTextToSize(item.value || '-', boxW - 5) as string[]
  );
  const maxMetaLines = Math.max(...metaWrapped.map((lines) => lines.length));
  const metaBoxH = 7.5 + maxMetaLines * 3.6;

  metaItems.forEach((item, idx) => {
    const bx = margin + idx * (boxW + boxGap);
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(230, 222, 213);
    pdf.rect(bx, y, boxW, metaBoxH, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.2);
    pdf.setTextColor(115, 112, 107);
    pdf.text(item.label, bx + 2.5, y + 4.2);
    pdf.setFontSize(7.8);
    pdf.setTextColor(46, 45, 44);
    pdf.text(metaWrapped[idx], bx + 2.5, y + 8.6);
  });
  y += metaBoxH + 3.5;

  // Overall Progress Bar
  const totalProg = milestones.reduce((s, m) => s + Number(m.progress || 0), 0);
  const avgProg =
    milestones.length > 0 ? Math.round(totalProg / milestones.length) : 0;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(46, 45, 44);
  pdf.text('Progres Pengerjaan Keseluruhan', margin, y + 3.5);
  pdf.setTextColor(184, 51, 10);
  pdf.text(`${avgProg}%`, pageW - margin, y + 3.5, { align: 'right' });

  y += 5.2;
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(230, 222, 213);
  pdf.rect(margin, y, contentW, 4, 'FD');
  if (avgProg > 0) {
    pdf.setFillColor(184, 51, 10);
    pdf.rect(margin, y, (contentW * avgProg) / 100, 4, 'F');
  }
  y += 6.5;

  // Quick Jump Link Box to Daily Docs
  const jumpButtonPos = { x: margin, y, w: contentW, h: 7 };
  if (logs.length > 0) {
    pdf.setFillColor(245, 223, 211);
    pdf.setDrawColor(221, 91, 43);
    pdf.rect(
      jumpButtonPos.x,
      jumpButtonPos.y,
      jumpButtonPos.w,
      jumpButtonPos.h,
      'FD'
    );
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(143, 38, 7);
    pdf.text(
      `[Klik di sini] Lompat ke Dokumentasi Lapangan (${logs.length} Catatan & Foto) ->`,
      pageW / 2,
      y + 4.7,
      { align: 'center' }
    );
    y += 10;
  }

  // ==================== VECTOR TIME SCHEDULE & S-CURVE ====================
  if (milestones.length > 0) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(184, 51, 10);
    pdf.text('Time Schedule & Kurva-S', margin, y + 2.5);
    y += 5;

    const chartLeftColW = 70;
    const axisGutterW = 9;
    const chartRightW = contentW - chartLeftColW - axisGutterW;
    const headerH = 5.5;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.5);
    const pStart = project.startDate
      ? new Date(`${project.startDate}T00:00:00`)
      : new Date();
    const pEnd = project.endDate
      ? new Date(`${project.endDate}T23:59:59`)
      : new Date(pStart.getTime() + 90 * 86400000);
    const safeEnd =
      pEnd.getTime() > pStart.getTime()
        ? pEnd
        : new Date(pStart.getTime() + 30 * 86400000);

    const spans = milestones.map((ms, idx) => {
      const labelLines = pdf.splitTextToSize(
        stripEmojis(ms.title),
        chartLeftColW - 14
      ) as string[];
      const rowH = Math.max(6.2, labelLines.length * 3.1 + 2.6);
      return {
        ms,
        labelLines,
        rowH,
        ...parseBarSpan(ms.target, pStart, safeEnd, idx, milestones.length),
      };
    });

    const plotH = spans.reduce((s, item) => s + item.rowH, 0);
    const chartH = headerH + plotH;

    pdf.setDrawColor(230, 222, 213);
    pdf.setFillColor(255, 255, 255);
    pdf.rect(margin, y, contentW, chartH, 'FD');

    pdf.setFillColor(246, 244, 239);
    pdf.rect(margin, y, contentW, headerH, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.8);
    pdf.setTextColor(115, 112, 107);
    pdf.text('TAHAPAN PEKERJAAN', margin + 2, y + 3.9);

    const plotX = margin + chartLeftColW;
    const plotY = y + headerH;

    const totalMs = safeEnd.getTime() - pStart.getTime();
    const cursor = new Date(pStart.getFullYear(), pStart.getMonth(), 1);
    if (cursor < pStart) cursor.setMonth(cursor.getMonth() + 1);
    while (cursor <= safeEnd) {
      const pct = ((cursor.getTime() - pStart.getTime()) / totalMs) * 100;
      if (pct >= 0 && pct <= 97) {
        const gx = plotX + (chartRightW * pct) / 100;
        pdf.setDrawColor(230, 222, 213);
        pdf.line(gx, y, gx, y + chartH);
        pdf.setFontSize(6.2);
        pdf.setTextColor(115, 112, 107);
        pdf.text(
          cursor.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase(),
          gx + 1,
          y + 3.9
        );
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }

    const barRgbList: [number, number, number][] = [
      [42, 140, 130],
      [91, 155, 213],
      [63, 63, 64],
      [221, 91, 43],
      [184, 51, 10],
      [217, 119, 6],
    ];

    let rowY = plotY;
    spans.forEach((item, idx) => {
      pdf.setDrawColor(238, 232, 225);
      pdf.line(margin, rowY + item.rowH, margin + contentW, rowY + item.rowH);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.5);
      pdf.setTextColor(46, 45, 44);
      pdf.text(item.labelLines, margin + 2, rowY + 3.8);

      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(184, 51, 10);
      pdf.text(`${item.ms.progress}%`, plotX - 2, rowY + 3.8, {
        align: 'right',
      });

      const bx = plotX + (chartRightW * item.leftPct) / 100;
      const bw = (chartRightW * item.widthPct) / 100;
      const [r, g, b] = barRgbList[idx % barRgbList.length];
      pdf.setFillColor(r, g, b);
      pdf.rect(bx, rowY + (item.rowH - 3) / 2, bw, 3, 'F');

      rowY += item.rowH;
    });

    pdf.setDrawColor(230, 222, 213);
    pdf.line(plotX, y, plotX, y + chartH);
    pdf.line(plotX + chartRightW, y, plotX + chartRightW, y + chartH);

    // Vector S-Curve Overlay
    const weights = spans.map((_, i) => {
      if (spans.length <= 2) return 1;
      return 0.6 + 0.8 * Math.sin((i / (spans.length - 1)) * Math.PI);
    });
    const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

    let frontierPct = 0;
    spans.forEach((s) => {
      const p = Math.max(0, Math.min(100, Number(s.ms.progress || 0)));
      if (p > 0) {
        frontierPct = Math.max(frontierPct, s.leftPct + (p / 100) * s.widthPct);
      }
    });

    const samples = 24;
    const plannedPts: { x: number; y: number }[] = [];
    const actualPts: { x: number; y: number }[] = [];

    for (let i = 0; i <= samples; i++) {
      const tPct = (i / samples) * 100;
      let pSum = 0;
      let aSum = 0;
      spans.forEach((s, idx) => {
        const w = weights[idx];
        const ratio = Math.max(
          0,
          Math.min(1, (tPct - s.leftPct) / Math.max(0.1, s.widthPct))
        );
        pSum += w * smoothstep(ratio) * 100;

        const prog = Math.max(0, Math.min(100, Number(s.ms.progress || 0)));
        if (prog > 0) {
          const aSpan = Math.max(0.1, s.widthPct * (prog / 100));
          const aRatio = Math.max(
            0,
            Math.min(1, (tPct - s.leftPct) / aSpan)
          );
          aSum += w * prog * smoothstep(aRatio);
        }
      });

      const px = plotX + (chartRightW * tPct) / 100;
      plannedPts.push({
        x: px,
        y: plotY + plotH * (1 - pSum / totalWeight / 100),
      });
      if (tPct <= frontierPct) {
        actualPts.push({
          x: px,
          y: plotY + plotH * (1 - aSum / totalWeight / 100),
        });
      }
    }

    pdf.setDrawColor(63, 63, 64);
    pdf.setLineWidth(0.35);
    for (let i = 0; i < plannedPts.length - 1; i++) {
      if (i % 2 === 0) {
        pdf.line(
          plannedPts[i].x,
          plannedPts[i].y,
          plannedPts[i + 1].x,
          plannedPts[i + 1].y
        );
      }
    }

    pdf.setDrawColor(184, 51, 10);
    pdf.setLineWidth(0.75);
    for (let i = 0; i < actualPts.length - 1; i++) {
      pdf.line(
        actualPts[i].x,
        actualPts[i].y,
        actualPts[i + 1].x,
        actualPts[i + 1].y
      );
    }
    if (actualPts.length > 0) {
      const endPt = actualPts[actualPts.length - 1];
      pdf.setFillColor(184, 51, 10);
      pdf.circle(endPt.x, endPt.y, 1.0, 'F');
    }

    pdf.setLineWidth(0.2);
    pdf.setFontSize(5.8);
    pdf.setTextColor(115, 112, 107);
    pdf.text('100%', pageW - margin - 1.5, plotY + 2.8, { align: 'right' });
    pdf.text('50%', pageW - margin - 1.5, plotY + plotH / 2 + 1, {
      align: 'right',
    });
    pdf.text('0%', pageW - margin - 1.5, plotY + plotH - 1, { align: 'right' });

    y += chartH + 6;
  }

  // ==================== MILESTONES LIST (FULL WRAPPED TEXT) ====================
  const milestonesStartPage = pdf.getNumberOfPages();
  if (y > pageH - 40) {
    pdf.addPage();
    addPageHeader('Tahapan & Milestone');
    y = 25;
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.setTextColor(184, 51, 10);
  pdf.text('Rincian Tahapan & Milestone', margin, y);
  y += 4;

  milestones.forEach((ms) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    const msTitleLines = pdf.splitTextToSize(
      stripEmojis(ms.title),
      contentW - 36
    ) as string[];

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.2);
    const targetLines = pdf.splitTextToSize(
      `Target: ${stripEmojis(ms.target || '-')}`,
      contentW - 6
    ) as string[];
    const descLines = pdf.splitTextToSize(
      stripEmojis(ms.desc),
      contentW - 6
    ) as string[];

    const cardH =
      5.5 +
      msTitleLines.length * 3.8 +
      targetLines.length * 3.3 +
      descLines.length * 3.5;

    if (y + cardH > bottomLimit) {
      pdf.addPage();
      addPageHeader('Tahapan & Milestone (Lanjutan)');
      y = 25;
    }

    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(230, 222, 213);
    pdf.rect(margin, y, contentW, cardH, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(46, 45, 44);
    pdf.text(msTitleLines, margin + 3, y + 4.8);

    pdf.setFontSize(7.5);
    pdf.setTextColor(184, 51, 10);
    pdf.text(`${ms.status} (${ms.progress}%)`, pageW - margin - 3, y + 4.8, {
      align: 'right',
    });

    const targetY = y + 4.8 + msTitleLines.length * 3.8;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.2);
    pdf.setTextColor(115, 112, 107);
    pdf.text(targetLines, margin + 3, targetY);

    const descY = targetY + targetLines.length * 3.3 + 0.5;
    pdf.setTextColor(63, 63, 64);
    pdf.text(descLines, margin + 3, descY);

    y += cardH + 2;
  });

  // ==================== DAILY DOCUMENTATION PAGES ====================
  let docsStartPage = 0;
  if (logs.length > 0) {
    pdf.addPage();
    docsStartPage = pdf.getNumberOfPages();
    addPageHeader('Dokumentasi Harian Lapangan');
    y = 24.5;

    // Clickable "Back to Summary" link
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(230, 222, 213);
    pdf.rect(margin, y, 52, 6.5, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.setTextColor(184, 51, 10);
    pdf.text('<- Kembali ke Ringkasan', margin + 3, y + 4.5);
    pdf.link(margin, y, 52, 6.5, { pageNumber: 1 });
    y += 10;

    const sortedLogs = [...logs].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    for (const log of sortedLogs) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      const logTitleLines = pdf.splitTextToSize(
        stripEmojis(log.title),
        contentW - 8
      ) as string[];

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.2);
      const msLinkLines = log.milestoneTitle
        ? (pdf.splitTextToSize(
            `Tahapan: ${stripEmojis(log.milestoneTitle)}`,
            contentW - 8
          ) as string[])
        : [];

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      const logDescLines = pdf.splitTextToSize(
        stripEmojis(log.desc),
        contentW - 8
      ) as string[];

      let imgInfo: { dataUrl: string; width: number; height: number } | null =
        null;
      let imgDrawW = 0;
      let imgDrawH = 0;

      if (log.image) {
        imgInfo = await loadImageForPdf(log.image, 1200, 'image/jpeg', 1);
        if (imgInfo) {
          const maxImgW = contentW - 12;
          const maxImgH = 72;
          const ratio = Math.min(
            maxImgW / imgInfo.width,
            maxImgH / imgInfo.height
          );
          imgDrawW = imgInfo.width * ratio;
          imgDrawH = imgInfo.height * ratio;
        }
      }

      const cardH =
        12 +
        msLinkLines.length * 3.6 +
        logTitleLines.length * 4.2 +
        logDescLines.length * 4 +
        (imgInfo ? imgDrawH + 6 : 0);

      if (y + cardH > bottomLimit) {
        pdf.addPage();
        addPageHeader('Dokumentasi Harian (Lanjutan)');
        y = 24.5;
      }

      pdf.setFillColor(255, 255, 255);
      pdf.setDrawColor(230, 222, 213);
      pdf.rect(margin, y, contentW, cardH, 'FD');

      const dateLabel = formatDateNice(log.date);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      const dateW = pdf.getTextWidth(dateLabel) + 6;
      pdf.setFillColor(245, 223, 211);
      pdf.rect(margin + 3, y + 3, dateW, 5, 'F');
      pdf.setTextColor(143, 38, 7);
      pdf.text(dateLabel, margin + 6, y + 6.5);

      let textY = y + 12.2;
      if (msLinkLines.length > 0) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7.2);
        pdf.setTextColor(115, 112, 107);
        pdf.text(msLinkLines, margin + 3, textY);
        textY += msLinkLines.length * 3.6 + 1;
      }

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      pdf.setTextColor(46, 45, 44);
      pdf.text(logTitleLines, margin + 3, textY);
      textY += logTitleLines.length * 4.2 + 0.5;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(87, 84, 79);
      pdf.text(logDescLines, margin + 3, textY);

      if (imgInfo) {
        const imgY = textY + logDescLines.length * 4 + 1.5;
        const imgX = margin + (contentW - imgDrawW) / 2;
        pdf.addImage(imgInfo.dataUrl, 'JPEG', imgX, imgY, imgDrawW, imgDrawH);
      }

      y += cardH + 4;
    }
  }

  // ==================== CONTACT FOOTER BOX (CLICKABLE LINKS) ====================
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  const contactSubLines = pdf.splitTextToSize(
    `Klik tombol di bawah untuk menghubungi ${cleanPm || 'Tim Petative Atelier'}:`,
    contentW - 8
  ) as string[];
  const contactH = 21 + contactSubLines.length * 3.8;

  if (y + contactH > bottomLimit) {
    pdf.addPage();
    addPageHeader('Kontak Penanggung Jawab');
    y = 24.5;
  }

  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(230, 222, 213);
  pdf.rect(margin, y, contentW, contactH, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(184, 51, 10);
  pdf.text('Punya Pertanyaan Terkait Proyek Ini?', margin + 4, y + 6.2);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(115, 112, 107);
  pdf.text(contactSubLines, margin + 4, y + 11);

  const btnY = y + 11.5 + contactSubLines.length * 3.8;
  const waBtnW = (contentW - 12) / 2;
  pdf.setFillColor(22, 163, 74);
  pdf.rect(margin + 4, btnY, waBtnW, 7.5, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`WhatsApp (${displayPhone})`, margin + 4 + waBtnW / 2, btnY + 5, {
    align: 'center',
  });
  pdf.link(margin + 4, btnY, waBtnW, 7.5, { url: waUrl });

  const igBtnX = margin + 8 + waBtnW;
  pdf.setFillColor(184, 51, 10);
  pdf.rect(igBtnX, btnY, waBtnW, 7.5, 'F');
  pdf.text('Instagram (@petative_atelier)', igBtnX + waBtnW / 2, btnY + 5, {
    align: 'center',
  });
  pdf.link(igBtnX, btnY, waBtnW, 7.5, { url: igUrl });

  const totalPages = pdf.getNumberOfPages();

  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(115, 112, 107);
    pdf.text(
      `Petative Atelier  |  ${cleanTitle}  |  Halaman ${p} dari ${totalPages}`,
      pageW / 2,
      pageH - 6,
      { align: 'center' }
    );
  }

  if (docsStartPage > 0) {
    pdf.setPage(1);
    pdf.link(
      jumpButtonPos.x,
      jumpButtonPos.y,
      jumpButtonPos.w,
      jumpButtonPos.h,
      { pageNumber: docsStartPage }
    );
  }

  try {
    pdf.outline.add(null, '1. Ringkasan & Time Schedule', { pageNumber: 1 });
    pdf.outline.add(null, '2. Tahapan & Milestone', {
      pageNumber: milestonesStartPage,
    });
    if (docsStartPage > 0) {
      pdf.outline.add(null, '3. Dokumentasi Harian', {
        pageNumber: docsStartPage,
      });
    }
    pdf.outline.add(null, '4. Kontak Penanggung Jawab', {
      pageNumber: totalPages,
    });
  } catch {
    // Ignore outline errors on older viewers
  }

  const safeFileSlug = cleanTitle
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  pdf.save(`${projectDoc.id}_${safeFileSlug || 'proyek'}.pdf`);
}
