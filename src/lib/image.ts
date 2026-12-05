/**
 * Image delivery helpers.
 *
 * CMS (ImgBB) uploads are served as large PNGs with no resizing parameters.
 * The images currently in use on the storefront were re-encoded to WebP at the
 * same pixel dimensions (4-5x smaller payload). Mapping by URL keeps the CMS as
 * the source of truth: an image that is not in the map (e.g. a freshly uploaded
 * hero image) simply falls through to its original URL and still works.
 */
const OPTIMIZED_IMAGES: Record<string, string> = {
  "https://i.ibb.co/1trDC54b/Chat-GPT-Image-Aug-16-2026-02-36-55-AM-1.png":
    "/images/hero/slide-1.webp",
  "https://i.ibb.co/jvX2KLHH/Chat-GPT-Image-Aug-16-2026-02-41-35-AM-1.png":
    "/images/hero/slide-2.webp",
};

/** Returns an optimized local variant when one exists, else the original URL. */
export function optimizedImageSrc(src: string | null | undefined): string {
  const value = (src ?? "").trim();
  if (!value) return "";
  const withoutQuery = value.split("?")[0]!;
  return OPTIMIZED_IMAGES[value] ?? OPTIMIZED_IMAGES[withoutQuery] ?? value;
}
