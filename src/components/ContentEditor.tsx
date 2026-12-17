import {
  Globe,
  Type,
  Wifi,
  Contact,
  MessageCircle,
  Mail,
  Phone,
} from 'lucide-react';
import type { QrContentType, QrPayloadState } from '../types/qr';

interface ContentEditorProps {
  value: QrPayloadState;
  onChange: (next: QrPayloadState) => void;
  validationError?: string;
}

const CONTENT_TABS: Array<{
  id: QrContentType;
  label: string;
  icon: typeof Globe;
}> = [
  { id: 'url', label: 'URL', icon: Globe },
  { id: 'text', label: 'Texto', icon: Type },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'vcard', label: 'Contato', icon: Contact },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'email', label: 'E-mail', icon: Mail },
  { id: 'phone', label: 'Telefone', icon: Phone },
];

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15';

const labelClass = 'block text-xs font-medium text-slate-700 mb-1.5';

export function ContentEditor({
  value,
  onChange,
  validationError,
}: ContentEditorProps) {
  const setType = (type: QrContentType) => {
    onChange({ ...value, type });
  };

  return (
    <section id="sec-conteudo" aria-labelledby="heading-conteudo" className="pb-6">
      <div className="mb-4">
        <h2
          id="heading-conteudo"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          1. Conteúdo do QR Code
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Escolha o tipo de informação e preencha os dados para codificação imediata.
        </p>
      </div>

      {/* Seletor de tipos */}
      <div
        role="tablist"
        aria-label="Tipo de conteúdo do QR Code"
        className="mb-5 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5"
      >
        {CONTENT_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = value.type === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setType(tab.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80'
                  : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Campos do tipo ativo */}
      {value.type === 'url' && (
        <div>
          <label htmlFor="qr-url-input" className={labelClass}>
            Endereço do site (URL)
          </label>
          <input
            id="qr-url-input"
            type="url"
            value={value.url}
            onChange={(e) => onChange({ ...value, url: e.target.value })}
            placeholder="https://seusite.com.br"
            className={`${inputClass} font-mono text-[13px]`}
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Se omitido, adicionamos https:// automaticamente ao gerar o código.
          </p>
        </div>
      )}

      {value.type === 'text' && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="qr-text-input" className="text-xs font-medium text-slate-700">
              Texto livre
            </label>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {value.text.length} caracteres
            </span>
          </div>
          <textarea
            id="qr-text-input"
            rows={4}
            value={value.text}
            onChange={(e) => onChange({ ...value, text: e.target.value })}
            placeholder="Digite qualquer mensagem, código ou nota..."
            className={inputClass}
          />
        </div>
      )}

      {value.type === 'wifi' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="wifi-ssid" className={labelClass}>
              Nome da rede (SSID)
            </label>
            <input
              id="wifi-ssid"
              type="text"
              value={value.wifi.ssid}
              onChange={(e) =>
                onChange({ ...value, wifi: { ...value.wifi, ssid: e.target.value } })
              }
              placeholder="Ex: Escritorio_5G"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="wifi-enc" className={labelClass}>
              Criptografia
            </label>
            <select
              id="wifi-enc"
              value={value.wifi.encryption}
              onChange={(e) =>
                onChange({
                  ...value,
                  wifi: {
                    ...value.wifi,
                    encryption: e.target.value as 'WPA' | 'WEP' | 'nopass',
                  },
                })
              }
              className={inputClass}
            >
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">Sem senha (Aberta)</option>
            </select>
          </div>

          <div>
            <label htmlFor="wifi-pass" className={labelClass}>
              Senha da rede
            </label>
            <input
              id="wifi-pass"
              type="text"
              disabled={value.wifi.encryption === 'nopass'}
              value={value.wifi.password}
              onChange={(e) =>
                onChange({
                  ...value,
                  wifi: { ...value.wifi, password: e.target.value },
                })
              }
              placeholder={
                value.wifi.encryption === 'nopass' ? 'Rede aberta' : 'Digite a senha'
              }
              className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-400`}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={value.wifi.hidden}
                onChange={(e) =>
                  onChange({
                    ...value,
                    wifi: { ...value.wifi, hidden: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Rede oculta (SSID não visível)</span>
            </label>
          </div>
        </div>
      )}

      {value.type === 'vcard' && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="vcard-first" className={labelClass}>
              Nome
            </label>
            <input
              id="vcard-first"
              type="text"
              value={value.vcard.firstName}
              onChange={(e) =>
                onChange({
                  ...value,
                  vcard: { ...value.vcard, firstName: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="vcard-last" className={labelClass}>
              Sobrenome
            </label>
            <input
              id="vcard-last"
              type="text"
              value={value.vcard.lastName}
              onChange={(e) =>
                onChange({
                  ...value,
                  vcard: { ...value.vcard, lastName: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="vcard-phone" className={labelClass}>
              Telefone / Celular
            </label>
            <input
              id="vcard-phone"
              type="tel"
              value={value.vcard.phone}
              onChange={(e) =>
                onChange({
                  ...value,
                  vcard: { ...value.vcard, phone: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="vcard-email" className={labelClass}>
              E-mail
            </label>
            <input
              id="vcard-email"
              type="email"
              value={value.vcard.email}
              onChange={(e) =>
                onChange({
                  ...value,
                  vcard: { ...value.vcard, email: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="vcard-company" className={labelClass}>
              Empresa
            </label>
            <input
              id="vcard-company"
              type="text"
              value={value.vcard.company}
              onChange={(e) =>
                onChange({
                  ...value,
                  vcard: { ...value.vcard, company: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="vcard-role" className={labelClass}>
              Cargo
            </label>
            <input
              id="vcard-role"
              type="text"
              value={value.vcard.role}
              onChange={(e) =>
                onChange({
                  ...value,
                  vcard: { ...value.vcard, role: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="vcard-site" className={labelClass}>
              Site
            </label>
            <input
              id="vcard-site"
              type="url"
              value={value.vcard.website}
              onChange={(e) =>
                onChange({
                  ...value,
                  vcard: { ...value.vcard, website: e.target.value },
                })
              }
              className={`${inputClass} font-mono text-[13px]`}
            />
          </div>
        </div>
      )}

      {value.type === 'whatsapp' && (
        <div className="space-y-3.5">
          <div>
            <label htmlFor="wa-phone" className={labelClass}>
              Número com DDI + DDD (somente dígitos)
            </label>
            <input
              id="wa-phone"
              type="tel"
              value={value.whatsapp.phone}
              onChange={(e) =>
                onChange({
                  ...value,
                  whatsapp: { ...value.whatsapp, phone: e.target.value },
                })
              }
              placeholder="5511999990000"
              className={`${inputClass} font-mono text-[13px]`}
            />
          </div>
          <div>
            <label htmlFor="wa-msg" className={labelClass}>
              Mensagem automática (opcional)
            </label>
            <textarea
              id="wa-msg"
              rows={3}
              value={value.whatsapp.message}
              onChange={(e) =>
                onChange({
                  ...value,
                  whatsapp: { ...value.whatsapp, message: e.target.value },
                })
              }
              placeholder="Olá! Vim pelo QR Code..."
              className={inputClass}
            />
          </div>
        </div>
      )}

      {value.type === 'email' && (
        <div className="space-y-3.5">
          <div>
            <label htmlFor="email-to" className={labelClass}>
              Destinatário
            </label>
            <input
              id="email-to"
              type="email"
              value={value.email.to}
              onChange={(e) =>
                onChange({ ...value, email: { ...value.email, to: e.target.value } })
              }
              placeholder="contato@empresa.com.br"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="email-subject" className={labelClass}>
              Assunto
            </label>
            <input
              id="email-subject"
              type="text"
              value={value.email.subject}
              onChange={(e) =>
                onChange({
                  ...value,
                  email: { ...value.email, subject: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="email-body" className={labelClass}>
              Mensagem
            </label>
            <textarea
              id="email-body"
              rows={3}
              value={value.email.body}
              onChange={(e) =>
                onChange({ ...value, email: { ...value.email, body: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>
      )}

      {value.type === 'phone' && (
        <div>
          <label htmlFor="qr-phone-input" className={labelClass}>
            Número de telefone
          </label>
          <input
            id="qr-phone-input"
            type="tel"
            value={value.phone}
            onChange={(e) => onChange({ ...value, phone: e.target.value })}
            placeholder="+55 11 99999-0000"
            className={`${inputClass} font-mono text-[13px]`}
          />
        </div>
      )}

      {validationError && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-amber-200"
        >
          {validationError}
        </p>
      )}
    </section>
  );
}
