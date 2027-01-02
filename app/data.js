// Oyunun bütün içerik verisi: şehirler, yollar, yükler, araçlar, olaylar, hikâye.
// Bölge kodları: MA Marmara, EG Ege, AK Akdeniz, IC İç Anadolu, KA Karadeniz, DO Doğu, GD Güneydoğu
const C = `1 Adana 35.32 37.00 AK 5|2 Adıyaman 38.28 37.76 GD 2|3 Afyon 30.54 38.76 EG 3|4 Ağrı 43.05 39.72 DO 2|5 Amasya 35.83 40.65 KA 2|6 Ankara 32.85 39.93 IC 8|7 Antalya 30.71 36.89 AK 6|8 Artvin 41.82 41.18 KA 1|9 Aydın 27.84 37.85 EG 3|10 Balıkesir 27.89 39.65 MA 3|11 Bilecik 29.98 40.14 MA 1|12 Bingöl 40.50 38.88 DO 1|13 Bitlis 42.11 38.40 DO 1|14 Bolu 31.61 40.73 KA 2|15 Burdur 30.29 37.72 AK 1|16 Bursa 29.06 40.19 MA 6|17 Çanakkale 26.41 40.15 MA 2|18 Çankırı 33.61 40.60 IC 1|19 Çorum 34.95 40.55 KA 2|20 Denizli 29.09 37.78 EG 4|21 Diyarbakır 40.23 37.91 GD 4|22 Edirne 26.56 41.68 MA 2|23 Elazığ 39.22 38.67 DO 3|24 Erzincan 39.49 39.75 DO 1|25 Erzurum 41.27 39.90 DO 3|26 Eskişehir 30.52 39.78 IC 4|27 Gaziantep 37.38 37.07 GD 6|28 Giresun 38.39 40.91 KA 2|29 Gümüşhane 39.48 40.46 KA 1|30 Hakkari 43.74 37.57 DO 1|31 Hatay 36.16 36.20 AK 4|32 Isparta 30.55 37.76 AK 2|33 Mersin 34.64 36.81 AK 5|34 İstanbul 28.98 41.04 MA 12|35 İzmir 27.14 38.42 EG 8|36 Kars 43.10 40.60 DO 1|37 Kastamonu 33.78 41.38 KA 2|38 Kayseri 35.49 38.73 IC 4|39 Kırklareli 27.22 41.73 MA 2|40 Kırşehir 34.17 39.15 IC 1|41 Kocaeli 29.92 40.77 MA 6|42 Konya 32.48 37.87 IC 5|43 Kütahya 29.98 39.42 EG 2|44 Malatya 38.32 38.35 DO 3|45 Manisa 27.43 38.61 EG 4|46 Kahramanmaraş 36.93 37.58 AK 3|47 Mardin 40.74 37.31 GD 2|48 Muğla 28.36 37.21 EG 3|49 Muş 41.49 38.74 DO 1|50 Nevşehir 34.71 38.62 IC 1|51 Niğde 34.68 37.97 IC 2|52 Ordu 37.88 40.98 KA 2|53 Rize 40.52 41.02 KA 2|54 Sakarya 30.40 40.77 MA 4|55 Samsun 36.33 41.29 KA 4|56 Siirt 41.94 37.93 GD 1|57 Sinop 35.15 42.02 KA 1|58 Sivas 37.02 39.75 IC 3|59 Tekirdağ 27.51 40.98 MA 4|60 Tokat 36.55 40.32 KA 2|61 Trabzon 39.72 41.00 KA 4|62 Tunceli 39.55 39.11 DO 1|63 Şanlıurfa 38.79 37.16 GD 4|64 Uşak 29.41 38.68 EG 2|65 Van 43.38 38.50 DO 3|66 Yozgat 34.81 39.82 IC 1|67 Zonguldak 31.79 41.45 KA 2|68 Aksaray 34.03 38.37 IC 2|69 Bayburt 40.23 40.26 KA 1|70 Karaman 33.22 37.18 IC 1|71 Kırıkkale 33.51 39.85 IC 2|72 Batman 41.13 37.88 GD 2|73 Şırnak 42.46 37.52 GD 1|74 Bartın 32.34 41.63 KA 1|75 Ardahan 42.70 41.11 DO 1|76 Iğdır 44.04 39.92 DO 1|77 Yalova 29.27 40.65 MA 1|78 Karabük 32.62 41.20 KA 2|79 Kilis 37.12 36.72 GD 1|80 Osmaniye 36.25 37.07 AK 2|81 Düzce 31.16 40.84 KA 2`;
export const CITY = {};
for (const r of C.split('|')) {
  const [id, n, lo, la, reg, pop] = r.split(' ');
  CITY[id] = { id: +id, n, lo: +lo, la: +la, x: (lo - 25.5) * 51.8, y: (42.3 - la) * 66.7, reg, pop: +pop };
}
export const REG = { MA: 'Marmara', EG: 'Ege', AK: 'Akdeniz', IC: 'İç Anadolu', KA: 'Karadeniz', DO: 'Doğu Anadolu', GD: 'Güneydoğu' };
export const REGX = { ...REG, YD: 'Komşu ülkeler', AV: 'Avrupa' };

