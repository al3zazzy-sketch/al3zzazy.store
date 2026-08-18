import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useDir, useHref, useLocale } from "@/lib/locale";
import { useStore } from "@/lib/store";
import { LogIn, ArrowRight, ArrowLeft, Mail, Lock, Loader2, Shield, Zap, Lock as LockIcon, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GoogleSignInPanel } from "@/components/auth/GoogleSignInPanel";

export const Route = createFileRoute("/$locale/account/login")({
  component: LoginPage,
});

function LoginPage() {
  const { login, user, hydrated } = useStore();
  const dir = useDir();
  const locale = useLocale();
  const href = useHref();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (hydrated && user) {
      navigate({ to: href("/account") });
    }
  }, [hydrated, user, navigate, href]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await login(email, password);
    if (res.ok) {
      navigate({ to: href("/account") });
    } else {
      setError(res.error || "خطأ في تسجيل الدخول. تأكد من البريد وكلمة المرور.");
    }
    setLoading(false);
  };

  const t = (ar: string, en: string) => (locale === "ar" ? ar : en);

  const features = [
    {
      icon: Shield,
      title: t("حماية كاملة", "Full Protection"),
      desc: t("بياناتك محمية بأعلى معايير الأمان", "Your data is secured with top standards"),
    },
    {
      icon: Zap,
      title: t("سرعة فائقة", "Lightning Fast"),
      desc: t("تجربة سريعة وسلسة بدون تأخير", "Fast and seamless experience"),
    },
    {
      icon: LockIcon,
      title: t("خصوصية تامة", "Complete Privacy"),
      desc: t("لا نشارك معلوماتك مع أي طرف", "We never share your info"),
    },
  ];

  return (
    <>
      <style>{`
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(120deg); }
          66% { transform: translate(-20px, 20px) rotate(240deg); }
        }
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes shake {
          10%, 90% { transform: translateX(-1px); }
          20%, 80% { transform: translateX(2px); }
          30%, 50%, 70% { transform: translateX(-4px); }
          40%, 60% { transform: translateX(4px); }
        }
        @keyframes check-pop {
          0% { transform: scale(0) rotate(-45deg); }
          60% { transform: scale(1.1) rotate(0deg); }
          100% { transform: scale(1) rotate(0deg); }
        }

        .split-left { animation: slide-in-left 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .split-right { animation: slide-in-right 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .fade-up { animation: fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }
        .delay-1 { animation-delay: 0.15s; }
        .delay-2 { animation-delay: 0.3s; }
        .delay-3 { animation-delay: 0.45s; }
        .delay-4 { animation-delay: 0.6s; }
        .delay-5 { animation-delay: 0.75s; }

        .animated-gradient {
          background: linear-gradient(120deg,
            #0284c7 0%,
            #0369a1 25%,
            #7c3aed 50%,
            #0284c7 75%,
            #0369a1 100%);
          background-size: 300% 300%;
          animation: gradient-x 12s ease infinite;
        }

        .blob {
          animation: float-slow 20s ease-in-out infinite;
        }
        .blob-2 { animation-delay: -7s; }
        .blob-3 { animation-delay: -14s; }

        .glass-panel {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
        }
        .dark .glass-panel {
          background: rgba(15, 15, 20, 0.75);
        }

        .error-shake { animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }

        .input-field {
          transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .input-field:focus-within {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px -15px hsla(var(--brand), 0.4);
        }
        .input-field:focus-within .input-icon {
          color: hsl(var(--brand));
          transform: scale(1.1);
        }
        .input-icon { transition: all 0.25s ease; }

        .submit-btn {
          position: relative;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .submit-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          animation: shimmer 3s infinite;
        }
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 15px 40px -10px hsla(var(--brand), 0.6);
        }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }

        .feature-item {
          transition: all 0.3s ease;
        }
        .feature-item:hover {
          transform: translateX(${dir === "rtl" ? "-8px" : "8px"});
        }

        .link-hover {
          position: relative;
        }
        .link-hover::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: hsl(var(--brand));
          transition: width 0.3s ease;
        }
        .link-hover:hover::after { width: 100%; }

        .stat-glow {
          animation: glow-pulse 3s ease-in-out infinite;
        }
      `}</style>

      <div
        className={cn(
          "min-h-screen flex flex-col lg:flex-row lg:items-stretch",
          dir === "rtl" ? "dir-rtl" : "dir-ltr",
        )}
      >
        {/* ===== SIDE PANEL (BRAND / HERO) ===== */}
        <div
          className={cn(
            "hidden lg:flex relative flex-col justify-between p-12 xl:p-16 text-white overflow-hidden w-[45%]",
            mounted ? "split-left" : "opacity-0",
          )}
        >
          {/* Animated gradient background */}
          <div className="absolute inset-0 animated-gradient" />

          {/* Floating blobs */}
          <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-white/10 blur-3xl blob" />
          <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full bg-purple-400/20 blur-3xl blob blob-2" />
          <div className="absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-pink-400/15 blur-3xl blob blob-3" />

          {/* Grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
            }}
          />

          {/* Content */}
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-20 fade-up">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                <LogIn className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold tracking-tight">
                  {t("مرحباً بك", "Welcome Back")}
                </div>
                <div className="text-white/70 text-xs tracking-widest uppercase">
                  {t("منصة موثوقة", "Trusted Platform")}
                </div>
              </div>
            </div>

            <h2 className="text-5xl xl:text-6xl font-extrabold leading-[1.1] mb-6 fade-up delay-1">
              {locale === "ar" ? (
                <>
                  عُد من حيث
                  <br />
                  <span className="italic font-light">بدأت رحلتك</span>
                </>
              ) : (
                <>
                  Pick up where
                  <br />
                  <span className="italic font-light">you left off</span>
                </>
              )}
            </h2>

            <p className="text-lg text-white/80 max-w-md leading-relaxed mb-10 fade-up delay-2">
              {t(
                "سجّل دخولك للوصول السريع إلى طلباتك، قائمة أمنياتك، وجميع المزايا المخصصة لك.",
                "Sign in to get instant access to your orders, wishlist, and all your personalized perks.",
              )}
            </p>

            {/* Features list */}
            <div className="space-y-4">
              {features.map((f, i) => (
                <div
                  key={i}
                  className={cn(
                    "feature-item flex items-start gap-4 fade-up",
                    `delay-${i + 3}`,
                  )}
                >
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center">
                    <f.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-base">{f.title}</div>
                    <div className="text-sm text-white/70 leading-snug mt-0.5">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom: testimonial / stats */}
          <div className="relative z-10 fade-up delay-5">
            <div className="glass-panel rounded-2xl p-5 border border-white/20">
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2 space-x-reverse">
                  {[
                    "from-orange-400 to-pink-500",
                    "from-blue-400 to-cyan-500",
                    "from-green-400 to-emerald-500",
                  ].map((g, i) => (
                    <div
                      key={i}
                      className={cn(
                        "w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br",
                        g,
                      )}
                    />
                  ))}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 dark:text-white text-sm">
                      {t("أكثر من", "Over")} 10K+
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-300">
                    {t("عميل سعيد يثق بنا يومياً", "happy customers trust us daily")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== MAIN FORM PANEL ===== */}
        <div
          className={cn(
            "flex-1 flex items-center justify-center px-6 py-12 lg:py-10 relative overflow-hidden bg-background",
            mounted ? "split-right" : "opacity-0",
          )}
        >
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand/5 rounded-full blur-3xl stat-glow" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand/5 rounded-full blur-3xl stat-glow" style={{ animationDelay: "1.5s" }} />

          <div className="w-full max-w-md relative z-10">
            {/* Mobile-only brand header */}
            <div className="lg:hidden text-center mb-8 fade-up">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand/10 mb-4">
                <LogIn className="w-8 h-8 text-brand" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">
                {t("تسجيل الدخول", "Sign In")}
              </h1>
            </div>

            {/* Desktop header */}
            <div className="hidden lg:block mb-8 fade-up">
              <div className="text-xs font-bold text-brand uppercase tracking-[0.2em] mb-2">
                {t("حسابك", "Your Account")}
              </div>
              <h1 className="text-4xl font-extrabold text-foreground tracking-tight mb-2">
                {t("أهلاً بعودتك 👋", "Welcome back 👋")}
              </h1>
              <p className="text-muted-foreground">
                {t(
                  "أدخل بياناتك للوصول إلى حسابك",
                  "Enter your credentials to access your account",
                )}
              </p>
            </div>

            {/* Google Sign In */}
            <div className="fade-up delay-1">
              <GoogleSignInPanel
                context="signin"
                disabled={loading}
                onSuccess={() => navigate({ to: href("/account") })}
                onError={setError}
              />
            </div>

            {/* Divider */}
            <div className="relative flex items-center my-6 fade-up delay-2">
              <div className="flex-1 border-t border-border" />
              <span className="px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                {t("أو", "or")}
              </span>
              <div className="flex-1 border-t border-border" />
            </div>

            {/* Error */}
            {error && (
              <div className="error-shake mb-5 p-4 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-start gap-3 fade-up">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-destructive/20 flex items-center justify-center">
                  <span className="text-destructive text-xs font-bold">!</span>
                </div>
                <div className="text-sm font-medium text-destructive">{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 fade-up delay-3">
              {/* Email */}
              <div className="input-field rounded-2xl border border-border bg-background p-1 focus-within:border-brand">
                <div className="flex items-center gap-3 px-4 py-3">
                  <Mail className="input-icon w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      {t("البريد الإلكتروني", "Email")}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-transparent outline-none text-foreground text-base py-0.5 dir-ltr placeholder:text-muted-foreground/50"
                      placeholder="name@example.com"
                      autoComplete="email"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="input-field rounded-2xl border border-border bg-background p-1 focus-within:border-brand">
                <div className="flex items-center gap-3 px-4 py-3">
                  <Lock className="input-icon w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      {t("كلمة المرور", "Password")}
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent outline-none text-foreground text-base py-0.5 dir-ltr placeholder:text-muted-foreground/50"
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                  </div>
                </div>
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between text-sm pt-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded accent-[hsl(var(--brand))] cursor-pointer" />
                  <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                    {t("تذكرني", "Remember me")}
                  </span>
                </label>
                <a href="#" className="font-bold text-brand link-hover">
                  {t("نسيت كلمة المرور؟", "Forgot password?")}
                </a>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="submit-btn w-full bg-brand text-brand-foreground font-bold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{t("جاري تسجيل الدخول...", "Signing in...")}</span>
                  </>
                ) : (
                  <>
                    <span>{t("تسجيل الدخول", "Sign In")}</span>
                    {dir === "rtl" ? (
                      <ArrowLeft className="w-5 h-5" />
                    ) : (
                      <ArrowRight className="w-5 h-5" />
                    )}
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="text-center mt-8 pt-6 border-t border-border fade-up delay-4">
              <span className="text-muted-foreground text-sm">
                {t("ليس لديك حساب؟ ", "Don't have an account? ")}
              </span>
              <Link
                to={href("/account/register")}
                className="font-bold text-brand link-hover inline-flex items-center gap-1.5 text-sm"
              >
                <span>{t("إنشاء حساب جديد", "Create account")}</span>
                {dir === "rtl" ? (
                  <ArrowLeft className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
