let cachedLogoImg: HTMLImageElement | null = null;

function loadBrandLogo(): Promise<HTMLImageElement | null> {
  if (cachedLogoImg && cachedLogoImg.complete && cachedLogoImg.naturalWidth > 0) {
    return Promise.resolve(cachedLogoImg);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedLogoImg = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = `${import.meta.env.BASE_URL}logo-petative.svg`;
  });
}

export function buildPhotoTimestampLabel(
  dateStr: string,
  withSeconds = false
): string {
  const now = new Date();
  const timePart = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
  });
  const dateObj = dateStr ? new Date(`${dateStr}T12:00:00`) : now;
  const datePart = Number.isNaN(dateObj.getTime())
    ? dateStr
    : dateObj.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
  return `${datePart} • ${timePart}`;
}

function drawBrandAndTimestampBadge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timestampText: string,
  logoImg: HTMLImageElement | null
) {
  const titleSize = Math.max(14, Math.round(width * 0.021));
  const subSize = Math.max(12, Math.round(width * 0.0175));
  const logoSize = Math.round(titleSize + subSize + titleSize * 0.65);
  const padX = Math.round(titleSize * 0.75);
  const padY = Math.round(titleSize * 0.55);
  const gap = Math.round(titleSize * 0.65);
  const margin = Math.round(titleSize * 0.85);

  const brandLine = 'PETATIVE ATELIER';
  const timeLine = timestampText;

  ctx.save();
  ctx.font = `800 ${titleSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  const brandW = ctx.measureText(brandLine).width;

  ctx.font = `600 ${subSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  const timeW = ctx.measureText(timeLine).width;

  const textBlockW = Math.max(brandW, timeW);
  const boxW = padX * 2 + logoSize + gap + textBlockW;
  const boxH = Math.max(logoSize + padY * 2, titleSize + subSize + padY * 2.4);

  const x = Math.max(8, width - boxW - margin);
  const y = Math.max(8, height - boxH - margin);
  const radius = Math.max(4, Math.round(titleSize * 0.3));

  // Badge background & warm terracotta border
  ctx.fillStyle = 'rgba(46, 45, 44, 0.84)';
  ctx.strokeStyle = '#DD5B2B';
  ctx.lineWidth = Math.max(2, Math.round(titleSize * 0.12));

  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, radius);
  ctx.fill();
  ctx.stroke();

  // Draw logo on left side of badge
  const logoX = x + padX;
  const logoY = y + (boxH - logoSize) / 2;
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(logoX, logoY, logoSize, logoSize, Math.max(3, Math.round(radius * 0.7)));
    ctx.clip();
    ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
    ctx.restore();
  } else {
    ctx.fillStyle = '#D05500';
    ctx.fillRect(logoX, logoY, logoSize, logoSize);
  }

  // Draw text lines on right side of logo
  const textX = logoX + logoSize + gap;
  const centerY = y + boxH / 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${titleSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textBaseline = 'bottom';
  ctx.fillText(brandLine, textX, centerY - Math.round(titleSize * 0.06));

  ctx.fillStyle = '#F5DFD3';
  ctx.font = `600 ${subSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.fillText(timeLine, textX, centerY + Math.round(titleSize * 0.14));

  ctx.restore();
}

export async function renderStampedPhotoFromSource(
  source: HTMLImageElement | HTMLVideoElement,
  srcWidth: number,
  srcHeight: number,
  dateStr: string,
  withWatermark = true
): Promise<string> {
  const maxDim = 1200;
  let width = srcWidth;
  let height = srcHeight;

  if (width > maxDim || height > maxDim) {
    if (width > height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.drawImage(source, 0, 0, width, height);

  if (withWatermark) {
    const logoImg = await loadBrandLogo();
    drawBrandAndTimestampBadge(
      ctx,
      width,
      height,
      buildPhotoTimestampLabel(dateStr, false),
      logoImg
    );
  }

  const webpUrl = canvas.toDataURL('image/webp', 0.78);
  if (webpUrl.startsWith('data:image/webp')) {
    return webpUrl;
  }
  return canvas.toDataURL('image/jpeg', 0.8);
}

export function renderStampedPhotoFromDataUrl(
  dataUrl: string,
  dateStr: string,
  withWatermark = true
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = async () => {
      const result = await renderStampedPhotoFromSource(
        img,
        img.width,
        img.height,
        dateStr,
        withWatermark
      );
      resolve(result || dataUrl);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
