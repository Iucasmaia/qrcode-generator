export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor | null {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const intVal = parseInt(normalized.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const toLinear = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastEvaluation {
  ratio: number | null;
  status: 'excelente' | 'bom' | 'baixo' | 'transparente';
  label: string;
}

export function evaluateContrast(
  fgHex: string,
  bgHex: string,
  transparentBg: boolean
): ContrastEvaluation {
  if (transparentBg) {
    return {
      ratio: null,
      status: 'transparente',
      label: 'Fundo transparente — garanta bom contraste onde o QR for aplicado.',
    };
  }

  const ratio = getContrastRatio(fgHex, bgHex);
  if (ratio >= 7) {
    return {
      ratio,
      status: 'excelente',
      label: `Contraste excelente (${ratio.toFixed(1)}:1)`,
    };
  }
  if (ratio >= 4) {
    return {
      ratio,
      status: 'bom',
      label: `Contraste adequado (${ratio.toFixed(1)}:1)`,
    };
  }
  return {
    ratio,
    status: 'baixo',
    label: `Contraste baixo (${ratio.toFixed(1)}:1) — câmeras podem ter dificuldade para ler.`,
  };
}
