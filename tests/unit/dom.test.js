import { describe, expect, it, vi } from 'vitest';
import { h } from '../../src/utils/dom.js';

describe('h() güvenli DOM', () => {
  it('veritabanı metnini HTML olarak yorumlamıyor (XSS)', () => {
    const el = h('p', {}, '<img src=x onerror=alert(1)>');
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toBe('<img src=x onerror=alert(1)>');
  });
  it('olay dinleyicisi ve öznitelikleri bağlıyor', () => {
    const fn = vi.fn();
    const btn = h('button', { onclick: fn, hidden: false, 'aria-label': 'x', dataset: { a: '1' } });
    btn.click();
    expect(fn).toHaveBeenCalledOnce();
    expect(btn.hasAttribute('hidden')).toBe(false);
    expect(btn.dataset.a).toBe('1');
  });
});
