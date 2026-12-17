import type { QrPayloadState } from '../types/qr';

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export interface PayloadBuildResult {
  payload: string;
  isValid: boolean;
  errorMessage?: string;
  suggestedFilename: string;
}

function slugifyFilename(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return cleaned || 'qrcode';
}

export function buildQrPayload(state: QrPayloadState): PayloadBuildResult {
  switch (state.type) {
    case 'url': {
      const trimmed = state.url.trim();
      if (!trimmed) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Informe uma URL ou endereço web para gerar o QR Code.',
          suggestedFilename: 'qrcode-url',
        };
      }
      const normalized = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      return {
        payload: normalized,
        isValid: true,
        suggestedFilename: `qrcode-${slugifyFilename(trimmed)}`,
      };
    }

    case 'text': {
      const trimmed = state.text.trim();
      if (!trimmed) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Digite algum texto para gerar o QR Code.',
          suggestedFilename: 'qrcode-texto',
        };
      }
      return {
        payload: state.text,
        isValid: true,
        suggestedFilename: `qrcode-${slugifyFilename(trimmed)}`,
      };
    }

    case 'wifi': {
      const ssid = state.wifi.ssid.trim();
      if (!ssid) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Informe o nome da rede Wi-Fi (SSID).',
          suggestedFilename: 'qrcode-wifi',
        };
      }
      if (state.wifi.encryption !== 'nopass' && !state.wifi.password) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Informe a senha da rede ou selecione "Sem senha".',
          suggestedFilename: `qrcode-wifi-${slugifyFilename(ssid)}`,
        };
      }
      const enc = state.wifi.encryption;
      const passPart = enc === 'nopass' ? '' : escapeWifiField(state.wifi.password);
      const hiddenPart = state.wifi.hidden ? 'true' : 'false';
      const payload = `WIFI:T:${enc};S:${escapeWifiField(ssid)};P:${passPart};H:${hiddenPart};;`;
      return {
        payload,
        isValid: true,
        suggestedFilename: `qrcode-wifi-${slugifyFilename(ssid)}`,
      };
    }

    case 'vcard': {
      const { firstName, lastName, phone, email, company, role, website } = state.vcard;
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      if (!fullName && !company.trim()) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Informe pelo menos um nome ou empresa para o cartão de contato.',
          suggestedFilename: 'qrcode-contato',
        };
      }
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${lastName.trim()};${firstName.trim()};;;`,
        `FN:${fullName || company.trim()}`,
      ];
      if (company.trim()) lines.push(`ORG:${company.trim()}`);
      if (role.trim()) lines.push(`TITLE:${role.trim()}`);
      if (phone.trim()) lines.push(`TEL;TYPE=CELL:${phone.trim()}`);
      if (email.trim()) lines.push(`EMAIL:${email.trim()}`);
      if (website.trim()) lines.push(`URL:${website.trim()}`);
      lines.push('END:VCARD');

      return {
        payload: lines.join('\n'),
        isValid: true,
        suggestedFilename: `qrcode-vcard-${slugifyFilename(fullName || company)}`,
      };
    }

    case 'whatsapp': {
      const digits = state.whatsapp.phone.replace(/\D/g, '');
      if (digits.length < 8) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Informe um número de WhatsApp válido com DDI e DDD (ex: 5511999990000).',
          suggestedFilename: 'qrcode-whatsapp',
        };
      }
      const msg = state.whatsapp.message.trim();
      const url = msg
        ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/${digits}`;
      return {
        payload: url,
        isValid: true,
        suggestedFilename: `qrcode-whatsapp-${digits.slice(-4)}`,
      };
    }

    case 'email': {
      const to = state.email.to.trim();
      if (!to || !to.includes('@')) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Informe um endereço de e-mail válido.',
          suggestedFilename: 'qrcode-email',
        };
      }
      const params = new URLSearchParams();
      if (state.email.subject.trim()) params.set('subject', state.email.subject.trim());
      if (state.email.body.trim()) params.set('body', state.email.body.trim());
      const query = params.toString();
      return {
        payload: query ? `mailto:${to}?${query}` : `mailto:${to}`,
        isValid: true,
        suggestedFilename: `qrcode-email-${slugifyFilename(to.split('@')[0])}`,
      };
    }

    case 'phone': {
      const cleaned = state.phone.trim();
      const digits = cleaned.replace(/[^\d+]/g, '');
      if (digits.replace(/\+/g, '').length < 5) {
        return {
          payload: '',
          isValid: false,
          errorMessage: 'Informe um número de telefone válido.',
          suggestedFilename: 'qrcode-telefone',
        };
      }
      return {
        payload: `tel:${digits}`,
        isValid: true,
        suggestedFilename: `qrcode-tel-${digits.replace(/\+/g, '').slice(-4)}`,
      };
    }
  }
}
