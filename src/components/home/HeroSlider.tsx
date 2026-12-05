import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { SmartImage } from "@/components/common/SmartImage";
import { useDir, useHref, useLocalized, useT } from "@/lib/locale";
import { optimizedImageSrc } from "@/lib/image";
import type { HeroSlide } from "@/lib/types";

/** Strip a leading /ar or /en so links stay locale-relative. */
function stripLocalePrefix(path: string): string {
  return path.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
}

const AUTOPLAY_MS = 7000;
/** Horizontal swipe distance (px) that counts as a slide change. */
const SWIPE_THRESHOLD = 48;

/**
 * Full-bleed hero carousel driven by the CMS `hero` section slides.
 *
 * The slides are resolved by the route loader (server side), so the first paint
 * already shows the final slide, image and copy — the slider no longer swaps
 * content after hydration. Autoplay is created once, pauses when the tab is
 * hidden, and every slide stays mounted (opacity cross-fade) so images are
 * decoded before they are shown and nothing jumps.
 */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const count = slides.length;
  const [current, setCurrent] = useState(0);
  const href = useHref();
  const t = useT();
  const L = useLocalized();
  const dir = useDir();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Keep the index valid if the CMS slide list changes length.
  useEffect(() => {
    setCurrent((prev) => (prev < count ? prev : 0));
  }, [count]);

  // One autoplay timer for the lifetime of the slide list; pause when hidden.
  useEffect(() => {
    if (count <= 1) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer) return;
      timer = setInterval(() => {
        setCurrent((prev) => (prev + 1) % count);
      }, AUTOPLAY_MS);
    };
    const stop = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [count]);

  const goTo = useCallback(
    (index: number) => {
      if (count === 0) return;
      setCurrent(((index % count) + count) % count);
    },
    [count],
  );

  if (!slides || count === 0) return null;

  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch || count <= 1) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    goTo(current + (dx < 0 ? 1 : -1));
  };

  const arrowClass =
    "absolute top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/35 text-white backdrop-blur transition-colors hover:bg-slate-950/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:flex";

  return (
    <section
      className="relative h-[82svh] max-h-[760px] min-h-[500px] w-full overflow-hidden bg-slate-900 md:h-[620px] lg:h-[680px]"
      aria-roledescription="carousel"
      aria-label={t("brand.name")}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((slide, idx) => {
        const heading = L({ ar: slide.headingAr, en: slide.headingEn }) || t("hero.title");
        const description =
          L({ ar: slide.descriptionAr, en: slide.descriptionEn }) || t("hero.subtitle");
        const buttonText =
          L({ ar: slide.buttonTextAr, en: slide.buttonTextEn }) || t("hero.ctaPrimary");
        const primaryLink = slide.buttonLink
          ? stripLocalePrefix(slide.buttonLink)
          : "/collections/children-clothing";
        const isActive = idx === current;
        const Heading = idx === 0 ? "h1" : "h2";

        return (
          <div
            key={slide.id || idx}
            className={`absolute inset-0 transition-opacity duration-[900ms] ease-in-out ${
              isActive ? "z-20 opacity-100" : "pointer-events-none z-10 opacity-0"
            }`}
            aria-hidden={!isActive}
            role="group"
            aria-roledescription="slide"
          >
            <SmartImage
              src={optimizedImageSrc(slide.image)}
              alt={heading}
              fill
              objectFit="cover"
              priority={idx === 0}
              sizes="100vw"
              imgClassName={`transition-transform duration-[9000ms] ease-linear ${
                isActive ? "scale-[1.08]" : "scale-100"
              }`}
            />
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950/85 via-slate-900/50 to-slate-900/20" />

            <div
              dir={dir}
              className="relative z-20 mx-auto flex h-full max-w-[1280px] flex-col items-center justify-end px-6 pb-16 text-center text-white md:items-start md:justify-center md:px-[64px] md:pb-0 md:text-start"
            >
              <div className="max-w-2xl">
                <span
                  className={`mb-4 inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-1.5 text-xs font-extrabold tracking-wide text-slate-950 transition-all duration-700 md:text-sm ${
                    isActive ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                  }`}
                >
                  <Sparkles className="h-4 w-4 fill-current" />
                  {t("brand.name")} — {t("brand.tagline")}
                </span>
                <Heading
                  className={`mb-4 text-3xl font-black leading-tight text-white transition-all delay-75 duration-700 sm:text-5xl lg:text-[54px] ${
                    isActive ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                  }`}
                >
                  {heading}
                </Heading>
                <p
                  className={`mx-auto mb-8 max-w-xl text-base text-slate-100 transition-all delay-150 duration-700 md:mx-0 md:text-lg lg:text-xl ${
                    isActive ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                  }`}
                >
                  {description}
                </p>
                <div
                  className={`flex flex-col items-stretch justify-center gap-3 transition-all delay-200 duration-700 sm:flex-row sm:items-center md:justify-start ${
                    isActive ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                  }`}
                >
                  <Link
                    to={href(primaryLink)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-8 py-3.5 font-extrabold tracking-wide text-brand-foreground shadow-lg shadow-brand/30 transition-all duration-300 hover:bg-brand-hover"
                  >
                    {buttonText}
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={() => goTo(current - 1)}
            className={`${arrowClass} start-4 lg:start-8`}
            aria-label={t("hero.previous")}
          >
            {dir === "rtl" ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => goTo(current + 1)}
            className={`${arrowClass} end-4 lg:end-8`}
            aria-label={t("hero.next")}
          >
            {dir === "rtl" ? (
              <ChevronLeft className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </button>

          <div className="absolute inset-x-0 bottom-6 z-30 flex justify-center gap-3">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goTo(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === current ? "w-8 bg-brand" : "w-2.5 bg-white/50 hover:bg-white/80"
                }`}
                aria-label={t("hero.slide", { index: idx + 1 })}
                aria-current={idx === current}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
