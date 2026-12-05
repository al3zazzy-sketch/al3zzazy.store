import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useLocale, useT } from "@/lib/locale";
import { isLocale } from "@/lib/i18n";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_NAME_EN, absoluteUrl } from "@/lib/seo";

/** Header logo (optimized WebP, ~8x smaller than the original PNG). */
const SITE_LOGO_URL = "/images/brand/logo-320.webp";

export function NotFoundComponent() {
  const locale = useLocale();
  const t = useT();
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background px-4 dir-rtl font-sans"
      dir="rtl"
    >
      <div className="max-w-md text-center space-y-3">
        <p className="text-8xl font-black text-brand">404</p>
        <h1 className="text-2xl font-bold text-foreground">{t("common.notFound")}</h1>
        <p className="text-sm text-muted-foreground">{t("common.notFoundHint")}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-brand-foreground transition-colors hover:bg-brand-hover"
          >
            {t("common.backHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const locale = useLocale();
  const t = useT();
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background px-4 dir-rtl font-sans"
      dir="rtl"
    >
      <div className="max-w-md text-center space-y-3">
        <p className="text-6xl">⚠️</p>
        <h1 className="text-xl font-bold text-foreground">{t("common.errorTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("common.errorHint")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-brand-foreground transition-colors hover:bg-brand-hover"
          >
            {t("common.tryAgain")}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-input bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t("common.backHome")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "العزازي مول كفر الزيات | ملابس أطفال ومستلزمات مدرسية" },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "author", content: "العزازي مول Al3azzazy" },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "googlebot", content: "index, follow" },
      { name: "geo.region", content: "EG-GH" },
      { name: "geo.placename", content: "Kafr El Zayat, Gharbia, Egypt" },
      { name: "format-detection", content: "telephone=no" },
      { name: "theme-color", content: "#0284c7" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "العزازي مول" },
      { property: "og:title", content: `${SITE_NAME} | ${SITE_NAME_EN}` },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: `${SITE_NAME} ${SITE_NAME_EN}` },
      { property: "og:image", content: absoluteUrl(OG_IMAGE) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: `${SITE_NAME} | ${SITE_NAME_EN}` },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: absoluteUrl(OG_IMAGE) },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { rel: "icon", href: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { rel: "icon", href: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png", sizes: "180x180" },
      { rel: "preconnect", href: "https://firestore.googleapis.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://i.ibb.co", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://lh3.googleusercontent.com" },
      { rel: "preload", as: "image", href: SITE_LOGO_URL, type: "image/webp" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // The document language/direction must be correct in the SSR HTML (crawlers
  // and first paint), not only after hydration.
  const pathname = useRouterState({ select: (state) => state.location.pathname }) || "";
  const first = pathname.split("/").filter(Boolean)[0];
  const activeLocale = isLocale(first) ? first : "ar";
  const dir = activeLocale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={activeLocale} dir={dir}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <SpeedInsights />
    </QueryClientProvider>
  );
}
