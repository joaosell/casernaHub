// URLs de imagem reconhecidas no conteúdo (uploads do projeto ou links diretos).
export const IMAGE_IN_TEXT =
  /(?:https?:\/\/[^\s<]+?\.(?:png|jpe?g|gif|webp|avif)(?:\?\S*)?|\/api\/uploads\/\d+\.(?:png|jpe?g|gif|webp))/gi;

export function splitContent(text: string): { prose: string; images: string[] } {
  const images = text.match(IMAGE_IN_TEXT) ?? [];
  let prose = text;
  for (const url of images) {
    prose = prose.replace(url, "");
  }
  prose = prose
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { prose, images };
}

export function combineContent(prose: string, images: string[]): string {
  return [prose.trim(), ...images].filter(Boolean).join("\n\n");
}