import { ROADS } from './roads.js';
import { EK } from './metin.js';
import { ILCE } from './ilce.js';
// Avrupa (AV): ayrı belge ister
const EU = `109 Belgrad 20.46 44.82 5 Sırbistan|110 Zagreb 15.98 45.81 4 Hırvatistan|111 Budapeşte 19.04 47.50 6 Macaristan|112 Viyana 16.37 48.21 6 Avusturya|113 Prag 14.42 50.09 6 Çekya|114 Münih 11.58 48.14 7 Almanya|115 Berlin 13.40 52.52 8 Almanya|116 Varşova 21.01 52.23 6 Polonya|117 Milano 9.19 45.46 8 İtalya|118 Frankfurt 8.68 50.11 8 Almanya|119 Rotterdam 4.48 51.92 8 Hollanda|120 Paris 2.35 48.86 9 Fransa|121 Lyon 4.84 45.76 5 Fransa|122 Barselona 2.17 41.39 6 İspanya|123 Madrid -3.70 40.42 7 İspanya|124 Hamburg 9.99 53.55 7 Almanya|125 Atina 23.73 37.98 6 Yunanistan|126 Trieste 13.77 45.65 4 İtalya`;
const EU2 = `127 Filibe 24.75 42.15 3 Bulgaristan AV|128 Varna 27.91 43.21 3 Bulgaristan AV|129 Burgaz 27.47 42.50 2 Bulgaristan AV|130 Köstence 28.63 44.18 3 Romanya AV|131 Kaloşvar 23.60 46.77 3 Romanya AV|132 Üsküp 21.43 42.00 3 K.Makedonya AV|133 Tiran 19.82 41.33 3 Arnavutluk AV|134 Priştine 21.17 42.66 3 Kosova AV|135 Saraybosna 18.41 43.86 3 Bosna AV|136 Ljubljana 14.51 46.05 3 Slovenya AV|137 Graz 15.44 47.07 3 Avusturya AV|138 Bratislava 17.11 48.15 4 Slovakya AV|139 Krakov 19.94 50.06 4 Polonya AV|140 Gdansk 18.65 54.35 4 Polonya AV|141 Poznan 16.93 52.41 3 Polonya AV|142 Leipzig 12.37 51.34 4 Almanya AV|143 Köln 6.96 50.94 6 Almanya AV|144 Stuttgart 9.18 48.78 6 Almanya AV|145 Nürnberg 11.08 49.45 4 Almanya AV|146 Zürih 8.54 47.37 5 İsviçre AV|147 Cenevre 6.14 46.20 3 İsviçre AV|148 Brüksel 4.35 50.85 5 Belçika AV|149 Amsterdam 4.90 52.37 6 Hollanda AV|150 Lille 3.06 50.63 4 Fransa AV|151 Marsilya 5.37 43.30 5 Fransa AV|152 Toulouse 1.44 43.60 4 Fransa AV|153 Bordo -0.58 44.84 4 Fransa AV|154 Valensiya -0.38 39.47 4 İspanya AV|155 Zaragoza -0.88 41.65 3 İspanya AV|156 Sevilla -5.98 37.39 4 İspanya AV|157 Lizbon -9.14 38.72 5 Portekiz AV|158 Porto -8.61 41.15 4 Portekiz AV|159 Torino 7.69 45.07 4 İtalya AV|160 Bologna 11.34 44.49 4 İtalya AV|161 Roma 12.50 41.90 7 İtalya AV|162 Napoli 14.27 40.85 5 İtalya AV|163 Kopenhag 12.57 55.68 5 Danimarka AV|164 Stockholm 18.07 59.33 5 İsveç AV|165 Göteborg 11.97 57.71 4 İsveç AV|166 Londra -0.13 51.51 8 İngiltere AV|167 Vilnius 25.28 54.69 3 Litvanya AV|168 Riga 24.11 56.95 3 Letonya AV|169 Strazburg 7.75 48.58 3 Fransa AV|170 Kişinev 28.86 47.01 3 Moldova AV|171 Gence 46.36 40.68 3 Azerbaycan YD|172 Kutaisi 42.70 42.27 2 Gürcistan YD|173 Urumiye 45.07 37.55 3 İran YD|174 Tahran 51.39 35.69 8 İran YD|175 Musul 43.13 36.34 4 Irak YD|176 Bağdat 44.37 33.31 7 Irak YD|177 Süleymaniye 45.43 35.56 3 Irak YD|178 Basra 47.81 30.51 5 Irak YD`;
for (const r of EU2.split('|')) { const [id, n, lo, la, pop, ul, reg] = r.split(' '); CITY[id] = { id: +id, n, lo: +lo, la: +la, x: (lo - 25.5) * 51.8, y: (42.3 - la) * 66.7, reg, pop: +pop, ul }; }
export const yd = c => c > 100 && c < 1000, il = c => CITY[c].il || c;
for (const r of EU.split('|')) { const [id, n, lo, la, pop, ul] = r.split(' '); CITY[id] = { id: +id, n, lo: +lo, la: +la, x: (lo - 25.5) * 51.8, y: (42.3 - la) * 66.7, reg: 'AV', pop: +pop, ul }; }
// Yurt dışı (YD): sınır kapısından geçilen şehirler
for (const [id, n, lo, la, pop, ul] of [[101, 'Sofya', 23.32, 42.7, 5, 'Bulgaristan'], [102, 'Bükreş', 26.1, 44.43, 6, 'Romanya'], [103, 'Selanik', 22.94, 40.64, 5, 'Yunanistan'], [104, 'Batum', 41.64, 41.64, 3, 'Gürcistan'], [105, 'Tiflis', 44.8, 41.7, 5, 'Gürcistan'], [106, 'Bakü', 49.6, 40.4, 6, 'Azerbaycan'], [107, 'Tebriz', 46.29, 38.08, 5, 'İran'], [108, 'Erbil', 44.01, 36.19, 5, 'Irak']]) CITY[id] = { id, n, lo, la, x: (lo - 25.5) * 51.8, y: (42.3 - la) * 66.7, reg: 'YD', pop, ul };
export const TRC = Object.values(CITY).filter(c => c.id < 100);
// Yol ağı: M = otoyol, D = devlet yolu
const M = '22-34 34-41 41-54 54-81 81-14 14-6 34-77 77-16 16-10 10-45 45-35 35-9 9-20 6-68 68-51 51-1 1-33 1-80 80-27 27-63 17-59 80-31';
const D = '22-39 39-59 22-59 59-34 17-10 17-16 16-11 11-26 11-54 16-43 43-26 26-6 43-3 43-64 64-3 64-20 10-43 45-64 9-48 48-20 48-7 20-15 15-32 15-7 32-3 32-7 32-42 3-42 3-6 3-26 42-6 42-68 42-70 42-7 70-33 70-51 33-7 6-71 71-40 71-66 71-19 71-18 6-18 18-37 18-78 14-78 81-67 67-74 74-78 78-37 74-37 37-57 57-55 37-19 19-55 19-5 19-66 5-55 5-60 60-58 60-52 66-58 66-38 40-50 40-38 50-68 50-38 50-51 51-38 38-58 38-46 38-44 38-1 58-44 58-24 58-28 55-52 52-28 28-61 61-53 61-29 29-69 29-24 69-25 53-8 53-25 8-75 8-25 75-36 36-25 36-76 76-4 4-25 4-65 25-24 25-12 25-49 24-62 62-23 23-44 23-12 23-21 12-49 12-21 49-13 13-65 13-56 65-30 30-73 73-56 73-47 56-72 72-21 72-47 47-21 47-63 63-21 63-2 2-44 2-46 2-27 44-46 46-27 46-80 27-79 79-31 41-77 54-14';
// Tek gidiş geliş dağ ve taşra yolları; geri kalan devlet yolları bölünmüş
const TEK = new Set('12-21 12-25 24-62 62-23 13-56 65-30 30-73 73-56 8-75 75-36 29-69 69-25 53-25 8-25 37-57 74-37 78-37 18-37 37-19 60-52 58-28 38-46 2-44 32-42 42-7 33-7 10-43 67-74 74-78 49-13 25-49 12-49 2-46 36-76 56-72 75-105 73-108'.split(' '));
// Karayolu numaraları
const NO = {}; for (const [n, l] of Object.entries({ 'O-3': '22-34', 'O-4': '34-41 41-54 54-81 81-14 14-6', 'O-5': '34-77 77-16 16-10 10-45 45-35', 'O-6': '17-59', 'O-31': '35-9 9-20', 'O-21': '6-68 68-51 51-1', 'O-51': '1-33', 'O-52': '1-80 80-27 27-63', 'O-53': '80-31', 'D-010': '67-74 57-55 55-52 52-28 28-61 61-53 53-8 53-104', 'D-100': '41-34 54-41 81-54 14-81 22-39 19-55 24-25 25-24 4-25 4-107', 'D-200': '17-10 17-16 16-11 11-26 26-6 6-71 71-66 66-58 58-24', 'D-750': '6-14 51-68', 'D-300': '64-35 64-3 3-42 42-68 50-68 50-38 38-44 23-44 23-12 12-49 49-13 13-65', 'D-400': '27-80 80-1 33-1 48-20 48-7 33-7 70-33 63-47 47-63 47-73 73-47 30-73', 'D-650': '11-54 43-26 43-3 32-7 15-7', 'D-715': '42-6 42-70', 'D-850': '60-52 60-58 58-44', 'D-885': '61-29 29-24 23-21', 'D-950': '8-25 12-21 47-21', 'D-260': '71-40 40-38', 'D-110': '59-34 39-59' })) for (const e of l.split(' ')) NO[e] = n;
export const EDGES = [], ADJ = {};
const km = (a, b) => { const k = Math.PI / 180, x = (b.lo - a.lo) * k * Math.cos((a.la + b.la) / 2 * k), y = (b.la - a.la) * k; return Math.hypot(x, y) * 6371; };
// Kenarın haritadaki çizgisi: gerçek yol verisi varsa o, yoksa arazide kıvrılan bir yol
function line(a, b, mot, fer) {
  const A = CITY[a], B = CITY[b], r0 = ROADS[a + '-' + b], rv = ROADS[b + '-' + a], r = r0 || rv; if (r) { const p = []; if (!r0) { for (let i = r.length - 2; i >= 0; i -= 2) p.push([r[i], r[i + 1]]); return p.map((q, i) => { const u = p[Math.max(0, i - 1)], v = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, k = i && i < p.length - 1 ? 2.1 : 0; return [q[0] - (v[1] - u[1]) / l * k, q[1] + (v[0] - u[0]) / l * k]; }); } for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]); return p; }
  const p = [], n = 14, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), s = (a * 7 + b * 13) % 11, w = Math.min(7, L * .07) * (mot ? .5 : 1); for (let i = 0; i <= n; i++) { const t = i / n, q = fer ? 0 : Math.sin(t * Math.PI) * w * (Math.sin(t * 9 + s) + .5 * Math.sin(t * 19 + s * 2)); p.push([A.x + dx * t - dy / L * q, A.y + dy * t + dx / L * q]); } return p;
}
const add = (s, mot, fer) => s.split(' ').forEach(e => {
  const [a, b] = e.split('-').map(Number), pts = line(a, b, mot, fer), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  let g = 0; for (let i = 1; i < pts.length; i++) { const f = q => ({ lo: q[0] / 51.8 + 25.5, la: 42.3 - q[1] / 66.7 }); g += km(f(pts[i - 1]), f(pts[i])); }
  const d = km(CITY[a], CITY[b]), o = { i: EDGES.length, a, b, mot: !!mot, fer: !!fer, k: fer ? 'gemi' : mot ? 'oto' : TEK.has(e) ? 'tek' : 'bol', no: NO[e] || (fer ? 'Ro-Ro' : mot ? 'Otoyol' : yd(a) || yd(b) ? 'E yolu' : 'Devlet yolu'), pts, cum, km: Math.round(fer ? 2150 : Math.min(d * 1.75, Math.max(d * 1.08, g * 1.0))) };
  EDGES.push(o); (ADJ[a] ??= []).push(o); (ADJ[b] ??= []).push(o);
});
add(M, true); add(D, false);
add('22-101 101-102 22-103 101-103 53-104 104-105 105-106 75-105 4-107 107-106 73-108', false);
add('101-109 109-110 109-111 111-112 112-113 112-114 113-115 113-118 114-118 114-117 118-119 118-124 124-115 115-116 116-113 119-120 120-121 121-117 121-122 122-123 120-118 103-125 103-109 110-126 126-117 110-112 102-111 119-124', true);
add('34-126', false, true);
// Otoyola paralel ücretsiz yollar
add('41-34 54-41 81-54 14-81 6-14 27-80 80-1 33-1 51-68', false);
// Genişleyen dış ağ
add('101-127 127-22 129-128 128-130 130-102 129-22 102-131 131-111 101-132 132-103 132-134 134-109 132-133 133-125 109-135 135-110 110-136 136-126 136-137 137-112 112-138 138-111 138-139 139-116 139-141 141-116 141-115 140-116 140-141 113-142 142-115 113-145 145-114 145-142 145-118 118-143 143-119 143-148 118-144 144-114 144-146 146-117 146-147 147-121 144-169 169-120 169-146 148-119 119-149 148-150 150-120 150-166 121-151 151-122 151-159 159-117 159-121 122-155 155-123 155-152 152-153 153-120 152-151 122-154 154-123 154-156 156-123 156-157 157-123 157-158 158-123 158-153 117-160 160-126 160-161 161-162 143-124 124-163 163-165 165-164 116-167 167-168 131-170 102-170 109-131 149-124', true);
add('105-171 171-106 104-172 172-105 107-173 65-173 107-174 73-175 108-175 175-176 108-177 177-176 176-178 173-108', false);
// İlçeler: listelerde görünmez, ama adres olarak kullanılır
export const IL_ILCE = {};
ILCE.split('|').forEach((r, j) => {
  const [p, n, lo, la] = r.split(','), id = 1000 + j, P = CITY[p], c = { id, n, il: +p, lo: +lo, la: +la, x: (lo - 25.5) * 51.8, y: (42.3 - la) * 66.7, reg: P.reg, pop: 1 }; Object.defineProperty(CITY, id, { value: c, enumerable: false }); (IL_ILCE[p] ??= []).push(id);
  const d = Math.max(4, Math.round(km(P, c) * 1.28)), pts = line(+p, id, false, false), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); if (P.pop >= 5 && d < 42) c.pop = 2; c.d = d;
  const e = { i: EDGES.length, a: +p, b: id, mot: false, fer: false, loc: 1, k: d < 40 && P.pop >= 4 ? 'bol' : 'tek', no: 'İl yolu', pts, cum, km: d }; EDGES.push(e); c.e = e;
});
// Sınır kapıları ve 3B yolda görünen yerler (kenar -> bölge)
export const GATE = { '22-101': 'Kapıkule', '22-103': 'İpsala', '53-104': 'Sarp', '75-105': 'Türkgözü', '4-107': 'Gürbulak', '73-108': 'Habur', '73-175': 'Habur', '129-22': 'Dereköy', '127-22': 'Kapıkule', '65-173': 'Kapıköy', '34-126': 'Pendik limanı' };
export const PLACE = { '144-146': ['ALP', 'Alp Dağları'], '146-117': ['ALP', 'Gotthard geçidi'], '146-147': ['ALP', 'İsviçre Alpleri'], '147-121': ['ALP', 'Jura Dağları'], '137-112': ['ALP', 'Alp etekleri'], '136-137': ['ALP', 'Karavanke geçidi'], '159-121': ['ALP', 'Mont Blanc yolu'], '150-166': ['TUNEL', 'Manş geçişi'], '163-165': ['KOPRU', 'Øresund köprüsü'], '112-114': ['ALP', 'Alp Dağları'], '114-117': ['ALP', 'Alp Dağları'], '121-117': ['ALP', 'Alp Dağları'], '126-117': ['ALP', 'Dolomitler'], '42-7': ['GULEK', 'Toros geçidi'], '53-25': ['GULEK', 'Ovit geçidi'], '65-30': ['GULEK', 'Zap Vadisi'], '34-41': ['KOPRU', 'Boğaz köprüsü'], '17-59': ['KOPRU', 'Çanakkale köprüsü'], '34-77': ['KOPRU', 'Körfez köprüsü'], '81-14': ['TUNEL', 'Bolu Dağı tüneli'], '40-50': ['KAPA', 'Kapadokya'], '50-68': ['KAPA', 'Kapadokya'], '50-38': ['KAPA', 'Kapadokya'], '50-51': ['KAPA', 'Kapadokya'], '10-45': ['RES', 'Rüzgâr tarlaları'], '17-10': ['RES', 'Rüzgâr tarlaları'], '45-35': ['RES', 'Rüzgâr tarlaları'], '76-4': ['AGRI', 'Ağrı Dağı'], '36-76': ['AGRI', 'Ağrı Dağı'], '4-107': ['AGRI', 'Ağrı Dağı'], '51-1': ['GULEK', 'Gülek Boğazı'], '61-29': ['GULEK', 'Zigana geçidi'], '9-20': ['PAMUK', 'Pamukkale'], '64-20': ['PAMUK', 'Pamukkale'], '20-15': ['PAMUK', 'Pamukkale'], '61-53': ['CAY', 'Çay bahçeleri'], '53-8': ['CAY', 'Çay bahçeleri'], '53-104': ['CAY', 'Çay bahçeleri'] };

// Dorse tipleri
export const TRAILER = {
  tente: { n: 'Tenteli', p: 1650e3, lv: 1, d: 'Koli, kumaş, mobilya. Her yerde yükü var.' },
  damper: { n: 'Damperli', p: 1400e3, lv: 2, d: 'Kömür, çimento, tahıl. Kantara dikkat.' },
  frigo: { n: 'Frigorifik', p: 4200e3, lv: 2, d: 'Meyve, süt, balık. İyi öder, gecikmeyi affetmez.' },
  konteyner: { n: 'Konteyner şasi', p: 950e3, lv: 3, d: 'Liman işi. Uzun ve düzenli seferler.' },
  tanker: { n: 'Tanker', p: 2900e3, lv: 4, d: 'Akaryakıt, süt, kimyasal. Dikkatli şoför ister.' },
  lowbed: { n: 'Lowbed', p: 3050e3, lv: 5, d: 'Trafo, iş makinesi, türbin. En ağır iş, en iyi para.' },
  hayvan: { n: 'Hayvan nakil', p: 2100e3, lv: 2, d: 'Koyun, sığır. Sert freni sevmezler, mola isterler.' },
  arac: { n: 'Araç taşıyıcı', p: 2700e3, lv: 3, d: 'Altı otomobil, iki kat. Bir çizik bile faturaya yazılır.' },
  kanat: { n: 'Kanat dorsesi', p: 6200e3, lv: 6, d: 'Rüzgâr türbini kanadı. Otuz metre kuyruk, virajda dışarı taşar.' },
};

