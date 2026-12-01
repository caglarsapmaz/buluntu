import { icon } from './components/icons.js';
import { mount as mountEsyalar } from './pages/esyalar.js';
import { mount as mountHakkinda } from './pages/hakkinda.js';
import { mount as mountNoktalar } from './pages/noktalar.js';
import { mount as mountTeslimler } from './pages/teslimler.js';
import { h } from './utils/dom.js';
import { requestSearchFocus } from './utils/intent.js';

// Hash tabanlı yönlendirme: statik barındırmada (Vercel) ek rewrite gerekmez.
const ROUTES = {
  '/': { title: 'Eşyalar', icon: 'magnifyingGlass', mount: mountEsyalar },
  '/noktalar': { title: 'Teslim Noktaları', icon: 'mapPin', mount: mountNoktalar },
  '/teslimler': { title: 'Teslim Kayıtları', icon: 'handshake', mount: mountTeslimler },
  '/hakkinda': { title: 'Hakkında', icon: 'info', mount: mountHakkinda },
};

const currentPath = () => {
  const path = location.hash.replace(/^#/, '') || '/';
  return ROUTES[path] ? path : '/';
};

const brand = () =>
  h(
    'a',
    { href: '#/', class: 'brand', 'aria-label': 'buluntu. ana sayfa' },
    h('span', { class: 'brand__mark' }, 'buluntu', h('span', { class: 'brand__dot' }, '.')),
    h('span', { class: 'brand__sub' }, 'Kampüs Kayıp Eşya Yönetim Sistemi')
  );

// Aynı menü iki yerde: masaüstünde sol kenar çubuğu, mobilde alt sekme çubuğu.
// Görünmeyen menü CSS ile display:none olur; ekran okuyucu ve klavye onu atlar.
const navList = (variant) =>
  h(
    'ul',
    { class: `nav nav--${variant}` },
    Object.entries(ROUTES).map(([path, route]) =>
      h(
        'li',
        {},
        h(
          'a',
          { href: `#${path}`, class: 'nav__link', dataset: { path } },
          icon(route.icon, { size: variant === 'tabs' ? 22 : 20 }),
          h('span', { class: 'nav__text' }, route.title)
        )
      )
    )
  );

export function startApp(root) {
  const main = h('main', { id: 'icerik', class: 'app__main', tabindex: '-1' });
  const sideNav = navList('side');
  const tabNav = navList('tabs');

  root.replaceChildren(
    h(
      'a',
      {
        href: '#icerik',
        class: 'skip-link',
        onclick: (e) => {
          e.preventDefault();
          main.focus();
        },
      },
      'İçeriğe geç'
    ),
    h(
      'div',
      { class: 'app' },
      h(
        'aside',
        { class: 'sidebar' },
        brand(),
        h('nav', { class: 'sidebar__nav', 'aria-label': 'Ana menü' }, sideNav),
        h(
          'div',
          { class: 'sidebar__help' },
          h('span', { class: 'sidebar__help-icon', 'aria-hidden': 'true' }, icon('handshake')),
          h('p', { class: 'sidebar__help-title' }, 'Bir şey mi buldun?'),
          h(
            'p',
            { class: 'sidebar__help-text' },
            'En yakın teslim noktasına bırak; görevli kaydeder ve sahibine ulaştırır.'
          ),
          h(
            'a',
            { href: '#/noktalar', class: 'sidebar__help-link' },
            'Noktaları gör',
            icon('arrowRight', { size: 16 })
          )
        )
      ),
      h('header', { class: 'topbar' }, brand()),
      h('div', { class: 'app__content' }, main, siteFooter()),
      h('nav', { class: 'tabbar', 'aria-label': 'Ana menü' }, tabNav)
    )
  );

  let first = true;
  const render = () => {
    const path = currentPath();
    const route = ROUTES[path];
    document.title = `${route.title} · buluntu.`;
    for (const link of root.querySelectorAll('.nav__link')) {
      if (link.dataset.path === path) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    route.mount(main);
    if (!first) main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    first = false;
  };
  window.addEventListener('hashchange', render);
  render();
}

function goToSearch() {
  const input = document.getElementById('f-q');
  if (input) {
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    input.focus({ preventScroll: true });
    return;
  }
  requestSearchFocus();
  location.hash = '#/';
}

function siteFooter() {
  const ext = (href, label) =>
    h(
      'a',
      { href, target: '_blank', rel: 'noopener noreferrer', class: 'footer__link' },
      label,
      h('span', { class: 'visually-hidden' }, ' (yeni sekmede açılır)')
    );
  return h(
    'footer',
    { class: 'site-footer panel' },
    h(
      'section',
      { class: 'cta', 'aria-labelledby': 'cta-baslik' },
      h(
        'div',
        { class: 'cta__copy' },
        h(
          'h2',
          { id: 'cta-baslik', class: 'cta__title' },
          'Bir eşyanı mı ',
          h('span', { class: 'display__soft' }, 'kaybettin?')
        ),
        h(
          'p',
          { class: 'cta__text' },
          'Önce listede ara. Eşyan bir teslim noktasındaysa kayıt numarası ve kimliğinle oraya başvur.'
        )
      ),
      h(
        'div',
        { class: 'cta__actions' },
        h(
          'button',
          { type: 'button', class: 'button', onclick: goToSearch },
          icon('magnifyingGlass', { size: 16 }),
          'Listede ara'
        ),
        h('a', { href: '#/hakkinda', class: 'button button--light' }, 'Proje hakkında')
      )
    ),
    h(
      'div',
      { class: 'site-footer__bar' },
      h(
        'div',
        {},
        h('p', {}, '© 2026 Buluntu — Çağlar Sapmaz tarafından geliştirildi.'),
        h('p', { class: 'muted' }, 'Veri Tabanı 2 · Dönem Projesi · eğitim amaçlı prototip')
      ),
      h(
        'p',
        { class: 'footer__links' },
        ext('https://github.com/caglarsapmaz', 'GitHub'),
        h('span', { class: 'footer__sep', 'aria-hidden': 'true' }, '/'),
        ext('https://linkedin.com/in/caglarsapmaz', 'LinkedIn')
      )
    )
  );
}
