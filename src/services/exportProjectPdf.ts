import { jsPDF } from 'jspdf';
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
  src: string
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxW = 1200;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.82),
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

  let start = new Date(projStart.getTime() + (index / Math.max(1, totalCount)) * totalMs);
  let end = new Date(projStart.getTime() + ((index + 1) / Math.max(1, totalCount)) * totalMs);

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

export async function exportProjectToPdf(projectDoc: ProjectDocument): Promise<void> {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth(); // 210mm
  const pageH = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentW = pageW - margin * 2;

  const { project, milestones, logs } = projectDoc;
  const cleanTitle = stripEmojis(project.title);
  const cleanType = stripEmojis(projectDoc.type);
  const cleanAddress = stripEmojis(project.address);
  const cleanPm = stripEmojis(project.pm);
  const displayPhone = project.pmPhone?.trim() || FALLBACK_PHONE;
  const waDigits = normalizeWhatsAppDigits(displayPhone);
  const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Halo ${cleanPm || 'Petative Atelier'}, saya ingin bertanya mengenai proyek "${cleanTitle}".`
  )}`;
  const igUrl = 'https://www.instagram.com/petative_atelier/';

  const addPageHeader = (subtitle: string) => {
    pdf.setFillColor(184, 51, 10); // #B8330A
    pdf.rect(0, 0, pageW, 3, 'F');

    pdf.setFillColor(246, 244, 239); // #F6F4EF
    pdf.rect(0, 3, pageW, 18, 'F');

    pdf.setDrawColor(230, 222, 213);
    pdf.line(0, 21, pageW, 21);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(184, 51, 10);
    pdf.text('PETATIVE ATELIER', margin, 11);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(115, 112, 107);
    pdf.text('Architecture & Interior  |  ' + subtitle, margin, 16);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(46, 45, 44);
    pdf.text(`ID: ${projectDoc.code}`, pageW - margin, 11, { align: 'right' });
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(115, 112, 107);
    pdf.text(
      `Diekspor: ${new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}`,
      pageW - margin,
      16,
      { align: 'right' }
    );
  };

  // ==================== PAGE 1: OVERVIEW & CHART ====================
  addPageHeader('Laporan Arsip Proyek');
  let y = 28;

  // Project Badge & Title
  pdf.setFillColor(245, 223, 211);
  pdf.setDrawColor(230, 199, 181);
  pdf.rect(margin, y, 65, 6, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(143, 38, 7);
  pdf.text(cleanType.slice(0, 38), margin + 2.5, y + 4.2);

  y += 10;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(46, 45, 44);
  const titleLines = pdf.splitTextToSize(cleanTitle, contentW) as string[];
  pdf.text(titleLines, margin, y);
  y += titleLines.length * 6.5;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(115, 112, 107);
  const addrLines = pdf.splitTextToSize(cleanAddress, contentW) as string[];
  pdf.text(addrLines, margin, y);
  y += addrLines.length * 4.5 + 3;

  // 4 Metadata Boxes
  const durationDays = calculateDurationDays(project.startDate, project.endDate);
  const metaItems = [
    { label: 'TANGGAL MULAI', value: formatDateNice(project.startDate) },
    { label: 'TARGET SELESAI', value: formatDateNice(project.endDate) },
    { label: 'TOTAL DURASI', value: `${durationDays} Hari` },
    { label: 'PENANGGUNG JAWAB', value: cleanPm },
  ];
  const boxGap = 3;
  const boxW = (contentW - boxGap * 3) / 4;
  metaItems.forEach((item, idx) => {
    const bx = margin + idx * (boxW + boxGap);
    pdf.setFillColor(246, 244, 239);
    pdf.setDrawColor(230, 222, 213);
    pdf.rect(bx, y, boxW, 13, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.5);
    pdf.setTextColor(115, 112, 107);
    pdf.text(item.label, bx + 2.5, y + 4.5);
    pdf.setFontSize(8.5);
    pdf.setTextColor(46, 45, 44);
    pdf.text(item.value.slice(0, 22), bx + 2.5, y + 10);
  });
  y += 17;

  // Overall Progress Bar
  const totalProg = milestones.reduce((s, m) => s + Number(m.progress || 0), 0);
  const avgProg =
    milestones.length > 0 ? Math.round(totalProg / milestones.length) : 0;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(46, 45, 44);
  pdf.text('Progres Pengerjaan Keseluruhan', margin, y + 4);
  pdf.setTextColor(184, 51, 10);
  pdf.text(`${avgProg}%`, pageW - margin, y + 4, { align: 'right' });

  y += 6;
  pdf.setFillColor(246, 244, 239);
  pdf.setDrawColor(230, 222, 213);
  pdf.rect(margin, y, contentW, 4.5, 'FD');
  if (avgProg > 0) {
    pdf.setFillColor(184, 51, 10);
    pdf.rect(margin, y, (contentW * avgProg) / 100, 4.5, 'F');
  }
  y += 8;

  // Quick Jump Link Box to Daily Docs (if logs exist; target page updated later)
  const jumpButtonPos = { x: margin, y, w: contentW, h: 8 };
  if (logs.length > 0) {
    pdf.setFillColor(245, 223, 211);
    pdf.setDrawColor(221, 91, 43);
    pdf.rect(jumpButtonPos.x, jumpButtonPos.y, jumpButtonPos.w, jumpButtonPos.h, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(143, 38, 7);
    pdf.text(
      `[Klik di sini] Lompat ke Dokumentasi Lapangan (${logs.length} Catatan & Foto) ->`,
      pageW / 2,
      y + 5.4,
      { align: 'center' }
    );
    y += 12;
  }

  // ==================== VECTOR TIME SCHEDULE & S-CURVE ====================
  if (milestones.length > 0) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(184, 51, 10);
    pdf.text('Time Schedule & Kurva-S', margin, y + 3);
    y += 6;

    const chartLeftColW = 54;
    const chartRightW = contentW - chartLeftColW - 8;
    const rowH = 6.5;
    const headerH = 6;
    const chartH = headerH + milestones.length * rowH;

    // Outer border
    pdf.setDrawColor(230, 222, 213);
    pdf.setFillColor(255, 255, 255);
    pdf.rect(margin, y, contentW, chartH, 'FD');

    // Header row
    pdf.setFillColor(246, 244, 239);
    pdf.rect(margin, y, contentW, headerH, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(115, 112, 107);
    pdf.text('TAHAPAN PEKERJAAN', margin + 2, y + 4.2);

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

    const plotX = margin + chartLeftColW;
    const plotY = y + headerH;
    const plotH = milestones.length * rowH;

    // Month vertical gridlines
    const totalMs = safeEnd.getTime() - pStart.getTime();
    const cursor = new Date(pStart.getFullYear(), pStart.getMonth(), 1);
    if (cursor < pStart) cursor.setMonth(cursor.getMonth() + 1);
    while (cursor <= safeEnd) {
      const pct = ((cursor.getTime() - pStart.getTime()) / totalMs) * 100;
      if (pct >= 0 && pct <= 97) {
        const gx = plotX + (chartRightW * pct) / 100;
        pdf.setDrawColor(230, 222, 213);
        pdf.line(gx, y, gx, y + chartH);
        pdf.setFontSize(6.5);
        pdf.setTextColor(115, 112, 107);
        pdf.text(
          cursor.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase(),
          gx + 1,
          y + 4.2
        );
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }

    // Bars & Stage Labels
    const barRgbList: [number, number, number][] = [
      [42, 140, 130],
      [91, 155, 213],
      [63, 63, 64],
      [221, 91, 43],
      [184, 51, 10],
      [217, 119, 6],
    ];

    const spans = milestones.map((ms, idx) => ({
      ms,
      ...parseBarSpan(ms.target, pStart, safeEnd, idx, milestones.length),
    }));

    spans.forEach((item, idx) => {
      const ry = plotY + idx * rowH;
      pdf.setDrawColor(238, 232, 225);
      pdf.line(margin, ry + rowH, margin + contentW, ry + rowH);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.8);
      pdf.setTextColor(46, 45, 44);
      const label = stripEmojis(item.ms.title).slice(0, 29);
      pdf.text(label, margin + 2, ry + 4.3);

      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(184, 51, 10);
      pdf.text(`${item.ms.progress}%`, plotX - 2, ry + 4.3, { align: 'right' });

      const bx = plotX + (chartRightW * item.leftPct) / 100;
      const bw = (chartRightW * item.widthPct) / 100;
      const [r, g, b] = barRgbList[idx % barRgbList.length];
      pdf.setFillColor(r, g, b);
      pdf.rect(bx, ry + 1.6, bw, 3.2, 'F');
    });

    // Divider between left column and timeline
    pdf.setDrawColor(230, 222, 213);
    pdf.line(plotX, y, plotX, y + chartH);

    // Vector S-Curve Overlay (Planned dashed charcoal + Actual solid terracotta)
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
      plannedPts.push({ x: px, y: plotY + plotH * (1 - pSum / totalWeight / 100) });
      if (tPct <= frontierPct) {
        actualPts.push({ x: px, y: plotY + plotH * (1 - aSum / totalWeight / 100) });
      }
    }

    // Draw Planned Curve (charcoal segments)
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

    // Draw Actual Curve (solid terracotta)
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
      pdf.circle(endPt.x, endPt.y, 1.1, 'F');
    }

    pdf.setLineWidth(0.2);
    pdf.setFontSize(6);
    pdf.setTextColor(115, 112, 107);
    pdf.text('100%', pageW - margin - 1, plotY + 3, { align: 'right' });
    pdf.text('50%', pageW - margin - 1, plotY + plotH / 2 + 1, { align: 'right' });
    pdf.text('0%', pageW - margin - 1, plotY + plotH - 1, { align: 'right' });

    y += chartH + 8;
  }

  // ==================== MILESTONES LIST ====================
  const milestonesStartPage = pdf.getNumberOfPages();
  if (y > pageH - 45) {
    pdf.addPage();
    addPageHeader('Tahapan & Milestone');
    y = 28;
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10.5);
  pdf.setTextColor(184, 51, 10);
  pdf.text('Rincian Tahapan & Milestone', margin, y);
  y += 5;

  milestones.forEach((ms) => {
    const descText = stripEmojis(ms.desc);
    const descLines = pdf.splitTextToSize(descText, contentW - 8) as string[];
    const cardH = 14 + descLines.length * 4;

    if (y + cardH > pageH - 18) {
      pdf.addPage();
      addPageHeader('Tahapan & Milestone (Lanjutan)');
      y = 28;
    }

    pdf.setFillColor(250, 249, 246);
    pdf.setDrawColor(230, 222, 213);
    pdf.rect(margin, y, contentW, cardH, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(46, 45, 44);
    pdf.text(stripEmojis(ms.title), margin + 3, y + 5.5);

    pdf.setFontSize(7.5);
    pdf.setTextColor(184, 51, 10);
    pdf.text(`${ms.status} (${ms.progress}%)`, pageW - margin - 3, y + 5.5, {
      align: 'right',
    });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(115, 112, 107);
    pdf.text(`Target: ${stripEmojis(ms.target || '-')}`, margin + 3, y + 10);

    pdf.setTextColor(63, 63, 64);
    pdf.text(descLines, margin + 3, y + 14.5);

    y += cardH + 3;
  });

  // ==================== DAILY DOCUMENTATION PAGES ====================
  let docsStartPage = 0;
  if (logs.length > 0) {
    pdf.addPage();
    docsStartPage = pdf.getNumberOfPages();
    addPageHeader('Dokumentasi Harian Lapangan');
    y = 28;

    // Clickable "Back to Summary" link
    pdf.setFillColor(246, 244, 239);
    pdf.setDrawColor(230, 222, 213);
    pdf.rect(margin, y, 56, 7, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(184, 51, 10);
    pdf.text('<- Kembali ke Ringkasan', margin + 3, y + 4.8);
    pdf.link(margin, y, 56, 7, { pageNumber: 1 });
    y += 12;

    const sortedLogs = [...logs].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    for (const log of sortedLogs) {
      const logDescLines = pdf.splitTextToSize(
        stripEmojis(log.desc),
        contentW - 8
      ) as string[];
      let imgInfo: { dataUrl: string; width: number; height: number } | null =
        null;
      let imgDrawW = 0;
      let imgDrawH = 0;

      if (log.image) {
        imgInfo = await loadImageForPdf(log.image);
        if (imgInfo) {
          const maxImgW = contentW - 8;
          const maxImgH = 85;
          const ratio = Math.min(maxImgW / imgInfo.width, maxImgH / imgInfo.height);
          imgDrawW = imgInfo.width * ratio;
          imgDrawH = imgInfo.height * ratio;
        }
      }

      const cardH =
        16 + logDescLines.length * 4.2 + (imgInfo ? imgDrawH + 6 : 0);

      if (y + cardH > pageH - 22) {
        pdf.addPage();
        addPageHeader('Dokumentasi Harian (Lanjutan)');
        y = 28;
      }

      pdf.setFillColor(255, 255, 255);
      pdf.setDrawColor(230, 222, 213);
      pdf.rect(margin, y, contentW, cardH, 'FD');

      pdf.setFillColor(245, 223, 211);
      pdf.rect(margin + 3, y + 3, 30, 5.5, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.setTextColor(143, 38, 7);
      pdf.text(formatDateNice(log.date), margin + 5, y + 6.8);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      pdf.setTextColor(46, 45, 44);
      pdf.text(stripEmojis(log.title), margin + 3, y + 13);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(87, 84, 79);
      pdf.text(logDescLines, margin + 3, y + 17.5);

      if (imgInfo) {
        const imgY = y + 18 + logDescLines.length * 4.2;
        pdf.addImage(
          imgInfo.dataUrl,
          'JPEG',
          margin + 4,
          imgY,
          imgDrawW,
          imgDrawH
        );
      }

      y += cardH + 5;
    }
  }

  // ==================== CONTACT FOOTER BOX (CLICKABLE LINKS) ====================
  const contactH = 26;
  if (y + contactH > pageH - 14) {
    pdf.addPage();
    addPageHeader('Kontak Penanggung Jawab');
    y = 28;
  }

  pdf.setFillColor(246, 244, 239);
  pdf.setDrawColor(230, 222, 213);
  pdf.rect(margin, y, contentW, contactH, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(184, 51, 10);
  pdf.text('Punya Pertanyaan Terkait Proyek Ini?', margin + 4, y + 6.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(115, 112, 107);
  pdf.text(
    `Klik tombol di bawah untuk menghubungi ${cleanPm || 'Tim Petative Atelier'}:`,
    margin + 4,
    y + 11.5
  );

  // Clickable WhatsApp Button
  const btnY = y + 14.5;
  const waBtnW = (contentW - 12) / 2;
  pdf.setFillColor(22, 163, 74);
  pdf.rect(margin + 4, btnY, waBtnW, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`WhatsApp (${displayPhone})`, margin + 4 + waBtnW / 2, btnY + 5.2, {
    align: 'center',
  });
  pdf.link(margin + 4, btnY, waBtnW, 8, { url: waUrl });

  // Clickable Instagram Button
  const igBtnX = margin + 8 + waBtnW;
  pdf.setFillColor(184, 51, 10);
  pdf.rect(igBtnX, btnY, waBtnW, 8, 'F');
  pdf.text('Instagram (@petative_atelier)', igBtnX + waBtnW / 2, btnY + 5.2, {
    align: 'center',
  });
  pdf.link(igBtnX, btnY, waBtnW, 8, { url: igUrl });

  const lastPage = pdf.getNumberOfPages();

  // Wire Page 1 Jump Link now that docsStartPage is known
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

  // Add PDF Sidebar Bookmarks / Outline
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
      pageNumber: lastPage,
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
