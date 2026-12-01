import { h } from '../utils/dom.js';

// Etiketli form alanları. Yardım metni aria-describedby ile alana bağlanır.
export function field(id, label, control, hint) {
  if (hint) control.setAttribute('aria-describedby', `${id}-ipucu`);
  return h(
    'div',
    { class: 'field' },
    h('label', { for: id }, label),
    hint && h('p', { id: `${id}-ipucu`, class: 'field__hint' }, hint),
    control
  );
}

export const textInput = (id, name, attrs = {}) =>
  h('input', { id, name, type: 'text', class: 'input', ...attrs });

export const textArea = (id, name, attrs = {}) =>
  h('textarea', { id, name, class: 'input input--area', rows: '3', ...attrs });

export const selectInput = (id, name, placeholder, options, attrs = {}) =>
  h(
    'select',
    { id, name, class: 'input', ...attrs },
    placeholder && h('option', { value: '' }, placeholder),
    options.map(([value, label]) => h('option', { value: String(value) }, label))
  );

export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Botların doldurduğu, insanların görmediği tuzak alan. Doluysa form gönderilmez.
export const honeypot = () =>
  h(
    'div',
    { class: 'visually-hidden', 'aria-hidden': 'true' },
    h('label', { for: 'hp-web' }, 'Web sitesi'),
    h('input', { id: 'hp-web', name: 'web', type: 'text', tabindex: '-1', autocomplete: 'off' })
  );

export function formError() {
  const el = h('p', { class: 'form-error', role: 'alert', hidden: true });
  return {
    el,
    show(message) {
      el.textContent = message;
      el.hidden = false;
      el.scrollIntoView({ block: 'nearest' });
    },
    clear() {
      el.hidden = true;
      el.textContent = '';
    },
  };
}

// Gönderim sırasında butonu kilitler; hata olursa geri açar.
export async function withBusy(button, busyText, fn) {
  const text = button.textContent;
  button.disabled = true;
  button.textContent = busyText;
  try {
    return await fn();
  } finally {
    button.disabled = false;
    button.textContent = text;
  }
}
