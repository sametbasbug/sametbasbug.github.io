# Cloudflare — eski adres yönlendirmeleri

`src/redirects.ts` eski yolların karşılıklarının tek kaynağıdır.
`npm run cloudflare` ile `bulk-redirects.csv` dosyasını yeniden üret.

Temmuz 2026 geçişinde oluşturulan `sametbasbug_2026_gecis` listesi ve
`Eski URL yonlendirmeleri 2026` hesabındaki Bulk Redirect Rule etkin kalır.
Alan adı geçişinde eski 30 yolun hedefi doğrudan `sametbasbug.com` olmalı;
yeni alan adındaki 30 eski yol da aynı kesin hedeflere yönlenir. Hem `www`
hem apex kaynakları ayrı ayrı kaydedilir: toplam 120 kesin kayıt. Kaynaklarda
şema bulunmaz; Cloudflare hem HTTP hem HTTPS isteklerini kapsar. Böylece
eski yazı ve RSS adresleri iki kez yönlenmek zorunda kalmaz. Diğer alt alan
adları ve yeni domainin normal sayfaları bu kuraldan etkilenmez.

CSV başlık satırı içermez. Sütunlar: kaynak, hedef, HTTP durumu,
sorgu dizesini koruma, alt alan adlarını dahil etme, alt yol eşleştirme,
yol sonunu koruma. Önceki 301 durum kodları ve dört `false` bayrağı korunur.

## Yayın sırası

1. Yeni siteyi yayınla ve hedef yolları doğrula. Eski site bu sırada çalışmalı.
2. Hesap seviyesindeki Bulk Redirect List kayıtlarını CSV ile eşleştir;
   eski kaynaklar yeni hedeflere gitmeli, yeni kaynaklar da listede olmalı.
   Kural dört kaynak ana bilgisayara da uygulanmalı. Hedefleri henüz çalışmayan
   bir listeyi yayına alma.
3. Eski apex ve `www` ile yeni `www` adreslerinin diğer yolları için
   Single Redirect etkinleştir. Cloudflare Single Redirects, Bulk Redirects
   öncesinde çalıştığından genel kurallar 30 kesin eski yolu hariç tutmalı.
   Böylece 30 özel yolun hedefi doğrudan kanonik yol olur ve genel alan adı
   kuralı onları ezmez. Yeni alan adının apex adresi içerik sunmaya devam eder.
4. Tüm yönlendirmeleri doğrula:

```bash
npm run check:live
```

Beklenen sonuç: CSV'deki 120 kaynak için toplam 240 HTTP/HTTPS isteğinde
direkt 301 ve doğru `Location` başlığı.
Ayrıca `sametbasbug.dev` üzerindeki korunmuş yolların yeni alan adındaki
aynı yola gittiğini, hedefin HTTP 200 döndüğünü ve döngü olmadığını doğrula.

Astro'nun ürettiği yönlendirme sayfaları da kalır: Cloudflare devrede değilse
bunlar aynı alan adı içinde eski yolu yeni yola taşır. RSS'nin statik
`public/blog/feed/index.html` yedeği de kalır.
