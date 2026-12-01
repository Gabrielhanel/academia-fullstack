// Contraste WCAG 2.x (razão de luminância relativa) para pares de cores comuns em apps. Uso: node contraste.mjs
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pares = [
  ['#000000', '#FFFFFF', 'preto sobre branco'],
  ['#6750A4', '#FFFFFF', 'roxo primário do tema baseline do Material 3 sobre branco'],
  ['#FFFFFF', '#6750A4', 'texto branco sobre botão roxo (Material 3 baseline)'],
  ['#777777', '#FFFFFF', 'cinza #777 sobre branco (texto secundário comum)'],
  ['#767676', '#FFFFFF', 'cinza #767676 sobre branco (limite clássico de 4,5:1)'],
  ['#999999', '#FFFFFF', 'cinza #999 sobre branco'],
  ['#007AFF', '#FFFFFF', 'azul de sistema do iOS (#007AFF) sobre branco'],
  ['#FF3B30', '#FFFFFF', 'vermelho de sistema do iOS (#FF3B30) sobre branco']
];
for (const [a, b, d] of pares) { const r = razao(a, b); console.log(r.toFixed(2).padStart(6) + ':1  texto normal ' + (r >= 4.5 ? 'AA ok' : 'FALHA') + ' · texto grande ' + (r >= 3 ? 'AA ok' : 'FALHA') + ' · ' + d); }
