export type QrContentType = 'url' | 'text' | 'wifi' | 'vcard' | 'whatsapp' | 'email' | 'phone';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type DotStyle = 'square' | 'rounded' | 'dots' | 'diamond' | 'connected';

export type EyeFrameStyle = 'square' | 'rounded' | 'circle' | 'leaf';

export type EyePupilStyle = 'square' | 'rounded' | 'circle';

export type GradientType = 'none' | 'linear-h' | 'linear-v' | 'linear-diag' | 'radial';

export interface WifiPayloadInput {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface VCardPayloadInput {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  role: string;
  website: string;
}

export interface WhatsappPayloadInput {
  phone: string;
  message: string;
}

export interface EmailPayloadInput {
  to: string;
  subject: string;
  body: string;
}

export interface QrPayloadState {
  type: QrContentType;
  url: string;
  text: string;
  wifi: WifiPayloadInput;
  vcard: VCardPayloadInput;
  whatsapp: WhatsappPayloadInput;
  email: EmailPayloadInput;
  phone: string;
}

export interface QrStyleConfig {
  size: number; // px de saída (128 a 2048)
  quietZone: number; // margem em módulos (0 a 8)
  errorCorrection: ErrorCorrectionLevel;
  fgColor: string;
  fgGradientType: GradientType;
  fgGradientColor: string;
  bgColor: string;
  transparentBg: boolean;
  customEyeColors: boolean;
  eyeFrameColor: string;
  eyePupilColor: string;
  dotStyle: DotStyle;
  eyeFrameStyle: EyeFrameStyle;
  eyePupilStyle: EyePupilStyle;
  logoDataUrl: string | null;
  logoName: string | null;
  logoSizePct: number; // 15 a 34
  logoPadding: number; // 0 a 2 módulos extras
  frameEnabled: boolean;
  frameText: string;
  frameBgColor: string;
  frameTextColor: string;
}

export interface QrPreset {
  id: string;
  name: string;
  style: Partial<QrStyleConfig>;
}

export const DEFAULT_PAYLOAD_STATE: QrPayloadState = {
  type: 'url',
  url: 'https://exemplo.com.br',
  text: 'Olá! Este é um QR Code personalizado gerado no QR Studio.',
  wifi: {
    ssid: 'MinhaRede_5G',
    password: '',
    encryption: 'WPA',
    hidden: false,
  },
  vcard: {
    firstName: 'Ana',
    lastName: 'Oliveira',
    phone: '+55 11 99999-0000',
    email: 'ana@empresa.com.br',
    company: 'Estúdio Paulista',
    role: 'Diretora de Design',
    website: 'https://estudiopaulista.com.br',
  },
  whatsapp: {
    phone: '5511999990000',
    message: 'Olá! Gostaria de mais informações.',
  },
  email: {
    to: 'contato@empresa.com.br',
    subject: 'Contato via QR Code',
    body: 'Olá, gostaria de conversar sobre um projeto.',
  },
  phone: '+55 11 99999-0000',
};

export const DEFAULT_STYLE_CONFIG: QrStyleConfig = {
  size: 512,
  quietZone: 4,
  errorCorrection: 'M',
  fgColor: '#0F172A',
  fgGradientType: 'none',
  fgGradientColor: '#1D4ED8',
  bgColor: '#FFFFFF',
  transparentBg: false,
  customEyeColors: false,
  eyeFrameColor: '#1D4ED8',
  eyePupilColor: '#0F172A',
  dotStyle: 'square',
  eyeFrameStyle: 'square',
  eyePupilStyle: 'square',
  logoDataUrl: null,
  logoName: null,
  logoSizePct: 22,
  logoPadding: 1,
  frameEnabled: false,
  frameText: 'ESCANEIE AQUI',
  frameBgColor: '#0F172A',
  frameTextColor: '#FFFFFF',
};

export const QR_PRESETS: QrPreset[] = [
  {
    id: 'classic',
    name: 'Clássico',
    style: {
      fgColor: '#0F172A',
      fgGradientType: 'none',
      bgColor: '#FFFFFF',
      transparentBg: false,
      customEyeColors: false,
      dotStyle: 'square',
      eyeFrameStyle: 'square',
      eyePupilStyle: 'square',
    },
  },
  {
    id: 'modern-rounded',
    name: 'Suave',
    style: {
      fgColor: '#1E293B',
      fgGradientType: 'none',
      bgColor: '#FFFFFF',
      transparentBg: false,
      customEyeColors: true,
      eyeFrameColor: '#1D4ED8',
      eyePupilColor: '#1E293B',
      dotStyle: 'rounded',
      eyeFrameStyle: 'rounded',
      eyePupilStyle: 'rounded',
    },
  },
  {
    id: 'ocean-gradient',
    name: 'Oceano',
    style: {
      fgColor: '#0F172A',
      fgGradientType: 'linear-diag',
      fgGradientColor: '#0284C7',
      bgColor: '#F8FAFC',
      transparentBg: false,
      customEyeColors: false,
      dotStyle: 'connected',
      eyeFrameStyle: 'leaf',
      eyePupilStyle: 'circle',
    },
  },
  {
    id: 'dots-minimal',
    name: 'Pontos',
    style: {
      fgColor: '#111827',
      fgGradientType: 'none',
      bgColor: '#FFFFFF',
      transparentBg: false,
      customEyeColors: true,
      eyeFrameColor: '#059669',
      eyePupilColor: '#111827',
      dotStyle: 'dots',
      eyeFrameStyle: 'circle',
      eyePupilStyle: 'circle',
    },
  },
  {
    id: 'dark-invert',
    name: 'Noturno',
    style: {
      fgColor: '#F8FAFC',
      fgGradientType: 'none',
      bgColor: '#0F172A',
      transparentBg: false,
      customEyeColors: true,
      eyeFrameColor: '#38BDF8',
      eyePupilColor: '#F8FAFC',
      dotStyle: 'rounded',
      eyeFrameStyle: 'rounded',
      eyePupilStyle: 'rounded',
    },
  },
];
