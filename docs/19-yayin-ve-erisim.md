# 19 — Yayın ve Erişim

## 1. Repo ve dallar

- Repo **özel**. Görünürlüğü yalnızca Kaan değiştirir.
- `main` korumalı; dal adları `feat/…`, `content/…`, `fix/…`; PR + CI yeşil + gerekiyorsa qa-tester.
- Commit mesajları İngilizce, kısa.

## 2. Barındırma ve erişim
Kaan kararı (2026-12-18): Cloudflare Pages + Access kurulumu yapılmayacak. Barındırma hedefi henüz belirlenmedi (AK-12).

## 3. Sınırlar

- Cloudflare Pages: dosya başına 25 MiB, ücretsiz planda site başına 20.000 dosya, ayda 500 derleme.
- Zero Trust ücretsiz plan: 50 kullanıcıya kadar.
- GitHub: 100 MiB üstü dosya reddedilir, repo 1 GB altında kalmalı.

## 4. Yasaklar

- GitHub Pages veya herkese açık başka bir yere yayın yok.
- JavaScript tabanlı şifre ekranı yok (koruma sağlamaz).
- Repo ayarları, gizli anahtarlar, Cloudflare ayarları ajanlar tarafından değiştirilmez; adımları Kaan yapar.
