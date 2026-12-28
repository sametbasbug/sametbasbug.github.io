#!/usr/bin/env node
/**
 * Legacy path redirects for both the old and canonical blog host.
 * Regenerate cloudflare/bulk-redirects.csv after changing src/redirects.ts.
 * See cloudflare/redirect-rules.md for safe rollout and precedence.
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { redirects, postSlugs } from "../src/redirects.ts";
import { site } from "../src/site.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "cloudflare");
const LEGACY_HOST = "sametbasbug.dev";
const CANONICAL_ORIGIN = site.url;
const CANONICAL_HOST = new URL(CANONICAL_ORIGIN).hostname;
const SOURCE_HOSTS = [LEGACY_HOST, `www.${LEGACY_HOST}`, CANONICAL_HOST, `www.${CANONICAL_HOST}`];

const entries = [
  ...Object.entries(redirects),
  // RSS akışı haritada değil (Astro trailingSlash'ı hedefe de ekliyordu),
  // ama Cloudflare tarafında sorun değil — buradan doğru kurulabiliyor.
  ["/blog/feed/", "/rss.xml"],
];

/* ---------------------------------------------------------------- CSV --- */

// Başlık satırı YOK: panelin sürükle-bırak ayrıştırıcısı onu atlamıyor,
// "source,target" diye bir yönlendirme kaydı olarak ekliyor. Kolon sırası
// source, target, status, preserve_query_string, include_subdomains,
// subpath_matching, preserve_path_suffix.
// Kaynakta şema yok: Cloudflare HTTP ve HTTPS isteklerini eşler.
// Yalnızca dört kesin ana bilgisayar; diğer alt alanlar dahil edilmez.
const csv = SOURCE_HOSTS
  .flatMap((host) => entries.map(([from, to]) =>
    `${host}${from},${CANONICAL_ORIGIN}${to},301,false,false,false,false`))
  .join("\n");

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "bulk-redirects.csv"), `${csv}\n`, "utf8");
console.log(`cloudflare/bulk-redirects.csv   ${entries.length * SOURCE_HOSTS.length} satır (${postSlugs.length} yazı × ${SOURCE_HOSTS.length} ana bilgisayar dahil)`);
