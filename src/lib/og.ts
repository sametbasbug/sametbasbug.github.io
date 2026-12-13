import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import path from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { decompress } from "wawoff2";
import { sigil } from "./sigil";

/** Atölye Defteri paylaşım kartları, kâğıda iki renk baskı gibi. */
const OG = {
  surface: "#f6efdf",
  surfaceDeep: "#e5d9c4",
  ink: "#211f1c",
  inkSoft: "#4d473e",
  inkFaint: "#6f6759",
  ember: "#ac2b23",
  veil: "#326961",
  width: 1200,
  height: 630,
} as const;

/* ------------------------------------------------------------------
   Fontlar — Fontsource yalnızca woff2 dağıtıyor, satori woff2 okumuyor.
   Build sırasında bir kez TTF'ye açıp bellekte tutuyoruz.
   ------------------------------------------------------------------ */

const require = createRequire(import.meta.url);

const fontFile = (pkg: string, file: string) => {
  try {
    return require.resolve(`${pkg}/files/${file}`);
  } catch {
    return path.join(process.cwd(), "node_modules", pkg, "files", file);
  }
};

type SatoriFont = {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 600;
  style: "normal";
};

let fontsPromise: Promise<SatoriFont[]> | null = null;

async function ttf(pkg: string, file: string): Promise<Buffer> {
  const woff2 = await readFile(fontFile(pkg, file));
  return Buffer.from(await decompress(woff2));
}

function loadFonts(): Promise<SatoriFont[]> {
  fontsPromise ??= (async () => {
    // Türkçe karakterler latin-ext altkümesinde; ikisi de gerekli.
    const [display, displayExt, sans, sansExt] = await Promise.all([
      ttf("@fontsource/fraunces", "fraunces-latin-600-normal.woff2"),
      ttf("@fontsource/fraunces", "fraunces-latin-ext-600-normal.woff2"),
      ttf("@fontsource/inter", "inter-latin-400-normal.woff2"),
      ttf("@fontsource/inter", "inter-latin-ext-400-normal.woff2"),
    ]);

    // Aynı adı taşıyan iki altküme arasında satori geçiş yapmıyor; ayrı
    // adlarla verip fontFamily listesinde sıralıyoruz.
    return [
      { name: "Fraunces", data: display, weight: 600, style: "normal" },
      { name: "FrauncesExt", data: displayExt, weight: 600, style: "normal" },
      { name: "Inter", data: sans, weight: 400, style: "normal" },
      { name: "InterExt", data: sansExt, weight: 400, style: "normal" },
    ] satisfies SatoriFont[];
  })();

  return fontsPromise;
}

/* ------------------------------------------------------------------
   Kart
   ------------------------------------------------------------------ */

export interface OgCard {
  title: string;
  eyebrow?: string;
  meta?: string;
  /** Sigil'i üreten tohum; verilmezse başlık kullanılır. */
  seed?: string;
  /**
   * Yazının kapak görseli (public/ altına göre mutlak yol). Verilirse sigil
   * yerine sağdaki baskı penceresine serilir.
   */
  cover?: string;
}

/**
 * resvg yalnızca PNG ve JPEG gömebiliyor — WebP/AVIF verildiğinde hata bile
 * atmıyor, görseli sessizce boş bırakıyor. Bu yüzden desteklemediği biçimleri
 * sharp ile PNG'ye çeviriyoruz (yerel sharp dönüştürücüsü).
 */
const NATIVE: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

