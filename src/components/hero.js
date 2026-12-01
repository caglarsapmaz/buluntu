import { h } from '../utils/dom.js';
import { icon } from './icons.js';

// Sayfa başlığı paneli: iki tonlu başlık, kısa açıklama, isteğe bağlı eylemler ve ek içerik
// (ör. Eşyalar sayfasındaki arama çubuğu).
export function pageHero({ title, soft, lead, badge, actions, children }) {
  return h(
    'header',
    { class: 'hero panel panel--muted' },
    badge &&
      h(
        'div',
        { class: 'hero__badge', 'aria-hidden': 'true' },
        h('span', { class: 'hero__badge-icon' }, icon(badge.icon, { size: 24 })),
        h('span', { class: 'hero__tag' }, badge.text)
      ),
    h('h1', { class: 'display' }, title, soft && h('span', { class: 'display__soft' }, soft)),
    lead && h('p', { class: 'lead' }, lead),
    actions && h('div', { class: 'hero__actions' }, actions),
    children
  );
}
