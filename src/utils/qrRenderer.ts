import QRCode from 'qrcode';
import type {
  DotStyle,
  EyeFrameStyle,
  EyePupilStyle,
  GradientType,
  QrStyleConfig,
} from '../types/qr';

export interface QrGenerationMetrics {
  version: number;
  moduleCount: number;
  totalModulesWithMargin: number;
  outputWidthPx: number;
  outputHeightPx: number;
}

export interface GeneratedQrOutput {
  svg: string;
  metrics: QrGenerationMetrics;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number,
  reverse = false
): string {
  const maxR = Math.min(w, h) / 2;
  const rTL = Math.min(Math.max(0, tl), maxR);
  const rTR = Math.min(Math.max(0, tr), maxR);
  const rBR = Math.min(Math.max(0, br), maxR);
  const rBL = Math.min(Math.max(0, bl), maxR);

  const fmt = (n: number) => Number(n.toFixed(3));

  if (!reverse) {
    return [
      `M ${fmt(x + rTL)} ${fmt(y)}`,
      `L ${fmt(x + w - rTR)} ${fmt(y)}`,
      rTR > 0 ? `A ${fmt(rTR)} ${fmt(rTR)} 0 0 1 ${fmt(x + w)} ${fmt(y + rTR)}` : '',
      `L ${fmt(x + w)} ${fmt(y + h - rBR)}`,
      rBR > 0 ? `A ${fmt(rBR)} ${fmt(rBR)} 0 0 1 ${fmt(x + w - rBR)} ${fmt(y + h)}` : '',
      `L ${fmt(x + rBL)} ${fmt(y + h)}`,
      rBL > 0 ? `A ${fmt(rBL)} ${fmt(rBL)} 0 0 1 ${fmt(x)} ${fmt(y + h - rBL)}` : '',
      `L ${fmt(x)} ${fmt(y + rTL)}`,
      rTL > 0 ? `A ${fmt(rTL)} ${fmt(rTL)} 0 0 1 ${fmt(x + rTL)} ${fmt(y)}` : '',
      'Z',
    ]
      .filter(Boolean)
      .join(' ');
  }

  // Counter-clockwise path for evenodd / nonzero inner cutout
  return [
    `M ${fmt(x + rTL)} ${fmt(y)}`,
    rTL > 0 ? `A ${fmt(rTL)} ${fmt(rTL)} 0 0 0 ${fmt(x)} ${fmt(y + rTL)}` : '',
    `L ${fmt(x)} ${fmt(y + h - rBL)}`,
    rBL > 0 ? `A ${fmt(rBL)} ${fmt(rBL)} 0 0 0 ${fmt(x + rBL)} ${fmt(y + h)}` : '',
    `L ${fmt(x + w - rBR)} ${fmt(y + h)}`,
    rBR > 0 ? `A ${fmt(rBR)} ${fmt(rBR)} 0 0 0 ${fmt(x + w)} ${fmt(y + h - rBR)}` : '',
    `L ${fmt(x + w)} ${fmt(y + rTR)}`,
    rTR > 0 ? `A ${fmt(rTR)} ${fmt(rTR)} 0 0 0 ${fmt(x + w - rTR)} ${fmt(y)}` : '',
    `L ${fmt(x + rTL)} ${fmt(y)}`,
    'Z',
  ]
    .filter(Boolean)
    .join(' ');
}

function isFinderModule(row: number, col: number, moduleCount: number): boolean {
  const topLeft = row < 7 && col < 7;
  const topRight = row < 7 && col >= moduleCount - 7;
  const bottomLeft = row >= moduleCount - 7 && col < 7;
  return topLeft || topRight || bottomLeft;
}

