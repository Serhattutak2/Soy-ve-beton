#!/usr/bin/env python3
# Soy ve Beton — App Store Connect otomasyonu (API anahtarıyla).
# Kullanım: python3 tools/asc.py hazirlik | bilgiler | gonder | durum
#   hazirlik : Paket kimliğini (bundle id) Apple Developer'a kaydeder.
#   bilgiler : Açıklama, anahtar kelimeler, kategori, yaş sınırı, fiyat (ücretsiz),
#              ülkeler, inceleme iletişim bilgisi ve ekran görüntülerini yükler.
#   gonder   : TestFlight'taki son build'i sürüme bağlar ve Apple incelemesine gönderir.
#   durum    : Uygulamanın ve sürümün durumunu yazdırır.
# Ortam: KID, ISS, P8
import os, sys, time, json, hashlib, glob, urllib.request, urllib.error
import jwt

BUNDLE = "com.serhattutak.soyvebeton"
NAME = "Soy ve Beton"
VER = os.environ.get("VER", "").strip() or json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "store", "metadata.json"))).get("version", "1.0")
KID = "".join(c for c in os.environ.get("KID", "") if c.isalnum())
ISS = "".join(c for c in os.environ.get("ISS", "") if c.isalnum() or c == "-")
P8 = "\n".join(l.strip() for l in os.environ.get("P8", "").replace("\r", "").split("\n") if l.strip()) + "\n"
BASE = "https://api.appstoreconnect.apple.com"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_mp = os.path.join(ROOT, "store", "metadata.json")
META = json.load(open(_mp, encoding="utf-8")) if os.path.exists(_mp) else {}
REF_BUNDLE = "com.serhattutak.mirasfc"   # inceleme iletişim bilgisi buradan kopyalanır

def token():
    now = int(time.time())
    return jwt.encode({"iss": ISS, "iat": now, "exp": now + 1000, "aud": "appstoreconnect-v1"},
                      P8, algorithm="ES256", headers={"kid": KID, "typ": "JWT"})

def api(method, path, body=None):
    url = path if path.startswith("http") else BASE + path
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", "Bearer " + token())
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            t = r.read().decode()
            return r.status, (json.loads(t) if t.strip() else {})
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        try: j = json.loads(t)
        except Exception: j = {"raw": t[:1500]}
        return e.code, j

def err(r):
    try:
        out = []
        for e in r.get("errors", []):
            out.append(e.get("title", "") + ": " + e.get("detail", ""))
            for k, v in ((e.get("meta") or {}).get("associatedErrors") or {}).items():
                for a in v: out.append("    [" + k.split("/")[-1][:40] + "] " + a.get("code", "") + " " + a.get("detail", ""))
        return "\n".join(out) or json.dumps(r)[:800]
    except Exception: return json.dumps(r)[:800]

PROBLEMS = []
def step(name, ok, r=None):
    print(("  ✓ " if ok else "  ✗ ") + name + ("" if ok or r is None else "  -> " + err(r)))
    if not ok: PROBLEMS.append(name)

def die(msg, r=None):
    print("HATA:", msg + ("" if r is None else "  -> " + err(r))); sys.exit(1)

def find_app(bundle=BUNDLE):
    st, r = api("GET", f"/v1/apps?filter[bundleId]={bundle}&limit=1")
    return r["data"][0] if st == 200 and r.get("data") else None

def need_app():
    a = find_app()
    if not a:
        die(f"App Store Connect'te {BUNDLE} paket kimlikli uygulama yok. Önce App Store Connect > Uygulamalar > + > Yeni Uygulama ile oluştur.")
    print("Uygulama:", a["attributes"].get("name"), a["id"])
    return a["id"]

def editable_version(app_id):
    st, r = api("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=10")
    for v in r.get("data", []):
        if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY"):
            if v["attributes"]["versionString"] != VER:
                api("PATCH", f"/v1/appStoreVersions/{v['id']}", {"data": {"type": "appStoreVersions", "id": v["id"], "attributes": {"versionString": VER}}})
            return v["id"], v["attributes"]["appStoreState"]
    st, r = api("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions",
        "attributes": {"platform": "IOS", "versionString": VER},
        "relationships": {"app": {"data": {"type": "apps", "id": app_id}}}}})
    if st not in (200, 201): die("Sürüm oluşturulamadı", r)
    return r["data"]["id"], r["data"]["attributes"]["appStoreState"]

# ---------------------------------------------------------------- hazirlik
def hazirlik():
    st, r = api("GET", f"/v1/bundleIds?filter[identifier]={BUNDLE}&limit=5")
    if st != 200: die("API anahtarı çalışmadı (gizli anahtarları kontrol et)", r)
    if any(b["attributes"]["identifier"] == BUNDLE for b in r.get("data", [])):
        print("Paket kimliği zaten kayıtlı:", BUNDLE)
    else:
        st, r = api("POST", "/v1/bundleIds", {"data": {"type": "bundleIds",
            "attributes": {"identifier": BUNDLE, "name": "Soy ve Beton", "platform": "IOS"}}})
        step("Paket kimliği kaydedildi: " + BUNDLE, st in (200, 201), r)
    a = find_app()
    print("App Store Connect uygulaması:", "VAR (" + a["attributes"]["name"] + ")" if a else "YOK — App Store Connect'te Yeni Uygulama oluştur ve bu paket kimliğini seç.")

