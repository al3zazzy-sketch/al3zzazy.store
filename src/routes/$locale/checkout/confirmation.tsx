import { createFileRoute, Link } from "@tanstack/react-router";
import { useLocalized, useDir, useHref, useT, useFormatters } from "@/lib/locale";
import type { Order } from "@/lib/types";
import { pickLocalized } from "@/lib/format";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CreditCard,
  Hash,
  MapPin,
  Package,
  Printer,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/$locale/checkout/confirmation")({
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "تأكيد الطلب | العزازي مول" },
    ],
  }),
  component: ConfirmationPage,
});

export interface PageCopyProps {
  storeName: string;
  invoice: string;
  printInvoice: string;
  orderReceived: string;
  product: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
  deliveryAndPayment: string;
  paymentDetails: string;
  shippingDetails: string;
  shippingNote: string;
  secureOrder: string;
  thankYou: string;
  invoiceNote: string;
  orderDate: string;
  customerDetails: string;
  totalLabel: string;
  discountLabel: string;
  noOrder: string;
  noOrderHint: string;
  loading: string;
  whatsappTitle: string;
  whatsappText: string;
  whatsappButton: string;
  whatsappHint: string;
}

const getPageCopy = (dir: "rtl" | "ltr"): PageCopyProps =>
  dir === "rtl"
    ? {
        storeName: "مول العزازي",
        invoice: "فاتورة شراء",
        printInvoice: "طباعة الفاتورة",
        orderReceived: "تم استلام الطلب",
        product: "المنتج",
        quantity: "الكمية",
        unitPrice: "سعر الوحدة",
        lineTotal: "الإجمالي",
        deliveryAndPayment: "بيانات التوصيل والدفع",
        paymentDetails: "طريقة الدفع",
        shippingDetails: "عنوان التوصيل",
        shippingNote: "سيتم تحديثك فور بدء تجهيز وشحن الطلب.",
        secureOrder: "طلبك مسجل بأمان",
        thankYou: "شكراً لتسوقك معنا",
        invoiceNote: "احتفظ بهذه الفاتورة للرجوع إليها عند الحاجة.",
        orderDate: "تاريخ الطلب",
        customerDetails: "العميل",
        totalLabel: "الإجمالي",
        discountLabel: "الخصم",
        noOrder: "تعذر العثور على بيانات الطلب",
        noOrderHint:
          "ربما تم فتح الصفحة مباشرة أو انتهت جلسة الطلب. ارجع إلى المتجر وحاول مرة أخرى.",
        loading: "جارٍ تحميل بيانات الطلب...",
        whatsappTitle: "أكِّد طلبك عبر واتساب",
        whatsappText: "أرسل تفاصيل طلبك الجاهزة إلى فريق الدعم عبر واتساب لتسريع التأكيد والتجهيز.",
        whatsappButton: "تأكيد الطلب عبر واتساب",
        whatsappHint: "رسالة جاهزة ببيانات طلبك — راجعها ثم اضغط إرسال.",
      }
    : {
        storeName: "Al3azzazy",
        invoice: "Purchase invoice",
        printInvoice: "Print invoice",
        orderReceived: "Order received",
        product: "Product",
        quantity: "Qty",
        unitPrice: "Unit price",
        lineTotal: "Total",
        deliveryAndPayment: "Delivery & Payment",
        paymentDetails: "Payment method",
        shippingDetails: "Delivery address",
        shippingNote: "We will update you once your order is prepared and shipped.",
        secureOrder: "Your order is securely registered",
        thankYou: "Thank you for shopping with us",
        invoiceNote: "Keep this invoice for future reference.",
        orderDate: "Order date",
        customerDetails: "Customer",
        totalLabel: "Total",
        discountLabel: "Discount",
        noOrder: "Order details could not be found",
        noOrderHint:
          "The page may have been opened directly or the checkout session has expired. Return to the store and try again.",
        loading: "Loading order details...",
        whatsappTitle: "Confirm your order on WhatsApp",
        whatsappText:
          "Send your pre-filled order details to our support team on WhatsApp for faster confirmation and preparation.",
        whatsappButton: "Confirm Order via WhatsApp",
        whatsappHint: "Pre-filled with your order details — review, then send.",
      };

