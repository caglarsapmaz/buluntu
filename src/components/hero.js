import { h } from '../utils/dom.js';

// Sayfa başlığı: sola hizalı başlık, kısa açıklama ve isteğe bağlı ek içerik (ör. arama).
export function pageHero({ title, lead, children }) {
  return h(
    'header',
    { class: 'page-head' },
    h('h1', { class: 'page-title' }, title),
    lead && h('p', { class: 'lead' }, lead),
    children
  );
}