function buildEyeFramePath(ox: number, oy: number, style: EyeFrameStyle): string {
  switch (style) {
    case 'square':
      return `${roundedRectPath(ox, oy, 7, 7, 0, 0, 0, 0)} ${roundedRectPath(
        ox + 1,
        oy + 1,
        5,
        5,
        0,
        0,
        0,
        0,
        true
      )}`;
    case 'rounded':
      return `${roundedRectPath(ox, oy, 7, 7, 1.6, 1.6, 1.6, 1.6)} ${roundedRectPath(
        ox + 1,
        oy + 1,
        5,
        5,
        0.95,
        0.95,
        0.95,
        0.95,
        true
      )}`;
    case 'circle':
      return `${roundedRectPath(ox, oy, 7, 7, 3.5, 3.5, 3.5, 3.5)} ${roundedRectPath(
        ox + 1,
        oy + 1,
        5,
        5,
        2.5,
        2.5,
        2.5,
        2.5,
        true
      )}`;
    case 'leaf':
      return `${roundedRectPath(ox, oy, 7, 7, 0.35, 2.4, 0.35, 2.4)} ${roundedRectPath(
        ox + 1,
        oy + 1,
        5,
        5,
        0.2,
        1.65,
        0.2,
        1.65,
        true
      )}`;
  }
}

function buildEyePupilPath(ox: number, oy: number, style: EyePupilStyle): string {
  const px = ox + 2;
  const py = oy + 2;
  switch (style) {
    case 'square':
      return roundedRectPath(px, py, 3, 3, 0, 0, 0, 0);
    case 'rounded':
      return roundedRectPath(px, py, 3, 3, 0.85, 0.85, 0.85, 0.85);
    case 'circle':
      return roundedRectPath(px, py, 3, 3, 1.5, 1.5, 1.5, 1.5);
  }
}

function buildModulePath(
  x: number,
  y: number,
  style: DotStyle,
  neighbors: { top: boolean; right: boolean; bottom: boolean; left: boolean }
): string {
  const fmt = (n: number) => Number(n.toFixed(3));
  switch (style) {
    case 'square':
      // Pequeno overlap de 0.015 evita micro-fendas subpixel em navegadores
      return `M ${fmt(x)} ${fmt(y)} h 1.015 v 1.015 h -1.015 Z`;
    case 'rounded':
      return roundedRectPath(x + 0.06, y + 0.06, 0.88, 0.88, 0.24, 0.24, 0.24, 0.24);
    case 'dots': {
      const cx = fmt(x + 0.5);
      const cy = fmt(y + 0.5);
      const r = 0.43;
      return `M ${fmt(cx - r)} ${cy} a ${r} ${r} 0 1 0 ${fmt(r * 2)} 0 a ${r} ${r} 0 1 0 ${fmt(-r * 2)} 0`;
    }
    case 'diamond': {
      const cx = fmt(x + 0.5);
      const cy = fmt(y + 0.5);
      return `M ${cx} ${fmt(y + 0.05)} L ${fmt(x + 0.95)} ${cy} L ${cx} ${fmt(y + 0.95)} L ${fmt(x + 0.05)} ${cy} Z`;
    }
    case 'connected': {
      const r = 0.42;
      const tl = !neighbors.top && !neighbors.left ? r : 0;
      const tr = !neighbors.top && !neighbors.right ? r : 0;
      const br = !neighbors.bottom && !neighbors.right ? r : 0;
      const bl = !neighbors.bottom && !neighbors.left ? r : 0;
      return roundedRectPath(x, y, 1.01, 1.01, tl, tr, br, bl);
    }
  }
}

function buildGradientDef(
  id: string,
  gradientType: GradientType,
  startColor: string,
  endColor: string
): string {
  const c1 = escapeXml(startColor);
  const c2 = escapeXml(endColor);

  if (gradientType === 'radial') {
    return `<radialGradient id="${id}" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient>`;
  }

  let coords = 'x1="0%" y1="0%" x2="100%" y2="0%"';
  if (gradientType === 'linear-v') {
    coords = 'x1="0%" y1="0%" x2="0%" y2="100%"';
  } else if (gradientType === 'linear-diag') {
    coords = 'x1="0%" y1="0%" x2="100%" y2="100%"';
  }

  return `<linearGradient id="${id}" ${coords}><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient>`;
}

