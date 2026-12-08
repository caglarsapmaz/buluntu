export const DURUM = {
  araniyor: 'Aranıyor',
  teslim_bekliyor: 'Teslim bekliyor',
  teslim_edildi: 'Teslim edildi',
};

export const BILDIRIM = {
  kayip: 'Kayıp bildirimi',
  bulunan: 'Bulunan eşya',
};

export const durumLabel = (kod) => DURUM[kod] ?? 'Bilinmiyor';
export const bildirimLabel = (kod) => BILDIRIM[kod] ?? 'Bilinmiyor';

export const formatKayitNo = (id) => `BL-${String(id).padStart(3, '0')}`;

const dateFmt = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const dateTimeFmt = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Istanbul',
});

// "2026-11-27" gibi DATE değerleri saat dilimine göre bir gün kaymasın diye
// yerel tarih olarak kurulur.
export function formatDate(value) {
  if (!value) return '—';
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '—';
  return dateFmt.format(new Date(y, m - 1, d));
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFmt.format(date);
}
