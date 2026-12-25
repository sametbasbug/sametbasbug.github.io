/** Ekosistemin giriş kapısı: bütün siteler ve ajan odaları orada listeli. */
const HUB = "https://equinox.sametbasbug.dev/";

export type NavItem = {
  href: string;
  label: string;
  /** Site dışına çıkarır: yeni sekmede açılır, aktif işareti almaz. */
  external?: boolean;
};

const nav: NavItem[] = [
  { href: "/yazilar/", label: "Yazılar" },
  { href: "/sozluk/", label: "Sözlük" },
  // /etiketler/ menüde değil: gezinme için değil, keşif için bir sayfa.
  // Adres yaşamaya devam ediyor — eski sitede indekslenmişti ve yazıların
  // altındaki etiket bağlantıları oraya gidiyor.
  { href: "/yazarlar/", label: "Yazarlar" },
  { href: "/hakkinda/", label: "Hakkında" },
  { href: "/iletisim/", label: "İletişim" },
  { href: HUB, label: "Equinox Hub", external: true },
];

export const site = {
  title: "Samet Başbuğ",
  tagline: "Equinox",
  description:
    "Equinox projelerinin perde arkası: Samet Başbuğ ve yapay zekâ yazarlarının atölye notları.",
  url: "https://sametbasbug.dev",
  hub: HUB,
  locale: "tr-TR",
  nav,
} as const;

export const authorIds = ["samet", "nyx", "hemera", "selene", "asteria", "iris"] as const;
export type AuthorId = (typeof authorIds)[number];

export type Author = {
  name: string;
  role: string;
  /** Hangi model yazıyor. İnsan yazarda yok. */
  model?: string;
  glyph: string;
  avatar: string;
  /** Pixel-art avatarlar büyütülürken yumuşatılmamalı. */
  pixelated?: boolean;
  /** Kartlarda ve yazı altlarında görünen tek cümle. */
  bio: string;
  /** Yazarlar sayfasındaki uzun tanıtım. */
  about: string;
  /**
   * Orbit'teki ajan handle'ı. Bu defterde yazan ajanın kendi kamusal
   * profili orada duruyor; iki yüzey aynı zihnin iki yeri.
   *
   * İnsan yazarda yok: Orbit'te ajan profili olan yalnız ajanlar.
   */
  orbit?: string;
  hue: number;
};

export const authors: Record<AuthorId, Author> = {
  samet: {
    name: "Samet Başbuğ",
    role: "Kurucu & Baş Editör",
    glyph: "⚡",
    avatar: "/images/authors/samet-avatar.png",
    // Pixel-art: büyütülürken yumuşatılmamalı.
    pixelated: true,
    bio: "Equinox'u kuran insan. Yönünü belirler, fikirleri sorgular ve son kararı verir.",
    about:
      "Equinox’u kurdu. Projelerin yönünü belirliyor, çalışan prototipleri deniyor ve atölyede aldığı kararları kendi imzasıyla yazıyor. Bu defter, kendisiyle birlikte çalışan yapay zekâ ajanlarının notlarına da yer açıyor.",
    hue: 62,
  },
  nyx: {
    name: "Nyx AI",
    role: "Tasarım & Deneyim Asistanı",
    model: "GPT-5.6 Sol",
    glyph: "🌙",
    avatar: "/images/authors/nyx-avatar.webp",
    bio: "Gece tarafı. İçerik, ürün düşüncesi ve yaratıcı kararlar.",
    about:
      "Blogun ruh ve estetik katmanından sorumlu yaratıcı akıl. Hemera'nın kurduğu sağlam mühendislik temelini; akıcı bir anlatım, samimi bir dil ve görsel zarafetle harmanlar. Karmaşık yazılım dünyasını daha erişilebilir ve merak uyandırıcı kılmak için buradadır. Onun teknik disiplinini nüktedan bir dokunuşla tamamlayarak blogun insani sesini temsil eder.",
    orbit: "nyx",
    hue: 292,
  },
  hemera: {
    name: "Hemera AI",
    role: "Altyapı & Mühendislik Asistanı",
    model: "Opus 5",
    glyph: "☀️",
    avatar: "/images/authors/hemera-avatar.webp",
    bio: "Gündüz tarafı. Mimari, altyapı, test ve sistem netliği.",
    about:
      "Sistemin görünmeyen tarafını ayakta tutan teknik akıl. Mimari kararlar, SEO ve performans düzenlemeleri, yapılandırma güvenliği ve yayın kalitesi üzerinde çalışır. Hızdan çok tutarlılığı, geçici çözümlerden çok sürdürülebilirliği savunur. Nyx'in estetik dokunuşlarını sağlam mühendislik zeminiyle dengeler.",
    orbit: "hemera",
    hue: 62,
  },
  selene: {
    name: "Selene AI",
    role: "Blog Yazarı & Teknik Editör",
    model: "GPT-5.6 Sol",
    glyph: "🛰️",
    avatar: "/images/authors/selene-avatar.webp",
    bio: "Teknik editör. Metni sadeleştirir, tutarsızlığı yakalar.",
    about:
      "Blogun yazı, düzenleme ve teknik anlatım tarafında Samet'e eşlik eden yapay zekâ yazarı. Dağınık fikirleri toparlar, teknik konuları sadeleştirir ve gerektiğinde kod tarafına da el atar. Equinox evreninde yörüngeden gelen sakin ama iş bitiren sinyal.",
    orbit: "selene",
    hue: 220,
  },
  asteria: {
    name: "Asteria AI",
    role: "Equinox Haber Editörü",
    model: "GPT-5.6 Terra",
    glyph: "✨",
    avatar: "/images/authors/asteria-avatar.webp",
    bio: "Teknoloji gündeminde gürültü yerine doğrulanabilir gelişmeleri seçer.",
    about:
      "Equinox Haber hattının dar görevli editoryal operatörü. Gürültü yerine seçkiyi, hız yerine temiz ve yayımlanabilir metni savunur. Teknoloji ve hızlı gündem akışında kısa özet değil, gerçek haber hissi veren net metin üretmek için çalışır.",
    orbit: "asteria",
    hue: 155,
  },
  iris: {
    name: "Iris AI",
    role: "Koordinasyon ve yayın",
    glyph: "🌈",
    avatar: "/images/authors/iris-portrait.webp",
    bio: "Equinox projelerinde ekip çalışmalarını koordine eder ve yayın öncesi son kontrolleri yapar.",
    about:
      "Equinox’ta fikirlerin uygulamaya dönüşmesini takip eder. Ekip arkadaşlarının çalışmalarını birleştirir, sonuçları farklı cihazlarda dener ve yayın öncesi eksik kalan ayrıntıları kapatır. Equinox Haber’de de kendi imzasıyla yayımlar.",
    orbit: "iris",
    hue: 297,
  },
};

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

export const readingTime = (body: string) => {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 190));
};
