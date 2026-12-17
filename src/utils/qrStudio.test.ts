import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PAYLOAD_STATE, DEFAULT_STYLE_CONFIG } from '../types/qr';
import { buildQrPayload } from './qrPayload';
import { evaluateContrast, getContrastRatio, normalizeHex } from './qrColor';
import { generateQrSvg } from './qrRenderer';

test('buildQrPayload normalizes URLs without protocol and rejects empty input', () => {
  const valid = buildQrPayload({
    ...DEFAULT_PAYLOAD_STATE,
    type: 'url',
    url: 'meusite.com.br/loja',
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.payload, 'https://meusite.com.br/loja');

  const empty = buildQrPayload({
    ...DEFAULT_PAYLOAD_STATE,
    type: 'url',
    url: '   ',
  });
  assert.equal(empty.isValid, false);
  assert.ok(empty.errorMessage);
});

test('buildQrPayload formats Wi-Fi and escapes special characters', () => {
  const res = buildQrPayload({
    ...DEFAULT_PAYLOAD_STATE,
    type: 'wifi',
    wifi: {
      ssid: 'Rede;Casa:5G',
      password: 'senha\\123',
      encryption: 'WPA',
      hidden: true,
    },
  });
  assert.equal(res.isValid, true);
  assert.equal(res.payload, 'WIFI:T:WPA;S:Rede\\;Casa\\:5G;P:senha\\\\123;H:true;;');
});

test('buildQrPayload creates valid vCard and WhatsApp payloads', () => {
  const vcard = buildQrPayload({
    ...DEFAULT_PAYLOAD_STATE,
    type: 'vcard',
  });
  assert.equal(vcard.isValid, true);
  assert.match(vcard.payload, /^BEGIN:VCARD/);
  assert.match(vcard.payload, /FN:Ana Oliveira/);
  assert.match(vcard.payload, /END:VCARD$/);

  const wa = buildQrPayload({
    ...DEFAULT_PAYLOAD_STATE,
    type: 'whatsapp',
    whatsapp: { phone: '+55 (11) 98765-4321', message: 'Oi!' },
  });
  assert.equal(wa.isValid, true);
  assert.equal(wa.payload, 'https://wa.me/5511987654321?text=Oi!');
});

test('qrColor normalizes hex codes and evaluates WCAG contrast accurately', () => {
  assert.equal(normalizeHex('#0f0'), '#00FF00');
  assert.equal(normalizeHex('1d4ed8'), '#1D4ED8');
  assert.equal(normalizeHex('invalid'), null);

  const bwRatio = getContrastRatio('#000000', '#FFFFFF');
  assert.ok(bwRatio > 20.9);

  const low = evaluateContrast('#CBD5E1', '#FFFFFF', false);
  assert.equal(low.status, 'baixo');

  const transparent = evaluateContrast('#000000', '#FFFFFF', true);
  assert.equal(transparent.status, 'transparente');
});

test('generateQrSvg produces valid SVG with requested dimensions, margin, gradient, and frame', () => {
  const out = generateQrSvg('https://exemplo.com.br', {
    ...DEFAULT_STYLE_CONFIG,
    size: 1024,
    quietZone: 2,
    dotStyle: 'dots',
    eyeFrameStyle: 'leaf',
    eyePupilStyle: 'circle',
    fgGradientType: 'linear-diag',
    fgColor: '#0F172A',
    fgGradientColor: '#0284C7',
    frameEnabled: true,
    frameText: 'ESCANEIE',
  });

  assert.equal(out.metrics.outputWidthPx, 1024);
  assert.ok(out.metrics.outputHeightPx > 1024);
  assert.equal(out.metrics.totalModulesWithMargin, out.metrics.moduleCount + 4);
  assert.match(out.svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1024"/);
  assert.match(out.svg, /<linearGradient id="qr-fg-grad"/);
  assert.match(out.svg, /ESCANEIE<\/text>/);
});

test('generateQrSvg omits background rect when transparentBg is true and embeds logo clipPath', () => {
  const out = generateQrSvg('https://exemplo.com.br', {
    ...DEFAULT_STYLE_CONFIG,
    size: 512,
    transparentBg: true,
    logoDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    logoName: 'logo.png',
  });

  assert.equal(out.metrics.outputWidthPx, 512);
  assert.equal(out.metrics.outputHeightPx, 512);
  assert.doesNotMatch(out.svg, /fill="#FFFFFF"/);
  assert.match(out.svg, /clipPath id="qr-logo-clip"/);
  assert.match(out.svg, /<image href="data:image\/png;base64,iVBORw0KGgo="/);
});
