import { pageHero } from '../components/hero.js';
import { h } from '../utils/dom.js';

const STACK = [
  ['Veritabanı', 'PostgreSQL (Supabase) · 8 tablo, 8 View, CHECK, tetikleyici, RLS'],
  ['Kimlik', 'Supabase Auth · davetle açılan görevli hesapları'],
  ['Uygulama', 'HTML, CSS, Vanilla JavaScript (ES Modules), Vite'],
  ['Veri erişimi', '@supabase/supabase-js v2, publishable key'],
  ['Test', 'Vitest, PGlite, Playwright'],
  ['Süreç', 'Scrum · Jira · günlük daily raporları'],
];

export function mount(root) {
  root.replaceChildren(
    pageHero({
      title: 'Hakkında',
      lead: 'Buluntu, kampüste kaybolan ve bulunan eşyaların kaydını tutmak, teslim sürecini izlemek için hazırlanmış bir prototiptir.',
    }),
    h(
      'div',
      { class: 'page-body' },
      h(
        'div',
        { class: 'box prose' },
        h(
          'section',
          {},
          h('h2', { class: 'section-title' }, 'Ders'),
          h(
            'p',
            {},
            'Veri Tabanı 2 · Dönem Projesi. İzmir Tınaztepe Üniversitesi, 2026–2027 güz dönemi.'
          ),
          h('p', {}, 'Proje dört haftalık sprintlerle, Scrum yaklaşımıyla geliştiriliyor.')
        ),
        h(
          'section',
          {},
          h('h2', { class: 'section-title' }, 'Kullanılan teknolojiler'),
          h(
            'dl',
            { class: 'facts' },
            STACK.map(([k, v]) => h('div', { class: 'facts__row' }, h('dt', {}, k), h('dd', {}, v)))
          )
        ),
        h(
          'section',
          { class: 'notice' },
          h('h2', { class: 'section-title' }, 'Eğitim amaçlı proje'),
          h(
            'p',
            {},
            'Bu uygulama üniversitenin resmî bir sistemi değildir. Gösterilen eşya, konum ve teslim kayıtları tamamen kurgusaldır; gerçek kişi veya iletişim bilgisi içermez.'
          )
        ),
        h(
          'section',
          {},
          h('h2', { class: 'section-title' }, 'Geliştirici'),
          h('p', {}, 'Çağlar Sapmaz')
        )
      )
    )
  );
}
