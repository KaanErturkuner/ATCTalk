# 11 — Modül: Full Flight (Tam Uçuş Senaryosu)

Rota: `#/full-flight` · Aşama 5

## Amaç

Bir uçuşun telsiz akışını sırayla yaşamak: ATIS → Delivery → Ground → Tower → Departure (ve iniş senaryolarında Approach → Tower → Ground).

## Senaryo kurma

- Tercih: aynı uçağın farklı pozisyonlardaki konuşmaları (aynı gün, aynı callsign). LiveATC'de bir havalimanının pozisyonları tek yayında birleşikse (ör. LTFM Gnd/Twr) bulmak kolaylaşır.
- Bulunamazsa: aynı havalimanından farklı kesitlerle **sentetik zincir** (`synthetic: true`), ekranda "Farklı uçuşlardan derlendi" yazar.
- Kaan senaryoda pilot rolündedir; `pilotCallsign` gösterilir.

## Akış

1. Senaryo seç (havalimanı, kalkış/iniş).
2. Her adımda: ATC satırı çalar → görev:
   - `readback`: sesli/yazılı readback (Readback modülünün puanlaması).
   - `detail`: tek ayrıntı sorusu (ör. "Departure frekansı?").
   - `listen`: yalnızca dinle, sonraki adıma geç.
3. Adım sonucu küçük kartla gösterilir; senaryo sonunda adım bazlı rapor ve toplam puan.

## İçerik (v1)

3 senaryo: 1 kalkış LTFM, 1 kalkış ABD havalimanı (FAA), 1 iniş (OMDB veya RJTT).

## Kabul kriterleri

- Senaryo yarıda bırakılırsa kaldığı adımdan devam eder.
- Her adımın kesiti ve satırı geçerli (doğrulama betiği kontrol eder).
- Toplam süre 10–20 dk.