const WHATSAPP_NUMBER = "201227775347";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.115-.198.058-.372-.03-.521-.087-.149-.669-1.612-.916-2.207-.24-.579-.486-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.511-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.884 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

const money = (amount: number) =>
  `${new Intl.NumberFormat("en-EG", { maximumFractionDigits: 0 }).format(Math.round(amount))} ج.م`;

/** Builds the Arabic WhatsApp confirmation message from the real completed order. */
function buildWhatsAppMessage(order: Order) {
  const items = order.lines
    .map((line, index) => {
      const name = pickLocalized(line.name, "ar");
      const options = Object.values(line.options ?? {})
        .filter(Boolean)
        .map(String)
        .join("، ");
      const lineTotal = money(line.unitPrice * line.quantity);
      return `${index + 1}. ${name}${options ? ` — ${options}` : ""}\n   الكمية: ${line.quantity} × ${money(line.unitPrice)} = ${lineTotal}`;
    })
    .join("\n");

  const addressLines = [
    order.address.governorate ? `المحافظة: ${order.address.governorate}` : "",
    order.address.city ? `المدينة / المنطقة: ${order.address.city}` : "",
    order.address.street ? `العنوان بالتفصيل: ${order.address.street}` : "",
    order.address.notes ? `ملاحظات التوصيل: ${order.address.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const orderDate = new Date(order.createdAt).toLocaleDateString("en-GB");

  return [
    "مرحبًا، أود تأكيد طلبي الذي قمت بإتمامه على الموقع.",
    "",
    `رقم الطلب: #${order.number}`,
    `تاريخ الطلب: ${orderDate}`,
    "",
    "تفاصيل الطلب:",
    items,
    "",
    `إجمالي المنتجات: ${money(order.subtotal)}`,
    `الشحن: ${order.shipping === 0 ? "مجاني" : money(order.shipping)}`,
    ...(order.discount > 0 ? [`الخصم: -${money(order.discount)}`] : []),
    `إجمالي الطلب: ${money(order.total)}`,
    "",
    "بيانات العميل:",
    `الاسم: ${order.address.fullName || "—"}`,
    `رقم الهاتف: ${order.address.phone || "—"}`,
    ...(order.address.email ? [`البريد الإلكتروني: ${order.address.email}`] : []),
    `طريقة الدفع: ${order.paymentMethod === "cod" ? "الدفع عند الاستلام" : "الدفع بالبطاقة"}`,
    "",
    "عنوان التوصيل:",
    addressLines || "—",
    "",
    "برجاء تأكيد استلام الطلب، وشكرًا لكم.",
  ].join("\n");
}

