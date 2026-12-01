import { icon } from './components/icons.js';
import { mount as mountEsyalar } from './pages/esyalar.js';
import { mount as mountHakkinda } from './pages/hakkinda.js';
import { mount as mountTeslimler } from './pages/teslimler.js';
import { h } from './utils/dom.js';

// Hash tabanlı yönlendirme: statik barındırmada (Vercel) ek rewrite gerekmez.
const ROUTES = {
  '/': { title: 'Eşyalar', mount: mountEsyalar },
  '/teslimler': { title: 'Teslim Kayıtları', mount: mountTeslimler },
  '/hakkinda': { title: 'Hakkında', mount: mountHakkinda },
};

const currentPath = () => {
  const path = location.hash.replace(/^#/, '') || '/';
  return ROUTES[path] ? path : '/';
};

export function startApp(root) {
  const main = h('main', { id: 'icerik', class: 'container', tabindex: '-1' });
  const nav = h(
    'nav',
    { 'aria-label': 'Ana menü' },
    h(
      'ul',
      { class: 'nav' },
      Object.entries(ROUTES).map(([path, route]) =>
        h(
          'li',
          {},
          h('a', { href: `#${path}`, class: 'nav__link', dataset: { path } }, route.title)
        )
      )
    )
  );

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
      'header',
      { class: 'site-header' },
      h(
        'div',
        { class: 'container site-header__inner' },
        h(
          'a',
          { href: '#/', class: 'brand', 'aria-label': 'buluntu. ana sayfa' },
          h('span', { class: 'brand__mark' }, 'buluntu', h('span', { class: 'brand__dot' }, '.')),
          h('span', { class: 'brand__sub' }, 'Kampüs Kayıp Eşya Yönetim Sistemi')
        ),
        nav
      )
    ),
    main,
    siteFooter()
  );

  let first = true;
  const render = () => {
    const path = currentPath();
    const route = ROUTES[path];
    document.title = `${route.title} · buluntu.`;
    for (const link of nav.querySelectorAll('a')) {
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

function siteFooter() {
  const ext = (href, label, name) =>
    h(
      'a',
      { href, target: '_blank', rel: 'noopener noreferrer', class: 'footer__link' },
      icon(name, { size: 18 }),
      label,
      h('span', { class: 'visually-hidden' }, ' (yeni sekmede açılır)')
    );
  return h(
    'footer',
    { class: 'site-footer' },
    h(
      'div',
      { class: 'container site-footer__inner' },
      h(
        'div',
        {},
        h('p', {}, '© 2026 Buluntu — Çağlar Sapmaz tarafından geliştirildi.'),
        h('p', { class: 'muted' }, 'Veri Tabanı 2 · Dönem Projesi')
      ),
      h(
        'div',
        { class: 'footer__links' },
        ext('https://github.com/caglarsapmaz', 'GitHub', 'githubLogo'),
        ext('https://linkedin.com/in/caglarsapmaz', 'LinkedIn', 'linkedinLogo')
      )
    )
  );
}
