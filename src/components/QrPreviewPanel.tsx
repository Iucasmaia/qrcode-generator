import { useEffect, useState } from 'react';
import {
  Download,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  Info,
  QrCode,
} from 'lucide-react';
import type { QrStyleConfig } from '../types/qr';
import type { ContrastEvaluation } from '../utils/qrColor';
import type { GeneratedQrOutput } from '../utils/qrRenderer';
import { renderSvgToPngBlob } from '../utils/qrRenderer';

interface QrPreviewPanelProps {
  output: GeneratedQrOutput | null;
  payload: string;
  isValid: boolean;
  errorMessage?: string;
  suggestedFilename: string;
  config: QrStyleConfig;
  contrast: ContrastEvaluation;
  onUpgradeErrorCorrection?: () => void;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function QrPreviewPanel({
  output,
  payload,
  isValid,
  errorMessage,
  suggestedFilename,
  config,
  contrast,
  onUpgradeErrorCorrection,
}: QrPreviewPanelProps) {
  const [svgPreviewUrl, setSvgPreviewUrl] = useState<string | null>(null);
  const [exportingPng, setExportingPng] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    if (!output) {
      setSvgPreviewUrl(null);
      return;
    }
    const blob = new Blob([output.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    setSvgPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [output]);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleDownloadSvg = () => {
    if (!output) return;
    setExportError(null);
    const blob = new Blob([output.svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerBlobDownload(blob, `${suggestedFilename}.svg`);
    showTempFeedback('SVG baixado');
  };

  const handleDownloadPng = async () => {
    if (!output) return;
    setExportingPng(true);
    setExportError(null);
    try {
      const pngBlob = await renderSvgToPngBlob(
        output.svg,
        output.metrics.outputWidthPx,
        output.metrics.outputHeightPx
      );
      triggerBlobDownload(pngBlob, `${suggestedFilename}.png`);
      showTempFeedback(`PNG (${output.metrics.outputWidthPx}px) baixado`);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Erro ao exportar imagem PNG.'
      );
    } finally {
      setExportingPng(false);
    }
  };

  const handleCopySvg = async () => {
    if (!output) return;
    setExportError(null);
    try {
      await navigator.clipboard.writeText(output.svg);
      showTempFeedback('Código SVG copiado');
    } catch {
      setExportError('Não foi possível acessar a área de transferência.');
    }
  };

  const handleCopyPng = async () => {
    if (!output) return;
    setExportingPng(true);
    setExportError(null);
    try {
      const pngBlob = await renderSvgToPngBlob(
        output.svg,
        output.metrics.outputWidthPx,
        output.metrics.outputHeightPx
      );
      if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
        throw new Error('Cópia de imagem não suportada neste navegador.');
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      showTempFeedback('Imagem PNG copiada');
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : 'Não foi possível copiar a imagem PNG.'
      );
    } finally {
      setExportingPng(false);
    }
  };

  const needsHighCorrectionHint =
    Boolean(config.logoDataUrl) &&
    (config.errorCorrection === 'L' || config.errorCorrection === 'M');

  return (
    <aside aria-label="Pré-visualização e exportação do QR Code">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Pré-visualização ao vivo
          </h2>
          {output && (
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              {output.metrics.outputWidthPx} × {output.metrics.outputHeightPx} px
            </span>
          )}
        </div>

        {/* Palco de visualização */}
        <div
          data-testid="qr-preview-stage"
          className="studio-dot-grid flex min-h-[240px] sm:min-h-[300px] items-center justify-center rounded-xl border border-slate-200/80 p-5 sm:p-6"
        >
          {isValid && output && svgPreviewUrl ? (
            <div
              className={`inline-flex items-center justify-center rounded-lg shadow-sm ring-1 ring-slate-900/5 ${
                config.transparentBg ? 'transparency-checker' : ''
              }`}
            >
              <img
                src={svgPreviewUrl}
                alt="Pré-visualização do QR Code gerado"
                data-testid="qr-preview-image"
                className="block h-auto w-full max-w-[260px] rounded-lg object-contain"
              />
            </div>
          ) : (
            <div className="max-w-xs text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
                <QrCode className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                Aguardando conteúdo válido
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {errorMessage || 'Preencha os campos ao lado para gerar seu QR Code.'}
              </p>
            </div>
          )}
        </div>

        {/* Metadados técnicos limpos sem pills */}
        {output && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums">
              <span>Versão {output.metrics.version}</span>
              <span aria-hidden="true">·</span>
              <span>
                {output.metrics.moduleCount}×{output.metrics.moduleCount} módulos
              </span>
              <span aria-hidden="true">·</span>
              <span>Margem {config.quietZone}</span>
            </div>
            <span className="font-mono">Erro {config.errorCorrection}</span>
          </div>
        )}

        {/* Verificador de contraste / legibilidade */}
        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="flex items-start gap-2 text-xs">
            {contrast.status === 'baixo' ? (
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                aria-hidden="true"
              />
            ) : contrast.status === 'transparente' ? (
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            )}
            <span
              className={
                contrast.status === 'baixo'
                  ? 'font-medium text-amber-800'
                  : 'text-slate-600'
              }
            >
              {contrast.label}
            </span>
          </div>

          {needsHighCorrectionHint && onUpgradeErrorCorrection && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-900">
              <span>Com logotipo central, recomenda-se correção H (30%).</span>
              <button
                type="button"
                onClick={onUpgradeErrorCorrection}
                className="shrink-0 font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900"
              >
                Aplicar H
              </button>
            </div>
          )}
        </div>

        {/* Botões de Download PNG e SVG */}
        <div className="mt-5 space-y-2.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={!output || exportingPng}
              onClick={handleDownloadPng}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {exportingPng ? 'Gerando PNG...' : 'Baixar PNG'}
              </span>
            </button>

            <button
              type="button"
              disabled={!output}
              onClick={handleDownloadSvg}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Baixar SVG</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!output || exportingPng}
              onClick={handleCopyPng}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="whitespace-nowrap">Copiar PNG</span>
            </button>
            <button
              type="button"
              disabled={!output}
              onClick={handleCopySvg}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="whitespace-nowrap">Copiar SVG</span>
            </button>
          </div>
        </div>

        {/* Feedback de ação */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        {exportError && (
          <p role="alert" className="mt-3 text-center text-xs font-medium text-rose-700">
            {exportError}
          </p>
        )}

        {/* Payload codificado */}
        {isValid && payload && (
          <div className="mt-5 border-t border-slate-100 pt-3.5">
            <span className="block text-[11px] font-medium text-slate-500 mb-1">
              Dados codificados
            </span>
            <p
              title={payload}
              className="truncate rounded-md bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-600"
            >
              {payload}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
