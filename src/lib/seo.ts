/**
 * SEO helpers — single source of truth for canonical URLs, hreflang alternates
 * and Schema.org structured data.
 *
 * Business details below are the ones already shipped in the project
 * (footer defaults, store settings defaults and public/sitemap.xml). Do not
 * invent new address/phone/rating values here.
 */
import type { Locale, Product } from "./types";

export const SITE_URL = "https://al3azzazy-eg.com";
export const SITE_NAME = "العزازي مول";
export const SITE_NAME_EN = "Al3azzazy";
export const SITE_ALT_NAME = "Al Azazy Mall";
export const SITE_DESCRIPTION =
  "العزازي مول كفر الزيات — ملابس أطفال وحديثي ولادة ومحير، وحقائب ومستلزمات مدرسية بأسعار مناسبة، مع توصيل سريع ودفع عند الاستلام داخل مصر.";

export const BUSINESS = {
  name: SITE_NAME,
  legalName: "العزازي مول — Al3azzazy Mall",
  telephone: "01207864015",
  email: "info@al3azzazy.com",
  streetAddress: "",
  addressLocality: "كفر الزيات",
  addressRegion: "محافظة الغربية",
  addressCountry: "EG",
  facebook: "https://www.facebook.com/share/1LmRjaCWsU/?mibextid=wwXIfr",
} as const;

export const OG_IMAGE = "/images/og-cover.jpg";
export const LOGO_IMAGE = "/images/brand/logo-320.webp";

/** Absolute URL for any project-relative path. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Locale-relative page path, e.g. ("/collections", "ar") -> "/ar/collections". */
function localePath(path: string, locale: Locale): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

/** canonical + hreflang links for a page path. */
export function seoLinks(path: string, locale: Locale = "ar") {
  const clean = path === "/" ? "" : path;
  const ar = absoluteUrl(`/ar${clean}`);
  const en = absoluteUrl(`/en${clean}`);
  return [
    { rel: "canonical", href: localePath(path, locale) && absoluteUrl(localePath(path, locale)) },
    { rel: "alternate", hrefLang: "ar", href: ar },
    { rel: "alternate", hrefLang: "en", href: en },
    { rel: "alternate", hrefLang: "x-default", href: ar },
  ];
}

/** Open Graph / Twitter metadata shared by all pages. */
export function socialMeta(opts: {
  title: string;
  description: string;
  path: string;
  locale: Locale;
  image?: string;
}) {
  const url = absoluteUrl(localePath(opts.path, opts.locale));
  const image = absoluteUrl(opts.image ?? OG_IMAGE);
  return [
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: opts.title },
    { property: "og:description", content: opts.description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:alt", content: SITE_NAME },
    { property: "og:locale", content: opts.locale === "ar" ? "ar_EG" : "en_US" },
    { property: "og:locale:alternate", content: opts.locale === "ar" ? "en_US" : "ar_EG" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: opts.title },
    { name: "twitter:description", content: opts.description },
    { name: "twitter:image", content: image },
  ];
}

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: [SITE_NAME_EN, SITE_ALT_NAME],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(LOGO_IMAGE),
    },
    email: BUSINESS.email,
    telephone: BUSINESS.telephone,
    sameAs: [BUSINESS.facebook],
    address: {
      "@type": "PostalAddress",
      addressLocality: BUSINESS.addressLocality,
      addressRegion: BUSINESS.addressRegion,
      addressCountry: BUSINESS.addressCountry,
    },
  };
}

export function localBusinessSchema() {
  return {
    "@type": ["LocalBusiness", "ClothingStore"],
    "@id": `${SITE_URL}/#store`,
    name: SITE_NAME,
    alternateName: SITE_ALT_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    image: absoluteUrl(OG_IMAGE),
    logo: absoluteUrl(LOGO_IMAGE),
    telephone: BUSINESS.telephone,
    email: BUSINESS.email,
    currenciesAccepted: "EGP",
    paymentAccepted: "Cash on delivery",
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS.streetAddress || undefined,
      addressLocality: BUSINESS.addressLocality,
      addressRegion: BUSINESS.addressRegion,
      addressCountry: BUSINESS.addressCountry,
    },
    areaServed: [
      { "@type": "City", name: "كفر الزيات" },
      { "@type": "AdministrativeArea", name: "محافظة الغربية" },
      { "@type": "Country", name: "مصر" },
    ],
    sameAs: [BUSINESS.facebook],
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: SITE_NAME_EN,
    url: SITE_URL,
    inLanguage: "ar",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/ar/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path.startsWith("/") ? item.path : `/${item.path}`),
    })),
  };
}

export function productSchema(product: Product, locale: Locale) {
  const name = product.name[locale] || product.name.ar || product.name.en;
  const description =
    product.description[locale] || product.description.ar || product.description.en || "";
  const images = product.images.map((img) => img.src).filter(Boolean);
  const inStock = product.variants.length
    ? product.variants.some((v) => v.available)
    : product.stock > 0 && product.active !== false;
  return {
    "@type": "Product",
    name,
    description: description.replace(/<[^>]*>/g, "").slice(0, 500),
    image: images.length ? images : [absoluteUrl(OG_IMAGE)],
    sku: product.sku || product.id,
    brand: { "@type": "Brand", name: product.brand || SITE_NAME },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/${locale}/products/${product.slug}`),
      priceCurrency: "EGP",
      price: product.price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": `${SITE_URL}/#store` },
    },
  };
}
