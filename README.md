# Park Et Usta

Açık dünya şehirde araba sürme, park etme, ehliyet sınavı ve görevler (iOS, Capacitor, three.js).

- `app/` — oyunun tamamı (index.html + game.js + assets, çevrimdışı)
- `mobile/` — iOS sarmalayıcı (yalnızca yatay ekran)
- `.github/workflows/sim.yml` — iPhone simülatöründe açılış + otomatik sürüş testi (ekran görüntüsü + FPS günlüğü, TestFlight kotası harcamaz)
- `.github/workflows/ios.yml` — derleme; commit mesajında `[testflight]` varsa TestFlight'a yükler
- `.github/workflows/appstore.yml` — App Store Connect işlemleri; `store/adim.txt` değişince o adımı çalıştırır (hazirlik / bilgiler / gonder / durum)

Gerekli gizli anahtarlar: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `IOS_TEAM_ID`
