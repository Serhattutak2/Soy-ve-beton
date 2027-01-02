# Geri test (dakika dakika tekrar oynatma)

Veri: StatsBomb açık verisi (2015/16 Premier League, Serie A, LaLiga, Ligue 1, Bundesliga kısmi; 1.551 maç, olay bazında şut/xG/korner/kart)
ve aynı sezonun maç öncesi kapanış oranları (Pinnacle 1X2, piyasa ortalaması 2.5 alt/üst).

Çalıştırma: `python3 extract.py && python3 join.py && node run.js 0 && node eval.js && node oos.js`
(önce odds CSV'lerini /tmp/bt/odds altına indir: SirCrLs/IA-PrediccionFutbolistica footballdata/Big 5 Leagues)

Her maç 15, 20, … 40, devre arası, 50, … 85. dakikalarda eklentinin core.js'iyle analiz edilir; tarama mantığıyla (olasılık %60-80, güven ≥70, tur başına en fazla 2) tahmin seçilir,
maç sonunda sonuçlandırılır. "Site oranı" gerçek değildir: sadece maç öncesi oran + skor + dakika bilen, %6 kâr paylı bir benzetimdir.

Ocak 2027 sonucu: v2.7 %73,2 tuttu (model %75,1 demişti) → ayarlanmış v2.8 %76,7 (model %74,9), görülmemiş maçlarda.
Momentum/baskı sinyali tahmini iyileştirmedi (kapalı). Canlı xG öncül gücü 0.83 → 2.5, iyimserlik düzeltmesi 0.9.

## Basketbol (NBA, 12.929 maç, 2011–2022)
Veri: flancast90/sportsbookreview-scraper (çeyrek skorları + kapanış moneyline/barem). Karar anları: 1. çeyrek sonu, devre, 3. çeyrek sonu.
Sonuç: kazanan %74+ → %77,9 tuttu (ayar sonrası model %78,2). Toplam sayı (alt/üst) her ayarda %50 (yazı-tura) → sadece bilgi.

## Voleybol (270 maç, sayı sayı, DataVolley .dvw dosyaları — çoğu NCAA kadın)
Karar anları: her set başı ve set içinde 10/20/30/40. sayı. Model temkinliydi (%78 → gerçek %85). priorSd 0.24 → 0.32.
