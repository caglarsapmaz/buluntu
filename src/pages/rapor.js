import { pageHero } from '../components/hero.js';
import { errorState, loadingState } from '../components/states.js';
import { listRaporKategori, listRaporKonum } from '../services/rapor.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';

const fmt = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(Number(n));

export async function mount(root) {
  const body = h(
    'div',
    { class: 'page-body' },
    h('div', { class: 'box' }, loadingState('Raporlar hazırlanıyor…'))
  );
  root.replaceChildren(
    pageHero({
      title: 'Raporlar',
      lead: "Hangi konumda daha çok eşya kayboluyor, hangi kategoriler sahibine daha hızlı ulaşıyor? Bütün sayılar veritabanındaki rapor View'larından gelir.",
    }),
    body
  );

  const load = async () => {
    try {
      const [konumlar, kategoriler] = await Promise.all([listRaporKonum(), listRaporKategori()]);
      if (!body.isConnected) return;
      body.replaceChildren(
        ozet(konumlar, kategoriler),
        konumBolumu(konumlar),
        kategoriBolumu(kategoriler)
      );
    } catch (error) {
      console.warn('[rapor]', error);
      if (body.isConnected)
        body.replaceChildren(h('div', { class: 'box' }, errorState(toUserMessage(error), load)));
    }
  };
  await load();
}

function ozet(konumlar, kategoriler) {
  const toplam = konumlar.reduce((n, k) => n + Number(k.toplam), 0);
  const teslim = kategoriler.reduce((n, k) => n + Number(k.teslim_edilen), 0);
  const sureli = kategoriler.filter((k) => k.ortalama_teslim_gun !== null);
  // Genel ortalama: kategori ortalamalarının teslim sayısıyla ağırlıklı ortalaması
  const ortalama = teslim
    ? sureli.reduce((n, k) => n + Number(k.ortalama_teslim_gun) * Number(k.teslim_edilen), 0) /
      teslim
    : null;
  const enYogun = konumlar[0];
  const stats = [
    ['Toplam kayıt', fmt(toplam)],
    ['Teslim oranı', toplam ? `%${fmt((100 * teslim) / toplam)}` : '—'],
    ['Ortalama teslim süresi', ortalama === null ? '—' : `${fmt(ortalama)} gün`],
    ['En yoğun konum', enYogun ? enYogun.konum : '—'],
  ];
  return h(
    'section',
    { class: 'stats', 'aria-label': 'Rapor özeti' },
    h(
      'dl',
      { class: 'stats__list' },
      stats.map(([label, value]) =>
        h(
          'div',
          { class: 'stats__item' },
          h('dt', {}, label),
          h('dd', { class: 'stats__value', dataset: { rapor: label } }, value)
        )
      )
    )
  );
}

const bar = (yuzde, label) =>
  h(
    'div',
    { class: 'bar', role: 'img', 'aria-label': label },
    h('span', {
      class: 'bar__fill',
      style: `width: ${Math.max(0, Math.min(100, Number(yuzde) || 0))}%`,
    })
  );

function konumBolumu(konumlar) {
  return h(
    'section',
    { class: 'box stack', 'aria-labelledby': 'r-konum' },
    h('h2', { id: 'r-konum', class: 'section-title' }, 'Konuma göre kayıtlar'),
    h(
      'p',
      { class: 'muted' },
      'Kayıp ve bulunan eşya bildirimlerinin konumlara dağılımı (v_rapor_konum, Q06).'
    ),
    h(
      'div',
      { class: 'table-wrap' },
      h(
        'table',
        { class: 'table table--stack' },
        h('caption', { class: 'visually-hidden' }, 'Konuma göre kayıtlar'),
        h(
          'thead',
          {},
          h(
            'tr',
            {},
            ['Konum', 'Toplam', 'Kayıp', 'Bulunan', 'Teslim edilen', 'Pay'].map((t) =>
              h('th', { scope: 'col' }, t)
            )
          )
        ),
        h(
          'tbody',
          {},
          konumlar.map((k) =>
            h(
              'tr',
              {},
              h(
                'th',
                { scope: 'row', class: 'table__title', 'data-label': 'Konum' },
                k.konum,
                h('span', { class: 'muted' }, ` · ${k.bina}`)
              ),
              h('td', { 'data-label': 'Toplam' }, String(k.toplam)),
              h('td', { 'data-label': 'Kayıp' }, String(k.kayip_sayisi)),
              h('td', { 'data-label': 'Bulunan' }, String(k.bulunan_sayisi)),
              h('td', { 'data-label': 'Teslim edilen' }, String(k.teslim_edilen)),
              h(
                'td',
                { 'data-label': 'Pay', class: 'bar-cell' },
                bar(k.yuzde, `Tüm kayıtların yüzde ${fmt(k.yuzde)}'i`),
                h('span', { class: 'bar__value' }, `%${fmt(k.yuzde)}`)
              )
            )
          )
        )
      )
    )
  );
}

function kategoriBolumu(kategoriler) {
  return h(
    'section',
    { class: 'box stack', 'aria-labelledby': 'r-kategori' },
    h('h2', { id: 'r-kategori', class: 'section-title' }, 'Kategoriye göre teslim'),
    h(
      'p',
      { class: 'muted' },
      'Teslim oranı: kayıtların yüzde kaçı sahibine ulaştı (Q07). Ortalama süre: olay gününden teslim gününe (Q08).'
    ),
    h(
      'div',
      { class: 'table-wrap' },
      h(
        'table',
        { class: 'table table--stack' },
        h('caption', { class: 'visually-hidden' }, 'Kategoriye göre teslim'),
        h(
          'thead',
          {},
          h(
            'tr',
            {},
            ['Kategori', 'Toplam', 'Teslim edilen', 'Teslim oranı', 'Ortalama süre'].map((t) =>
              h('th', { scope: 'col' }, t)
            )
          )
        ),
        h(
          'tbody',
          {},
          kategoriler.map((k) =>
            h(
              'tr',
              {},
              h(
                'th',
                { scope: 'row', class: 'table__title', 'data-label': 'Kategori' },
                k.kategori
              ),
              h('td', { 'data-label': 'Toplam' }, String(k.toplam)),
              h('td', { 'data-label': 'Teslim edilen' }, String(k.teslim_edilen)),
              h(
                'td',
                { 'data-label': 'Teslim oranı', class: 'bar-cell' },
                bar(k.teslim_orani, `Teslim oranı yüzde ${fmt(k.teslim_orani ?? 0)}`),
                h(
                  'span',
                  { class: 'bar__value' },
                  k.teslim_orani === null ? '—' : `%${fmt(k.teslim_orani)}`
                )
              ),
              h(
                'td',
                { 'data-label': 'Ortalama süre' },
                k.ortalama_teslim_gun === null ? 'Teslim yok' : `${fmt(k.ortalama_teslim_gun)} gün`
              )
            )
          )
        )
      )
    )
  );
}
