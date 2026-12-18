# 02 — Ekip ve Roller

Ana Claude Code oturumu **orkestratör**dür (`CLAUDE.md`). Alt ajanlar `.claude/agents/` altındadır.

| Rol                  | Dosya            | Sorumluluk                                                                   | Sahip olduğu yerler                                                                       |
| -------------------- | ---------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Orkestratör          | `CLAUDE.md`      | Aşama planı, görev dağıtımı, Kaan ile iletişim, onay                         | `docs/`, `content-work/tasks/`                                                            |
| Araştırmacı          | `researcher`     | Frazeoloji kaynakları, kaza raporları, havalimanı/frekans bilgisi            | `content-work/research/`, `data/sources.json`                                             |
| Ses mühendisi        | `audio-engineer` | Kesme, normalleştirme, Whisper taslak transkript, zaman damgaları            | `scripts/audio/`, `content-work/raw/` (repo dışı), `public/audio/`                        |
| İçerik yazarı        | `content-writer` | Sorular, readback öğeleri, açıklamalar (TR/EN), kartlar, vakalar, senaryolar | `data/**` (draft)                                                                         |
| Doğruluk kontrolcüsü | `fact-checker`   | Frazeoloji, readback kuralları, vaka özetleri kaynakla eşleşiyor mu          | `reviewed` durumu                                                                         |
| Platform geliştirici | `platform-dev`   | İskelet, şemalar, doğrulama, depolama, konuşma tanıma motoru, puanlama, CI   | `src/schemas`, `src/lib`, `src/speech`, `src/storage`, `scripts/` (ses hariç), `.github/` |
| Frontend geliştirici | `frontend-dev`   | Ekranlar, oynatıcı, akışlar, i18n                                            | `src/features`, `src/ui`                                                                  |
| Test mühendisi       | `qa-tester`      | E2E, kabul testleri, puanlama doğruluk testi, aşama test raporu              | `tests/`, `docs/test-reports/`                                                            |

## Devir kuralları

- İçerik akışı: `draft` (yazar) → `reviewed` (kontrolcü) → `approved` (**yalnızca Kaan**). Transkriptler de aynı: `draft` (Whisper) → `reviewed` (yazar düzeltti) → `approved` (Kaan dinleyip onayladı).
- Kod değişikliği: dal → PR → CI yeşil → qa-tester (aşama planı istiyorsa) → birleştirme.
- Ajanlar Kaan'a doğrudan yazmaz; her şey orkestratör üzerinden.
- Hiçbir ajan sesi "dinleyemez". Transkript doğruluğu Whisper + Kaan onayıyla sağlanır.
