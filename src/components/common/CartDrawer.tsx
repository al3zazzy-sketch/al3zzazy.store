import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { useStore } from "@/lib/store";
import { useDir, useHref, useLocalized, useT, useFormatters } from "@/lib/locale";
import { cn } from "@/lib/utils";

/** Must match the exit animation duration in styles.css. */
const EXIT_MS = 220;

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartLines,
    subtotal,
    shipping,
    total,
    updateQuantity,
    removeLine,
  } = useStore();
  const href = useHref();
  const L = useLocalized();
  const t = useT();
  const { price } = useFormatters();
  const dir = useDir();

  // Keep the drawer mounted while it animates out, so closing looks as smooth
  // as opening (previously it was removed from the DOM instantly).
  const [mounted, setMounted] = useState(cartOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (cartOpen) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [cartOpen, mounted]);

  // Lock page scroll while the cart is open (mobile especially).
  useEffect(() => {
    if (!mounted) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mounted]);

  // Close with Escape.
  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mounted, setCartOpen]);

  if (!mounted) return null;

  const animationDir = dir === "rtl" ? "rtl" : "ltr";
  const title = t("cartDrawer.title", { count: cartLines.length });

  return (
    <div
      className="fixed inset-0 z-[100000]"
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div
        className={cn(
          "absolute inset-0 bg-slate-950/55 backdrop-blur-sm",
          closing ? "cart-backdrop-out" : "cart-backdrop-in",
        )}
        onClick={() => setCartOpen(false)}
      />

      {/* Centered modal on mobile, side panel from sm upwards */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 sm:items-stretch sm:justify-end sm:p-0">
        <div
          className={cn(
            "cart-panel pointer-events-auto relative z-10 flex w-full max-w-md flex-col overflow-hidden bg-card text-foreground shadow-[0_24px_70px_-20px_rgba(2,6,23,0.45)] ring-1 ring-black/5",
            "max-h-[85dvh] rounded-3xl",
            "sm:h-full sm:max-h-none sm:rounded-none sm:shadow-2xl sm:ring-0",
            closing ? `cart-panel-out-${animationDir}` : `cart-panel-in-${animationDir}`,
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border p-4">
            <div className="flex items-center space-x-2 space-x-reverse font-bold text-base">
              <ShoppingBag className="h-5 w-5 text-brand" />
              <span>{title}</span>
            </div>
            <button
              onClick={() => setCartOpen(false)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label={t("common.close")}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content list */}
          <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-4">
            {cartLines.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground/40" />
                <p className="text-sm font-bold text-muted-foreground">{t("cartDrawer.empty")}</p>
                <button
                  onClick={() => setCartOpen(false)}
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-foreground"
                >
                  {t("cartDrawer.browse")}
                </button>
              </div>
            ) : (
              cartLines.map((line) => (
                <div
                  key={line.id}
                  className="flex space-x-3 space-x-reverse border-b border-border pb-3"
                >
                  <img
                    src={line.product.images[0]?.src || ""}
                    alt={L(line.product.name)}
                    loading="lazy"
                    decoding="async"
                    className="h-16 w-16 rounded-xl object-cover border border-border bg-muted shrink-0"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="text-xs font-bold text-foreground truncate">
                      {L(line.product.name)}
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      {Object.entries(line.variant.options)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(" | ")}
                    </p>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <div className="flex items-center border border-border rounded-lg bg-background">
                        <button
                          onClick={() => updateQuantity(line.id, line.quantity - 1)}
                          className="px-2 py-0.5 hover:bg-accent font-bold"
                        >
                          -
                        </button>
                        <span className="px-2 font-bold">{line.quantity}</span>
                        <button
                          onClick={() => updateQuantity(line.id, line.quantity + 1)}
                          className="px-2 py-0.5 hover:bg-accent font-bold"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-bold text-brand">{price(line.lineTotal)}</span>

                      <button
                        onClick={() => removeLine(line.id)}
                        className="text-destructive hover:bg-destructive/10 p-1 rounded-md"
                        aria-label={t("common.delete")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout CTA */}
          {cartLines.length > 0 && (
            <div className="border-t border-border p-4 space-y-3 bg-muted/20">
              <div className="flex justify-between text-xs font-bold text-foreground">
                <span>{t("cartDrawer.subtotal")}</span>
                <span className="text-brand text-sm">{price(subtotal)}</span>
              </div>

              <Link
                to={href("/checkout")}
                onClick={() => setCartOpen(false)}
                className="flex w-full items-center justify-center space-x-2 space-x-reverse rounded-xl bg-brand py-3 text-xs font-bold text-brand-foreground hover:bg-brand-hover shadow-md transition-transform active:scale-[0.99]"
              >
                <span>{t("cartDrawer.checkout")}</span>
                <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
