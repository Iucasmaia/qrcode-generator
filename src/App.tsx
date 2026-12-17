import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_PAYLOAD_STATE,
  DEFAULT_STYLE_CONFIG,
  type QrPayloadState,
  type QrStyleConfig,
} from './types/qr';
import { buildQrPayload } from './utils/qrPayload';
import { evaluateContrast } from './utils/qrColor';
import { generateQrSvg } from './utils/qrRenderer';
import { ContentEditor } from './components/ContentEditor';
import { StyleCustomizer } from './components/StyleCustomizer';
import { QrPreviewPanel } from './components/QrPreviewPanel';

export default function App() {
  const [payloadState, setPayloadState] =
    useState<QrPayloadState>(DEFAULT_PAYLOAD_STATE);
  const [styleConfig, setStyleConfig] =
    useState<QrStyleConfig>(DEFAULT_STYLE_CONFIG);

  const payloadResult = useMemo(() => buildQrPayload(payloadState), [payloadState]);

  const contrast = useMemo(
    () =>
      evaluateContrast(
        styleConfig.fgColor,
        styleConfig.bgColor,
        styleConfig.transparentBg
      ),
    [styleConfig.fgColor, styleConfig.bgColor, styleConfig.transparentBg]
  );

  const qrOutput = useMemo(() => {
    if (!payloadResult.isValid) return null;
    try {
      return generateQrSvg(payloadResult.payload, styleConfig);
    } catch {
      return null;
    }
  }, [payloadResult, styleConfig]);

  const handleReset = () => {
    setPayloadState(DEFAULT_PAYLOAD_STATE);
    setStyleConfig(DEFAULT_STYLE_CONFIG);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col">
      {/* Top Bar seguindo o contrato de 3 zonas */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#sec-conteudo"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            QR Studio
          </a>

          <nav
            aria-label="Seções de personalização"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#sec-conteudo"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Conteúdo
            </a>
            <a
              href="#sec-tamanho"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Tamanho
            </a>
            <a
              href="#sec-cores"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Cores
            </a>
            <a
              href="#sec-formas"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Formas
            </a>
            <a
              href="#sec-logotipo"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Logotipo
            </a>
          </nav>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar padrão</span>
          </button>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 max-w-2xl">
          <h1
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            Gerador de QR Code Personalizável
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Configure conteúdo, resolução em pixels, margem, cores, gradientes, formas e
            logotipo em uma única página com exportação vetorial em SVG e imagem PNG.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Painel de configuração */}
          <div className="order-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 lg:order-1 lg:col-span-7">
            <ContentEditor
              value={payloadState}
              onChange={setPayloadState}
              validationError={payloadResult.errorMessage}
            />
            <div className="border-t border-slate-200">
              <StyleCustomizer config={styleConfig} onChange={setStyleConfig} />
            </div>
          </div>

          {/* Estúdio de pré-visualização e exportação */}
          <div className="order-1 lg:order-2 lg:col-span-5 lg:sticky lg:top-6">
            <QrPreviewPanel
              output={qrOutput}
              payload={payloadResult.payload}
              isValid={payloadResult.isValid}
              errorMessage={payloadResult.errorMessage}
              suggestedFilename={payloadResult.suggestedFilename}
              config={styleConfig}
              contrast={contrast}
              onUpgradeErrorCorrection={() =>
                setStyleConfig((prev) => ({ ...prev, errorCorrection: 'H' }))
              }
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>QR Studio — Processamento 100% local no navegador</span>
          <span>Exportação em PNG de alta resolução e SVG vetorial</span>
        </div>
      </footer>
    </div>
  );
}
