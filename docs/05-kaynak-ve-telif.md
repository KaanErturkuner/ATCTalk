# 05 — Kaynaklar ve Telif Kuralları

## 1. LiveATC

- [Şartlar](https://liveatc.net/legal): kişisel ve ticari olmayan kullanım lisansı (2.1). Kayıtları kopyalama, saklama, düzenleme kısıtlı (3.2). Başkalarının kullanabileceği bir ağda sunmak yasak (3.3). Doğrudan stream bağlantısından önce LiveATC'ye danışılmalı (3.15).
- **LiveATC izni (2026-12-18, Kaan'ın ilettiği yanıt):** Eğitim amaçlı kullanım ve kayıt yapma serbest; kayıtların satılması yasak. Otomatik indirme (betik, scraping) izni yazılmadı: kural geçerli, arşivleri Kaan elle indirir. Kayıtların başkalarının erişebileceği bir ağda sunulması 3.3 gereği yasak kalır.
- [SSS](https://www.liveatc.net/faq/): arşiv 7 gün; daha eskisi için LiveATC ile iletişim.
- **Kurallar:**
  - Kayıtları yalnızca Kaan elle indirir ([arşiv sayfası](https://www.liveatc.net/archive.php)). Ajanlar LiveATC'yi kazımaz, otomatik indirmez.
  - Her kesit ekranında "Kaynak: LiveATC.net" görünür.
  - Herkese açık kopya, ayna, paylaşım yok. Barındırma kararı AK-12'de (Cloudflare kuralı Kaan kararıyla kaldırıldı, 2026-12-18).
  - İzin maili taslağı tasarım dokümanının ekinde; göndermek Kaan'ın kararı.

## 2. Kaza transkriptleri

- NTSB public docket: CVR ve ATC transkriptleri metin olarak; CVR sesi yayınlanmaz. Ses kullanılmaz, metin özetlenir ve kısa alıntılarla verilir, kaynak linkiyle.
- UEİM (ulasimemniyeti.uab.gov.tr) nihai raporları: telsiz metni olanlar seçilir.
- Rapordaki kişilerin adları kullanılmaz; "Kaptan", "F/O", "Kule" yazılır.

## 3. Frazeoloji

- ICAO Doc 9432 (Manual of Radiotelephony) ve Doc 4444 (PANS-ATM) birincil; metin kopyalanmaz, kendi cümlelerimizle yazılır ve kaynak gösterilir.
- FAA farkları: FAA JO 7110.65 ve AIM Bölüm 4 (ABD havalimanları için "FAA farkı" notu).
- UK: CAA CAP 413 (EGLL için).
- SHGM/okul kaynağı varsa eklenir (AK-04).

## 4. Doğrulama

Her teknik bilgi `sources.json`'daki bir kaynağa bağlanır; kaynağı boş öğe derlemeyi durdurur. Readback öğe listesi (hangi talimatların okunması zorunlu) fact-checker tarafından Doc 4444 ile doğrulanır.
