exec(open('/tmp/bt/scripts/rules.py').read().split("# strateji beyaz listesi")[0])
ms=json.load(open('/tmp/bt/matches.json')); import math
fs={m['id']:max(C2) for m in ms for C2 in [[1/x for x in m['o1x2']]]}
fsn={m['id']:(lambda inv:max(inv[0],inv[2])/sum(inv))([1/x for x in m['o1x2']]) for m in ms}
base=lambda i,r:r[8]>=1.30
show('p≥%74',lambda i,r:base(i,r) and r[6]>=0.74)
show('p≥%76',lambda i,r:base(i,r) and r[6]>=0.76)
show('p≥%78',lambda i,r:base(i,r) and r[6]>=0.78)
show('p≥%74, denk maç (favori<%45) hariç',lambda i,r:base(i,r) and r[6]>=0.74 and fsn[r[1]]>=0.45)
show('p≥%76, denk maç hariç',lambda i,r:base(i,r) and r[6]>=0.76 and fsn[r[1]]>=0.45)
show('sadece denk maçlar p≥%74',lambda i,r:base(i,r) and r[6]>=0.74 and fsn[r[1]]<0.45)