function ConfirmationPage() {
  const L = useLocalized();
  const dir = useDir();
  const href = useHref();
  const t = useT();
  const { price, dateTime } = useFormatters();
  const copy = getPageCopy(dir);

  const [order, setOrder] = useState<Order | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("lastOrder");
      if (raw) setOrder(JSON.parse(raw) as Order);
    } catch {
      setOrder(null);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const handlePrint = () => {
    if (!order) return;
    window.print();
  };

  const whatsappHref = order
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(order))}`
    : "";

  const shippingAddress = order
    ? [order.address.governorate, order.address.city, order.address.street]
        .filter(Boolean)
        .join("، ")
    : "";

  return (
    <main
      dir={dir}
      className={cn(
        "relative min-h-screen overflow-hidden bg-background",
        dir === "rtl" ? "dir-rtl" : "dir-ltr",
      )}
    >
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          html,
          body {
            background: #ffffff !important;
          }

          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden !important;
          }

          #invoice-print-area,
          #invoice-print-area * {
            visibility: visible !important;
          }

          #invoice-print-area {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: #ffffff !important;
          }

          #invoice-print-area .invoice-desktop-table {
            display: block !important;
          }

          #invoice-print-area .invoice-mobile-list,
          .print-hide {
            display: none !important;
          }

          #invoice-print-area .invoice-line,
          #invoice-print-area .invoice-summary,
          #invoice-print-area img {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      {/* Subtle ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-brand/8 via-brand/3 to-transparent"
      />

      <div className="container-page relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Unified Top Section: Order Received + WhatsApp Confirmation */}
        <section
          aria-labelledby="order-confirmation-heading"
          className="print-hide mb-8 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_18px_50px_-30px_rgba(0,0,0,0.2)]"
        >
          {/* Top Status & Summary */}
          <div className="px-5 py-7 text-center sm:px-10 sm:py-9">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10 ring-8 ring-success/5">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </div>

            <div className="mx-auto max-w-xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-3 py-1 text-xs font-bold text-success">
                <ShieldCheck className="h-3.5 w-3.5" />
                {copy.orderReceived}
              </span>

              <h1
                id="order-confirmation-heading"
                className="text-2xl font-black tracking-tight text-foreground sm:text-3xl"
              >
                {t("confirm.title")}
              </h1>

              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t("confirm.text")}
              </p>
            </div>

            {order && (
              <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 divide-y divide-border/70 rounded-2xl border border-border/70 bg-muted/25 text-start sm:grid-cols-3 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
                <div className="flex items-center gap-3 px-4 py-3.5">
                  <Hash className="h-4 w-4 shrink-0 text-brand" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      {t("confirm.orderNumber")}
                    </p>
                    <p
                      dir="ltr"
                      className="truncate text-start font-mono text-sm font-black text-foreground"
                    >
                      #{order.number}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3.5">
                  <CalendarDays className="h-4 w-4 shrink-0 text-brand" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      {t("confirm.orderDate")}
                    </p>
                    <p className="truncate text-sm font-bold text-foreground">
                      {dateTime(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3.5">
                  <ReceiptText className="h-4 w-4 shrink-0 text-brand" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      {copy.totalLabel}
                    </p>
                    <p className="truncate text-sm font-black text-brand">{price(order.total)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Integrated WhatsApp Confirmation Strip */}
          {isHydrated && order && (
            <div className="border-t border-[#25D366]/20 bg-gradient-to-br from-[#25D366]/[0.08] via-[#25D366]/[0.04] to-transparent px-5 py-5 sm:px-8 sm:py-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-md shadow-[#25D366]/25">
                    <WhatsAppIcon className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-black text-foreground sm:text-lg">
                      {copy.whatsappTitle}
                    </h2>
                    <p className="mt-0.5 text-xs leading-6 text-muted-foreground sm:text-sm">
                      {copy.whatsappText}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-black text-white shadow-md shadow-[#25D366]/25 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1ebe5b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
                  >
                    <WhatsAppIcon className="h-5 w-5 shrink-0" />
                    <span>{copy.whatsappButton}</span>
                  </a>
                  <p className="text-center text-[11px] font-medium text-muted-foreground sm:text-end">
                    {copy.whatsappHint}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Order Invoice / Details */}
        {!isHydrated ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-pulse rounded-xl bg-muted" />
            <p className="mt-4 text-sm font-semibold text-muted-foreground">{copy.loading}</p>
          </div>
        ) : order ? (
          <article
            id="invoice-print-area"
            aria-label={copy.invoice}
            className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_18px_50px_-35px_rgba(0,0,0,0.2)]"
          >
            {/* Compact Invoice Header */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/25 px-5 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-black text-foreground">{copy.storeName}</p>
                  <p className="text-xs text-muted-foreground">{copy.invoice}</p>
                </div>
              </div>

              <div className="text-end">
                <p dir="ltr" className="font-mono text-sm font-black text-foreground sm:text-base">
                  INV-{order.number}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{dateTime(order.createdAt)}</p>
              </div>
            </header>

            <div className="space-y-7 px-5 py-6 sm:px-8 sm:py-7">
              {/* Products */}
              <section aria-labelledby="invoice-products-title">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2
                    id="invoice-products-title"
                    className="flex items-center gap-2 text-sm font-black text-foreground sm:text-base"
                  >
                    <Package className="h-4 w-4 text-brand" />
                    <span>{t("confirm.products", { count: order.lines.length })}</span>
                  </h2>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
                    {order.lines.reduce((sum, line) => sum + line.quantity, 0)} {copy.quantity}
                  </span>
                </div>

                {/* Desktop & Print Table */}
                <div className="invoice-desktop-table hidden overflow-hidden rounded-2xl border border-border sm:block">
                  <div className="grid grid-cols-[minmax(0,1fr)_64px_100px_100px] gap-4 bg-muted/50 px-4 py-2.5 text-xs font-bold text-muted-foreground">
                    <span>{copy.product}</span>
                    <span className="text-center">{copy.quantity}</span>
                    <span className="text-end">{copy.unitPrice}</span>
                    <span className="text-end">{copy.lineTotal}</span>
                  </div>

                  <div className="divide-y divide-border">
                    {order.lines.map((line, index) => {
                      const options = Object.values(line.options ?? {})
                        .filter(Boolean)
                        .map(String)
                        .join(" • ");

                      return (
                        <div
                          key={`${line.name}-${index}`}
                          className="invoice-line grid grid-cols-[minmax(0,1fr)_64px_100px_100px] items-center gap-4 px-4 py-3.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={line.image}
                              alt={L(line.name)}
                              className="h-12 w-12 shrink-0 rounded-xl border border-border bg-muted object-cover"
                            />
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-bold text-foreground">
                                {L(line.name)}
                              </h3>
                              {options && (
                                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                  {options}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="text-center text-sm font-bold text-foreground">
                            {line.quantity}
                          </span>
                          <span className="text-end text-sm text-muted-foreground">
                            {price(line.unitPrice)}
                          </span>
                          <span className="text-end text-sm font-black text-foreground">
                            {price(line.unitPrice * line.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile List */}
                <div className="invoice-mobile-list divide-y divide-border overflow-hidden rounded-2xl border border-border sm:hidden">
                  {order.lines.map((line, index) => {
                    const options = Object.values(line.options ?? {})
                      .filter(Boolean)
                      .map(String)
                      .join(" • ");

                    return (
                      <div
                        key={`${line.name}-mobile-${index}`}
                        className="flex items-center gap-3 p-3.5"
                      >
                        <img
                          src={line.image}
                          alt={L(line.name)}
                          className="h-14 w-14 shrink-0 rounded-xl border border-border bg-muted object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-1 text-sm font-bold text-foreground">
                            {L(line.name)}
                          </h3>
                          {options && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                              {options}
                            </p>
                          )}
                          <div className="mt-1.5 flex items-center justify-between text-xs">
                            <span className="font-semibold text-muted-foreground">
                              {line.quantity} × {price(line.unitPrice)}
                            </span>
                            <span className="font-black text-brand">
                              {price(line.unitPrice * line.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Delivery/Payment Info & Cost Summary */}
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                {/* Unified Delivery & Payment Card */}
                <section className="rounded-2xl border border-border bg-muted/20 p-5">
                  <h2 className="mb-4 text-sm font-black text-foreground">
                    {copy.deliveryAndPayment}
                  </h2>

                  <div className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {copy.customerDetails}
                        </p>
                        <p className="mt-0.5 font-bold text-foreground">
                          {order.address.fullName || "—"}
                        </p>
                        {order.address.phone && (
                          <p
                            dir="ltr"
                            className="mt-0.5 text-start font-mono text-xs text-muted-foreground"
                          >
                            {order.address.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {copy.shippingDetails}
                        </p>
                        <p className="mt-0.5 text-xs leading-6 text-foreground sm:text-sm">
                          {shippingAddress || "—"}
                        </p>
                        {order.address.notes && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            <span className="font-semibold">{t("checkout.notes")}: </span>
                            {order.address.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {copy.paymentDetails}
                        </p>
                        <p className="mt-0.5 font-bold text-foreground">
                          {order.paymentMethod === "cod" ? t("payment.cod") : t("payment.card")}
                        </p>
                        {order.paymentMethod === "cod" && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {t("confirm.codNote")}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                      <Truck className="h-4 w-4 shrink-0 text-brand" />
                      <span>{copy.shippingNote}</span>
                    </div>
                  </div>
                </section>

                {/* Cost Summary Card */}
                <section className="invoice-summary h-fit rounded-2xl border border-border bg-muted/30 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <ReceiptText className="h-4 w-4 text-brand" />
                    <h2 className="text-sm font-black text-foreground">
                      {t("confirm.costSummary")}
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-4 text-muted-foreground">
                      <span>{t("confirm.subtotal")}</span>
                      <span className="font-bold text-foreground">{price(order.subtotal)}</span>
                    </div>

                    <div className="flex items-center justify-between gap-4 text-muted-foreground">
                      <span>{t("confirm.shipping")}</span>
                      <span
                        className={cn(
                          "font-bold",
                          order.shipping === 0 ? "text-success" : "text-foreground",
                        )}
                      >
                        {order.shipping === 0 ? t("confirm.freeShipping") : price(order.shipping)}
                      </span>
                    </div>

                    {order.discount > 0 && (
                      <div className="flex items-center justify-between gap-4 text-success">
                        <span>{copy.discountLabel}</span>
                        <span className="font-bold">-{price(order.discount)}</span>
                      </div>
                    )}

                    <div className="flex items-end justify-between gap-4 border-t border-border pt-3.5">
                      <span className="text-sm font-black text-foreground">
                        {t("confirm.total")}
                      </span>
                      <span className="text-xl font-black tracking-tight text-brand">
                        {price(order.total)}
                      </span>
                    </div>
                  </div>
                </section>
              </div>

              {/* Minimal Footer */}
              <footer className="flex flex-col items-center justify-between gap-2 border-t border-dashed border-border pt-4 text-center sm:flex-row sm:text-start">
                <p className="text-xs font-medium text-muted-foreground">
                  {copy.thankYou} — {copy.invoiceNote}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {copy.secureOrder}
                </span>
              </footer>
            </div>
          </article>
        ) : (
          <section className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
              <CircleAlert className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-black text-foreground">{copy.noOrder}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {copy.noOrderHint}
            </p>
          </section>
        )}

        {/* Action Buttons */}
        <nav
          aria-label="Order confirmation actions"
          className="print-hide mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center"
        >
          {order && (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-2.5 text-sm font-bold text-background shadow-sm transition duration-200 hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto"
            >
              <Printer className="h-4 w-4" />
              <span>{copy.printInvoice}</span>
            </button>
          )}

          {order?.userId && (
            <Link
              to={href("/account/orders")}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground transition duration-200 hover:-translate-y-0.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto"
            >
              <Package className="h-4 w-4" />
              <span>{t("confirm.trackOrder")}</span>
            </Link>
          )}

          <Link
            to={href("/")}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand/20 bg-brand/10 px-5 py-2.5 text-sm font-bold text-brand transition duration-200 hover:-translate-y-0.5 hover:bg-brand/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto"
          >
            <span>{t("confirm.backToStore")}</span>
            {dir === "rtl" ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Link>
        </nav>
      </div>
    </main>
  );
}