// Çekiciler: ad, yıl, sınıf, fiyat, beygir, 100 km'de litre, hız, dayanıklılık, konfor, unvan, 3B kabin, ek
export const SINIF = { klasik: 'Klasikler', ikinci: 'İkinci el', orta: 'Orta sınıf', ust: 'Üst sınıf', dev: 'Ağır ve özel', elek: 'Elektrikli' };
export const MODEL = {};
for (const l of `m1924|Mersedo 1924 Burunlu|1994|klasik|620|240|38|.86|.6|2|1|burun|
fatih|Bemce Fatıh 162|1992|klasik|520|162|35|.82|.55|2|1|fatih|
doc|Dodçe AS 950 Burunlu|1985|klasik|560|210|39|.83|.5|1|1|burun|
kargo|Fort Kargo 1842|2011|ikinci|1150|420|33|.95|.8|4|1|kargo|
volvaeski|Volva FH 12|2004|ikinci|960|420|33|.96|.95|5|1|volvaEski|
magnom|Renolt Magnom 440|2006|ikinci|900|440|34|.96|.78|7|1|magnom|
akzor|Mersedo Akzor 1840|2012|ikinci|1300|400|31|.96|1|5|2|akzor|
skanya4|Skanya R 420|2010|ikinci|1500|420|31|.98|1.05|6|2|skanyaR|
bemcepro|Bemce Tuğra 1846|2021|orta|2300|460|30|.98|.95|6|2|bemce|
renolt|Renolt T 480|2019|orta|2450|480|29|1|1|7|3|renolt|
iveka|İveka S-Vey 490|2020|orta|2600|490|29|1.01|1|7|3|iveka|
fmaks|Fort F-Maks 500|2022|orta|2300|500|28.5|1.02|1.1|8|3|fmaks|
mann|Mann TGX 510|2021|orta|3200|510|28|1.02|1.2|8|3|mann|
dafe|Dafe XF 480|2021|orta|3100|480|27|1.01|1.15|8|3|dafe|
aktros|Mersedo Aktros 1848|2023|ust|4600|480|26.5|1.03|1.4|9|4|aktros|
volva|Volva FH 500|2024|ust|5200|500|26|1.04|1.45|9|4|volva|
skanyas|Skanya S 500 Haylayn|2024|ust|5600|500|26|1.05|1.5|10|4|skanyaS|
dafexg|Dafe XG+ 530|2025|ust|10200|530|25.5|1.05|1.4|10|5|dafeXG|
aktrosl|Mersedo Aktros L 1853|2025|ust|12000|530|25.5|1.06|1.55|10|5|aktrosL|
fmaksl|Fort F-Maks L Blekbörd|2025|ust|7400|510|27|1.03|1.25|9|4|fmaks|bar
kenvort|Kenvort W 900|2016|dev|6900|605|35|1.04|1.5|9|5|amerika|3
petermilt|Petermilt 389|2018|dev|7700|625|35|1.05|1.55|9|5|amerika|3bar
skanya770|Skanya 770 S V8|2025|dev|16500|770|31|1.1|1.75|10|6|skanyaS|3bar
volva780|Volva FH16 780|2025|dev|17500|780|31|1.1|1.8|10|6|volva16|3
mann640|Mann TGX 640 Aslan|2024|dev|12800|640|30|1.08|1.6|10|6|mann|3led
tesra|Tesra Semi E|2026|elek|14500|680|13|1.08|1.7|9|6|tesra|e
renolte|Renolt E-Tek T|2024|elek|9800|490|13.4|1|1.3|9|5|renolt|e
volvae|Volva FH Elektrik|2025|elek|12600|540|13.2|1.02|1.5|10|5|volva|e
aktrose|Mersedo e-Aktros 600|2026|elek|16500|600|14|1.05|1.75|10|6|aktrosL|e`.split('\n')) { const [k, n, y, s, p, hp, c, sp, dur, com, lv, cab, x] = l.split('|'); MODEL[k] = { n, y: +y, s, p: p * 1e3, hp: +hp, c: +c, sp: +sp, dur: +dur, com: +com, lv: +lv, cab, ax: x.includes('3') ? 3 : 2, bar: x.includes('bar'), led: x.includes('led'), e: x === 'e' }; }
for (const [k, b] of [['tesra', 850], ['renolte', 480], ['volvae', 540], ['aktrose', 600]]) MODEL[k].bat = b;
export const ESKI = { kagni: 'm1924', bozkir: 'kargo', toros: 'mann', kackar: 'aktros', erciyes: 'skanya770', yildirim: 'tesra' };

// Araca takılan donanım: etkisi kalıcı
export const TUN = {
  motor: { n: 'Motor yazılımı', p: 65e3, d: 'Hız +%4, sürüşte hızlanma artar' }, aero: { n: 'Rüzgârlık seti', p: 58e3, d: 'Yakıt −%6' }, lastik: { n: 'Dört mevsim lastik', p: 46e3, d: 'Kar ve yağmurda yavaşlamaz, daha az kayar' },
  fren: { n: 'Retarder fren', p: 88e3, d: 'Yıpranma −%25, arıza azalır' }, kabin: { n: 'Kabin konforu', p: 39e3, d: 'Şoför morali düşmez, daha geç yorulur' }, takip: { n: 'Uydu takip', p: 27e3, d: 'Hırsızlık ve kaçak yük belası çıkmaz' },
};
export const LIV = { dalga: 'Dalga', serit: 'Şerit', ucgen: 'Keskin', yol: 'Yol' };
export const RIM = { '': 'Alüminyum', '#1a1b1e': 'Siyah', '#c79a2c': 'Altın', '#b81c1c': 'Kırmızı' };

// Şirket yatırımları: her seviye etkiyi artırır
export const UP = {
  tamir: { n: 'Atölye', d: 'Bakım ve arıza ucuza gelir', p: [180e3, 450e3, 1100e3], e: l => `masraf −%${l * 15}` }, tank: { n: 'Mazot tankı', d: 'Toptan yakıt alırsın', p: [240e3, 620e3, 1500e3], e: l => `yakıt −%${l * 4}` },
  yikama: { n: 'Yıkama', d: 'Temiz araç itibar getirir', p: [90e3, 260e3, 700e3], e: l => `navlun +%${l * 2}` }, oda: { n: 'Çay ocağı', d: 'Şoförler gönül koymaz', p: [70e3, 210e3, 520e3], e: l => `haftada +${l * 2} moral` },
  simsar: { n: 'Yük masası', d: 'Telefon susmaz', p: [120e3, 340e3, 900e3], e: l => `+${l * 2} ilan, pazarlık +%${l * 5}` },
};

// ürün | dorse | ücret çarpanı | tonaj | çıkış şehirleri | sezon ayları (boş = tüm yıl)
export const PROD = `Koyun|hayvan|1.16|15|25,36,65,42,63,21|
Büyükbaş|hayvan|1.2|17|25,36,10,42,58,4|
Yeni otomobil|arac|1.3|11|16,54,41|
Ticari araç|arac|1.24|13|41,54,16|
Türbin kanadı|kanat|2.5|14|35,10,17|
Çay|tente|1.12|20|53,61,8|5-10
Fındık|tente|1.22|22|28,52,81,54|8-11
Halı|tente|1.05|14|27,64,38|
Mobilya|tente|1.02|12|16,38|
Beyaz eşya|tente|1.12|13|26,45,14,6,59|
Otomotiv parçası|tente|1.18|18|16,41,54|
Havlu ve bornoz|tente|1.04|14|20|
Kuru kayısı|tente|1.2|22|44|
Pamuk|tente|1.02|20|63,9,21|9-12
Kuru incir|tente|1.18|20|9|8-12
Ayakkabı|tente|1.08|11|27,42,34|
Seramik|tente|1.0|25|11,43,64,17|
Kâğıt ruloları|tente|.98|24|10,81,1|
Bisküvi|tente|1.03|14|70,26,34|
Tekstil kolileri|tente|1.06|13|34,16,46,2|
Leblebi|tente|1.04|18|19,43|
Pekmez ve üzüm|tente|1.05|18|45,50,27|9-12
Plastik hammadde|tente|1.05|24|35,41,1|
Portakal|frigo|1.18|22|1,33,31,7|11-3
Domates|frigo|1.2|20|7,33,48|
Karpuz|frigo|1.08|24|21,1|6-8
Elma|frigo|1.1|22|32,70,51,5|9-1
Kiraz|frigo|1.34|16|64,35,42|5-7
Süt ürünleri|frigo|1.18|18|22,39,42,10,36|
Kaşar ve gravyer|frigo|1.3|15|36,75|
Hamsi|frigo|1.35|14|61,55,57,53|11-3
Et|frigo|1.32|16|25,4,42,36|
Patates|frigo|1.0|25|51,50,14|8-12
Buğday|damper|.98|26|42,6,66,63|6-10
Taşkömürü|damper|1.0|27|67,74|
Linyit|damper|.96|27|45,46,43|
Çimento klinkeri|damper|1.0|27|6,3,80,59|
Kum ve çakıl|damper|.94|28|54,41,34|
Hurda demir|damper|1.04|26|34,35,6|
Mermer molozu|damper|.98|27|3,48,11|
Ayçiçeği|damper|1.04|24|59,22,39|8-11
Tuz|damper|1.0|26|68,18,35|
Konteyner, ithalat|konteyner|1.14|22|34,35,33,41,59,55,31|
Konteyner, ihracat|konteyner|1.16|23|16,27,38,42,26,20,45|
Soğuk konteyner|konteyner|1.28|21|33,35,34|
Motorin|tanker|1.3|26|35,41,71,72,31|
Benzin|tanker|1.34|25|35,41,71,33|
Çiğ süt|tanker|1.2|24|10,42,9,68|
Ayçiçek yağı|tanker|1.22|25|59,55,42|
Zeytinyağı|tanker|1.35|24|10,9,31,17|10-2
Asit, tehlikeli madde|tanker|1.6|23|41,10,55|
İş makinesi|lowbed|1.75|32|6,34,35|
Trafo|lowbed|2.0|45|41,6,38|
Türbin kanadı|lowbed|2.4|28|35,10|
Demir yapı çeliği|lowbed|1.45|30|78,31,35|
Biçerdöver|lowbed|1.6|18|6,42,54|5-8
Prefabrik köprü kirişi|lowbed|2.1|48|6,42,1|`.split('\n').map(l => {
  const [n, t, f, ton, from, s] = l.split('|');
  return { n, t, f: +f, ton: +ton, from: from.split(',').map(Number), s: s ? s.split('-').map(Number) : null };
});
// Her şehirde bulunabilen genel yükler
export const GENEL = [
  { n: 'Koyun', t: 'hayvan', f: 1.08, ton: 14 }, { n: 'Büyükbaş', t: 'hayvan', f: 1.12, ton: 16 }, { n: 'İkinci el otomobil', t: 'arac', f: 1.16, ton: 11 }, { n: 'Kiralık filo', t: 'arac', f: 1.2, ton: 11 }, { n: 'Türbin kanadı', t: 'kanat', f: 2.3, ton: 14 },
  { n: 'Karışık koli', t: 'tente', f: .92, ton: 12 }, { n: 'Ev eşyası', t: 'tente', f: .95, ton: 8 }, { n: 'Market malı', t: 'tente', f: .95, ton: 14 },
  { n: 'Un', t: 'tente', f: .93, ton: 25 }, { n: 'Donuk gıda', t: 'frigo', f: 1.08, ton: 16 }, { n: 'Mevsim sebzesi', t: 'frigo', f: 1.05, ton: 18 },
  { n: 'Hafriyat malzemesi', t: 'damper', f: .92, ton: 27 }, { n: 'Yem', t: 'damper', f: .95, ton: 24 }, { n: 'Boş konteyner dönüşü', t: 'konteyner', f: .9, ton: 4 },
  { n: 'Fuel oil', t: 'tanker', f: 1.15, ton: 24 }, { n: 'Forklift ve vinç', t: 'lowbed', f: 1.4, ton: 24 },
];
// Yük verenler. g: ödeme güveni (0-1). Oyuncu bunu ancak sekretere sorarak öğrenir
export const FIRMA = { 'Öz Bereket': .9, 'Yıldız Ticaret': .95, 'Kardeşler Gıda': .8, 'Güven Sanayi': .35, 'Anadolu Toptan': .85, 'Şafak Ltd.': .4, 'Hilal Tarım': .75, 'Demirkan A.Ş.': .97, 'Çınar Pazarlama': .5, 'Körfez Dış Ticaret': .92, 'Başak Kooperatifi': .98, 'Ufuk Endüstri': .7, 'Doğan Kardeşler': .3, 'Mavi Liman': .9, 'Ova Birlik': .88, 'Tuna Handel': .97, 'Alpen Logistik': .95, 'Adria Commercio': .6, 'Rhein Kontor': .98, 'Iberia Frutas': .7 };
export const SHIPPER = Object.keys(FIRMA).slice(0, 15), SHIPEU = Object.keys(FIRMA).slice(15);
// Sekreterler: hak = günlük soru/arama hakkı, err = hesap yanılması
export const SEK = {
  elif: { n: 'Elif', d: 'Üniversiteden yeni mezun. Hevesli ama hesabı ara sıra şaşar.', w: 6000, hak: 3, err: .22, lv: 1 },
  nurhan: { n: 'Nurhan', d: 'On yıl nakliyat ambarında çalışmış. Firmaları tanır.', w: 15000, hak: 6, err: .08, lv: 2 },
  selma: { n: 'Selma Hanım', d: 'Piyasanın hafızası. Kuruşu kuruşuna hesaplar, üç dil konuşur.', w: 34000, hak: 12, err: 0, lv: 4 },
};
// Gelen telefonlar: {f} firma, {y} yük, {a} çıkış, {b} varış
export const TEL = ['“Usta iyi günler, {f} ben. {a} deposunda {y} var, {b} bekliyor. Söz verdiğimiz nakliyeci sabah vazgeçti.”', '“{f} arıyor. Sizi kahvede methettiler. {y} yükü {b} için bugün çıkmalı.”', '“Abi {f}’den arıyorum, müdür başımda bekliyor. {a}, {b} arası {y}, araç var mı?”', '“Merhaba, {f}. {y} için teklif topluyorum ama seninle başlamak istedim. İstikamet {b}.”'];

