import { pageHero } from '../components/hero.js';
import { loadingState } from '../components/states.js';
import { getSession, isGorevli, signIn, signOut } from '../services/auth.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';

export async function mount(root, { authRedirect } = {}) {
  const body = h('div', { class: 'box narrow' }, loadingState('Oturum kontrol ediliyor…'));
  root.replaceChildren(
    pageHero({
      title: 'Görevli girişi',
      lead: 'Teslim noktalarındaki görevliler kayıt eklemek, onaylamak ve teslim etmek için giriş yapar. Hesaplar yalnızca davetle açılır.',
    }),
    body
  );

  const render = async () => {
    try {
      const session = await getSession();
      if (!body.isConnected) return;
      if (session) body.replaceChildren(await accountView(session, render));
      else body.replaceChildren(loginForm(render, authRedirect?.error));
    } catch (error) {
      console.warn('[giris]', error);
      if (body.isConnected) body.replaceChildren(loginForm(render, toUserMessage(error)));
    }
  };
  await render();
}

function loginForm(onDone, initialError) {
  const error = h('p', { class: 'form-error', role: 'alert', hidden: !initialError }, initialError);
  const submit = h('button', { type: 'submit', class: 'button' }, 'Giriş yap');
  const form = h(
    'form',
    {
      class: 'form',
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const email = String(data.get('email') ?? '').trim();
        const password = String(data.get('password') ?? '');
        if (!email || !password) {
          showError('E-posta ve şifre gerekli.');
          return;
        }
        submit.disabled = true;
        submit.textContent = 'Giriş yapılıyor…';
        try {
          await signIn(email, password);
          location.hash = '#/panel';
        } catch (err) {
          showError(
            err.code === 'invalid_credentials' || /invalid login/i.test(err.message)
              ? 'E-posta ya da şifre hatalı.'
              : toUserMessage(err)
          );
          submit.disabled = false;
          submit.textContent = 'Giriş yap';
        }
      },
    },
    error,
    field('g-email', 'E-posta', { type: 'email', name: 'email', autocomplete: 'username' }),
    field('g-password', 'Şifre', {
      type: 'password',
      name: 'password',
      autocomplete: 'current-password',
    }),
    submit
  );
  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }
  return form;
}

async function accountView(session, onDone) {
  let role = 'Kontrol edilemedi';
  try {
    role = (await isGorevli()) ? 'Görevli (doğrulandı)' : 'Görevli yetkisi yok';
  } catch (error) {
    console.warn('[giris] rol', error);
  }
  return h(
    'div',
    { class: 'stack' },
    h('h2', { class: 'section-title' }, 'Oturum açık'),
    h(
      'dl',
      { class: 'facts' },
      h('div', { class: 'facts__row' }, h('dt', {}, 'E-posta'), h('dd', {}, session.user.email)),
      h('div', { class: 'facts__row' }, h('dt', {}, 'Yetki'), h('dd', {}, role))
    ),
    h(
      'div',
      { class: 'form-actions' },
      h('a', { href: '#/panel', class: 'button' }, 'Görevli paneline git'),
      h(
        'button',
        {
          type: 'button',
          class: 'button button--secondary',
          onclick: async () => {
            await signOut();
            await onDone();
          },
        },
        'Çıkış yap'
      )
    )
  );
}

const field = (id, label, attrs) =>
  h(
    'div',
    { class: 'field' },
    h('label', { for: id }, label),
    h('input', { id, class: 'input', required: true, ...attrs })
  );
