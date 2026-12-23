# Uzun Yol

Tır ve nakliye patronu oyunu (iOS, Capacitor, three.js). Tamamen çevrimdışı çalışır.

- `app/` — oyunun tamamı
- `mobile/` — iOS sarmalayıcı (dikey ekran)
- `.github/workflows/sim.yml` — iPhone simülatöründe açılış ve sürüş testi (TestFlight kotası harcamaz)
- `.github/workflows/ios.yml` — derleme; commit mesajında `[testflight]` varsa TestFlight'a yükler
- `.github/workflows/appstore.yml` — App Store Connect işlemleri; `store/adim.txt` değişince o adımı çalıştırır

Harita ve yol çizgileri: Natural Earth (kamu malı).
