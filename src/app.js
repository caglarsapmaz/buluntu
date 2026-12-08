import { mountBuldum, mountKayip } from './pages/bildir.js';
import { mount as mountEsyalar } from './pages/esyalar.js';
import { mount as mountGiris } from './pages/giris.js';
import { mount as mountHakkinda } from './pages/hakkinda.js';
import { mount as mountNoktalar } from './pages/noktalar.js';
import { mount as mountPanel } from './pages/panel.js';
import { mount as mountRapor } from './pages/rapor.js';
import { mount as mountSifre } from './pages/sifre.js';
import { mount as mountTeslimler } from './pages/teslimler.js';
import { onAuthChange, readAuthRedirect } from './services/auth.service.js';
import { h } from './utils/dom.js';

// Hash tabanlı yönlendirme: statik barındırmada (Vercel) ek rewrite gerekmez.
const ROUTES = {
  '/': { title: 'Eşyalar', mount: mountEsyalar, nav: true },
  '/kayip': { title: 'Kayıp bildir', mount: mountKayip, nav: true },
  '/buldum': { title: 'Buldum', mount: mountBuldum, nav: true },
  '/noktalar': { title: 'Teslim Noktaları', mount: mountNoktalar, nav: true },
  '/teslimler': { title: 'Teslim Kayıtları', mount: mountTeslimler, nav: true },
  '/raporlar': { title: 'Raporlar', mount: mountRapor, nav: true },
  '/hakkinda': { title: 'Hakkında', mount: mountHakkinda, nav: true },
  '/giris': { title: 'Görevli girişi', mount: mountGiris },
  '/sifre': { title: 'Şifre belirle', mount: mountSifre },
  '/panel': { title: 'Görevli paneli', mount: mountPanel },
};

const currentPath = () => {
  const path = location.hash.replace(/^#/, '') || '/';
  return ROUTES[path] ? path : '/';
};

export function startApp(root) {
  // Davet / şifre sıfırlama bağlantısı (#access_token=…&type=invite) router'dan önce okunur.
  const authRedirect = readAuthRedirect(location.hash);

  const main = h('main', { id: 'icerik', class: 'container site-main', tabindex: '-1' });
  const navLinks = Object.entries(ROUTES)
    .filter(([, r]) => r.nav)
    .map(([path, route]) =>
      h('li', {}, h('a', { href: `#${path}`, class: 'nav__link', dataset: { path } }, route.title))
    );
  const staffLink = h(
    'a',
    { href: '#/giris', class: 'staff-link', dataset: { path: '/giris' } },
    'Görevli girişi'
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
          h('span', { class: 'brand__sub' }, 'Kampüs Kayıp Eşya')
        ),
        h(
          'nav',
          { class: 'site-nav', 'aria-label': 'Ana menü' },
          h('ul', { class: 'nav' }, navLinks)
        ),
        staffLink
      )
    ),
    main,
    siteFooter()
  );

  // Oturum açıkken üstteki bağlantı doğrudan görevli paneline gider.
  try {
    onAuthChange((session) => {
      staffLink.textContent = session ? 'Görevli paneli' : 'Görevli girişi';
      staffLink.href = session ? '#/panel' : '#/giris';
      staffLink.dataset.path = session ? '/panel' : '/giris';
    });
  } catch (error) {
    console.warn('[app] oturum dinlenemedi', error);
  }

  if (authRedirect) {
    history.replaceState(null, '', authRedirect.error ? '#/giris' : '#/sifre');
  }

  let first = true;
  const render = () => {
    const path = currentPath();
    const route = ROUTES[path];
    document.title = `${route.title} · buluntu.`;
    for (const link of root.querySelectorAll('[data-path]')) {
      if (link.dataset.path === path) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    route.mount(main, { authRedirect: first ? authRedirect : null });
    if (!first) main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    first = false;
  };
  window.addEventListener('hashchange', render);
  render();
}

function siteFooter() {
  const ext = (href, label) =>
    h(
      'a',
      { href, target: '_blank', rel: 'noopener noreferrer' },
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
        h(
          'p',
          { class: 'muted' },
          'Veri Tabanı 2 dönem projesi. Eğitim amaçlı prototiptir; kayıtlar kurgusaldır.'
        )
      ),
      h(
        'ul',
        { class: 'footer__links' },
        h('li', {}, h('a', { href: '#/hakkinda' }, 'Proje hakkında')),
        h('li', {}, ext('https://github.com/caglarsapmaz', 'GitHub')),
        h('li', {}, ext('https://linkedin.com/in/caglarsapmaz', 'LinkedIn'))
      )
    )
  );
}
