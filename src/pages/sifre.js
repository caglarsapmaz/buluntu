import { pageHero } from '../components/hero.js';
import { loadingState } from '../components/states.js';
import { getSession, setSessionFromLink, updatePassword } from '../services/auth.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';

const MIN = 10;

// Davet ya da şifre sıfırlama bağlantısıyla gelen görevli burada kendi şifresini belirler.
export async function mount(root, { authRedirect } = {}) {
  const body = h('div', { class: 'box narrow' }, loadingState('Bağlantı doğrulanıyor…'));
  root.replaceChildren(
    pageHero({
      title: 'Şifre belirle',
      lead: `Görevli hesabın için bir şifre belirle. En az ${MIN} karakter olmalı.`,
    }),
    body
  );

  // Davet bağlantısından gelindiyse belirteçlerle oturum kurulur; yoksa mevcut oturum kullanılır.
  let session = null;
  try {
    session = authRedirect?.refreshToken
      ? await setSessionFromLink(authRedirect)
      : await getSession();
  } catch (error) {
    console.warn('[sifre]', error);
  }
  if (!body.isConnected) return;
  if (!session) {
    body.replaceChildren(
      h('p', { class: 'form-error', role: 'alert' }, 'Bağlantı geçersiz ya da süresi dolmuş.'),
      h(
        'p',
        {},
        'Yeni bir davet iste ya da ',
        h('a', { href: '#/giris' }, 'giriş sayfasına dön'),
        '.'
      )
    );
    return;
  }

  const error = h('p', { class: 'form-error', role: 'alert', hidden: true });
  const submit = h('button', { type: 'submit', class: 'button' }, 'Şifreyi kaydet');
  const form = h(
    'form',
    {
      class: 'form',
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const p1 = String(data.get('password') ?? '');
        const p2 = String(data.get('password2') ?? '');
        if (p1.length < MIN) return show(`Şifre en az ${MIN} karakter olmalı.`);
        if (p1 !== p2) return show('Şifreler aynı değil.');
        submit.disabled = true;
        try {
          await updatePassword(p1);
          location.hash = '#/giris';
        } catch (err) {
          show(toUserMessage(err));
          submit.disabled = false;
        }
      },
    },
    h('p', {}, 'Hesap: ', h('strong', {}, session.user.email)),
    error,
    field('s-password', 'Yeni şifre', 'password'),
    field('s-password2', 'Yeni şifre (tekrar)', 'password2'),
    submit
  );
  function show(message) {
    error.textContent = message;
    error.hidden = false;
  }
  body.replaceChildren(form);
}

const field = (id, label, name) =>
  h(
    'div',
    { class: 'field' },
    h('label', { for: id }, label),
    h('input', {
      id,
      name,
      type: 'password',
      class: 'input',
      autocomplete: 'new-password',
      minlength: String(MIN),
      required: true,
    })
  );