export const LEVEL = [
  { n: 'Tek kamyoncu', xp: 0, slot: 2 }, { n: 'Esnaf nakliyeci', xp: 150, slot: 3 }, { n: 'Filo sahibi', xp: 500, slot: 5 },
  { n: 'Nakliyat firması', xp: 1500, slot: 8 }, { n: 'Lojistik şirketi', xp: 4000, slot: 12 }, { n: 'Bölge devi', xp: 9500, slot: 18 },
  { n: 'Nakliyat holdingi', xp: 20000, slot: 26 }, { n: 'Yolların patronu', xp: 45000, slot: 40 },
];

export const SAY = ['Yol uzun, sabır kısa', 'Rampada dost aranır', 'Sollama kardeş, çay içeriz', 'Aynada küçük, gönülde büyük', 'Acelen varsa dün çıksaydın', 'Gurbet dediğin üç vites', 'Yükü ağır, sözü hafif', 'Annem duada, ben yolda', 'Fren bizden, kader yoldan', 'Beni takip etme, ben de kayboldum', 'Dorse dolu, kalp boş', 'Viteste umut, aynada anne', 'Kantar tartar, dert tartmaz', 'Geç kalan yük olmaz, yorulan şoför olur', 'Selektör yapma, uyandım'];
export const COLORS = ['#c8201f', '#0b56a8', '#f2b705', '#0a7a44', '#f1efe8', '#e2641b', '#5a2a82', '#22262b', '#1aa6b7', '#7b1e2b', '#8b9299', '#2f5d3a', '#e8b8c4', '#0f2747'];

export const NAMES = ['Ramazan', 'Hüseyin', 'Cemal', 'Yusuf', 'Kadir', 'Orhan', 'Selim', 'Bayram', 'Nurettin', 'Veysel', 'Tuncay', 'İsmail', 'Erol', 'Zeki', 'Musa', 'Haydar', 'Sevgi', 'Nermin', 'Gülay', 'Fikret', 'Şaban', 'Rıza', 'Adem', 'Necmi'];
export const SUR = ['Karaca', 'Yolcu', 'Taşkın', 'Bozdağ', 'Ermiş', 'Kılıç', 'Uysal', 'Dönmez', 'Ateş', 'Sarı', 'Güngör', 'Ayaz', 'Çetin', 'Tekin', 'Kaplan', 'Oruç', 'Duman', 'Keskin'];
export const WOMEN = ['Sevgi', 'Nermin', 'Gülay'];
export const TRAIT = {
  kaptan: { n: 'Eski kaptan', d: 'Yolu ezbere bilir, sakin sürer.', sk: 14, eco: 8, care: 12, w: 1.25 },
  gaz: { n: 'Ayağı ağır', d: 'Hızlı varır ama depoyu kurutur.', sk: 18, eco: -20, care: -10, w: 1 },
  tutumlu: { n: 'Tutumlu', d: 'Rampada bile litre hesabı yapar.', sk: -4, eco: 22, care: 4, w: 1.08 },
  titiz: { n: 'Titiz', d: 'Aracı kendi evi gibi bakar.', sk: 0, eco: 4, care: 22, w: 1.12 },
  acemi: { n: 'Yeni ehliyet', d: 'Ucuz, hevesli, öğrenmesi zaman alır.', sk: -16, eco: -6, care: -8, w: .7 },
  gece: { n: 'Gece kuşu', d: 'Az uyur, uzun yolu sever.', sk: 8, eco: 0, care: -2, w: 1.06 },
  sohbet: { n: 'Çenesi kuvvetli', d: 'Çay molası uzar, müşteri onu sever.', sk: -8, eco: 2, care: 2, w: .9 },
};

export const RIVAL = [
  { n: 'Karadayı Nakliyat', reg: 'KA', c: '#7b1e2b', p: 34 }, { n: 'Boğaz Lojistik', reg: 'MA', c: '#5a2a82', p: 78 }, { n: 'Efe Taşımacılık', reg: 'EG', c: '#e2641b', p: 46 },
  { n: 'Çukurova Kargo', reg: 'AK', c: '#a8620b', p: 40 }, { n: 'Hisar Ağır Nakliye', reg: 'IC', c: '#444b55', p: 52 }, { n: 'Dicle Yolları', reg: 'GD', c: '#1a7f8c', p: 28 },
];

// Yol olayları. w: şart, o: seçenekler. e(etki): para, saat, kondisyon, itibar, moral, yük hasarı (yüzde), p: olasılık
export const EVENT = [
  { id: 'lastik', t: 'Lastik patladı', x: '{s} sağa çekmiş, dorsenin arka lastiği dağılmış. Stepne var ama yol karanlık.', o: [
    { t: 'Yol yardım çağır', s: '6.500 ₺, 1 saat', e: { m: -6500, h: 1 } }, { t: 'Şoför kendi değiştirsin', s: 'Bedava, 3 saat', e: { h: 3, mo: -5 } }] },
  { id: 'kantar', t: 'Kantar kontrolü', w: 'yuk', x: 'Ekipler {k} yolunda bütün ağır vasıtaları kantara çekiyor. Kuyruk uzun.', o: [
    { t: 'Sıraya gir', s: '2 saat bekle', e: { h: 2 } }, { t: 'Köy yolundan dolan', s: 'Yarı yarıya yakalanırsın', p: .5, e: { h: .5 }, f: { m: -18000, h: 3, r: -2 }, ft: 'Köy çıkışında ekip bekliyormuş. Ceza yazıldı.' }] },
  { id: 'cay', t: 'Çay molası', x: '{s} arıyor: “Patron, eski bir ahbaba denk geldim. Bir saat otursam?”', o: [
    { t: 'Otur, selam söyle', s: '1 saat, moral artar', e: { h: 1, mo: 12 } }, { t: 'Yük bekliyor, devam', s: 'Moral düşer', e: { mo: -8 } }] },
  { id: 'hararet', t: 'Hararet yaptı', w: 'eski', x: '{p} rampada kaynattı. Kaputtan duman çıkıyor, {s} telaşlı.', o: [
    { t: 'En yakın sanayiye çek', s: '14.000 ₺, 4 saat', e: { m: -14000, h: 4, c: 8 } }, { t: 'Soğusun, su ekle devam et', s: 'Araç yıpranır', e: { h: 1.5, c: -12 } }] },
  { id: 'avans', t: 'Avans istiyor', w: 'sofor', x: '{s} çekinerek soruyor: “Kızın okul masrafı var patron, avans mümkün mü?”', o: [
    { t: '10.000 ₺ gönder', s: 'Sadakat ve moral artar', e: { m: -10000, mo: 25, lo: 8 } }, { t: 'Ay sonunu beklesin', s: 'Moral düşer', e: { mo: -18, lo: -4 } }] },
  { id: 'buz', t: 'Yol buz tutmuş', w: 'kis', x: '{k} geçidinde tuzlama yapılmamış. Zinciri takmak vakit alacak.', o: [
    { t: 'Direksiyona ben geçerim', s: 'Tipide kendin geç, primi al', drive: 'kis' }, { t: 'Zincir taksın', s: '2 saat', e: { h: 2 } }, { t: 'Yavaş yavaş geçsin', s: 'Üçte bir kayma ihtimali', p: .66, e: { h: .5 }, f: { m: -9000, c: -20, h: 4, d: 10 }, ft: 'Araç şarampole kaydı. Çekici geldi, yük biraz ezildi.' }] },
  { id: 'elden', t: 'Elden iş', x: 'Yol üstündeki bir esnaf {s} ile iki palet göndermek istiyor. Fatura yok, para peşin.', o: [
    { t: 'Olmaz, belgesiz iş yapmayız', s: 'İtibar artar', e: { r: 1 } }, { t: 'Al, yer var', s: '+12.000 ₺, yakalanırsan ağır ceza', p: .65, e: { m: 12000 }, f: { m: -26000, r: -4, h: 2 }, ft: 'Yol kontrolünde belgesiz mal çıktı.' }] },
  { id: 'hirsiz', t: 'Mazot hırsızı', x: 'Dinlenme tesisinde gece depo kapağı zorlanmış. {s} sesle uyanmış.', o: [
    { t: 'Kilitli depo kapağı taktır', s: '5.500 ₺', e: { m: -5500, h: .5 } }, { t: 'Aydınlık tesise geçsin', s: '1 saat, bir miktar yakıt gitti', e: { h: 1, m: -2800 } }] },
  { id: 'kaza', t: 'Yolda kaza var', x: '{k} yönü kapalı. Trafik kilometrelerce durmuş, tali yol açık ama bozuk.', o: [
    { t: 'Ben sürerim, tali yoldan', s: 'İki yönlü yolda kendin sür', drive: 'tek' }, { t: 'Beklesin', s: '3 saat', e: { h: 3 } }, { t: 'Tali yola sapsın', s: '1 saat, araç yıpranır', e: { h: 1, c: -7 } }] },
  { id: 'yardim', t: 'Yolda kalan aile', x: 'Kaputu açık bir araba, içinde çocuklar. {s} durmak istiyor.', o: [
    { t: 'Dursun, yardım etsin', s: '1 saat, itibar artar', e: { h: 1, r: 2, mo: 8 } }, { t: 'Vakit yok', s: 'Yola devam', e: { mo: -6 } }] },
  { id: 'soguk', t: 'Soğutucu arızası', w: 'frigo', x: 'Dorsenin derecesi yükseliyor. {l} bozulmaya başlayabilir.', o: [
    { t: 'Acil servis', s: '16.000 ₺, 2 saat', e: { m: -16000, h: 2 } }, { t: 'Bastır, yetişsin', s: 'Yükün dörtte biri gidebilir', p: .4, e: {}, f: { d: 25, r: -2 }, ft: 'Varışa kadar dayanmadı, yükün bir kısmı bozuldu.' }] },
  { id: 'radar', t: 'Radar', x: '{s} 104 km/s ile radara girmiş. Yüzü asık.', o: [
    { t: 'Cezayı şirket ödesin', s: '4.200 ₺', e: { m: -4200, mo: 5 } }, { t: 'Maaşından kes', s: 'Moral düşer', e: { mo: -16, lo: -3 } }] },
  { id: 'teklif', t: 'Rakipten teklif', w: 'sofor', x: 'Mola yerinde {r} adamları {s} ile konuşmuş. Daha iyi maaş önermişler.', o: [
    { t: 'Maaşına zam yap', s: 'Haftalık %12 zam', e: { zam: 1.12, mo: 20, lo: 12 } }, { t: 'Gönlünü hoş tut', s: 'Sadakatine bağlı', p: 'lo', e: { mo: 4 }, f: { quit: 1 }, ft: '{s} bu seferi bitirince ayrılacağını söyledi.' }] },
  { id: 'indirim', t: 'Ucuz mazot', x: '{k} çıkışında bir istasyon kamyonculara indirim yapıyor.', o: [
    { t: 'Depoyu doldur', s: 'Bu seferde yakıt %25 ucuz', e: { fuel: .75, h: .5 } }, { t: 'Markasını bilmem, geç', s: 'Risk yok', e: {} }] },
  { id: 'brans', t: 'Branda yırtıldı', w: 'tente', x: 'Rüzgâr brandayı açmış, {l} ıslanmak üzere.', o: [
    { t: 'Yeni branda aldır', s: '8.000 ₺, 1 saat', e: { m: -8000, h: 1 } }, { t: 'İple bağlasın', s: 'Yükün bir kısmı ıslanabilir', p: .5, e: { h: .5 }, f: { d: 12 }, ft: 'İp tutmadı, kolilerin üstü ıslandı.' }] },
  { id: 'dugun', t: 'Düğün konvoyu', x: 'Gelin arabası yolu kesmiş, {s} aracına havlu bağlamışlar.', o: [
    { t: 'Zarf versin', s: '1.000 ₺, moral artar', e: { m: -1000, mo: 14 } }, { t: 'Korna çalıp geçsin', s: 'Bir şey olmaz', e: { mo: 3 } }] },
];

