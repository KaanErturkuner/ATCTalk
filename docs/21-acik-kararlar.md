# 21 — Açık Kararlar

Orkestratör bunları kendi başına karara bağlamaz; ilgili aşama başlamadan Kaan'a önerisiyle sorar ve cevabı tarihiyle yazar.

| Id    | Soru                                          | Öneri                                                                                                                                                                  | Aşama |
| ----- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| AK-01 | Repo adı                                      | `atc-talk` → **Kaan kararı (2026-12-18): mevcut repo `KaanErturkuner/ATCTalk` kullanılır**                                                                             | 0     |
| AK-02 | Başlangıç havalimanları                       | LTFM, OMDB, RJTT, KATL, KORD, KDEN; arşivi doğrulananlar kalır, eksik kalırsa LTFJ ve KDFW → **Kaan onayı (2026-12-18)**                                               | 0–1   |
| AK-03 | Erişim oturum süresi (AK-12'ye bağlı)          | 1 ay → **Kaan kararı (2026-12-18): 6 ay**                                                                                                                              | 0     |
| AK-04 | SHGM veya okulun frazeoloji kaynağı var mı    | Varsa Phraseology'ye eklenir                                                                                                                                           | 3     |
| AK-05 | Tarayıcı Whisper modeli ve nereden yüklenecek | `whisper-base.en` (nicemlenmiş); ilk kullanımda Hugging Face'ten indirilip tarayıcıda önbelleğe alınır. Alternatif: model dosyaları repoda (her dosya ≤ 25 MiB olmalı) | 4     |
| AK-06 | Telefonda model ağır gelirse                  | `whisper-tiny.en`'e düş                                                                                                                                                | 4     |
| AK-07 | Clip Library onayları repoya nasıl işlenir    | İndirilen değişiklik dosyası → orkestratör PR açar                                                                                                                     | 1     |
| AK-08 | Üretimde yalnızca `approved` mı               | Evet                                                                                                                                                                   | 0     |
| AK-09 | Sesli readback kayıtları saklansın mı         | Son 50, ayardan kapatılabilir                                                                                                                                          | 4     |
| AK-10 | Arayüz varsayılan dili                        | Türkçe                                                                                                                                                                 | 0     |
| AK-11 | LiveATC izin maili | Kaan gönderdi; yanıt (2026-12-18): eğitim amaçlı kullanım serbest, satış yok. Otomatik indirme izni yok, arşivleri Kaan elle indirir (`05` §1) | — |
| AK-12 | Barındırma ve erişim | Cloudflare Pages + Access kurulmayacak (Kaan kararı, 2026-12-18). `CLAUDE.md`'deki Cloudflare kuralı Kaan'ın isteğiyle kaldırıldı. Barındırma ve erişim hedefi henüz belirlenmedi. | 0 |
| AK-13 | Sentetik telsiz konuşması (ElevenLabs, eğitim amaçlı) | `source: "synthetic"` kabul, ekranda "Sentetik, eğitim amaçlı" rozeti, önceden üretim (uygulama dış servis çağırmaz) → **Kaan onayladı (2026-12-18)** | 1 |
