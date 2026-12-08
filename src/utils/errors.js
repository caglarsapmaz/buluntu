export function toUserMessage(error) {
  if (!error) return 'Beklenmeyen bir hata oluştu.';
  if (error.name === 'ConfigError') {
    return 'Veritabanı bağlantı ayarları eksik veya hatalı. .env.local dosyasını kontrol et.';
  }
  // Veritabanı fonksiyonlarının (bildirim_gonder, teslim_et…) Türkçe doğrulama mesajları aynen gösterilir.
  const msg = String(error.message ?? '');
  if (['22023', '54000', '23505'].includes(error.code) && msg) return msg;
  if (error.code === '23514') return CHECK_MESAJ.find(([re]) => re.test(msg))?.[1] ?? msg;
  if (error.code === '23503') {
    return 'Bu kayıt başka bir kayda bağlı olduğu için kaldırılamaz (ör. teslim kaydı var).';
  }
  if (error.code === '42501') {
    return /görevli/i.test(msg) ? msg : 'Bu işlem için yetkin yok.';
  }
  if (error.code === 'PGRST205' || error.code === '42P01') {
    return 'Veritabanında beklenen tablo veya View bulunamadı. Migration dosyalarını çalıştır.';
  }
  if (error.name === 'TypeError' || /fetch|network/i.test(error.message ?? '')) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.';
  }
  return 'Veriler yüklenirken bir sorun oluştu. Biraz sonra tekrar dene.';
}

const CHECK_MESAJ = [
  [/baslik_check/, 'Eşya adı 2–120 karakter olmalı.'],
  [/talep_aciklama_check/, 'Tarif 10–1000 karakter olmalı.'],
  [/aciklama_check/, 'Açıklama en fazla 1000 karakter olabilir.'],
  [/ayirt_check/, 'Ayırt edici özellik en fazla 500 karakter olabilir.'],
  [/tur_durum_check|durum_check/, 'Eşyanın türü ile durumu uyumsuz.'],
];
