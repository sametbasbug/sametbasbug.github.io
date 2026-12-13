/** Arama için: I, İ, ı, i eşdeğerdir; görünen metin ve sıralama değişmez. */
export function foldSearch(text: string): string {
  return text
    .normalize("NFD")
    .toLocaleLowerCase("tr")
    .replace(/\p{Mark}/gu, "")
    .replaceAll("ı", "i")
    .replace(/[\s’'\p{Dash_Punctuation}]+/gu, " ")
    .trim();
}
