const en = {
  free: 'FREE', claim: 'Claim game', ends: 'Ends', unknown: 'Not announced', price: 'Price', store: 'Store',
  none: 'No free games right now.', error: 'Could not do that. Please try again.',
  denied: 'You need the Manage Server permission.', perms: 'I need View Channel, Send Messages and Embed Links there.',
  set: 'Announcements will be posted in', stopped: 'Announcements stopped.',
};
const tr: typeof en = {
  free: 'BEDAVA', claim: 'Oyunu al', ends: 'Bitiş', unknown: 'Belirtilmedi', price: 'Fiyat', store: 'Mağaza',
  none: 'Şu an bedava oyun yok.', error: 'İşlem yapılamadı. Lütfen tekrar dene.',
  denied: 'Sunucuyu Yönet izni gerekiyor.', perms: 'O kanalda Kanalı Gör, Mesaj Gönder ve Bağlantı Yerleştir iznim olmalı.',
  set: 'Duyurular şu kanala gelecek:', stopped: 'Duyurular durduruldu.',
};
export type Lang = 'en' | 'tr';
export const texts = (lang: string): typeof en => (lang.startsWith('tr') ? tr : en);
