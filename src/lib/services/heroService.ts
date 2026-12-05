/**
 * Hero slider content.
 *
 * The hero used to be fetched *after* the first paint (client-only Firestore
 * read), which made the slider swap its slides/images on the very first load —
 * the visible "slider glitch". The route loader now resolves the slides before
 * the page renders, and this module does that during SSR with the Firestore
 * public REST API so the first HTML already contains the final hero.
 *
 * Cache: module level (per request on the server, per session in the browser)
 * plus a short in-flight de-dupe so React StrictMode / double effects don't
 * issue duplicate requests.
 */
import type { HeroSlide } from "@/lib/types";
import { getHomepageSections } from "./firebase/homepageService";

const PROJECT_ID = import.meta.env["VITE_FIREBASE_PROJECT_ID"] || "al3zazzy-c3469";
const API_KEY = import.meta.env["VITE_FIREBASE_API_KEY"] || "AIzaSyCkkHA_Lus79cDjYWaZKXTK184rhvb8";

const CACHE_TTL_MS = 5 * 60 * 1000;

/** Used only when the CMS is unreachable, so the first paint is never empty. */
export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "default-slide-1",
    headingAr: "العزازي مول — عالم ملابس الأطفال والمدرسة",
    headingEn: "Al3azzazy — Kids Fashion & School Supplies",
    descriptionAr:
      "أرقى التشكيلات لجميع الأعمار من حديثي الولادة وحتى المراهقين بجودة عالية وأسعار ممتازة.",
    descriptionEn: "Top quality fashion for babies, kids & teens plus school bags and tools.",
    buttonTextAr: "تصفح التشكيلة",
    buttonTextEn: "Explore Collection",
    buttonLink: "/collections/children-clothing",
    image: "/images/hero/slide-1.webp",
  },
];

type FirestoreValue = {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
};

/** Convert a Firestore REST value into plain JSON. */
function toPlain(value: FirestoreValue | undefined): unknown {
  if (!value) return undefined;
  if (value.stringValue !== undefined) return value.stringValue;
  if (value.booleanValue !== undefined) return value.booleanValue;
  if (value.integerValue !== undefined) return Number(value.integerValue);
  if (value.nullValue !== undefined) return null;
  if (value.arrayValue) return (value.arrayValue.values ?? []).map(toPlain);
  if (value.mapValue) {
    const out: Record<string, unknown> = {};
    for (const [key, inner] of Object.entries(value.mapValue.fields ?? {})) {
      out[key] = toPlain(inner);
    }
    return out;
  }
  return undefined;
}

/** Public read of the `homepage` collection over REST (works on the server). */
async function fetchSectionsViaRest(): Promise<Array<Record<string, unknown>>> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/homepage` +
    `?pageSize=20&key=${API_KEY}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Firestore REST ${res.status}`);
  const data = (await res.json()) as {
    documents?: Array<{ name: string; fields?: Record<string, FirestoreValue> }>;
  };
  return (data.documents ?? []).map((doc) => {
    const id = doc.name.split("/").pop() ?? "";
    const plain: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(doc.fields ?? {})) plain[key] = toPlain(value);
    return { id, ...plain };
  });
}

function slidesFromSections(sections: Array<Record<string, unknown>>): HeroSlide[] {
  const hero = sections.find((section) => section["id"] === "hero" && section["active"] !== false);
  const content = hero?.["content"] as { slides?: unknown } | undefined;
  const slides = Array.isArray(content?.slides) ? (content!.slides as HeroSlide[]) : [];
  return slides.filter((slide) => slide && (slide.headingAr || slide.headingEn || slide.image));
}

let cachedSlides: HeroSlide[] | null = null;
let cachedAt = 0;
let inFlight: Promise<HeroSlide[]> | null = null;

/** Hero slides for the current page render (SSR-safe, cached, de-duplicated). */
export async function getHeroSlides(): Promise<HeroSlide[]> {
  if (cachedSlides && Date.now() - cachedAt < CACHE_TTL_MS) return cachedSlides;
  if (inFlight) return inFlight;

  inFlight = (async () => {
    let slides: HeroSlide[] = [];
    try {
      slides = slidesFromSections(await fetchSectionsViaRest());
    } catch {
      // Server/network failure — try the browser SDK path (client only).
    }
    if (slides.length === 0) {
      try {
        const sections = await getHomepageSections();
        slides = slidesFromSections(sections as unknown as Array<Record<string, unknown>>);
      } catch {
        // ignore — fall through to the built-in default
      }
    }
    const result = slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
    cachedSlides = result;
    cachedAt = Date.now();
    inFlight = null;
    return result;
  })();

  return inFlight;
}
