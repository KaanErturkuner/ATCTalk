# 14 — Modül: Clip Library (Kayıt Yönetimi)

Rota: `#/library` · Aşama 1

## Amaç

Kesitleri ve transkriptleri gözden geçirip onaylamak. İçerik üretimi betiklerle (`16`) yapılır; bu ekran inceleme ve onay içindir.

## Özellikler

- Liste: havalimanı, pozisyon, faz, süre, `transcriptStatus`, `status`; filtre ve arama.
- Kesit detayı: dalga formu, satırlar (zaman damgalı), satıra tıkla → çalar.
- İnceleme modu (Kaan): her satırı dinle, metni düzelt, `readbackItems`/`details` düzelt, "Transkripti onayla".
- Onay sonucu repo dosyasına yazılamaz (statik site). Bu yüzden ekran bir **değişiklik dosyası** (`review-YYYYMMDD.json`) indirir; orkestratör onu `data/clips.json`'a işler (AK-07).

## Kabul kriterleri

- Her kesitte "Kaynak: LiveATC.net" ve kayıt tarihi görünür.
- Onaylanmamış transkript Frequency/Readback'te kullanılmaz.
