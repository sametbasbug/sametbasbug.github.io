# sametbasbug.com

Astro 7 + Tailwind 4 ile kurulmuş Atölye Defteri. Statik Türkçe içerik ve iki tema. Açılışın hareketi okumayı, klavye kullanımını veya düşük hareket tercihini engellemez.

```bash
npm run dev                   # http://localhost:4321
npm run build                 # dist/
npm run check:redirects       # eski adresler hâlâ karşılanıyor mu
npm run check:fonts           # budanmış fontta eksik glif kaldı mı (build kendi çağırır)
npm run fonts                 # yazı tiplerini yeniden buda (dev/build kendi çağırır)
npm run cloudflare            # Cloudflare bulk redirect CSV'sini üretir
node scripts/make-icons.mjs   # favicon.svg'den PNG türevleri + manifest
```

## Yayın

`main`'e push → GitHub Actions (`withastro/action@v6`, Node 24) → GitHub
Pages → sametbasbug.com. Alan adı `public/CNAME` ile bağlı; o dosya
silinirse özel alan adı düşer.

301'ler Pages'te değil **Cloudflare Bulk Redirects**'te: Pages sunucu
tarafı yönlendirme yapamıyor. Eski ve yeni alan adındaki apex/www için 30'ar özel yolun
listesi `cloudflare/bulk-redirects.csv`; ayrıntılar `cloudflare/redirect-rules.md`.

## Değiştirirken dikkat

**Adresler taşınmaz.** Eski sitenin 123 adresinden 92'si aynı yolda
duruyor, 29'u 301 alıyor. Bir sayfanın yolunu değiştirmeden önce
`npm run check:redirects` çıktısına bak; "EKSİK" ve "KOPUK hedef"
satırları sıfır kalmalı. URL'ler sonunda `/` taşır (`trailingSlash:
"always"`), yeni bağlantı yazarken sonuna `/` koy.

**Etiketler kanon listeden gelir.** İzin verilen set `src/tags.ts`;
listede olmayan etiket build'i kırar. Bu bilinçli — yeni etiket eklemeden
önce "bu en az iki üç yazıyı toplayacak mı" diye sor.

**Şema ihlali build'i kırar.** `src/content.config.ts` yanlış yazar adını,
eksik alanı ya da `/` ile başlamayan `cover` yolunu geçirmez.

**Kapak görselleri 1200×630'a yakın olmalı.** `cover` alanı hem kartlara
hem OG görseline besleniyor; çok dar veya çok uzun görseller kırpılır.
Alan boşsa başlıktan türetilen sigil kullanılır.

**Tek yazar listesi var:** `src/site.ts` → `authors`. Yazar sayısı,
gezinme ve alt bilgi oradan türüyor; sayıları elle yazma.

**Yazı tipleri üretiliyor, paketten gelmiyor.** `src/fonts/` ve
`src/styles/fonts.css` `scripts/make-fonts.mjs`'in çıktısıdır; git'e
girmez, `predev`/`prebuild` her koşuda yeniden üretir. Elle düzenlemeyin,
Fontsource CSS'ini doğrudan `@import` etmeyin — başlıklar ve alıntılar
Fraunces'ın opsz/SOFT/WONK eksenlerini kullanıyor ve bu eksenler yalnızca
paketin `full` kesitinde var. Karakter kümesi `src/` taramasından çıkıyor;
kullanıcıya dönen metin her zaman `src/` içinde durduğu sürece tarama
yeterlidir.

**`opsz` elle yazılmaz.** `font-optical-sizing: auto` (varsayılan) optik
boyut eksenini punto ile birlikte gezdiriyor. `font-variation-settings`
içinde sabitlenirse 20 px'lik bir metin de 144 punto için çizilmiş ince,
gergin harflerle geliyor; Fraunces'ta bu en çok K'nın kolunda ve H'nin
orta çizgisinde belli oluyor. SOFT ve WONK puntodan bağımsız, onlar
`font-variation-settings` içinde kalır. Bir kez altı ayrı yerde
sabitleyip bütün başlıkları, alıntıları ve düşen harfi böyle bozduk.

**SOFT ve WONK'un gerçekte ne yaptığı ölçüldü.** `WONK 1` yalnızca
italikte görünüyor: `g` ve `y` kıvrık kuyruk alıyor — alıntıların ve
`em`in havası bundan geliyor. Düz metinde farkı gözle ayırt etmek
mümkün değil. `SOFT` uçlardaki keskinliği yumuşatıyor; 0 ile 100
arasında fark belli ama 20 ile 30 arasında değil, o yüzden italikte tek
değer (`SOFT 30`) kullanılıyor. **`SOFT 0` yazılmaz** — eksenin
varsayılanı zaten o, yazılması hiçbir şey yapmadan "burada bir ayar var"
izlenimi verir.

## Bilinen tuzaklar

- **resvg WebP okuyamıyor** ve hata da vermiyor, görseli sessizce boş
  bırakıyor. `src/lib/og.ts` desteklenmeyen biçimleri sharp ile PNG'ye
  çeviriyor — bu katmanı kaldırma.
- **Kod blokları `.prose`'u şişirir.** `pre` sarmalanmadığı için
  kapsayıcının min-content genişliğini büyütüyor ve mobilde yatay kaymaya
  yol açıyordu; `global.css`'teki `.prose { min-width: 0 }` bunu tutuyor.
- **Budanmış fontta eksik glif tofu çizer, yedeğe düşmez.** `unicode-range`
  eşleştiği için tarayıcı o fontu kullanmayı sürdürür. Taramanın göremediği
  bir karakter render edilirse (build sırasında türetilen metin gibi) boş
  kutu çıkar. `postbuild` bunu her build'de denetler ve eksik varsa build'i
  kırar — CI'da da, çünkü `withastro/action` derlemeyi `npm run build` ile
  çağırıyor. Build "EKSİK" listesiyle durursa çare, o karakterleri
  `make-fonts.mjs` içindeki `BASE` listesine eklemek.
- **Site gece temasında açılır**, sistem tercihine bilerek bakılmaz.
  Kullanıcı düğmeye basarsa seçimi `localStorage`'a yazılır.
- Temel içerik JavaScript olmadan da okunur; arama ve hareket, sayfa yüklendikten sonra eklenir. Arama dizini `/arama.json` yalnızca palet açıldığında istenir.

## Yapı

| Yol | Ne |
| --- | --- |
| `src/site.ts` | Site kimliği, gezinme, yazar listesi — tek kaynak |
| `src/content/` | `posts/`, `glossary/`, `pages/` koleksiyonları |
| `src/redirects.ts` | Eski → yeni adres eşlemesi; Cloudflare CSV'si buradan üretilir |
| `src/lib/sigil.ts` | Başlıktan türeyen prosedürel kapak deseni |
| `src/lib/og.ts` | Build sırasında OG görseli üretimi (satori + resvg) |
| `scripts/make-fonts.mjs` | Yazı tiplerini `src/` taramasına göre budar; `src/fonts/` + `src/styles/fonts.css` üretir |
| `cloudflare/` | Yönlendirme listesi ve kurulum notu |
| `legacy/` | Eski sitemap — `check:redirects` bunu okur, silme |

Yazı eklemek, gövdede kullanılabilecek işaretler ve tasarım sistemi için
`README.md`. `CLAUDE.md` bu dosyaya sembolik bağdır; ikisi tek kaynaktır.
