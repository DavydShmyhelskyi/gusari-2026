// Доступ до вмісту, зібраного на Етапі 1: manifest.json + assets/ + notes/.
// Vite обробляє ці файли під час збірки (оптимізує, проставляє правильні шляхи).

import manifestData from '../../manifest.json';

// Усі медіа (gif/png/jpg/mp4) як URL-и. Ключі: '../../assets/...'
const assetMods = import.meta.glob('../../assets/**/*', { eager: true, query: '?url', import: 'default' });
// Конспекти (HTML) як сирий текст. Ключі: '../../notes/...'
const noteMods = import.meta.glob('../../notes/**/*.html', { eager: true, query: '?raw', import: 'default' });
// Прапори (SVG) як URL-и. Ключі: '../flags/it.svg'
const flagMods = import.meta.glob('../flags/*.svg', { eager: true, query: '?url', import: 'default' });

export const manifest = manifestData;

// Шлях із manifest ("assets/...") → реальний URL для <img>/<video>.
// data:-URL (завантажене наставником) повертаємо як є.
export function assetUrl(p) {
  if (!p) return null;
  if (p.startsWith('data:') || p.startsWith('http') || p.startsWith('blob:')) return p;
  return assetMods['../../' + p] ?? p;
}

// Конспект ("notes/dayN.html") → HTML-рядок.
export function noteHtml(p) {
  if (!p) return '';
  return noteMods['../../' + p] ?? '';
}

// Прапор за кодом країни ("it", "ua", ...).
export function flagUrl(code) {
  return flagMods['../flags/' + code + '.svg'];
}

// Перелік наявних медіа-файлів (manifest-шляхи) під заданим префіксом,
// напр. listAssetPaths('assets/day1-italia/media/'). Для вибору картинки в редакторі.
export function listAssetPaths(prefix) {
  return Object.keys(assetMods)
    .map((k) => k.replace('../../', ''))
    .filter((p) => p.startsWith(prefix))
    .sort();
}