// Sürüş modları. Her modun üç kademesi var: [kolay, orta, zor]
const g3 = (a, b, c) => [a, b, c];
export const DRIVE = {
  sol: { n: 'Otoyol kralı', d: 'Süre bitmeden sollayabildiğin kadar solla. Yakın geçiş ek puan.', ic: 'M5 20 9 4M19 20 15 4M12 5v3M12 12v3M12 19v2', lv: 1, st: g3({ time: 60, n: 7, reg: 'MA', h: 11, curve: .35 }, { time: 70, n: 8, reg: 'EG', place: 'RES', h: 18.3, curve: .6, works: .1 }, { time: 80, n: 9, reg: 'MA', place: 'KOPRU', h: 21.2, curve: .5, works: .14 }), goal: [11, 15, 19] },
  zaman: { n: 'Acil teslimat', d: 'Bitiş çizgisine süre dolmadan yetiş. Turbo sollayınca dolar.', ic: 'M12 8v5l3 2M12 3a10 10 0 1 0 .01 0M9 1h6', lv: 1, st: g3({ time: 78, goal: 1650, n: 6, reg: 'IC', place: 'SEHIR', road: 'bol', h: 15, curve: .4 }, { time: 92, goal: 2050, n: 7, reg: 'AK', road: 'bol', h: 17.9, curve: .7, works: .1 }, { time: 104, goal: 2500, n: 8, reg: 'KA', wx: 'yağmur', h: 19.2, curve: .8, works: .16 }) },
  tek: { n: 'Tek şerit gidiş geliş', d: 'Karşıdan gelen var. Boşluğu kolla, solla, şeridine dön.', ic: 'M8 21V5M4 9l4-4 4 4M16 3v16M12 15l4 4 4-4', lv: 1, st: g3({ two: 1, goal: 1500, time: 92, n: 6, on: 2, gap: 340, reg: 'IC', h: 10, curve: .4, hits: 2 }, { two: 1, goal: 1900, time: 110, n: 7, on: 2, gap: 280, reg: 'EG', h: 17.5, curve: .7, hits: 2 }, { two: 1, goal: 2300, time: 126, n: 8, on: 3, gap: 235, reg: 'DO', h: 6.6, curve: .9, hits: 1 }) },
  buz: { n: 'Buzlu geçit', d: 'Yol kayıyor. Erken fren yap, sert hareket etme.', ic: 'M12 2v20M3 7l18 10M21 7 3 17', lv: 2, st: g3({ goal: 1150, time: 95, n: 4, reg: 'DO', road: 'bol', wx: 'kar', h: 12, slip: .5, curve: .7, hits: 2 }, { goal: 1450, time: 105, n: 5, reg: 'IC', wx: 'kar', h: 7, slip: .4, curve: .95, hits: 2 }, { goal: 1750, time: 115, n: 5, reg: 'KA', place: 'GULEK', wx: 'kar', h: 21.5, slip: .32, curve: 1.1, hits: 1 }) },
  kirik: { n: 'Kırılgan yük', d: 'Arkada cam var. Ani fren ve sert şerit değişimi yükü kırar.', ic: 'M6 3h12l-3 9v7h3H6h3v-7zM8 7l4 3 3-3', lv: 2, st: g3({ frag: 1, goal: 1300, time: 105, n: 5, reg: 'EG', place: 'PAMUK', road: 'bol', h: 14, curve: .5 }, { frag: 1, goal: 1700, time: 115, n: 6, reg: 'IC', place: 'KAPA', h: 7.2, curve: .8 }, { frag: 1, goal: 2000, time: 120, n: 7, reg: 'KA', place: 'CAY', wx: 'yağmur', h: 16, curve: 1 }) },
  inis: { n: 'Yokuş aşağı', d: 'Rampa bitmiyor, frenler ısınıyor. Frene kısa kısa bas.', ic: 'M3 5l18 13M21 11v7h-7M5 14a3 3 0 1 0 .01 0', lv: 3, st: g3({ down: 1, heat: 1, goal: 1800, time: 90, n: 5, reg: 'KA', h: 9, curve: .7, hits: 2 }, { down: 1, heat: 1, goal: 2300, time: 100, n: 6, reg: 'AV', place: 'ALP', h: 17.6, curve: .95, hits: 2 }, { down: 1, heat: 1, goal: 2700, time: 105, n: 7, reg: 'DO', place: 'AGRI', h: 20, curve: 1.1, hits: 1 }) },
  gece: { n: 'Siste gece vardiyası', d: 'Görüş yok denecek kadar az. Kulağın ve farın sana yeter.', ic: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10M3 21h18', lv: 3, st: g3({ goal: 1300, time: 100, n: 5, reg: 'AV', wx: 'sis', h: 5.5, curve: .4, hits: 2 }, { goal: 1700, time: 110, n: 6, reg: 'KA', wx: 'sis', h: 23, curve: .6, hits: 2, works: .12 }, { goal: 2100, time: 115, n: 7, reg: 'IC', wx: 'sis', h: 1, curve: .8, hits: 1, works: .18 }) },
  yanas: { n: 'Rampaya yanaşma', d: 'Dorseyi geri geri depo kapısına oturt.', ic: 'M3 9l9-5 9 5v11H3zM8 20v-7h8v7', lv: 1, dock: 1, st: g3({ slot: 0, dx: 1.2, an: .1, easy: 1, time: 100, hits: 5, h: 12 }, { slot: 1, dx: 4.2, an: -.42, time: 120, hits: 4, h: 17.8, cones: [[-3.6, 9], [6.2, 5]] }, { slot: -2, dx: -8.5, an: .78, time: 140, hits: 3, h: 20.4, cones: [[-3.6, 10], [7, 9], [-7, 6], [9, 3]] }) },
  ocak: { n: 'Taş ocağı', d: 'Kantara çık, çamura saplanma, damperi kaldır ve yükü dök.', ic: 'M3 18h18M5 18l4-7 4 4 3-8 4 11', lv: 1, dock: 1, tr: 'damper', st: g3({ saha: 'ocak', tip: 'santiye', yuk: 'Toprak', reg: 'IC', dag: 'plato', h: 10, time: 170, hits: 4, R: 76, kz: 26, dok: [14, -38], yol: [[0, 74], [0, 20], [0, -6], [6, -26], [14, -44]], cam: [[1.5, -4, 5, 7]], bat: .2, kep: [[-22, -26, .8]] }, { saha: 'ocak', tip: 'ocak', yuk: 'Mıcır', reg: 'AK', dag: 'mavi', h: 15.5, time: 200, hits: 3, R: 78, kz: 28, dok: [-27, -36], yol: [[0, 74], [0, 16], [8, -8], [0, -30], [-14, -40], [-27, -40]], cam: [[2, 2, 5, 7], [6, -14, 5.5, 6], [-8, -38, 7, 4.5]], bat: .3, kep: [[24, -30, -.8], [-42, -22, 2]], yig: [[22, -6, 7, 5]], sd: 5 }, { saha: 'ocak', tip: 'maden', yuk: 'Kömür', reg: 'KD', dag: 'yesil', h: 13.5, wx: 'yağmur', time: 220, hits: 2, R: 80, kz: 30, dok: [29, -34], yol: [[0, 76], [0, 16], [-10, -4], [-8, -26], [10, -42], [29, -38]], cam: [[-3, 8, 6, 6], [-10, -10, 6, 8], [-2, -34, 8, 5], [14, -40, 6, 5]], bat: .42, kep: [[-30, -34, .8], [46, -18, -2]], yig: [[12, -14, 7, 5], [-26, 4, 6, 4]], kon: [[3, -24], [5, -26]], sd: 9 }) },
  feribot: { n: 'Feribota biniş', d: 'Rampadan gir, tırların arasından geç, sarı çizgide dur.', ic: 'M3 17c3 2 6 2 9 0s6-2 9 0M5 14V9h14l-2 5M9 9V5h5v4', lv: 2, dock: 1, st: g3({ saha: 'feribot', reg: 'MA', dag: 'tepe', h: 10.5, time: 100, hits: 4, en: 3.7, x0: 5 }, { saha: 'feribot', reg: 'EG', dag: 'mavi', h: 18.2, time: 110, hits: 3, en: 3.35, x0: -9, yal: .02 }, { saha: 'feribot', reg: 'MA', dag: 'tepe', h: 8, time: 170, hits: 3, en: 3.9, x0: 3, ger: 1, yal: .015 }) },
  vinc: { n: 'Liman vinci', d: 'Konteyneri salla, yavaşla, dört kilide birden oturt.', ic: 'M4 21V4h15M12 4v6M8 10h8v5H8zM2 21h6', lv: 3, dock: 1, tr: 'konteyner', bos: 1, st: g3({ saha: 'vinc', reg: 'MA', h: 11, time: 75, hits: 4, x0: 4 }, { saha: 'vinc', reg: 'MA', h: 16.5, time: 110, hits: 3, x0: 5, n: 2, ruz: .7 }, { saha: 'vinc', reg: 'MA', h: 21, time: 110, hits: 2, x0: 6, n: 2, ruz: 1.5 }) },
  gecit: { n: 'Dağ geçidi', d: 'Virajdan önce yavaşla, freni yakma, dar köprüde yol ver.', ic: 'M3 20l6-11 4 6 3-5 5 10M9 9V4l4 2-4 2', lv: 2, st: g3({ oz: 'gecit', two: 1, down: 1, heat: 1, n: 0, on: 0, noItems: 1, goal: 1750, time: 150, hits: 3, reg: 'DO', h: 10, curve: 0, yol: [['v', 260, 1, 48], ['v', 560, -1, 45], ['r', 760], ['k', 1020], ['v', 1250, 1, 42], ['r', 1440]] }, { oz: 'gecit', two: 1, down: 1, heat: 1, n: 0, on: 0, noItems: 1, goal: 2100, time: 172, hits: 2, reg: 'AK', place: 'GULEK', h: 17.6, curve: 0, yol: [['v', 240, -1, 45], ['v', 420, 1, 45], ['k', 700], ['v', 930, -1, 40], ['r', 1110], ['v', 1330, 1, 42], ['v', 1500, -1, 42], ['r', 1690], ['v', 1860, 1, 45]] }, { oz: 'gecit', two: 1, down: 1, heat: 1, n: 0, on: 0, noItems: 1, goal: 2400, time: 192, hits: 1, reg: 'AV', place: 'ALP', h: 16.4, wx: 'yağmur', curve: 0, yol: [['v', 220, 1, 42], ['v', 390, -1, 40], ['r', 560], ['k', 830], ['v', 1060, 1, 38], ['v', 1230, -1, 40], ['r', 1420], ['k', 1690], ['v', 1930, 1, 40], ['r', 2120]] }) },
  hayvan: { n: 'Canlı yük', d: 'Arkada sürü var. Sert fren ve ani şerit değişimi onları devirir.', ic: 'M4 16c0-4 3-6 8-6s8 2 8 6M7 16v4M17 16v4M19 9l3-2M12 10c0-3 2-4 4-4', lv: 2, tr: 'hayvan', yukA: 'Koyun', st: g3({ frag: 1, yz: 'Sürü', goal: 1400, time: 84, n: 6, reg: 'DO', h: 9, curve: .6 }, { frag: 1, yz: 'Sürü', goal: 1800, time: 102, n: 7, reg: 'IC', h: 17, curve: .8 }, { frag: 1, yz: 'Sürü', goal: 2200, time: 118, n: 8, reg: 'KA', h: 6.8, wx: 'yağmur', curve: 1 }) },
  kanat: { n: 'Türbin kanadı', d: 'Otuz metre kuyruk. Dar geçitte ortala, viraj almadan önce bekle.', ic: 'M3 18l18-9-7 1-6 4zM6 20a1.500 1.500 0 1 0 .01 0M15 15a1.500 1.500 0 1 0 .01 0', lv: 4, tr: 'kanat', yukA: 'Türbin kanadı', st: g3({ oz: 'konvoy', gec: [4.7, 'kav', 4.6], goal: 760, time: 150, n: 0, noItems: 1, road: 'bol', reg: 'EG', h: 9.5, hits: 3 }, { oz: 'konvoy', gec: [4.6, 'kav', 4.5, 'kop', 4.5], goal: 980, time: 190, n: 0, noItems: 1, road: 'bol', reg: 'EG', place: 'RES', h: 18.1, hits: 2 }, { oz: 'konvoy', gec: [4.5, 4.4, 'kav', 4.4, 'kav', 4.4], goal: 1200, time: 235, n: 0, noItems: 1, road: 'bol', reg: 'IC', h: 21.5, hits: 2 }) },
  tak: { n: 'Dorse takma', d: 'Yalnız çekiciyle geri gir, kilidi pime denk getir.', ic: 'M3 6h11v9H3zM14 10h4l3 3v5h-7M6 18.500a1.500 1.500 0 1 0 .01 0M17 18.500a1.500 1.500 0 1 0 .01 0', lv: 1, dock: 1, tak: 1, st: g3({ tak: 1, slot: 0, dx: .7, an: .05, easy: 1, z: 6, time: 80, hits: 5, h: 9.5 }, { tak: 1, slot: 2, dx: 3.4, an: -.3, z: 1, time: 95, hits: 4, h: 18.2 }, { tak: 1, slot: -1, dx: -6.4, an: .62, z: -1, time: 110, hits: 3, h: 21, cones: [[-4.6, 7], [4.4, 5]] }) },
};

// Özel sürüşler: sonsuz yol ve günün sürüşü (kademe tablosunda görünmez)
DRIVE.sehir = { n: 'Şehir içi teslimat', d: 'Dar sokakta ışık, yaya ve çift sıra park var. Dükkânın önüne tam yanaş.', lv: 1, st: g3({ goal: 420, time: 95, isik: [170, 372], park: [92, 268, 440], acik: 0, sure: 6, on: 2, gap: 230, hits: 4, h: 10.5, reg: 'MA' }, { goal: 560, time: 112, isik: [150, 352, 566], park: [84, 250, 440, 505, 640], acik: 1, sure: 7, on: 3, gap: 170, hits: 3, h: 17.9, reg: 'EG' }, { goal: 700, time: 126, isik: [140, 330, 520, 716], park: [78, 232, 296, 422, 610, 676, 800], acik: -1, sure: 7.5, on: 4, gap: 130, hits: 2, h: 20.6, reg: 'MA', wx: 'yağmur' }).map(s => ({ ...s, oz: 'sehir', road: 'tek', two: 1, place: 'SOKAK', n: 0, curve: .08, hill: .1, slow: .52, noItems: 1 })) };
DRIVE.sinir = { n: 'Sınır kapısı', d: '', ozel: 1, lv: 1, st: [{ oz: 'sinir', goal: 400, gise: 132, time: 400, road: 'oto', n: 0, on: 2, slow: .3, curve: 0, hill: 0, hits: 6, noItems: 1, h: 9 }] };
DRIVE.kis = { n: 'Kış yolu', d: 'Tipi var, geçit kapanıyor. Küreyicinin izinden git, kenara çekip zincir tak.', lv: 2, st: g3({ oz: 'kis', goal: 1300, time: 125, n: 3, reg: 'IC', road: 'bol', wx: 'kar', tipi: 135, h: 13, slip: .4, curve: .5, hits: 3, noItems: 1 }, { oz: 'kis', goal: 1600, time: 134, n: 4, reg: 'DO', road: 'bol', wx: 'kar', tipi: 110, h: 16.2, slip: .34, curve: .75, hits: 2, noItems: 1 }, { oz: 'kis', goal: 1900, time: 146, n: 4, reg: 'DO', road: 'bol', wx: 'kar', tipi: 88, h: 21, slip: .28, curve: .95, hits: 2, noItems: 1 }) };
DRIVE.konvoy = { n: 'Ağır yük konvoyu', d: 'Önünde ve arkanda eskort. Dar geçit, alçak köprü ve kavşaktan santim santim geç.', lv: 3, st: g3({ oz: 'konvoy', yuk: 'Trafo', gec: [4.5, 'kav', 'kop', 4.3], goal: 760, time: 135, n: 0, reg: 'IC', road: 'bol', h: 15.5, curve: .45, hits: 3, noItems: 1 }, { oz: 'konvoy', yuk: 'Türbin kanadı', gec: ['kop', 4.3, 'kav', 4.1, 'kop'], goal: 940, time: 160, n: 0, reg: 'EG', road: 'bol', h: 8, curve: .8, hits: 2, noItems: 1 }, { oz: 'konvoy', yuk: 'Türbin kanadı', gec: [4.1, 'kop', 'kav', 3.95, 'kop', 'kav', 3.9], goal: 1240, time: 205, n: 0, reg: 'DO', road: 'bol', h: 18.4, curve: 1, hits: 1, noItems: 1 }) };
DRIVE.yardim = { n: 'Yol yardım', d: '', ozel: 1, lv: 1, st: [{ goal: 1450, time: 84, n: 6, road: 'oto', curve: .5, hits: 2, noItems: 1 }, { goal: 1450, time: 120, n: 5, road: 'oto', curve: .5, hits: 2, frag: 1, yz: 'Araç', noItems: 1 }] };
DRIVE.sonsuz = { n: 'Sonsuz yol', d: 'Üç canın var. Her kilometrede memleket değişir, trafik hızlanır.', ozel: 1, lv: 1, st: [{ endless: 1, n: 7, hits: 2, curve: .55, works: .1, reg: 'MA', h: 8 }] };
DRIVE.gun = { n: 'Günün sürüşü', d: '', ozel: 1, lv: 1, st: [{}] };
DRIVE.nobet = { n: 'Yol yardım nöbeti', d: 'Yolda kalanların arkasında dur, arızayı elinle çöz, yetişemeden kimseyi bırakma.', lv: 1, st: g3({ is: [['lastik', 300], ['aku', 760]], goal: 980, time: 190, n: 4, road: 'bol', reg: 'MA', h: 10, curve: .4, hits: 3 }, { is: [['hararet', 280], ['yuk', 700], ['lastik', 1120]], goal: 1350, time: 250, n: 5, road: 'bol', reg: 'AK', h: 17.5, curve: .6, hits: 3 }, { is: [['aku', 260], ['yuk', 620], ['hararet', 1000], ['lastik', 1380]], goal: 1600, time: 290, n: 6, road: 'bol', reg: 'KA', h: 21, wx: 'yağmur', curve: .7, hits: 2 }).map(s => ({ ...s, oz: 'nobet', noItems: 1, works: 0 })) };
DRIVE.rota = { n: 'Büyük yollar', d: '', ozel: 1, lv: 1, st: [{ ad: 'Kapadokya vadisi', x: 'Gün doğarken balonların altından', rota: 'kapa', goal: 1500, time: 108, two: 1, road: 'tek', on: 2, gap: 300, n: 5, reg: 'IC', place: 'KAPA', h: 6.7, curve: .5, hill: .5, hits: 3, gun: 150 }, { ad: 'Karadeniz kıyısı', x: 'Tüneller, şelaleler, dalga sesi', rota: 'sahil', goal: 1650, time: 100, road: 'bol', n: 7, reg: 'KA', h: 17.7, curve: .55, hits: 3, gun: 190 }, { ad: 'Çöl yolu', x: 'Kervan geçer, kum fırtınası bastırır', rota: 'col', goal: 1600, time: 118, two: 1, road: 'tek', on: 2, gap: 320, n: 4, reg: 'COL', h: 17.3, curve: .4, hill: .4, hits: 3, gun: 190 }, { ad: 'Alp geçidi', x: 'Kar duvarları, galeriler, kırmızı tren', rota: 'alp', goal: 1550, time: 116, two: 1, road: 'tek', on: 2, gap: 300, n: 4, reg: 'AV', place: 'ALP', h: 9.4, curve: .55, hill: .9, hits: 3, gun: 130 }].map(s => ({ ...s, oz: 'rota', noItems: 1 })) };
export const DUNYA = [['MA', 0, 'Trakya ovası'], ['MA', 'KOPRU', 'Boğaz köprüsü'], ['EG', 'RES', 'Rüzgâr tarlaları'], ['EG', 'PAMUK', 'Pamukkale'], ['AK', 0, 'Akdeniz kıyısı'], ['AK', 'GULEK', 'Gülek Boğazı'], ['IC', 'SEHIR', 'Şehir geçişi'], ['IC', 'KAPA', 'Kapadokya'], ['KA', 'CAY', 'Çay bahçeleri'], ['KA', 0, 'Karadeniz sahili'], ['DO', 'AGRI', 'Ağrı Dağı'], ['GD', 0, 'Mezopotamya ovası'], ['AV', 0, 'Avrupa yolları'], ['AV', 'ALP', 'Alp Dağları'], ['AV', 'SEHIRAV', 'Eski şehir'], ['AKD', 0, 'Selvili tepeler'], ['BAG', 0, 'Bağ yolu'], ['HOL', 0, 'Lale tarlaları'], ['KUZ', 0, 'Kuzey ormanları'], ['KAN', 0, 'Kanola ovası'], ['GUN', 0, 'Ayçiçeği ovası'], ['ING', 0, 'Çitli çayırlar'], ['BAL', 0, 'Balkan tepeleri'], ['KAF', 0, 'Kafkas dağları'], ['COL', 0, 'Çöl yolu'], ['AV', 'SEHIRAV:120', 'Paris girişi'], ['AV', 'SEHIRAV:166', 'Londra girişi'], ['AV', 'SEHIRAV:161', 'Roma girişi'], ['MA', 'SEHIR:34', 'İstanbul girişi']];
export const ZOR = { rahat: { n: 'Rahat', d: 'Bol kasa, küçük senet', c: 170000, s: 20000, k: 1.1 }, normal: { n: 'Gerçekçi', d: 'Hesabını bilen büyür', c: 90000, s: 30000, k: 1 }, zorlu: { n: 'Zorlu', d: 'Kasa ince, yol uzun', c: 60000, s: 38000, k: .93 } };

// Şoför hikâyeleri: üç bölüm. e: para, moral, sadakat, itibar; ustalık s; ayrılma q
export const ARC = {
  borc: [{ x: '{s} iki gündür telefonu elinden düşürmüyor. Kefil olduğu arkadaşı kaçmış, borç üstüne kalmış.', o: [['25.000 ₺ borç ver', { m: -25e3, lo: 15, mo: 15 }], ['Avukat numarası ver', { lo: 4 }], ['Beni ilgilendirmez', { lo: -10, mo: -12 }]] }, { x: 'Alacaklılar {s} için garaja gelmiş. Diğer şoförler pencereden bakıyor.', o: [['Araya gir, taksit konuş', { m: -8e3, lo: 12, r: 1 }], ['Adamları kapıdan çevir', { lo: 6, r: -1 }], ['Git evinde hallet de', { lo: -12, mo: -15 }]] }, { x: '{s} kapıda bir tepsi baklavayla duruyor. Borç bitmiş. “Bu direksiyon sende kaldıkça ben de buradayım.”', o: [['Afiyetle ye', { lo: 30, mo: 25, s: 6 }]] }],
  dugun: [{ x: '{s} utana sıkıla söylüyor: “Patron, nişanlandım. Düğün yaza.”', o: [['Hayırlı olsun, 10.000 ₺ tak', { m: -10e3, mo: 20, lo: 8 }], ['Tebrik et', { mo: 8 }]] }, { x: 'Düğün salonu kaparo istemiş. {s} fazla sefer yazmanı rica ediyor.', o: [['Avans ver, yormayalım', { m: -18e3, lo: 12, mo: 10 }], ['Yaz gitsin', { mo: -8, s: 4 }]] }, { x: 'Düğün günü! {s} gelini senin tırla almak istiyor. Dorsenin arkasında “Evleniyoruz” yazacak.', o: [['Konvoy kur', { m: -12e3, lo: 25, mo: 30, r: 3 }], ['Araç lazım, olmaz', { lo: -15, mo: -20 }]] }],
  anne: [{ x: '{s} annesinin hastanede olduğunu söylüyor. Aklı yolda değil.', o: [['Bu hafta memlekete git', { m: -6e3, lo: 16, mo: 12 }], ['Seferlerini hafiflet', { lo: 6, mo: 4 }], ['Kendini işe ver', { lo: -14, mo: -16 }]] }, { x: 'Annesinin ameliyatı için {s} şehirdeki tek boş yatağı arıyor. Bir müşterin hastane yöneticisi.', o: [['Telefonu aç, rica et', { lo: 18, mo: 15, r: -1 }], ['Elimden bir şey gelmez', { lo: -6 }]] }, { x: 'Annesi taburcu olmuş, sana kavanoz kavanoz reçel yollamış. {s} gülüyor.', o: [['Selam söyle', { lo: 25, mo: 30 }]] }],
  casus: [{ x: 'Bir muavin fısıldıyor: {s} geçen gece {r} adamlarıyla aynı masadaymış.', o: [['Yüzüne sor', { lo: 5, mo: -4 }], ['Şimdilik izle', {}], ['Telefonunu karıştır', { lo: -18, r: -2 }]] }, { x: '{s} anlatıyor: “Güzergâhları soruyorlar, iyi para veriyorlar. Ben bir şey demedim.”', o: [['Yanlış bilgi ver, dalga geçelim', { lo: 14, m: 30e3 }], ['Teşekkür et, prim ver', { m: -15e3, lo: 20 }]] }, { x: '{r} yanlış şehre üç boş tır yollamış. {s} haberi okurken çayını püskürttü.', o: [['Beraber gül', { lo: 22, mo: 25, r: 2 }]] }],
  usta: [{ x: '{s} kabinde kitap okuyor. Mesleki yeterlilik sınavına hazırlanıyormuş.', o: [['Kursunu öde, 14.000 ₺', { m: -14e3, lo: 12, s: 5 }], ['Kolay gelsin', { mo: 5 }]] }, { x: 'Sınav, önemli bir sefere denk geldi.', o: [['Sınava git, yükü ayarlarım', { m: -9e3, lo: 14, mo: 10 }], ['Yük önce gelir', { lo: -10, mo: -12 }]] }, { x: '{s} belgeyi masana koyuyor. “İmza yerine ilk çayı sen koy patron.”', o: [['Demli olsun', { s: 12, lo: 18, mo: 20 }]] }],
  futbol: [{ x: '{s} mahallenin takımını toplamış, forma parası yetmiyor.', o: [['Formaları al, adımız yazsın', { m: -16e3, lo: 12, mo: 12, r: 2 }], ['Bir top gönder', { m: -900, mo: 4 }], ['Şimdi sırası değil', { mo: -6 }]] }, { x: 'Takım yarı finale çıkmış. Maç cumartesi, {s} cumartesi yolda.', o: [['Seferi cumaya çek', { lo: 14, mo: 16 }], ['Radyodan dinlesin', { lo: -8, mo: -8 }]] }, { x: 'Penaltılarla kupayı almışlar. {s} kupayı yazıhaneye bıraktı, içinde hâlâ gazoz var.', o: [['Rafa koy', { lo: 24, mo: 26, r: 3 }]] }],
  kedi: [{ x: 'Yükleme sırasında kabine bir kedi girmiş, üç ildir inmiyor. {s} adını Stepne koymuş.', o: [['Kalsın, mama parası benden', { m: -1200, lo: 8, mo: 14 }], ['İlk molada indir', { mo: -8 }]] }, { x: '{s} kediyi bir türlü bırakamamış. Şimdi Stepne bir tesiste kaybolmuş, {s} elinde ışıldakla otların arasında.', o: [['Bulunana kadar bekle', { m: -4e3, lo: 16, mo: 10 }], ['Yük bekliyor, çık yola', { lo: -14, mo: -18 }]] }, { x: 'Stepne bulunmuş, hem de dört yavruyla. {s} soruyor: “Biri yazıhaneye yakışmaz mı patron?”', o: [['Adı Takoz olsun', { lo: 22, mo: 28 }], ['Hepsine yuva bulalım', { lo: 16, mo: 18, r: 2 }]] }],
  turku: [{ x: '{s} molalarda saz çalıyormuş. Başka şoförler onun durduğu tesiste durur olmuş.', o: [['Yeni bir saz hediye et', { m: -9e3, lo: 14, mo: 16 }], ['Çalsın, güzel', { mo: 6 }], ['Mola molalığını bilsin', { mo: -8 }]] }, { x: 'Yerel bir radyo {s} ile canlı yayın yapmak istiyor. Yayın tam teslimat saatinde.', o: [['Yayına çık, müşteriyle ben konuşurum', { r: -1, lo: 16, mo: 18 }], ['Teslimat önce', { lo: -8, mo: -10 }]] }, { x: '{s} bir türkü yapmış. Nakaratında senin şirketin adı geçiyor, tesislerde herkes söylüyor.', o: [['Sesini aç', { lo: 24, mo: 24, r: 4 }]] }],
  emekli: [{ x: '{s} takvime çentik atıyor. Emekliliğine az kalmış ama eksik prim günü çıkmış.', o: [['Eksik günleri yatır', { m: -22e3, lo: 20, mo: 16 }], ['Muhasebeciye yönlendir', { lo: 4 }], ['Kendi derdi', { lo: -12, mo: -12 }]] }, { x: 'Günler dolmuş. {s} anahtarı masaya koydu ama eli anahtardan ayrılmıyor.', o: [['Haftada iki sefer yeter, gel', { lo: 22, mo: 20 }], ['Hakkındır, dinlen', { lo: 6, mo: 8 }]] }, { x: '{s} evde üç gün durabilmiş. Bu sabah garajın kapısını senden önce açmış.', o: [['Çayı demlemişsin, otur', { lo: 26, mo: 26, s: 5 }]] }],
  cesme: [{ x: '{s} köy yolundaki eski çeşmeyi anlatıyor. Suyu kesilmiş, kitabesi düşmüş.', o: [['Onarım parasının yarısı benden', { m: -14e3, lo: 12, mo: 12, r: 1 }], ['Belediyeye dilekçe yazalım', { lo: 4, mo: 2 }], ['Güzel hikâye, hadi yola', { mo: -6 }]] }, { x: 'Ustalar boruyu bulmuş ama su çıkmıyor. {s} daha derine inmek gerektiğini söylüyor.', o: [['Devam etsinler', { m: -12e3, lo: 14, r: 1 }], ['Burada bırakalım', { lo: -6, mo: -8 }]] }, { x: 'Su gelmiş. Köylüler çeşmenin yanına bir tabela asmış: “Yolda kalana, yola çıkana.”', o: [['İlk suyu iç', { lo: 24, mo: 24, r: 5 }]] }],
  kardes: [{ x: '{s} bir kardeşi olduğunu, sekiz yıldır konuşmadıklarını söyledi. Kardeşi de şoförmüş.', o: [['Numarasını bul, ver', { lo: 10, mo: 6 }], ['Karışmam doğru olmaz', {}]] }, { x: 'İki kardeş aynı tesiste, iki ayrı masada oturmuş. İkisi de kalkmamış.', o: [['Tek tepside iki çay gönder', { m: -300, lo: 16, mo: 14 }], ['Bırak, kendi işleri', { lo: 2 }]] }, { x: '{s} yanında kendine çok benzeyen biriyle geldi. “Patron, sofrada iki kişilik yer var mı?”', o: [['Buyurun, oturun', { lo: 26, mo: 30 }]] }],
  telsiz: [{ x: '{s} geceleri telsizde Poyraz diye biriyle konuşuyormuş. Yüzünü hiç görmemiş.', o: [['Bir gün tanışırsınız', { mo: 8, lo: 4 }], ['Uykunu alsan iyi olur', { mo: -4, s: 2 }]] }, { x: 'Poyraz üç gecedir susuyor. {s} son konuştuklarında onun Zigana yolunda olduğunu hatırlıyor.', o: [['Yolunu değiştir, bak', { m: -7e3, lo: 16, mo: 6, r: 2 }], ['Telsizden herkese sor', { lo: 6 }], ['Abartma', { lo: -12, mo: -10 }]] }, { x: 'Poyraz karda kalmış, bir köy evinde misafirmiş. Altmışında bir kadın çıkmış, otuz yıllık kamyoncu.', o: [['Selamımı söyle', { lo: 22, mo: 26, s: 6 }]] }],
  milyon: [{ x: '{s} kilometre defterini gösterdi. Meslekte bir milyon kilometreye on bin kalmış.', o: [['O gün pasta benden', { m: -2e3, lo: 10, mo: 12 }], ['Nazar değmesin', { mo: 4 }]] }, { x: 'Bir milyonuncu kilometre bomboş bir ovaya denk gelmiş. {s} durup fotoğraf çekmek istiyor, yük acele.', o: [['Dur, çek', { lo: 14, mo: 18 }], ['Sürerken bakarsın', { mo: -8, s: 2 }]] }, { x: 'Fotoğraf çerçevelenmiş: gösterge paneli, arkasında gün batımı. {s} sana hediye etti.', o: [['Yazıhaneye as', { lo: 24, mo: 20, s: 5 }]] }],
  kitap: [{ x: '{s} kabinine kitap doldurmuş. Uğradığı köy okullarına bırakıyormuş.', o: [['Bir koli de şirketten', { m: -6e3, lo: 12, mo: 12, r: 3 }], ['İyi fikir', { mo: 5 }], ['Yer kaplıyor', { mo: -8, lo: -4 }]] }, { x: 'Bir öğretmen {s} için mektup yazmış. Sınıfın sobası bozukmuş, çocuklar eldivenle okuyormuş.', o: [['Sobayı biz alalım', { m: -11e3, lo: 14, r: 4 }], ['Kömür gönder', { m: -4e3, lo: 8, r: 2 }], ['Bu iş büyür, bırakalım', { lo: -8, mo: -10 }]] }, { x: 'Okuldan bir resim gelmiş. Dağ, yol ve üstünde senin renginde bir tır. Altında on dokuz imza.', o: [['Kapıya as', { lo: 24, mo: 26, r: 4 }]] }],
  cirak: [{ x: '{s} yanına bir muavin istiyor. Mahalleden on dokuz yaşında, gözü yolda bir genç.', o: [['Gelsin, öğrensin', { m: -5e3, lo: 10, mo: 8 }], ['Önce ehliyetini alsın', { mo: -3 }]] }, { x: 'Genç yine de garajdan çıkmıyor. Dorseyi yanaştırırken rampaya dokundurmuş, {s} suçu üstüne aldı.', o: [['Hepimiz dokundurduk, geçsin', { m: -3e3, lo: 16, mo: 12 }], ['Masrafı maaştan kesilsin', { lo: -10, mo: -12 }]] }, { x: 'Genç ağır vasıta ehliyetini almış. {s} ile fotoğraf çektirmişler, ikisinin de gözleri dolu.', o: [['Bir gün bize gelsin', { lo: 22, mo: 26, r: 2 }]] }],
};

// Rakip hamleleri
export const HAMLE = [
  { t: 'Fiyat kırdılar', x: '{r}, {b} bölgesinde navlunu yarı fiyatına çekti. Müşteriler telefonunu açmıyor.', o: [['Kampanya yap', '40.000 ₺, müşteriyi tut', { m: -40e3, fame: 25 }], ['Sabret', 'Bölgede bir hafta %15 düşük navlun', { kir: 1 }], ['Ortak kahvaltıya çağır', 'İtibarın yüksekse anlaşırsınız', { p: 'r', r: 2, kirF: 1 }]] },
  { t: 'Müşterini istiyorlar', x: '{r} en büyük müşterine kapıdan teslim sözü vermiş.', o: [['Aynı sözü sen ver', '25.000 ₺, itibar artar', { m: -25e3, r: 3 }], ['Gelen gideni aratır de', 'İtibar düşebilir', { p: .5, r: 1, rF: -4 }]] },
  { t: 'Bölgene girdiler', x: '{r}, {b} bölgesinde yeni depo açtı. Tabelası seninkinden büyük.', o: [['Daha büyüğünü yaptır', '30.000 ₺, bölgede adın artar', { m: -30e3, fame: 30 }], ['Boş ver', 'Bölgede adın azalır', { fame: -20 }]] },
  { t: 'Ortaklık teklifi', x: '{r} bir haftalığına yük paylaşmayı öneriyor. Kazancın bir kısmı onların.', o: [['Kabul et', '+45.000 ₺, rakip güçlenir', { m: 45e3, riv: 1.12 }], ['Reddet', 'Rakip gücenir', { r: 1 }]] },
];
// Mevsim ve piyasa olayları. m: aylar, f(yük, çıkış bölgesi) -> çarpan
export const SEZON = [
  { id: 'findik', n: 'Fındık hasadı', m: [8, 9], g: 14, x: 'Karadeniz’den çıkan yükler +%30 ödüyor.', f: (o, r) => r === 'KA' ? 1.3 : 1 }, { id: 'bugday', n: 'Hasat zamanı', m: [6, 7], g: 14, x: 'Damperli yükler +%28 ödüyor.', f: o => o.t === 'damper' ? 1.28 : 1 },
  { id: 'narenciye', n: 'Narenciye sezonu', m: [12, 1, 2], g: 14, x: 'Akdeniz çıkışlı soğuk yükler +%30.', f: (o, r) => r === 'AK' && o.t === 'frigo' ? 1.3 : 1 }, { id: 'bayram', n: 'Bayram yoğunluğu', m: [3, 5, 6], g: 7, x: 'Bütün yükler +%18, yollar kalabalık, tırlar %8 yavaş.', f: () => 1.18, v: .92 },
  { id: 'mazot', n: 'Mazot krizi', m: [], g: 8, x: 'Mazot birden pahalandı. Navlun da yavaş yavaş geliyor.', f: () => 1.07, fuel: 1.16 }, { id: 'karkis', n: 'Kar yolları kapattı', m: [12, 1, 2], g: 6, x: 'Doğu’ya giden yükler +%45, ama yollar çok yavaş.', f: (o, r, t) => t === 'DO' || r === 'DO' ? 1.45 : 1, kar: 1 },
  { id: 'insaat', n: 'İnşaat patlaması', m: [4, 5, 9, 10], g: 12, x: 'Lowbed ve damperli yükler +%25.', f: o => o.t === 'lowbed' || o.t === 'damper' ? 1.25 : 1 }, { id: 'liman', n: 'Limanda yığılma', m: [], g: 9, x: 'Konteyner yükleri +%35 ödüyor.', f: o => o.t === 'konteyner' ? 1.35 : 1 },
];

EVENT.push(...EK);
// Yol defteri: sırayla açılan hikâye görevleri
/* Eski kayıtlarda sayfa sırası */
export const CHAP3 = ['İlk sefer', 'Boş dönme', 'Kahvede adın geçiyor', 'Senetler', 'İkinci direksiyon', 'Sigortalı çalışan', 'Direksiyon sınavı', 'Zarf usulü', 'Yedi bölge', 'Depo kapısı', 'Beş araçlık konvoy', 'Son senet', 'Ağır iş', 'Elli bin kilometre', 'Sınırın ötesi', 'Usta şoför', 'Rakip satılık', 'Yolların patronu'];
export const CHAP = [
  { t: 'İlk sefer', x: 'Sekiz yıl başkasının direksiyonunu salladın. Rıfat Usta kamyonunu senetle sana bıraktı. Şimdi bir yük bul ve teslim et.', q: s => s.st.del - (s.d0 || 0), n: 1, r: 15000 },
  { t: 'Boş dönme', x: 'Rıfat Usta: “Para gidişte değil, dönüşte kazanılır. Boş kilometre cebinden gider.” Üç teslimat daha yap.', q: s => s.st.del - (s.d0 || 0), n: 4, r: 20000 },
  { t: 'Kahvede adın geçiyor', x: 'Yük simsarları seni sormaya başlamış. Pazarlık yapıp bir yükün fiyatını yükselt.', q: s => s.st.hag, n: 1, r: 15000 },
  { t: 'Senetler', x: 'Rıfat Usta her pazartesi kapıda. Üç senedi gününde öde, güveni kazan.', q: s => s.senetY ? 3 : s.st.senet, n: 3, r: 30000 },
  { t: 'İkinci direksiyon', x: 'Tek araçla yol biter, borç bitmez. İkinci bir çekici al.', q: s => s.trucks.length, n: 2, r: 40000 },
  { t: 'Sigortalı çalışan', x: 'Artık bir patronsun. Özgeçmişlere bak, ilk şoförünü işe al.', q: s => s.drivers.length - 1, n: 1, r: 25000 },
  { t: 'Direksiyon sınavı', x: 'Kahvede “masa başı patronu” demişler. Sürüş ekranından üç yıldız topla.', q: s => Object.values(s.drv.best).reduce((a, b) => a + b.st, 0), n: 3, r: 40000 },
  { t: 'Zarf usulü', x: 'Büyük işler ihaleyle dağılır. Rakiplerin altında kal ama kendini de batırma. Bir ihale kazan.', q: s => s.st.win, n: 1, r: 60000 },
  { t: 'Yedi bölge', x: 'Dört ayrı bölgede en az bir teslimat yap.', q: s => Object.keys(s.fame).filter(k => s.fame[k] > 0).length, n: 4, r: 50000 },
  { t: 'Tuğla hangar', x: 'Köhne garajın çatısı bu kışı çıkarmaz. Merkez’deki Tesisler’den şirketi hangara taşı.', q: s => s.bina || 0, n: 1, r: 120000 },
  { t: 'Depo kapısı', x: 'Bir şehirde kendi depon olsun. Yükler artık ayağına gelsin.', q: s => s.depots.length, n: 1, r: 80000 },
  { t: 'Beş araçlık konvoy', x: 'Rıfat Usta garajı görünce sustu. Filoyu beşe çıkar.', q: s => s.trucks.length, n: 5, r: 150000 },
  { t: 'Tozun altındaki', x: 'Yolda bir söylenti dolaşıyor. Eski bir kamyonun peşine düş ve hurdasını merkeze çek.', q: s => (s.esk || []).filter(e => e.d > 0).length, n: 1, r: 90000 },
  { t: 'Son senet', x: 'Rıfat Usta’ya borcunu bitir. Kamyon artık gerçekten senin.', q: s => s.senet.left ? 0 : 1, n: 1, r: 120000 },
  { t: 'Ağır iş', x: 'Eskort önde, yol sana kapalı. Lowbed ile bir yük taşı.', q: s => s.st.low, n: 1, r: 250000 },
  { t: 'Elli bin kilometre', x: 'Filonun toplam yolu elli bin kilometreyi geçsin.', q: s => Math.floor(s.st.km / 1000), n: 50, r: 200000 },
  { t: 'Az ama her gün', x: 'Günün işini yedi kere bitir. Uzun yol, kısa etaplarla biter.', q: s => s.seri?.top || 0, n: 7, r: 180000 },
  { t: 'Sınırın ötesi', x: 'TIR karnesini aldın mı dünya küçülür. Yurt dışına bir yük teslim et.', q: s => s.st.exp, n: 1, r: 250000 },
  { t: 'Usta şoför', x: 'Sürüş ekranında on beş yıldıza ulaş.', q: s => Object.values(s.drv.best).reduce((a, b) => a + b.st, 0), n: 15, r: 300000 },
  { t: 'Usta bir ekip', x: 'Şoförlerin yol yaptıkça uzmanlaşır. Üç şoförün uzmanlık seçsin.', q: s => s.drivers.filter(d => d.pk?.length).length, n: 3, r: 250000 },
  { t: 'Kapıkule’den öteye', x: 'Avrupa taşıma yetkisini al, bir Avrupa şehrine yük indir.', q: s => Object.keys(s.pas).filter(c => CITY[c]?.reg === 'AV').length, n: 1, r: 500000 },
  { t: 'Müze kapısı', x: 'Eski kamyonun bütün parçalarını topla, boyat, müzene koy.', q: s => (s.esk || []).filter(e => e.d === 2).length, n: 1, r: 400000 },
  { t: 'Rakip satılık', x: 'Yıllarca ihaleleri kapan firmalardan biri zorda. Bir rakibi satın al.', q: s => s.rivals.filter(r => r.own).length, n: 1, r: 500000 },
  { t: 'Yolların patronu', x: 'Yirmi çekici, yedi bölge. Mola yerlerinde artık senin hikâyen anlatılıyor.', q: s => s.trucks.length, n: 20, r: 2000000 },
  { t: 'Türkiye ligi', x: 'Haftalık ligde basamakları tırman, Türkiye ligine çık.', q: s => s.lig?.k >= 3 ? 1 : 0, n: 1, r: 800000 },
  { t: 'Camdan genel merkez', x: 'Limana bakan cam bina seni bekliyor. Şirketi genel merkeze taşı.', q: s => s.bina || 0, n: 3, r: 2500000 },
  { t: 'İkinci nesil', x: 'Direksiyonu çocuğuna devret. Yol uzun, soy da uzun olsun.', q: s => (s.nesil || 1) - 1, n: 1, r: 1500000 },
];

export const HQ = [
  { id: 34, d: 'Yük bol, rakip çok, trafik ağır.' }, { id: 6, d: 'Her yere yakın. Kavşaktaki şehir.' }, { id: 35, d: 'Liman ve Ege’nin bereketi.' },
  { id: 33, d: 'Narenciye ve konteyner kapısı.' }, { id: 27, d: 'Sanayi güçlü, yollar uzun.' }, { id: 61, d: 'Çay, fındık, hamsi. Kışı sert.' },
];

/* Yol kenarı manzarası ülkeye göre değişir (hava durumu bölgesi reg'den gelir) */
const MANZ = { Yunanistan: 'AKD', İtalya: 'AKD', İspanya: 'AKD', Portekiz: 'AKD', Fransa: 'BAG', Hollanda: 'HOL', Belçika: 'HOL', Danimarka: 'HOL', İsveç: 'KUZ', Litvanya: 'KUZ', Letonya: 'KUZ', Almanya: 'KAN', Polonya: 'KAN', Çekya: 'KAN', Slovakya: 'KAN', Macaristan: 'GUN', Romanya: 'GUN', Moldova: 'GUN', Bulgaristan: 'BAL', Sırbistan: 'BAL', 'K.Makedonya': 'BAL', Kosova: 'BAL', Arnavutluk: 'BAL', Bosna: 'BAL', Hırvatistan: 'BAL', Slovenya: 'ALP', Avusturya: 'ALP', İsviçre: 'ALP', İngiltere: 'ING', Gürcistan: 'KAF', Azerbaycan: 'COL', İran: 'COL', Irak: 'COL' };
export const manz = c => MANZ[c.ul] || c.reg;
export const sehirKod = id => !yd(id) ? 'SEHIR' : ['İran', 'Irak', 'Azerbaycan'].includes(CITY[id].ul) ? 'SEHIRYD' : 'SEHIRAV';
