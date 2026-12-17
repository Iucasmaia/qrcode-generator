import { useRef, useState } from 'react';
import { Upload, Trash2, ArrowLeftRight } from 'lucide-react';
import {
  QR_PRESETS,
  type DotStyle,
  type ErrorCorrectionLevel,
  type EyeFrameStyle,
  type EyePupilStyle,
  type GradientType,
  type QrStyleConfig,
} from '../types/qr';
import { normalizeHex } from '../utils/qrColor';

interface StyleCustomizerProps {
  config: QrStyleConfig;
  onChange: (next: QrStyleConfig) => void;
}

const SIZE_SHORTCUTS = [256, 512, 1024, 2048];

const ERROR_LEVELS: Array<{
  id: ErrorCorrectionLevel;
  label: string;
  pct: string;
  hint: string;
}> = [
  { id: 'L', label: 'L', pct: '7%', hint: 'Compacto' },
  { id: 'M', label: 'M', pct: '15%', hint: 'Padrão' },
  { id: 'Q', label: 'Q', pct: '25%', hint: 'Robusto' },
  { id: 'H', label: 'H', pct: '30%', hint: 'Ideal p/ logo' },
];

const DOT_STYLES: Array<{ id: DotStyle; label: string }> = [
  { id: 'square', label: 'Quadrado' },
  { id: 'rounded', label: 'Suave' },
  { id: 'dots', label: 'Pontos' },
  { id: 'diamond', label: 'Losango' },
  { id: 'connected', label: 'Fluido' },
];

const EYE_FRAME_STYLES: Array<{ id: EyeFrameStyle; label: string }> = [
  { id: 'square', label: 'Quadrado' },
  { id: 'rounded', label: 'Suave' },
  { id: 'circle', label: 'Circular' },
  { id: 'leaf', label: 'Folha' },
];

const EYE_PUPIL_STYLES: Array<{ id: EyePupilStyle; label: string }> = [
  { id: 'square', label: 'Quadrado' },
  { id: 'rounded', label: 'Suave' },
  { id: 'circle', label: 'Circular' },
];

const COLOR_SWATCHES = [
  '#0F172A',
  '#1D4ED8',
  '#0284C7',
  '#059669',
  '#B45309',
  '#BE123C',
  '#6D28D9',
];

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (hex: string) => void;
}

function ColorField({ id, label, value, disabled, onChange }: ColorFieldProps) {
  const [draft, setDraft] = useState(value);

  // Mantém o rascunho sincronizado quando o valor muda externamente (presets/reset)
  const displayValue = normalizeHex(draft) === value ? draft : value;

  const handleHexInput = (raw: string) => {
    setDraft(raw);
    const valid = normalizeHex(raw);
    if (valid) {
      onChange(valid);
    }
  };

  return (
    <div className={disabled ? 'opacity-45 pointer-events-none' : ''}>
      <label htmlFor={`${id}-hex`} className="block text-xs font-medium text-slate-700 mb-1.5">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1.5 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15">
        <input
          id={`${id}-picker`}
          type="color"
          aria-label={`Seletor visual de ${label}`}
          value={value}
          disabled={disabled}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            setDraft(next);
            onChange(next);
          }}
          className="h-7 w-8 shrink-0 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
        />
        <input
          id={`${id}-hex`}
          type="text"
          value={displayValue}
          disabled={disabled}
          maxLength={7}
          onChange={(e) => handleHexInput(e.target.value)}
          onBlur={() => setDraft(value)}
          className="w-full min-w-0 bg-transparent font-mono text-xs font-medium text-slate-800 uppercase focus:outline-none"
        />
      </div>
    </div>
  );
}