# ---------------------------------------------------------------- bilgiler
def localizations(ver_id):
    st, r = api("GET", f"/v1/appStoreVersions/{ver_id}/appStoreVersionLocalizations?limit=50")
    return r.get("data", [])

LOCS = META.get("locales", {"tr": "tr", "en-US": "en"})
def meta_for(loc):
    if loc in LOCS: return META[LOCS[loc]]
    k = loc.split("-")[0]
    return META.get(k, META.get("en", META["tr"]))

def set_version_texts(ver_id):
    locs = localizations(ver_id)
    have = {l["attributes"]["locale"] for l in locs}
    for loc in LOCS:
        if loc in have: continue
        st, r = api("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations",
            "attributes": {"locale": loc}, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver_id}}}}})
        step(f"Sürüm dili eklendi ({loc})", st in (200, 201), r)
    locs = localizations(ver_id)
    for l in locs:
        loc = l["attributes"]["locale"]
        mm = meta_for(loc)
        attrs = {"description": mm["description"], "keywords": mm["keywords"], "promotionalText": mm["promotionalText"],
                 "supportUrl": META["supportUrl"], "marketingUrl": META["marketingUrl"]}
        if VER != "1.0" and mm.get("whatsNew"): attrs["whatsNew"] = mm["whatsNew"]
        st, r = api("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": attrs}})
        step(f"Açıklama ve anahtar kelimeler ({loc})", st == 200, r)
    st, r = api("PATCH", f"/v1/appStoreVersions/{ver_id}", {"data": {"type": "appStoreVersions", "id": ver_id,
        "attributes": {"copyright": META["copyright"], "releaseType": "AFTER_APPROVAL"}}})
    step("Telif ve otomatik yayın", st == 200, r)
    return localizations(ver_id)

def set_app_info(app_id):
    st, r = api("GET", f"/v1/apps/{app_id}/appInfos?limit=5")
    infos = r.get("data", [])
    info = next((i for i in infos if i["attributes"].get("appStoreState", i["attributes"].get("state")) not in ("READY_FOR_SALE", "READY_FOR_DISTRIBUTION")), infos[0] if infos else None)
    if not info: step("Uygulama bilgisi bulunamadı", False, r); return
    st, r = api("PATCH", f"/v1/appInfos/{info['id']}", {"data": {"type": "appInfos", "id": info["id"], "relationships": {
        "primaryCategory": {"data": {"type": "appCategories", "id": META["primaryCategory"]}},
        "secondaryCategory": {"data": {"type": "appCategories", "id": META["secondaryCategory"]}},
        **({"primarySubcategoryOne": {"data": {"type": "appCategories", "id": META["primarySub1"]}}} if META.get("primarySub1") else {}),
        **({"primarySubcategoryTwo": {"data": {"type": "appCategories", "id": META["primarySub2"]}}} if META.get("primarySub2") else {})}}})
    step(f"Kategori ({META['primaryCategory']} / {META.get('primarySub1','')})", st == 200, r)
    st, r = api("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations?limit=50")
    have = {l["attributes"]["locale"]: l for l in r.get("data", [])}
    name0 = next((l["attributes"].get("name") for l in have.values() if l["attributes"].get("name")), "Soy ve Beton")
    for loc in LOCS:
        if loc in have: continue
        st3, r3 = api("POST", "/v1/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": {"locale": loc, "name": name0},
            "relationships": {"appInfo": {"data": {"type": "appInfos", "id": info["id"]}}}}})
        step(f"Uygulama bilgisi dili eklendi ({loc})", st3 in (200, 201), r3)
    st, r = api("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations?limit=50")
    for l in r.get("data", []):
        loc = l["attributes"]["locale"]
        mm = meta_for(loc)
        st2, r2 = api("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"],
            "attributes": {"subtitle": mm["subtitle"], "privacyPolicyUrl": META["privacyUrl"]}}})
        step(f"Alt başlık ve gizlilik politikası ({loc})", st2 == 200, r2)
    # yaş sınırı: her şey "yok"
    st, r = api("GET", f"/v1/appInfos/{info['id']}/ageRatingDeclaration")
    if st == 200 and r.get("data"):
        ad = r["data"]
        BOOL = {"gambling", "unrestrictedWebAccess", "seventeenPlus", "lootBox", "advertising", "ageAssurance",
                "healthOrWellnessTopics", "messagingAndChat", "parentalControls", "userGeneratedContent", "isAdvertising",
                "isAgeAssurance", "isHealthOrWellnessTopics", "isLootBox", "isMessagingAndChat", "isParentalControls",
                "isUserGeneratedContent", "isUnrestrictedWebAccess", "isGambling"}
        SKIP = {"kidsAgeBand", "ageRatingOverride", "ageRatingOverrideV2", "koreaAgeRatingOverride", "developerAgeRatingInfoUrl", "gracRatingClassificationNumber"}
        attrs = {k: (False if k in BOOL or isinstance(v, bool) else "NONE") for k, v in ad["attributes"].items() if k not in SKIP and "korea" not in k.lower() and "grac" not in k.lower()}
        for k, v in META.get("age", {}).items():
            attrs[k] = v
        import re
        tried = {}
        for _ in range(15):
            st, r = api("PATCH", f"/v1/ageRatingDeclarations/{ad['id']}", {"data": {"type": "ageRatingDeclarations", "id": ad["id"], "attributes": attrs}})
            if st == 200: break
            changed = False
            for e in r.get("errors", []):
                d = e.get("detail", "")
                names = re.findall(r"'([A-Za-z]+)'", d) + [e.get("source", {}).get("pointer", "").split("/")[-1]]
                names = [n for n in names if n]
                if "required" in d or "missing" in d:
                    for n in names:
                        if n not in attrs: attrs[n] = False; tried[n] = 0; changed = True
                elif "Expected a BOOLEAN" in d or "Expected a STRING" in d:
                    for n in names:
                        v = False if "Expected a BOOLEAN" in d else "NONE"
                        if attrs.get(n, None) != v: attrs[n] = v; changed = True
                elif any(w in d.lower() for w in ("type", "invalid", "not a valid", "enum")):
                    for n in names:
                        if n in attrs and tried.get(n, 0) < 2:
                            tried[n] = tried.get(n, 0) + 1
                            attrs[n] = "NONE" if attrs[n] is False else False; changed = True
                else:
                    for n in names:
                        if n in attrs: attrs.pop(n); changed = True
            print("    yaş formu denemesi:", err(r)[:160])
            if not changed: break
        step("Yaş sınırı formu (" + ", ".join(f"{k}={v}" for k, v in META.get("age", {}).items()) + ")", st == 200, r)
    else:
        step("Yaş sınırı formu bulunamadı", False, r)

