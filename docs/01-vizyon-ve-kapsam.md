# 01 — Vizyon ve Kapsam

## 1. Amaç

Kaan'ın gerçek ATC konuşmalarını dinleyip anlaması, doğru readback yapması, standart dışı ifadeyi fark etmesi ve farklı aksanlara alışması. Yan hedef: THY, Pegasus, SunExpress mülakatlarındaki İngilizce ve ATC sorularına hazırlık.

## 2. Kullanıcı

Tek kullanıcı: Kaan. Pilotaj öğrencisi (BAU), DA20/DA40/DA42, IFR/VFR gündüz/gece. Arayüz ve açıklamalar TR + EN; telsiz metni İngilizce.

## 3. v1 kapsamı

| Modül             | Kısa tanım                                                | Dosya |
| ----------------- | --------------------------------------------------------- | ----- |
| Frequency         | Kesit dinle, sorulara cevap ver                           | `06`  |
| Dictation         | Duyduğunu yaz, kelime kelime karşılaştır                  | `07`  |
| Readback          | Talimata yazılı veya **sesli** readback, otomatik puan    | `08`  |
| Phraseology       | ICAO frazeoloji kartları, aralıklı tekrar                 | `09`  |
| Mayday Files      | Kaza transkriptleri, iletişimin koptuğu yeri bul          | `10`  |
| Full Flight       | Delivery'den Departure'a zincir senaryo, pilot rolü       | `11`  |
| Catch the Details | Kesitteki ATIS harfi, QNH, squawk gibi ayrıntıları yakala | `12`  |
| Accent Sets       | Bölgeye göre kesit setleri ve bölge bazlı başarı          | `13`  |
| Clip Library      | Kayıt yükle, kes, etiketle, transkript onayla             | `14`  |
| Logbook           | İlerleme panosu, yedekleme                                | `15`  |

Havalimanı havuzu: ACI 2025 yolcu sıralamasındaki ilk 10 (KATL, OMDB, RJTT, KDFW, ZSPD, KORD, EGLL, LTFM, ZGGG, KDEN) + LTFJ yedek. LiveATC'de arşivi olmayanlar Aşama 1'de çıkarılır.

## 4. Kapsam dışı (v1)

- Başka kullanıcılar, kayıt olma, paylaşım, herkese açık sayfa.
- Sunucu tarafı kod (Cloudflare Access dışında).
- LiveATC'den otomatik indirme veya kazıma (scraping). Kayıtları Kaan elle indirir.
- Canlı yayın dinleme (stream gömme).
- Yapay zekâ ile ATC sesi üretme (yalnızca Mayday Files'ta tarayıcının konuşma sesi).

## 5. Başarı ölçütleri (v1.0)

- Giriş yapılmamış bir tarayıcı site sayfasını ve bir MP3 adresini açamıyor.
- En az 6 havalimanından en az 60 onaylı kesit.
- Sesli readback puanı, 20 test kaydında Kaan'ın elle verdiği puanla en az 17'sinde aynı sonucu (geçti/kaldı) veriyor.
- 3 tam uçuş senaryosu, 60 frazeoloji kartı, 5 Mayday Files vakası.
- Telefon (Safari/Chrome) ve bilgisayarda tüm modüller çalışıyor.
