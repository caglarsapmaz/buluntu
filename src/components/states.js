import { h } from '../utils/dom.js';
import { icon } from './icons.js';

export const loadingState = (text = 'Kayıtlar yükleniyor…') =>
  h(
    'div',
    { class: 'state state--loading', role: 'status', 'aria-live': 'polite' },
    h('span', { class: 'spinner', 'aria-hidden': 'true' }),
    h('p', {}, text)
  );

export const emptyState = (title, text, action) =>
  h(
    'div',
    { class: 'state', role: 'status' },
    icon('tray', { size: 28 }),
    h('p', { class: 'state__title' }, title),
    text && h('p', {}, text),
    action
  );

export const errorState = (message, onRetry) =>
  h(
    'div',
    { class: 'state state--error', role: 'alert' },
    icon('warning', { size: 28 }),
    h('p', { class: 'state__title' }, 'Veriler yüklenemedi'),
    h('p', {}, message),
    onRetry &&
      h(
        'button',
        { type: 'button', class: 'button', onclick: onRetry },
        icon('arrowClockwise', { size: 18 }),
        'Tekrar dene'
      )
  );
