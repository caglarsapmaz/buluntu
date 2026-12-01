import { pageHero } from '../components/hero.js';
import { icon } from '../components/icons.js';
import { emptyState, errorState, loadingState } from '../components/states.js';
import { listTeslimNoktasi } from '../services/teslimNoktasi.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';

export async function mount(root) {
  const content = h(
    'section',
    { class: 'panel', 'aria-label': 'Teslim noktaları listesi' },
    loadingState('Teslim noktaları yükleniyor…')
  );
  root.replaceChildren(
    pageHero({
      title: 'Teslim ',
      soft: 'noktaları',
      lead: 'Bulunan eşyalar bu noktalarda bekler. Bir şey bulduysan en yakın noktaya bırak; eşyan buradaysa kimliğinle başvur.',
    }),
    h('div', { class: 'page-body' }, content)
  );

  const load = async () => {
    content.replaceChildren(loadingState('Teslim noktaları yükleniyor…'));
    try {
      const noktalar = await listTeslimNoktasi();
      if (!content.isConnected) return;
      content.replaceChildren(
        noktalar.length
          ? h('ul', { class: 'points', role: 'list' }, noktalar.map(pointCard))
          : emptyState('Henüz teslim noktası eklenmemiş.')
      );
    } catch (error) {
      console.warn('[noktalar]', error);
      if (content.isConnected) content.replaceChildren(errorState(toUserMessage(error), load));
    }
  };
  await load();
}

function pointCard(n) {
  return h(
    'li',
    { class: 'point-card' },
    h('span', { class: 'point-card__icon', 'aria-hidden': 'true' }, icon('mapPin', { size: 24 })),
    h('h2', { class: 'point-card__title' }, n.ad),
    h('p', { class: 'point-card__place' }, `${n.yer_adi} · ${n.bina}`),
    n.aciklama && h('p', { class: 'point-card__note' }, n.aciklama),
    h(
      'dl',
      { class: 'point-card__facts' },
      h(
        'div',
        {},
        h('dt', {}, icon('clock', { size: 16 }), 'Çalışma saatleri'),
        h('dd', {}, n.calisma_saatleri)
      ),
      n.telefon && h('div', {}, h('dt', {}, 'Telefon'), h('dd', {}, n.telefon)),
      h(
        'div',
        {},
        h('dt', {}, icon('package', { size: 16 }), 'Sahibini bekleyen'),
        h('dd', {}, `${n.bekleyen_sayisi} eşya`)
      )
    )
  );
}