def set_content_rights(app_id):
    st, r = api("PATCH", f"/v1/apps/{app_id}", {"data": {"type": "apps", "id": app_id,
        "attributes": {"contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"}}})
    step("İçerik hakları beyanı", st == 200, r)

def set_price_free(app_id):
    st, r = api("GET", f"/v1/apps/{app_id}/appPriceSchedule")
    if st == 200 and r.get("data") and r["data"].get("id"):
        st2, r2 = api("GET", f"/v1/appPriceSchedules/{r['data']['id']}/manualPrices?limit=5")
        if st2 == 200 and r2.get("data"):
            print("  ✓ Fiyat zaten ayarlı"); return
    pp, url = None, f"/v1/apps/{app_id}/appPricePoints?filter[territory]=TUR&limit=200"
    while url and not pp:
        st, r = api("GET", url)
        for p in r.get("data", []):
            if float(p["attributes"].get("customerPrice") or 0) == 0: pp = p["id"]; break
        url = r.get("links", {}).get("next")
    if not pp: step("Ücretsiz fiyat noktası bulunamadı", False, r); return
    st, r = api("POST", "/v1/appPriceSchedules", {"data": {"type": "appPriceSchedules", "relationships": {
        "app": {"data": {"type": "apps", "id": app_id}},
        "baseTerritory": {"data": {"type": "territories", "id": "TUR"}},
        "manualPrices": {"data": [{"type": "appPrices", "id": "${p0}"}]}}},
        "included": [{"type": "appPrices", "id": "${p0}", "attributes": {"startDate": None},
                      "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": pp}}}}]})
    step("Fiyat: Ücretsiz", st in (200, 201), r)

EXCLUDE = {"CHN", "VNM"}

def set_availability(app_id):
    st, r = api("GET", f"/v1/apps/{app_id}/appAvailabilityV2")
    if st == 200 and r.get("data"):
        av = r["data"]["id"]; url = f"/v2/appAvailabilities/{av}/territoryAvailabilities?include=territory&limit=200"
        while url:
            st, r = api("GET", url)
            for ta in r.get("data", []):
                tid = ta.get("relationships", {}).get("territory", {}).get("data", {}).get("id")
                if tid in EXCLUDE and ta["attributes"].get("available"):
                    st2, r2 = api("PATCH", f"/v1/territoryAvailabilities/{ta['id']}", {"data": {"type": "territoryAvailabilities", "id": ta["id"], "attributes": {"available": False}}})
                    step(f"Satıştan çıkarıldı: {tid}", st2 == 200, r2)
            url = r.get("links", {}).get("next")
        print("  ✓ Ülkeler ayarlı (Çin ve Vietnam hariç: oyun lisansı istiyorlar)"); return
    terrs, url = [], "/v1/territories?limit=200"
    while url:
        st, r = api("GET", url); terrs += [t["id"] for t in r.get("data", [])]; url = r.get("links", {}).get("next")
    terrs = [t for t in terrs if t not in EXCLUDE]
    inc = [{"type": "territoryAvailabilities", "id": f"${{t{i}}}", "attributes": {"available": True},
            "relationships": {"territory": {"data": {"type": "territories", "id": t}}}} for i, t in enumerate(terrs)]
    st, r = api("POST", "/v2/appAvailabilities", {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True},
        "relationships": {"app": {"data": {"type": "apps", "id": app_id}},
                          "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": i["id"]} for i in inc]}}},
        "included": inc})
    step(f"Satış ülkeleri ({len(terrs)} ülke)", st in (200, 201), r)

