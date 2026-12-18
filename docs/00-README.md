# ATC Talk — Claude Code Direktif Seti

Bu klasör, ATC Talk web uygulamasının Claude Code ile baştan sona üretilmesi için gereken her şeyi içerir: kapsam, mimari, veri şemaları, modül tanımları, içerik hattı, aşama planı, test ve yayın kuralları, alt ajan istemleri ve şablonlar.

ATC Talk, Kaan'ın gerçek ATC kayıtları (LiveATC arşivleri) ve kaza raporu transkriptleriyle telsiz anlama, readback ve frazeoloji pratiği yaptığı **kişisel, girişli** bir sitedir.

- **Ürün sahibi ve onaylayan:** Kaan (GitHub: `KaanErturkuner`)
- **Kaynak tasarım dokümanı:** "ATC Talk tasarım dokümanı" (Claude Doc). Çelişki olursa önce Kaan'ın yazılı kararı, sonra bu set, sonra o doküman geçerlidir.
- **Sürüm:** Direktif seti v1.0 — 18 Aralık 2026
- **v1'e taşınan özellikler:** sesli readback puanlama, tam uçuş senaryosu, gizli bilgi testi (Catch the Details), aksan setleri.

---

## 1. Dosya haritası

| Dosya                           | İçerik                                                          |
| ------------------------------- | --------------------------------------------------------------- |
| `00-README.md`                  | Bu dosya: harita, kurulum, ilk mesaj                            |
| `01-vizyon-ve-kapsam.md`        | Amaç, kullanıcı, v1 kapsamı, kapsam dışı, başarı ölçütleri      |
| `02-ekip-ve-roller.md`          | Orkestratör + 7 alt ajan, sorumluluklar, devir kuralları        |
| `03-mimari.md`                  | Teknoloji, klasör yapısı, ses, konuşma tanıma, depolama, erişim |
| `04-veri-semalari.md`           | Kesit, vaka, kart, senaryo, ilerleme şemaları ve örnek JSON     |
| `05-kaynak-ve-telif.md`         | LiveATC şartları, NTSB/UEİM, frazeoloji kaynakları, kurallar    |
| `06-modul-frequency.md`         | Dinle ve anla                                                   |
| `07-modul-dictation.md`         | Yazıya dökme ve kelime karşılaştırma                            |
| `08-modul-readback.md`          | Readback pratiği + **sesli readback puanlama**                  |
| `09-modul-phraseology.md`       | Frazeoloji kartları (Leitner)                                   |
| `10-modul-mayday-files.md`      | Kaza raporu transkriptleri                                      |
| `11-modul-full-flight.md`       | **Tam uçuş senaryosu**                                          |
| `12-modul-catch-the-details.md` | **Gizli bilgi testi**                                           |
| `13-modul-accent-sets.md`       | **Aksan setleri**                                               |
| `14-modul-clip-library.md`      | Kayıt yükleme, kesme, etiketleme, transkript onayı              |
| `15-modul-logbook.md`           | İlerleme panosu                                                 |
| `16-icerik-hatti.md`            | İndir → kes → Whisper → incele → onayla akışı                   |
| `17-asama-plani.md`             | Aşama 0–8, görevler, bitti tanımı, onay kapıları                |
| `18-kalite-ve-test.md`          | Test stratejisi ve kabul testleri                               |
| `19-yayin-ve-erisim.md`         | Özel repo, Cloudflare Pages, Cloudflare Access, dal ve PR akışı |
| `20-backlog.md`                 | Sonraki sürüm fikirleri                                         |
| `21-acik-kararlar.md`           | Açık kararlar (AK-xx) ve öneriler                               |
| `CLAUDE.md`                     | Repo köküne konacak orkestratör talimatı                        |
| `agents/*.md`                   | Claude Code alt ajan dosyaları                                  |
| `templates/*.md`                | Görev kartı, aşama raporu, kesit inceleme, onay isteği          |

## 2. Kurulum (Kaan'ın adımları)

Bu adımlar hesap açma ve şartları kabul etme içerdiği için Kaan tarafından yapılır; ajanlar yapmaz.

1. GitHub'da **özel (private)** repo oluştur. Ad önerisi: `atc-talk` (AK-01).
2. Cloudflare hesabı aç (ücretsiz), Zero Trust'ı ücretsiz planla etkinleştir.
3. Repoyu klonla ve bu seti şöyle yerleştir:
   ```
   atc-talk/
   ├── CLAUDE.md               ← bu setteki CLAUDE.md
   ├── .claude/agents/         ← agents/*.md
   └── docs/                   ← 00–21 numaralı dosyalar ve templates/
   ```
4. Bilgisayarında `ffmpeg` ve Python 3.10+ olsun (kesme ve Whisper için). Kurulum komutlarını Claude Code Aşama 0'da söyler; kurulumu sen onaylarsın.
5. Repo kökünde Claude Code'u başlat ve ilk mesaj olarak şunu yaz:

```
docs/00-README.md ve CLAUDE.md'yi oku. Aşama 0'ı başlat: önce beni engelleyen açık kararları sor.
```

## 3. Çalışma kuralı

Her aşamanın sonunda orkestratör Kaan'a kısa bir rapor ve onay sorusu gönderir. **Kaan "onay" demeden sonraki aşamaya geçilmez.**
