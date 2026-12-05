import { useEffect } from "react";
import type { Locale, Product } from "./types";
import { SITE_NAME, SITE_URL, productSchema } from "./seo";

const SCHEMA_ID = "product-structured-data";

/**
 * Product pages load their data on the client, so their metadata and
 * Product/Offer JSON-LD are applied as soon as the product is available.
 */
export function useProductSeo(product: Product | null, locale: Locale) {
  useEffect(() => {
    if (typeof document === "undefined") return;

    if (!product) return;

    const name = product.name[locale] || product.name.ar || product.name.en;
    const rawDescription = product.description[locale] || product.description.ar || "";
    const description =
      rawDescription
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 158) || `${name} من ${SITE_NAME} — كفر الزيات، محافظة الغربية.`;
    const canonical = `${SITE_URL}/${locale}/products/${product.slug}`;

    document.title = `${name} | ${SITE_NAME} كفر الزيات`;

    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    const setOg = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta("description", description);
    setOg("og:title", `${name} | ${SITE_NAME}`);
    setOg("og:description", description);
    setOg("og:url", canonical);
    setOg("og:type", "product");
    const image = product.images[0]?.src;
    if (image) setOg("og:image", image);

    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonical);

    document.getElementById(SCHEMA_ID)?.remove();
    const script = document.createElement("script");
    script.id = SCHEMA_ID;
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      ...productSchema(product, locale),
    });
    document.head.appendChild(script);
  }, [product, locale]);
}