def set_review_detail(ver_id):
    contact = {}
    ref = find_app(REF_BUNDLE)
    if ref:
        st, r = api("GET", f"/v1/apps/{ref['id']}/appStoreVersions?filter[platform]=IOS&limit=5")
        for v in r.get("data", []):
            st2, r2 = api("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")
            if st2 == 200 and r2.get("data"):
                a = r2["data"]["attributes"]
                contact = {k: a.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail") if a.get(k)}
                if contact: break
    if len(contact) < 4:
        step("İnceleme iletişim bilgisi Miras FC'den alınamadı (App Store Connect'te elle gir)", False); return
    attrs = dict(contact, demoAccountRequired=False, notes=META["reviewNotes"])
    st, r = api("GET", f"/v1/appStoreVersions/{ver_id}/appStoreReviewDetail")
    if st == 200 and r.get("data"):
        st, r = api("PATCH", f"/v1/appStoreReviewDetails/{r['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": r["data"]["id"], "attributes": attrs}})
    else:
        st, r = api("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": attrs,
            "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver_id}}}}})
    step("İnceleme iletişim bilgisi ve notu", st in (200, 201), r)

def upload_screens(locs):
    files0 = sorted(glob.glob(os.path.join(ROOT, "store", "screenshots", "*.png")))
    if not files0: step("Ekran görüntüsü dosyası yok", False); return
    for l in locs:
        loc = l["attributes"]["locale"]
        lk = LOCS.get(loc, loc.split("-")[0])
        files = sorted(glob.glob(os.path.join(ROOT, "store", "screenshots", lk, "*.png"))) or files0
        st, r = api("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets?limit=50")
        sset = next((s for s in r.get("data", []) if s["attributes"]["screenshotDisplayType"] == "APP_IPHONE_67"), None)
        if not sset:
            st, r = api("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": "APP_IPHONE_67"},
                "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": l["id"]}}}}})
            if st not in (200, 201): step(f"Ekran görüntüsü seti ({loc})", False, r); continue
            sset = r["data"]
        st, r = api("GET", f"/v1/appScreenshotSets/{sset['id']}/appScreenshots?limit=50")
        for old in r.get("data", []): api("DELETE", f"/v1/appScreenshots/{old['id']}")
        okn = 0
        for f in files:
            b = open(f, "rb").read()
            st, r = api("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(f), "fileSize": len(b)},
                "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": sset["id"]}}}}})
            if st not in (200, 201): step("Ekran görüntüsü " + os.path.basename(f), False, r); continue
            sid = r["data"]["id"]
            for op in r["data"]["attributes"]["uploadOperations"]:
                req = urllib.request.Request(op["url"], data=b[op["offset"]:op["offset"] + op["length"]], method=op["method"])
                for h in op.get("requestHeaders", []): req.add_header(h["name"], h["value"])
                urllib.request.urlopen(req, timeout=120).read()
            st, r = api("PATCH", f"/v1/appScreenshots/{sid}", {"data": {"type": "appScreenshots", "id": sid,
                "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}})
            okn += st == 200
        step(f"Ekran görüntüleri ({loc}): {okn}/{len(files)}", okn == len(files))

def bilgiler():
    app_id = need_app()
    ver_id, state = editable_version(app_id)
    print("Sürüm:", VER, state)
    locs = set_version_texts(ver_id)
    set_app_info(app_id)
    set_content_rights(app_id)
    set_price_free(app_id)
    set_availability(app_id)
    set_review_detail(ver_id)
    upload_screens(locs)
    print()
    print("ELLE YAPILACAK TEK ŞEY: App Store Connect > Soy ve Beton > Uygulama Gizliliği >")
    print("  'Veri toplamıyoruz' seç ve Yayınla. (Apple bunu API ile açmıyor.)")
    if PROBLEMS: print("\nSorunlu adımlar:", ", ".join(PROBLEMS)); sys.exit(1)

# ---------------------------------------------------------------- gonder
def gonder():
    app_id = need_app()
    ver_id, state = editable_version(app_id)
    print("Sürüm:", VER, state)
    st, r = api("GET", f"/v1/builds?filter[app]={app_id}&filter[preReleaseVersion.version]={VER}&sort=-uploadedDate&limit=10")
    builds = [b for b in r.get("data", []) if b["attributes"].get("processingState") == "VALID"]
    if not builds: die("Hazır build yok. Önce iOS iş akışıyla TestFlight'a yükle, Apple'ın işlemesini bekle (10-30 dk).", r)
    bid = builds[0]["id"]
    st, r = api("PATCH", f"/v1/appStoreVersions/{ver_id}/relationships/build", {"data": {"type": "builds", "id": bid}})
    if st not in (200, 204): die("Build sürüme bağlanamadı", r)
    print("Build bağlandı:", builds[0]["attributes"].get("version"))
    st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&limit=20")
    subs = [s for s in r.get("data", []) if s["attributes"].get("state") in ("READY_FOR_REVIEW", "UNRESOLVED_ISSUES")]
    sub = subs[0]["id"] if subs else None
    if subs and subs[0]["attributes"]["state"] == "UNRESOLVED_ISSUES":
        print("Reddedilen gönderim bulundu:", sub)
        sub_keep = sub
        st, r = api("GET", f"/v1/reviewSubmissions/{sub}/items?limit=50")
        for it in r.get("data", []):
            if it["attributes"].get("state") in ("REJECTED", "READY_FOR_REVIEW"):
                st2, r2 = api("DELETE", f"/v1/reviewSubmissionItems/{it['id']}")
                print("  reddedilen öğe kaldırıldı" if st2 in (200, 204) else "  öğe kaldırılamadı: " + err(r2))
        st, r = api("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
            "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub}},
            "appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver_id}}}}})
        print("  sürüm yeniden eklendi" if st in (200, 201) else "  sürüm eklenemedi: " + err(r) + " " + json.dumps(r)[:1500])
        st, r = api("PATCH", f"/v1/reviewSubmissions/{sub}", {"data": {"type": "reviewSubmissions", "id": sub, "attributes": {"submitted": True}}})
        if st == 200:
            print("APPLE İNCELEMESİNE GÖNDERİLDİ ✓  Durum:", r["data"]["attributes"].get("state")); return
        print("  yeniden gönderilemedi; eski gönderim iptal edilip yenisi açılıyor")
        st, r = api("PATCH", f"/v1/reviewSubmissions/{sub}", {"data": {"type": "reviewSubmissions", "id": sub, "attributes": {"canceled": True}}})
        print("  iptal:", st, r.get("data", {}).get("attributes", {}).get("state") if st == 200 else err(r))
        for _ in range(12):
            st, r = api("GET", f"/v1/reviewSubmissions/{sub}")
            stt = r.get("data", {}).get("attributes", {}).get("state"); print("  eski gönderim durumu:", stt)
            if stt not in ("CANCELING",): break
            time.sleep(10)
        sub = None
    if not sub:
        st, r = api("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
            "relationships": {"app": {"data": {"type": "apps", "id": app_id}}}}})
        if st not in (200, 201): die("Gönderim oluşturulamadı", r)
        sub = r["data"]["id"]
    if META.get("iap"):
        iid, ist = iap_id(app_id)
        print("Satın alma ürünü durumu:", ist)
        if iid and ist in ("READY_TO_SUBMIT", "DEVELOPER_ACTION_NEEDED", "REJECTED"):
            st2, r2 = api("POST", "/v1/inAppPurchaseSubmissions", {"data": {"type": "inAppPurchaseSubmissions",
                "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": iid}}}}})
            step("Satın alma ürünü sürümle birlikte incelemeye eklendi", st2 in (200, 201), r2)
            if st2 not in (200, 201) and "FIRST_NON_CONSUMABLE" in json.dumps(r2):
                die("İlk satın alma ürünü yalnızca App Store Connect sitesinden, sürüm sayfasında seçilerek gönderilebilir. Sürüm ürünsüz gönderilmedi.")
        elif iid and ist == "MISSING_METADATA": die("Satın alma ürününün bilgileri eksik (urun adımını çalıştır)")
    st, r = api("GET", f"/v1/reviewSubmissions/{sub}/items?limit=50")
    if not any(i.get("relationships", {}).get("appStoreVersion", {}).get("data", {}).get("id") == ver_id for i in r.get("data", [])):
        st, r = api("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
            "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub}},
            "appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver_id}}}}})
        if st not in (200, 201):
            for e in r.get("errors", []):
                for k, v in (e.get("meta", {}).get("associatedErrors", {}) or {}).items():
                    for x in v: print("  EKSİK:", k.split("/")[-2] if "/" in k else k, "->", x.get("title", ""), "|", x.get("detail", ""))
            die("Sürüm gönderime eklenemedi", r)
    st, r = api("PATCH", f"/v1/reviewSubmissions/{sub}", {"data": {"type": "reviewSubmissions", "id": sub, "attributes": {"submitted": True}}})
    if st != 200:
        print(json.dumps(r)[:3000]); die("Gönderim onaylanamadı", r)
    print("APPLE İNCELEMESİNE GÖNDERİLDİ ✓  Durum:", r["data"]["attributes"].get("state"))

def durum():
    a = find_app()
    if not a: print("Uygulama App Store Connect'te yok."); return
    st, r = api("GET", f"/v1/apps/{a['id']}/appStoreVersions?limit=5")
    for v in r.get("data", []): print("Sürüm", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
    iid, ist = iap_id(a["id"]); print("Satın alma ürünü:", ist)
    if iid:
        st, r = api("GET", f"/v2/inAppPurchases/{iid}/appStoreReviewScreenshot")
        print("  inceleme görüntüsü:", json.dumps(((r.get("data") or {}).get("attributes") or {}).get("assetDeliveryState")))
    st, r = api("GET", f"/v1/builds?filter[app]={a['id']}&sort=-uploadedDate&limit=5")
    for b in r.get("data", []): print("Build", b["attributes"].get("version"), b["attributes"].get("processingState"), "şifreleme:", b["attributes"].get("usesNonExemptEncryption"))
    st, r = api("GET", f"/v1/apps/{a['id']}/appStoreVersions?limit=1")
    for v in r.get("data", []):
        st2, r2 = api("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")
        if r2.get("data"):
            st3, r3 = api("GET", f"/v1/appStoreReviewDetails/{r2['data']['id']}/appStoreReviewAttachments")
            for x in r3.get("data", []): print("Ek", x["attributes"].get("fileName"), json.dumps(x["attributes"].get("assetDeliveryState")))
    st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={a['id']}&limit=5&include=items")
    for x in r.get("data", []): print("Gönderim", x["id"], x["attributes"].get("state"))
    for x in r.get("included", []): print("  öğe", x["id"], json.dumps(x.get("attributes"))[:300])

def ekle():
    """App Review bilgisine ekran kaydını (store/demo.mp4) ekler; eski ekleri siler."""
    app_id = need_app(); ver_id, state = editable_version(app_id)
    st, r = api("GET", f"/v1/appStoreVersions/{ver_id}/appStoreReviewDetail")
    if st != 200 or not r.get("data"): die("İnceleme bilgisi bulunamadı", r)
    rd = r["data"]["id"]
    st, r = api("GET", f"/v1/appStoreReviewDetails/{rd}/appStoreReviewAttachments?limit=20")
    for a in r.get("data", []):
        api("DELETE", f"/v1/appStoreReviewAttachments/{a['id']}"); print("  eski ek silindi:", a["attributes"].get("fileName"))
    path = "store/demo.mp4"; data = open(path, "rb").read()
    st, r = api("POST", "/v1/appStoreReviewAttachments", {"data": {"type": "appStoreReviewAttachments",
        "attributes": {"fileName": "soyvebeton-demo.mp4", "fileSize": len(data)},
        "relationships": {"appStoreReviewDetail": {"data": {"type": "appStoreReviewDetails", "id": rd}}}}})
    if st not in (200, 201): die("Ek oluşturulamadı", r)
    att = r["data"]
    for op in att["attributes"]["uploadOperations"]:
        req = urllib.request.Request(op["url"], data=data[op["offset"]:op["offset"] + op["length"]], method=op["method"])
        for h in op.get("requestHeaders", []): req.add_header(h["name"], h["value"])
        urllib.request.urlopen(req, timeout=300).read()
    st, r = api("PATCH", f"/v1/appStoreReviewAttachments/{att['id']}", {"data": {"type": "appStoreReviewAttachments", "id": att["id"],
        "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    step(f"Ekran kaydı eklendi ({len(data)//1024} KB)", st == 200, r)

# ---------------------------------------------------------------- uygulama içi satın alma
def _upload(post_path, typ, rel_name, rel_type, rel_id, path, fname):
    b = open(path, "rb").read()
    st, r = api("POST", post_path, {"data": {"type": typ, "attributes": {"fileName": fname, "fileSize": len(b)},
        "relationships": {rel_name: {"data": {"type": rel_type, "id": rel_id}}}}})
    if st not in (200, 201): return st, r
    oid = r["data"]["id"]
    for op in r["data"]["attributes"]["uploadOperations"]:
        req = urllib.request.Request(op["url"], data=b[op["offset"]:op["offset"] + op["length"]], method=op["method"])
        for h in op.get("requestHeaders", []): req.add_header(h["name"], h["value"])
        urllib.request.urlopen(req, timeout=300).read()
    at = {"uploaded": True} if "gameCenter" in typ else {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}
    return api("PATCH", f"{post_path}/{oid}", {"data": {"type": typ, "id": oid, "attributes": at}})

def iap_id(app_id):
    I = META["iap"]
    st, r = api("GET", f"/v1/apps/{app_id}/inAppPurchasesV2?filter[productId]={I['productId']}&limit=5")
    if r.get("data"): return r["data"][0]["id"], r["data"][0]["attributes"].get("state")
    return None, None

def urun():
    """Tam sürüm satın alma ürününü oluşturur/günceller: ad, açıklama, fiyat (TL esaslı), ülkeler, inceleme görüntüsü."""
    app_id = need_app(); I = META["iap"]
    iid, state = iap_id(app_id)
    if not iid:
        st, r = api("POST", "/v2/inAppPurchases", {"data": {"type": "inAppPurchases", "attributes": {
            "name": I["refName"], "productId": I["productId"], "inAppPurchaseType": "NON_CONSUMABLE",
            "reviewNote": I["reviewNote"], "familySharable": True},
            "relationships": {"app": {"data": {"type": "apps", "id": app_id}}}}})
        if st not in (200, 201): die("Ürün oluşturulamadı", r)
        iid, state = r["data"]["id"], r["data"]["attributes"].get("state")
        step("Ürün oluşturuldu: " + I["productId"], True)
    else:
        st, r = api("PATCH", f"/v2/inAppPurchases/{iid}", {"data": {"type": "inAppPurchases", "id": iid, "attributes": {"reviewNote": I["reviewNote"], "familySharable": True}}})
        step(f"Ürün mevcut ({state}), inceleme notu güncellendi", st == 200, r)
    # yerelleştirme
    st, r = api("GET", f"/v2/inAppPurchases/{iid}/inAppPurchaseLocalizations?limit=20")
    have = {l["attributes"]["locale"]: l["id"] for l in r.get("data", [])}
    for loc, L in I["loc"].items():
        if loc in have:
            st, r = api("PATCH", f"/v1/inAppPurchaseLocalizations/{have[loc]}", {"data": {"type": "inAppPurchaseLocalizations", "id": have[loc], "attributes": {"name": L["name"], "description": L["description"]}}})
        else:
            st, r = api("POST", "/v1/inAppPurchaseLocalizations", {"data": {"type": "inAppPurchaseLocalizations", "attributes": {"locale": loc, "name": L["name"], "description": L["description"]},
                "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": iid}}}}})
        step(f"Ürün adı ve açıklaması ({loc})", st in (200, 201), r)
    # fiyat: Türkiye esas, diğer ülkeler Apple'ın eşdeğeri
    url = f"/v2/inAppPurchases/{iid}/pricePoints?filter[territory]=TUR&limit=200"; pp = None; near = []
    while url and not pp:
        st, r = api("GET", url)
        for p in r.get("data", []):
            cp = p["attributes"].get("customerPrice"); near.append(cp)
            if cp and abs(float(cp) - float(I["priceTRY"])) < 0.001: pp = p["id"]; break
        url = r.get("links", {}).get("next")
    if not pp: die("Türkiye'de bu fiyat basamağı yok: " + I["priceTRY"] + " (yakınlar: " + ", ".join(sorted(set(n for n in near if n and abs(float(n) - float(I['priceTRY'])) < 15))) + ")")
    st, r = api("POST", "/v1/inAppPurchasePriceSchedules", {"data": {"type": "inAppPurchasePriceSchedules", "relationships": {
        "inAppPurchase": {"data": {"type": "inAppPurchases", "id": iid}},
        "baseTerritory": {"data": {"type": "territories", "id": "TUR"}},
        "manualPrices": {"data": [{"type": "inAppPurchasePrices", "id": "${p1}"}]}}},
        "included": [{"type": "inAppPurchasePrices", "id": "${p1}", "attributes": {"startDate": None},
            "relationships": {"inAppPurchasePricePoint": {"data": {"type": "inAppPurchasePricePoints", "id": pp}}}}]})
    step(f"Fiyat: {I['priceTRY']} TL (Türkiye esas)", st in (200, 201), r)
    # ülkeler: uygulamanın satıldığı ülkeler
    st, r = api("GET", "/v1/territories?limit=200")
    terrs = [t["id"] for t in r.get("data", []) if t["id"] not in EXCLUDE]
    st, r = api("POST", "/v1/inAppPurchaseAvailabilities", {"data": {"type": "inAppPurchaseAvailabilities", "attributes": {"availableInNewTerritories": False},
        "relationships": {"inAppPurchase": {"data": {"type": "inAppPurchases", "id": iid}},
                          "availableTerritories": {"data": [{"type": "territories", "id": t} for t in terrs]}}}})
    step(f"Ürünün satıldığı ülkeler: {len(terrs)}", st in (200, 201, 409), r)
    # inceleme görüntüsü
    st, r = api("GET", f"/v2/inAppPurchases/{iid}/appStoreReviewScreenshot")
    if r.get("data"): api("DELETE", f"/v1/inAppPurchaseAppStoreReviewScreenshots/{r['data']['id']}")
    st, r = _upload("/v1/inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseV2", "inAppPurchases", iid,
                    os.path.join(ROOT, "store", "iap-review.png"), "tam-surum.png")
    step("Ürün inceleme görüntüsü", st == 200, r)
    st, r = api("GET", f"/v2/inAppPurchases/{iid}")
    print("Ürün durumu:", r.get("data", {}).get("attributes", {}).get("state"))

def gamecenter():
    """Game Center: ayrıntı kaydı, 17 başarım (6 dil, görselli) ve servet sıralaması"""
    a = need_app(); aid = a if isinstance(a, str) else a["id"]
    GCM = META["gamecenter"]; PRE = GCM["prefix"]
    st, r = api("GET", f"/v1/apps/{aid}/gameCenterDetail")
    gid = (r.get("data") or {}).get("id") if st == 200 else None
    if not gid:
        st, r = api("POST", "/v1/gameCenterDetails", {"data": {"type": "gameCenterDetails", "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
        step("Game Center açıldı", st in (200, 201), r)
        if st not in (200, 201): return
        gid = r["data"]["id"]
    st, r = api("GET", f"/v1/gameCenterDetails/{gid}/gameCenterAchievements?limit=200")
    have = {x["attributes"]["vendorIdentifier"]: x["id"] for x in r.get("data", [])}
    for A in GCM["achievements"]:
        vid = PRE + "ach." + A["k"]
        xid = have.get(vid)
        if not xid:
            st, r = api("POST", "/v1/gameCenterAchievements", {"data": {"type": "gameCenterAchievements", "attributes": {
                "referenceName": A["loc"]["tr"]["name"][:64], "vendorIdentifier": vid, "points": A["points"], "showBeforeEarned": True, "repeatable": False},
                "relationships": {"gameCenterDetail": {"data": {"type": "gameCenterDetails", "id": gid}}}}})
            step(f"Başarım oluşturuldu: {A['k']}", st in (200, 201), r)
            if st not in (200, 201): continue
            xid = r["data"]["id"]
        st, r = api("GET", f"/v1/gameCenterAchievements/{xid}/localizations?limit=50")
        lh = {x["attributes"]["locale"]: x["id"] for x in r.get("data", [])}
        for loc, L in A["loc"].items():
            lid = lh.get(loc)
            if not lid:
                st, r = api("POST", "/v1/gameCenterAchievementLocalizations", {"data": {"type": "gameCenterAchievementLocalizations", "attributes": {
                    "locale": loc, "name": L["name"], "beforeEarnedDescription": L["desc"], "afterEarnedDescription": L["desc"]},
                    "relationships": {"gameCenterAchievement": {"data": {"type": "gameCenterAchievements", "id": xid}}}}})
                step(f"  {A['k']} ({loc})", st in (200, 201), r)
                if st not in (200, 201): continue
                lid = r["data"]["id"]
            st, r = api("GET", f"/v1/gameCenterAchievementLocalizations/{lid}/gameCenterAchievementImage")
            im = r.get("data") if st == 200 else None
            if im and ((im.get("attributes") or {}).get("assetDeliveryState") or {}).get("state") == "COMPLETE": continue
            if im: api("DELETE", f"/v1/gameCenterAchievementImages/{im['id']}")
            img = os.path.join(ROOT, "store", "gc", A["k"] + ".png")
            st2, r2 = _upload("/v1/gameCenterAchievementImages", "gameCenterAchievementImages", "gameCenterAchievementLocalization", "gameCenterAchievementLocalizations", lid, img, A["k"] + ".png")
            step(f"  görsel {A['k']} ({loc})", st2 in (200, 201), r2)
    LB = GCM["leaderboard"]; vid = PRE + LB["id"]
    st, r = api("GET", f"/v1/gameCenterDetails/{gid}/gameCenterLeaderboards?limit=50")
    lbid = next((x["id"] for x in r.get("data", []) if x["attributes"]["vendorIdentifier"] == vid), None)
    if not lbid:
        st, r = api("POST", "/v1/gameCenterLeaderboards", {"data": {"type": "gameCenterLeaderboards", "attributes": {
            "referenceName": "Hanedan serveti", "vendorIdentifier": vid, "defaultFormatter": "INTEGER", "submissionType": "BEST_SCORE", "scoreSortType": "DESC"},
            "relationships": {"gameCenterDetail": {"data": {"type": "gameCenterDetails", "id": gid}}}}})
        step("Servet sıralaması oluşturuldu", st in (200, 201), r)
        if st not in (200, 201): return
        lbid = r["data"]["id"]
    st, r = api("GET", f"/v1/gameCenterLeaderboards/{lbid}/localizations?limit=50")
    lh = {x["attributes"]["locale"] for x in r.get("data", [])}
    for loc, L in LB["loc"].items():
        if loc in lh: continue
        st, r = api("POST", "/v1/gameCenterLeaderboardLocalizations", {"data": {"type": "gameCenterLeaderboardLocalizations", "attributes": {
            "locale": loc, "name": L["name"], "formatterSuffix": L["suffix"]},
            "relationships": {"gameCenterLeaderboard": {"data": {"type": "gameCenterLeaderboards", "id": lbid}}}}})
        step(f"  sıralama ({loc})", st in (200, 201), r)
    gc_version(aid)

def gc_version(aid):
    """Sürümü Game Center için etkinleştirir (gameCenterAppVersion)"""
    ver_id, state = editable_version(aid)
    st, r = api("GET", f"/v1/appStoreVersions/{ver_id}/gameCenterAppVersion")
    if st == 200 and r.get("data"):
        step("Sürümde Game Center zaten açık", True); return
    st, r = api("POST", "/v1/gameCenterAppVersions", {"data": {"type": "gameCenterAppVersions",
        "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver_id}}}}})
    step("Sürümde Game Center açıldı", st in (200, 201), r)
    if st not in (200, 201): print("    ", json.dumps(r)[:1500])

def iptal():
    """Bekleyen inceleme gönderimini geri çeker (sürüm düzenlenebilir hale gelir)"""
    app_id = need_app()
    st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&limit=20")
    for s_ in r.get("data", []):
        if s_["attributes"].get("state") in ("WAITING_FOR_REVIEW", "READY_FOR_REVIEW", "UNRESOLVED_ISSUES"):
            st2, r2 = api("PATCH", f"/v1/reviewSubmissions/{s_['id']}", {"data": {"type": "reviewSubmissions", "id": s_["id"], "attributes": {"canceled": True}}})
            step(f"Gönderim geri çekildi ({s_['attributes'].get('state')})", st2 == 200, r2)

def teslim():
    """Hazır taslak gönderimi (sürüm + ürün) Apple incelemesine yollar"""
    app_id = need_app()
    st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&filter[state]=READY_FOR_REVIEW&limit=5")
    for s_ in r.get("data", []):
        st2, r2 = api("PATCH", f"/v1/reviewSubmissions/{s_['id']}", {"data": {"type": "reviewSubmissions", "id": s_["id"], "attributes": {"submitted": True}}})
        step("Taslak gönderim incelemeye yollandı", st2 == 200, r2)
        if st2 == 200: print("APPLE İNCELEMESİNE GÖNDERİLDİ ✓  Durum:", r2["data"]["attributes"].get("state"))

def kesif():
    a = need_app(); aid = a if isinstance(a, str) else a["id"]
    for path in [f"/v1/apps/{aid}/appInfos", f"/v1/apps/{aid}/appDataUsages", f"/v1/apps/{aid}/dataUsages",
                 f"/v1/apps/{aid}/appDataUsagesPublishState", f"/v1/apps/{aid}?include=appInfos",
                 f"/v1/apps/{aid}/appStoreVersionExperimentsV2", f"/v1/appDataUsageCategories?limit=5", f"/v1/appDataUsagePurposes?limit=5"]:
        st, r = api("GET", path)
        print("GET", path, st, json.dumps(r)[:700])
    st, r = api("GET", f"/v1/apps/{aid}/appInfos")
    for i in r.get("data", []):
        print("appInfo", i["id"], json.dumps(i["attributes"])[:600])
        for rel in ("ageRatingDeclaration", "primaryCategory"):
            st2, r2 = api("GET", f"/v1/appInfos/{i['id']}/{rel}")
            print(" ", rel, st2, json.dumps(r2.get("data", {}).get("attributes", r2))[:3000])

if __name__ == "__main__":
    if not KID or not ISS or "PRIVATE KEY" not in P8:
        print("HATA: Gizli anahtarlar eksik. Depo > Settings > Secrets and variables > Actions altına")
        print("      ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 ve IOS_TEAM_ID ekle (Miras FC'deki değerlerin aynısı).")
        sys.exit(1)
    cmd = sys.argv[1] if len(sys.argv) > 1 else "durum"
    {"hazirlik": hazirlik, "bilgiler": bilgiler, "gonder": gonder, "durum": durum, "kesif": kesif, "ekle": ekle, "urun": urun, "gamecenter": gamecenter, "iptal": iptal, "teslim": teslim}[cmd]()
