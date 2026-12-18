# 19 — Yayın ve Erişim

## 1. Repo ve dallar

- Repo **özel**. Görünürlüğü yalnızca Kaan değiştirir.
- `main` korumalı; dal adları `feat/…`, `content/…`, `fix/…`; PR + CI yeşil + gerekiyorsa qa-tester.
- Commit mesajları İngilizce, kısa.

## 2. Yayın

Kaan kararı (2026-12-18): yayın GitHub Pages'te. `.github/workflows/pages.yml` her push'ta test eder, `VITE_BASE=/ATCTalk/` ile derler ve yayınlar. Repo ayarında Pages kaynağı "GitHub Actions" olmalı (Kaan adımı).

## 3. Sınırlar

- GitHub: 100 MiB üstü dosya reddedilir, repo 1 GB altında kalmalı.

## 4. Yasaklar

- Yayın yalnızca GitHub Pages'te; başka herkese açık kopya yok.
- JavaScript tabanlı şifre ekranı yok (koruma sağlamaz).
- Repo ayarları ve gizli anahtarlar ajanlar tarafından değiştirilmez; adımları Kaan yapar.