export function generateQrSvg(payload: string, config: QrStyleConfig): GeneratedQrOutput {
  if (!payload.trim()) {
    throw new Error('Conteúdo vazio para geração de QR Code.');
  }

  const qr = QRCode.create(payload, {
    errorCorrectionLevel: config.errorCorrection,
  });

  const moduleCount = qr.modules.size;
  const quietZone = Math.max(0, Math.min(8, Math.round(config.quietZone)));
  const gridSize = moduleCount + quietZone * 2;

  const hasFrame = config.frameEnabled && config.frameText.trim().length > 0;
  const frameHeight = hasFrame ? Math.max(3.6, Number((gridSize * 0.145).toFixed(2))) : 0;
  const totalWidth = gridSize;
  const totalHeight = Number((gridSize + frameHeight).toFixed(2));

  const outputWidthPx = Math.max(128, Math.min(4096, Math.round(config.size)));
  const outputHeightPx = hasFrame
    ? Math.round(outputWidthPx * (totalHeight / totalWidth))
    : outputWidthPx;

  // Cálculo da área reservada ao logotipo central
  const hasLogo = Boolean(config.logoDataUrl);
  const logoPct = Math.max(15, Math.min(34, config.logoSizePct)) / 100;
  const logoBoxModules = hasLogo ? moduleCount * logoPct : 0;
  const logoPadModules = hasLogo ? Math.max(0, config.logoPadding) * 0.45 : 0;
  const cutoutHalf = logoBoxModules / 2 + logoPadModules;
  const matrixCenter = moduleCount / 2;

  const isInsideLogoCutout = (r: number, c: number): boolean => {
    if (!hasLogo) return false;
    const cx = c + 0.5;
    const cy = r + 0.5;
    return (
      Math.abs(cx - matrixCenter) < cutoutHalf &&
      Math.abs(cy - matrixCenter) < cutoutHalf
    );
  };

  const isActiveDataModule = (r: number, c: number): boolean => {
    if (r < 0 || c < 0 || r >= moduleCount || c >= moduleCount) return false;
    if (isFinderModule(r, c, moduleCount)) return false;
    if (isInsideLogoCutout(r, c)) return false;
    return Boolean(qr.modules.get(r, c));
  };

  const dataPaths: string[] = [];
  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (!isActiveDataModule(r, c)) continue;
      const neighbors = {
        top: isActiveDataModule(r - 1, c),
        right: isActiveDataModule(r, c + 1),
        bottom: isActiveDataModule(r + 1, c),
        left: isActiveDataModule(r, c - 1),
      };
      dataPaths.push(buildModulePath(quietZone + c, quietZone + r, config.dotStyle, neighbors));
    }
  }

  // 3 cantos de detecção (finder patterns)
  const eyeOrigins = [
    { x: quietZone, y: quietZone },
    { x: quietZone + moduleCount - 7, y: quietZone },
    { x: quietZone, y: quietZone + moduleCount - 7 },
  ];

  const eyeFramesPath = eyeOrigins
    .map((o) => buildEyeFramePath(o.x, o.y, config.eyeFrameStyle))
    .join(' ');
  const eyePupilsPath = eyeOrigins
    .map((o) => buildEyePupilPath(o.x, o.y, config.eyePupilStyle))
    .join(' ');

  const useGradient = config.fgGradientType !== 'none';
  const gradId = 'qr-fg-grad';
  const fgFill = useGradient ? `url(#${gradId})` : escapeXml(config.fgColor);
  const eyeFrameFill = config.customEyeColors ? escapeXml(config.eyeFrameColor) : fgFill;
  const eyePupilFill = config.customEyeColors ? escapeXml(config.eyePupilColor) : fgFill;

  const defsParts: string[] = [];
  if (useGradient) {
    defsParts.push(
      buildGradientDef(gradId, config.fgGradientType, config.fgColor, config.fgGradientColor)
    );
  }
  if (hasLogo) {
    const lx = Number((quietZone + matrixCenter - logoBoxModules / 2).toFixed(3));
    const ly = Number((quietZone + matrixCenter - logoBoxModules / 2).toFixed(3));
    const ls = Number(logoBoxModules.toFixed(3));
    const lr = Number((ls * 0.16).toFixed(3));
    defsParts.push(
      `<clipPath id="qr-logo-clip"><rect x="${lx}" y="${ly}" width="${ls}" height="${ls}" rx="${lr}" ry="${lr}"/></clipPath>`
    );
  }

  const svgParts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${outputWidthPx}" height="${outputHeightPx}" viewBox="0 0 ${totalWidth} ${totalHeight}" shape-rendering="geometricPrecision">`,
  ];

  if (defsParts.length > 0) {
    svgParts.push(`<defs>${defsParts.join('')}</defs>`);
  }

  if (!config.transparentBg) {
    svgParts.push(
      `<rect x="0" y="0" width="${totalWidth}" height="${gridSize}" fill="${escapeXml(config.bgColor)}"/>`
    );
  }

  if (dataPaths.length > 0) {
    svgParts.push(`<path d="${dataPaths.join(' ')}" fill="${fgFill}"/>`);
  }

  svgParts.push(`<path d="${eyeFramesPath}" fill="${eyeFrameFill}" fill-rule="evenodd"/>`);
  svgParts.push(`<path d="${eyePupilsPath}" fill="${eyePupilFill}"/>`);

  if (hasLogo && config.logoDataUrl) {
    const lx = Number((quietZone + matrixCenter - logoBoxModules / 2).toFixed(3));
    const ly = Number((quietZone + matrixCenter - logoBoxModules / 2).toFixed(3));
    const ls = Number(logoBoxModules.toFixed(3));
    const bgPad = Number((logoPadModules * 0.35).toFixed(3));
    const bgRectX = Number((lx - bgPad).toFixed(3));
    const bgRectY = Number((ly - bgPad).toFixed(3));
    const bgRectS = Number((ls + bgPad * 2).toFixed(3));
    const bgRx = Number((bgRectS * 0.18).toFixed(3));

    if (!config.transparentBg) {
      svgParts.push(
        `<rect x="${bgRectX}" y="${bgRectY}" width="${bgRectS}" height="${bgRectS}" rx="${bgRx}" fill="${escapeXml(config.bgColor)}"/>`
      );
    }

    svgParts.push(
      `<image href="${escapeXml(config.logoDataUrl)}" x="${lx}" y="${ly}" width="${ls}" height="${ls}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qr-logo-clip)"/>`
    );
  }

  if (hasFrame) {
    const barY = gridSize;
    const textSize = Number(Math.min(frameHeight * 0.44, totalWidth * 0.085).toFixed(2));
    const textY = Number((barY + frameHeight / 2 + textSize * 0.34).toFixed(2));
    svgParts.push(
      `<rect x="0" y="${barY}" width="${totalWidth}" height="${frameHeight}" fill="${escapeXml(config.frameBgColor)}"/>`
    );
    svgParts.push(
      `<text x="${Number((totalWidth / 2).toFixed(2))}" y="${textY}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-weight="700" font-size="${textSize}" letter-spacing="0.06em" fill="${escapeXml(config.frameTextColor)}">${escapeXml(config.frameText.trim())}</text>`
    );
  }

  svgParts.push('</svg>');

  return {
    svg: svgParts.join(''),
    metrics: {
      version: qr.version,
      moduleCount,
      totalModulesWithMargin: gridSize,
      outputWidthPx,
      outputHeightPx,
    },
  };
}

export async function renderSvgToPngBlob(
  svgMarkup: string,
  widthPx: number,
  heightPx: number
): Promise<Blob> {
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const objectUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Falha ao rasterizar SVG para PNG.'));
      image.src = objectUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contexto Canvas 2D indisponível neste navegador.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, widthPx, heightPx);
    ctx.drawImage(img, 0, 0, widthPx, heightPx);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0)
    );
    if (!pngBlob) {
      throw new Error('Não foi possível gerar o arquivo PNG.');
    }
    return pngBlob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
