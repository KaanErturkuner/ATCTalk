# 05 — Kaynaklar ve Telif Kuralları

## 1. Ses kaynağı

- Tüm ses sentetiktir: ElevenLabs ile önceden üretilir (`npm run voice:generate`). Gerçek telsiz kaydı kullanılmaz.
- Her kesit ekranda "Sentetik, eğitim amaçlı" etiketiyle gösterilir.
- ElevenLabs hesabının kullanım koşullarına uyulur; API anahtarı yalnızca ortam sırrı olarak tutulur, repoya yazılmaz.
- Kayıt indirme, kazıma ve başka kanallardan ses alma yok.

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