async function coverDataUri(cover: string): Promise<string | null> {
  const file = path.join(process.cwd(), "public", cover.replace(/^\//, ""));

  let bytes: Buffer;
  try {
    bytes = await readFile(file);
  } catch {
    // Kapak bulunamazsa OG üretimi çökmesin; sigil devreye girsin.
    console.warn(`[og] kapak okunamadı, sigil'e düşülüyor: ${cover}`);
    return null;
  }

  const native = NATIVE[path.extname(cover).toLowerCase()];
  if (native) return `data:${native};base64,${bytes.toString("base64")}`;

  try {
    const { default: sharp } = await import("sharp");
    const png = await sharp(bytes).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch (error) {
    console.warn(`[og] kapak PNG'ye çevrilemedi, sigil'e düşülüyor: ${cover}`, error);
    return null;
  }
}

const titleSize = (title: string) => {
  if (title.length <= 34) return 84;
  if (title.length <= 54) return 70;
  if (title.length <= 78) return 58;
  return 48;
};

export async function renderOg({ title, eyebrow, meta, seed, cover }: OgCard): Promise<Buffer> {
  const fonts = await loadFonts();
  const coverUri = cover ? await coverDataUri(cover) : null;

  const layer = (children: unknown[]): Record<string, unknown> => ({
    type: "div",
    props: {
      style: {
        width: `${OG.width}px`,
        height: `${OG.height}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        // Satori yalnızca metin katmanını dizer.
        backgroundColor: "transparent",
      },
      children,
    },
  });

  const text = (
    content: string,
    style: Record<string, string | number>,
  ): Record<string, unknown> => ({
    type: "div",
    props: { style: { display: "flex", ...style }, children: content },
  });

  const svgText = await satori(
    layer([
      text(eyebrow ?? "SAMET BAŞBUĞ · EQUINOX", {
        fontFamily: "Inter, InterExt",
        fontSize: 21,
        letterSpacing: 4,
        color: OG.inkFaint,
      }),
      {
        type: "div",
        props: {
          style: { display: "flex", flexDirection: "column", maxWidth: "720px" },
          children: [
            text(title, {
              fontFamily: "Fraunces, FrauncesExt",
              fontWeight: 600,
              fontSize: titleSize(title),
              lineHeight: 1.04,
              letterSpacing: -1.5,
              color: OG.ink,
            }),
          ],
        },
      },
      {
        type: "div",
        props: {
          style: { display: "flex", alignItems: "center", gap: "18px" },
          children: [
            {
              type: "div",
              props: {
                style: { display: "flex", width: "56px", height: "3px", backgroundColor: OG.ember },
              },
            },
            text(meta ?? "sametbasbug.dev", {
              fontFamily: "Inter, InterExt",
              fontSize: 25,
              color: OG.inkSoft,
            }),
          ],
        },
      },
    ]) as Parameters<typeof satori>[0],
    { width: OG.width, height: OG.height, fonts },
  );

  // Satori'nin ürettiği katmanı kendi zeminimizin üstüne alıyoruz.
  const innerText = svgText.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const art = sigil(seed ?? title, {
    detail: 1.6,
    ember: OG.ember,
    veil: OG.veil,
    inner: true,
  });

  // Sabit baskı levhası: sol metin alanı, sağda kırmızı güneş ve katlı yaprak.
  const engraving = Array.from({ length: 24 }, (_, i) => {
    const k = i * 5.1;
    return `<path d="M768 ${360 + k}q82 ${-84 + i * 1.3} 170 ${27 + i * .55} 81 ${-114 + i * 1.7} 171 ${-48 + i * .25}" opacity="${.45 - i * .011}"/>`;
  }).join("");
  const plate = coverUri
    ? `<image href="${coverUri}" x="755" y="131" width="369" height="371" preserveAspectRatio="xMidYMid slice" clip-path="url(#plate)"/>`
    : `<g clip-path="url(#plate)">
          <rect x="755" y="131" width="369" height="371" fill="${OG.surfaceDeep}"/>
          <circle cx="939" cy="286" r="96" fill="${OG.ember}"/>
          <path d="M755 420q84-80 184 3 82-102 185-72v151H755Z" fill="${OG.surface}"/>
          <g fill="none" stroke="${OG.ink}">${engraving}</g>
          <g transform="translate(1021 431) scale(.39)" opacity=".82">${art}</g>
        </g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${OG.width}" height="${OG.height}" viewBox="0 0 ${OG.width} ${OG.height}">
  <defs>
    <clipPath id="plate"><rect x="755" y="131" width="369" height="371"/></clipPath>
    <pattern id="fibres" width="19" height="23" patternUnits="userSpaceOnUse">
      <path d="M3 4h.7m10 7h1.3M8 20h.9m-3-4h.5" stroke="#886d49" stroke-width=".65" opacity=".21"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="${OG.surface}"/>
  <rect width="1200" height="630" fill="url(#fibres)"/>
  <path d="M80 107h1040M80 528h1040" stroke="${OG.ink}" opacity=".4"/>
  <path d="M44 74v-20h20m1072 0h20v20M44 556v20h20m1072 0h20v-20" stroke="${OG.ember}" fill="none" stroke-width="2"/>
  ${plate}
  <rect x="755" y="131" width="369" height="371" stroke="${OG.ink}" fill="none" opacity=".4"/>
  <path d="M1075 572h48m-24-11v22" stroke="${OG.ember}" stroke-width="1" opacity=".9"/>
  <circle cx="1099" cy="572" r="5" fill="none" stroke="${OG.ember}"/>
  ${innerText}
</svg>`;

  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: OG.width },
    font: { loadSystemFonts: false },
  });

  return Buffer.from(resvg.render().asPng());
}
