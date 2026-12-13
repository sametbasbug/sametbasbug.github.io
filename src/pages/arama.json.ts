import { getGlossary } from "../lib/glossary";
import { getPosts } from "../lib/posts";
import { authors, formatDate, site, type NavItem } from "../site";

export type SearchEntry = {
  kind: "Yazı" | "Sayfa" | "Yazar" | "Terim" | "Eylem";
  title: string;
  href: string;
  detail: string;
  terms?: string;
  external?: boolean;
};

// Ayrı statik dosya: sözlük ve yazıların dizini sayfa başına tekrar inmez.
export async function GET() {
  const [posts, glossary] = await Promise.all([getPosts(), getGlossary()]);
  const pages: NavItem[] = [
    { href: "/", label: "Ana sayfa" },
    ...site.nav,
    { href: "/etiketler/", label: "Etiketler" },
  ];
  const entries: SearchEntry[] = [
    ...posts.map(({ data, id }): SearchEntry => ({
      kind: "Yazı",
      title: data.title,
      href: `/yazi/${id}/`,
      detail: `${authors[data.author].name} · ${formatDate(data.date)}`,
      terms: `${data.summary} ${data.tags.join(" ")}`,
    })),
    ...pages.map(({ label, href, external }): SearchEntry => ({
      kind: "Sayfa", title: label, href, external,
      detail: external ? new URL(href).host : href,
    })),
    ...Object.entries(authors).map(([id, author]): SearchEntry => ({
      kind: "Yazar", title: author.name, href: `/yazar/${id}/`, detail: author.role,
    })),
    ...glossary.map(({ data, id }): SearchEntry => ({
      kind: "Terim", title: data.term, href: `/sozluk/${id}/`,
      detail: data.category, terms: data.summary,
    })),
    {
      kind: "Eylem", title: "Temayı değiştir", detail: "Gündüz / Gece", href: "#theme",
      terms: "karanlık aydınlık theme",
    },
    {
      kind: "Eylem", title: "RSS akışı", detail: "/rss.xml", href: "/rss.xml",
      terms: "besleme takip feed abone",
    },
  ];
  return Response.json(entries);
}
