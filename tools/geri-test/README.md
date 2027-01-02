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

## Güven testleri (Ocak 2027)
- Devre arası, 25.561 maç (5 lig, 2005/06–2018/19): %74+ tahminler %80,0 tuttu (%95 aralık %79,6–80,5); her sezon %78–81, her lig %79–80,5; farklı rastgele tohumla %80,1.
- Dakika dakika futbol (görülmemiş 1.034 maç): %75,5 (%72,6–78,5). Giriş oranı bekle: %78,3 (%68,3–87,7, az örnek).
- NBA kazanan %74+: %77,9 (%76,8–79,0), 11 sezonun hepsi %75,7–80,0.
- Voleybol %74+ (priorSd 0.32): %84,8 (maç bazlı aralık ≈ %82–88), veri çoğunlukla NCAA kadın.

## Korner/kart ve turnuvalar (Ocak 2027)
- Korner Üst %74+ %77–80, Kart Üst (45. dk sonrası) %80–82 → oynanabilir. Korner Alt / Kart Alt iyimser (%72–75) → bilgi.
- 2015/16 dakika dakika, korner/kart dahil: görülmemiş maçlarda %78,6 (%77,7–79,5).
- 527 oransız maç (Dünya Kupası 18/22, Euro 20/24, Copa 24, Afrika 23, ISL, Ligue 1 21-23, Bundesliga 23/24): %74 eşikte %75,8, %78 eşikte %80,6 → oran yoksa %78 şartı.

## Tam sistem simülasyonu (tam-sistem/, Ocak 2027)
Eklentinin kendisi headless Chrome'da çalışır; Flashscore ve SofaScore beslemeleri geçmiş maçlarla (StatsBomb + kapanış oranları) taklit edilir,
20 maç aynı anda, 15 tarama anı. `PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=1 python3 sim.py <gün> <başlangıç> [sonuçlandırma taraması]`, sonra `node ev.js`.
- v1 (340 maç): %78,6; korner %74,4 (erken kornerlere fazla güven, 70+ dk %63).
- Korner ayarı: cornerBc 0.45 → 4, 70. dk sonrası korner bilgi modu.
- Aynı 160 maçta: %78,0 → %82,3 (korner %73,2 → %82,3). Yeni 160 maçta %82,8 (%80,7–84,8).
- Eklentinin otomatik sonuçlandırması 1.248/1.248 doğru.

## Nesine oranlı tam sistem simülasyonu (Ocak 2027)
Gerçek Nesine canlı kâr payı ölçüldü: %25–30 (ör. 1.91/2.61/2.58 → toplam %129). Simülasyonda "Nesine" = maç öncesi güç + skor + dakika + korner/kart sayısını bilen (şut/xG bilmeyen) site modeli.
- Kâr payı %25, 160 maç: 48 tahmin, %87,5 tuttu, ort. oran 1.43, +12,2 birim (ROI +%25).
- Kâr payı %10, aynı maçlar: 152 tahmin, %82,9 tuttu, ort. oran 1.45, +30,7 birim (ROI +%20).
Uyarı: kâr, sitenin canlı şut/xG'yi fiyatlamamasından geliyor; gerçek Nesine bunu yapıyorsa kâr daha düşük olur. Gerçek ölçüm: eklentinin otomatik sonuçlandırdığı kayıtlar (oddsAt).
