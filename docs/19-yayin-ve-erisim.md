# 19 — Yayın ve Erişim

## 1. Repo ve dallar

- Repo **özel**. Görünürlüğü yalnızca Kaan değiştirir.
- `main` korumalı; dal adları `feat/…`, `content/…`, `fix/…`; PR + CI yeşil + gerekiyorsa qa-tester.
- Commit mesajları İngilizce, kısa.

## 2. Cloudflare Pages + Access (Kaan'ın adımları, PLT yazar)

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `ATCTalk` reposunu seç (AK-01) (Cloudflare'in GitHub uygulamasına yalnızca bu repoya erişim ver).
2. Build: framework Vite, komut `npm run build`, çıktı `dist`.
3. Zero Trust → Access → Applications → Add → Self-hosted:
   - Domain: `<proje>.pages.dev` ve `*.<proje>.pages.dev` (proje adı Pages'te seçilir) (önizlemeler).
   - Policy: Allow → Emails → Kaan'ın e-postası. Başka kimse yok.
   - Giriş yöntemi: One-time PIN.
   - Oturum süresi: 6 ay (AK-03).
4. Pages proje ayarlarında önizleme dağıtımları için Access politikasını da aç.
5. Test (TEST ajanı + Kaan): gizli pencerede `https://atc-talk.pages.dev/` ve `https://atc-talk.pages.dev/audio/<bir dosya>.mp3` → Access giriş sayfası. Bu test geçmeden Aşama 1'e geçilmez.

Not: Kurulum adımlarındaki menü adları Cloudflare arayüzü değiştikçe değişebilir; PLT Aşama 0'da güncel Cloudflare dokümanından doğrular.

## 3. Sınırlar

- Cloudflare Pages: dosya başına 25 MiB, ücretsiz planda site başına 20.000 dosya, ayda 500 derleme.
- Zero Trust ücretsiz plan: 50 kullanıcıya kadar.
- GitHub: 100 MiB üstü dosya reddedilir, repo 1 GB altında kalmalı.

## 4. Yasaklar

- GitHub Pages veya herkese açık başka bir yere yayın yok.
- JavaScript tabanlı şifre ekranı yok (koruma sağlamaz).
- Repo ayarları, gizli anahtarlar, Cloudflare ayarları ajanlar tarafından değiştirilmez; adımları Kaan yapar.
