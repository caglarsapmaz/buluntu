import { h } from '../utils/dom.js';
import { durumLabel } from '../utils/format.js';

export const statusBadge = (durum) =>
  h('span', { class: `badge badge--${durum ?? 'bilinmiyor'}` }, durumLabel(durum));