export function StyleCustomizer({ config, onChange }: StyleCustomizerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const update = (patch: Partial<QrStyleConfig>) => {
    onChange({ ...config, ...patch });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setLogoError('A imagem deve ter no máximo 2 MB.');
      return;
    }

    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        update({
          logoDataUrl: reader.result,
          logoName: file.name,
          // Recomenda automaticamente correção H se estiver em L ou M
          errorCorrection:
            config.errorCorrection === 'L' || config.errorCorrection === 'M'
              ? 'H'
              : config.errorCorrection,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInvertColors = () => {
    if (config.transparentBg) return;
    update({
      fgColor: config.bgColor,
      bgColor: config.fgColor,
    });
  };

  return (
    <div className="divide-y divide-slate-200">
      {/* Presets de estilo */}
      <section aria-labelledby="heading-presets" className="py-6">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="heading-presets" className="text-sm font-semibold text-slate-900">
            Predefinições rápidas
          </h2>
          <span className="text-xs text-slate-500">1 clique para aplicar</span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {QR_PRESETS.map((preset) => {
            const fg = preset.style.fgColor ?? '#0F172A';
            const fg2 = preset.style.fgGradientColor ?? fg;
            const bg = preset.style.bgColor ?? '#FFFFFF';
            const hasGrad =
              preset.style.fgGradientType && preset.style.fgGradientType !== 'none';
            const isSelected =
              config.fgColor === fg &&
              config.bgColor === bg &&
              config.dotStyle === preset.style.dotStyle &&
              config.eyeFrameStyle === preset.style.eyeFrameStyle;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => update(preset.style)}
                className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/60 text-blue-900 ring-1 ring-blue-600/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded border border-slate-300/70"
                  style={{
                    background: hasGrad
                      ? `linear-gradient(135deg, ${fg}, ${fg2})`
                      : fg,
                    boxShadow: `inset 0 0 0 2px ${bg}`,
                  }}
                />
                <span className="truncate">{preset.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tamanho, margem e correção */}
      <section id="sec-tamanho" aria-labelledby="heading-tamanho" className="py-6 space-y-5">
        <div>
          <h2 id="heading-tamanho" className="text-base font-semibold text-slate-900">
            2. Tamanho, Margem e Precisão
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Defina a resolução exata de exportação em pixels e a zona de silêncio.
          </p>
        </div>

        {/* Tamanho em px */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-4">
            <label htmlFor="qr-size-range" className="text-xs font-medium text-slate-700">
              Resolução de exportação (PNG / SVG)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="qr-size-number"
                aria-label="Tamanho em pixels"
                type="number"
                min={128}
                max={2048}
                step={16}
                value={config.size}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    update({ size: Math.max(128, Math.min(2048, val)) });
                  }
                }}
                className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
              />
              <span className="font-mono text-xs text-slate-500">px</span>
            </div>
          </div>

          <input
            id="qr-size-range"
            type="range"
            min={128}
            max={2048}
            step={16}
            value={config.size}
            onChange={(e) => update({ size: Number(e.target.value) })}
            className="studio-slider w-full"
          />

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SIZE_SHORTCUTS.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => update({ size: sz })}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
                  config.size === sz
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {sz}px
              </button>
            ))}
          </div>
        </div>

        {/* Margem / Quiet zone */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="qr-margin-range" className="text-xs font-medium text-slate-700">
              Margem externa (Zona de silêncio)
            </label>
            <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {config.quietZone} {config.quietZone === 1 ? 'módulo' : 'módulos'}
            </span>
          </div>
          <input
            id="qr-margin-range"
            type="range"
            min={0}
            max={8}
            step={1}
            value={config.quietZone}
            onChange={(e) => update({ quietZone: Number(e.target.value) })}
            className="studio-slider w-full"
          />
          <p className="mt-1 text-xs text-slate-500">
            Recomendado entre 2 e 4 módulos para leitura rápida em câmeras de celular.
          </p>
        </div>

        {/* Nível de correção de erro */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">
            Correção de erros (redundância)
          </span>
          <div className="grid grid-cols-4 gap-2">
            {ERROR_LEVELS.map((lvl) => {
              const active = config.errorCorrection === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ errorCorrection: lvl.id })}
                  className={`flex flex-col items-center rounded-lg border px-2 py-2 text-center transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="font-mono text-xs font-semibold">
                    {lvl.label} · {lvl.pct}
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500">{lvl.hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cores e Gradientes */}
      <section id="sec-cores" aria-labelledby="heading-cores" className="py-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="heading-cores" className="text-base font-semibold text-slate-900">
              3. Cores e Gradiente
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Personalize módulos, fundo, transparência e cantos de detecção.
            </p>
          </div>
          <button
            type="button"
            disabled={config.transparentBg}
            onClick={handleInvertColors}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inverter</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ColorField
            id="fg-color"
            label={config.fgGradientType === 'none' ? 'Cor dos módulos' : 'Cor inicial do gradiente'}
            value={config.fgColor}
            onChange={(hex) => update({ fgColor: hex })}
          />
          <ColorField
            id="bg-color"
            label="Cor de fundo"
            value={config.bgColor}
            disabled={config.transparentBg}
            onChange={(hex) => update({ bgColor: hex })}
          />
        </div>

        {/* Paleta rápida */}
        <div>
          <span className="block text-xs font-medium text-slate-600 mb-2">
            Amostras rápidas para os módulos
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Aplicar cor ${swatch}`}
                onClick={() => update({ fgColor: swatch })}
                className={`h-7 w-7 rounded-full border transition-transform hover:scale-110 ${
                  config.fgColor === swatch
                    ? 'border-slate-900 ring-2 ring-blue-600 ring-offset-2'
                    : 'border-slate-300'
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>

        {/* Fundo transparente */}
        <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
          <div>
            <span className="block text-xs font-semibold text-slate-800">
              Fundo transparente
            </span>
            <span className="block text-[11px] text-slate-500">
              Exporta PNG e SVG sem fundo sólido para sobrepor em artes.
            </span>
          </div>
          <input
            type="checkbox"
            checked={config.transparentBg}
            onChange={(e) => update({ transparentBg: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
        </label>

        {/* Gradiente nos módulos */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="gradient-type" className="text-xs font-medium text-slate-700">
              Gradiente nos módulos
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              id="gradient-type"
              value={config.fgGradientType}
              onChange={(e) => update({ fgGradientType: e.target.value as GradientType })}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="none">Cor sólida (sem gradiente)</option>
              <option value="linear-h">Linear horizontal</option>
              <option value="linear-v">Linear vertical</option>
              <option value="linear-diag">Linear diagonal</option>
              <option value="radial">Radial central</option>
            </select>

            {config.fgGradientType !== 'none' && (
              <ColorField
                id="fg-gradient-end"
                label="Cor final do gradiente"
                value={config.fgGradientColor}
                onChange={(hex) => update({ fgGradientColor: hex })}
              />
            )}
          </div>
        </div>

        {/* Cores dos cantos */}
        <div className="space-y-3 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={config.customEyeColors}
              onChange={(e) => update({ customEyeColors: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Definir cores separadas para os 3 cantos de leitura</span>
          </label>

          {config.customEyeColors && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ColorField
                id="eye-frame-color"
                label="Contorno dos cantos"
                value={config.eyeFrameColor}
                onChange={(hex) => update({ eyeFrameColor: hex })}
              />
              <ColorField
                id="eye-pupil-color"
                label="Centro dos cantos"
                value={config.eyePupilColor}
                onChange={(hex) => update({ eyePupilColor: hex })}
              />
            </div>
          )}
        </div>
      </section>

      {/* Formas e geometria */}
      <section id="sec-formas" aria-labelledby="heading-formas" className="py-6 space-y-5">
        <div>
          <h2 id="heading-formas" className="text-base font-semibold text-slate-900">
            4. Formas dos Módulos e Cantos
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Combine geometrias dos pontos internos e dos marcadores de posição.
          </p>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">
            Estilo dos módulos de dados
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {DOT_STYLES.map((style) => {
              const active = config.dotStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ dotStyle: style.id })}
                  className={`flex min-h-[42px] items-center justify-center rounded-lg border px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Contorno dos cantos
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {EYE_FRAME_STYLES.map((ef) => {
                const active = config.eyeFrameStyle === ef.id;
                return (
                  <button
                    key={ef.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ eyeFrameStyle: ef.id })}
                    className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {ef.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Centro dos cantos
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {EYE_PUPIL_STYLES.map((ep) => {
                const active = config.eyePupilStyle === ep.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ eyePupilStyle: ep.id })}
                    className={`min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {ep.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Logotipo e Moldura */}
      <section id="sec-logotipo" aria-labelledby="heading-logo" className="pt-6 space-y-5">
        <div>
          <h2 id="heading-logo" className="text-base font-semibold text-slate-900">
            5. Logotipo Central e Legenda
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Incorpore sua marca no centro do QR Code ou adicione uma barra de chamada.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            onChange={handleLogoUpload}
            className="hidden"
            id="logo-file-input"
          />

          {!config.logoDataUrl ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-4 py-3 text-xs font-medium text-slate-700 transition-colors hover:border-blue-500 hover:bg-blue-50/30 hover:text-blue-700"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Enviar logotipo (PNG, JPG, SVG ou WebP)</span>
            </button>
          ) : (
            <div className="space-y-4 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={config.logoDataUrl}
                    alt="Prévia do logotipo enviado"
                    className="h-10 w-10 rounded-md border border-slate-200 bg-white object-contain p-0.5"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {config.logoName || 'Logotipo'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Área central limpa automaticamente
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (fileInputRef.current) fileInputRef.current.value = '';
                    update({ logoDataUrl: null, logoName: null });
                  }}
                  aria-label="Remover logotipo"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remover</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="logo-size" className="text-xs font-medium text-slate-700">
                      Tamanho do logo
                    </label>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {config.logoSizePct}%
                    </span>
                  </div>
                  <input
                    id="logo-size"
                    type="range"
                    min={15}
                    max={34}
                    step={1}
                    value={config.logoSizePct}
                    onChange={(e) => update({ logoSizePct: Number(e.target.value) })}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="logo-pad" className="text-xs font-medium text-slate-700">
                      Respiro ao redor
                    </label>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {config.logoPadding}
                    </span>
                  </div>
                  <input
                    id="logo-pad"
                    type="range"
                    min={0}
                    max={2}
                    step={0.5}
                    value={config.logoPadding}
                    onChange={(e) => update({ logoPadding: Number(e.target.value) })}
                    className="studio-slider w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {logoError && (
            <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
              {logoError}
            </p>
          )}
        </div>

        {/* Barra de legenda inferior */}
        <div className="space-y-3 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={config.frameEnabled}
              onChange={(e) => update({ frameEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Adicionar faixa de legenda abaixo do QR Code</span>
          </label>

          {config.frameEnabled && (
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <div>
                <label htmlFor="frame-text" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Texto da legenda
                </label>
                <input
                  id="frame-text"
                  type="text"
                  maxLength={32}
                  value={config.frameText}
                  onChange={(e) => update({ frameText: e.target.value })}
                  placeholder="ESCANEIE AQUI"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ColorField
                  id="frame-bg"
                  label="Fundo da faixa"
                  value={config.frameBgColor}
                  onChange={(hex) => update({ frameBgColor: hex })}
                />
                <ColorField
                  id="frame-fg"
                  label="Cor do texto"
                  value={config.frameTextColor}
                  onChange={(hex) => update({ frameTextColor: hex })}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
