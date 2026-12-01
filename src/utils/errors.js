export function toUserMessage(error) {
  if (!error) return 'Beklenmeyen bir hata oluştu.';
  if (error.name === 'ConfigError') {
    return 'Veritabanı bağlantı ayarları eksik veya hatalı. .env.local dosyasını kontrol et.';
  }
  if (error.code === '42501') return 'Bu veriyi görüntüleme yetkin yok.';
  if (error.code === 'PGRST205' || error.code === '42P01') {
    return 'Veritabanında beklenen tablo veya View bulunamadı. Migration dosyalarını çalıştır.';
  }
  if (error.name === 'TypeError' || /fetch|network/i.test(error.message ?? '')) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.';
  }
  return 'Veriler yüklenirken bir sorun oluştu. Biraz sonra tekrar dene.';
}
