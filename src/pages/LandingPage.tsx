import type { ReactNode } from "react";
import { useState } from "react";
import {
  Download,
  Gift,
  Gauge,
  Layers,
  Menu,
  Network,
  Plus,
  ShieldCheck,
  UserRound,
  Smartphone,
  Github,
  Check,
  X,
  Apple,
  Laptop,
  Terminal,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import BrandLogo from "../components/BrandLogo";
import PartnershipForm from "../components/PartnershipForm";
import { BRAND_NAME, BOT_URL } from "../branding";
import { useLang } from "../locale";
import { useAuth } from "../auth/AuthContext";
import { HOME_TITLE, usePageMeta } from "../seo";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import PortalGlobe from "../components/PortalGlobe";
import PortalLanguage from "../components/PortalLanguage";

const CLASH_PROTOCOLS = ["VLESS", "VMess", "Trojan", "Shadowsocks", "Hysteria 2", "WireGuard"];
const CLASH_RELEASES_URL = "https://github.com/l0nelynx/CheezyClash/releases";
const CHEEZY_RELEASES_URL = "https://github.com/l0nelynx/CheezyVPN-Releases/releases";
const CLASH_DOCS_URL = "https://l0nelynx.github.io/CheezyClash-docs/";

type AppId = "clash" | "cheezy";
type DownloadPlatform = "android" | "windows" | "macos" | "linux";

const APP_REPOS: Record<AppId, string> = {
  clash: "CheezyClash",
  cheezy: "CheezyVPN-Releases",
};

const APP_PREFIX: Record<AppId, string> = {
  clash: "CheezyClash",
  cheezy: "CheezyVPN",
};

// GitHub's /releases/latest/download/<asset> URL always resolves to the current
// release's asset with that exact name — no version number to keep in sync here.
const APK_VARIANT: Record<AppId, string> = {
  clash: "open",
  cheezy: "proprietary",
};

function releaseAssetUrl(app: AppId, filename: string): string {
  return `https://github.com/l0nelynx/${APP_REPOS[app]}/releases/latest/download/${filename}`;
}

function apkUrl(app: AppId, arch: string): string {
  return releaseAssetUrl(app, `app-direct-${APK_VARIANT[app]}-${arch}-release.apk`);
}

function defaultPlatform(): DownloadPlatform {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "android";
  if (/Win/i.test(ua)) return "windows";
  if (/Mac/i.test(ua)) return "macos";
  if (/Linux/i.test(ua)) return "linux";
  return "windows";
}

function desktopDownloads(app: AppId, L: ReturnType<typeof useLang>["L"]) {
  const p = APP_PREFIX[app];
  return {
    windows: [
      { label: L.download_win_installer, url: releaseAssetUrl(app, `${p}-win-x64.exe`) },
      { label: L.download_win_portable, url: releaseAssetUrl(app, `${p}-win-x64.zip`) },
    ],
    macos: [
      { label: L.download_mac_arm64, url: releaseAssetUrl(app, `${p}-mac-arm64.dmg`) },
      { label: L.download_mac_x64, url: releaseAssetUrl(app, `${p}-mac-x64.dmg`) },
    ],
    linux: [
      { label: L.download_linux_appimage, url: releaseAssetUrl(app, `${p}-linux-x86_64.AppImage`) },
      { label: L.download_linux_deb, url: releaseAssetUrl(app, `${p}-linux-amd64.deb`) },
    ],
  };
}

const PLATFORM_BADGES: { key: DownloadPlatform; labelKey: "platform_windows" | "platform_macos" | "platform_linux" | "platform_android"; icon: ReactNode }[] = [
  { key: "windows", labelKey: "platform_windows", icon: <Laptop size={14} /> },
  { key: "macos", labelKey: "platform_macos", icon: <Apple size={14} /> },
  { key: "linux", labelKey: "platform_linux", icon: <Terminal size={14} /> },
  { key: "android", labelKey: "platform_android", icon: <Smartphone size={14} /> },
];

function PlatformBadges({ L }: { L: ReturnType<typeof useLang>["L"] }) {
  return (
    <div className="mb-4 flex flex-wrap gap-1.5">
      {PLATFORM_BADGES.map(({ key, labelKey, icon }) => (
        <span
          key={key}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground"
        >
          {icon}
          {L[labelKey]}
        </span>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { L, lang } = useLang();
  const { user } = useAuth();
  const [downloadApp, setDownloadApp] = useState<AppId | null>(null);
  const [downloadPlatform, setDownloadPlatform] = useState<DownloadPlatform>(() => defaultPlatform());
  usePageMeta({ title: HOME_TITLE, robots: "index, follow" });

  const ARCH_OPTIONS = [
    { key: "arm64-v8a", label: L.arch_arm64_label, badge: L.arch_arm64_badge, desc: L.arch_arm64_desc, highlight: true },
    { key: "universal", label: L.arch_universal_label, badge: L.arch_universal_badge, desc: L.arch_universal_desc, highlight: true },
    { key: "armeabi-v7a", label: L.arch_armv7_label, desc: L.arch_armv7_desc },
    { key: "x86_64", label: L.arch_x86_label, desc: L.arch_x86_desc },
  ];

  const COMPARE_ROWS: { label: string; clash: boolean | string; cheezy: boolean | string }[] = [
    { label: L.apps_row_multiplatform, clash: true, cheezy: true },
    { label: L.apps_row_import, clash: true, cheezy: false },
    { label: L.apps_row_thirdparty, clash: true, cheezy: false },
    { label: L.apps_row_trial, clash: false, cheezy: true },
    { label: L.apps_row_manage, clash: false, cheezy: true },
    { label: L.apps_row_opensource, clash: true, cheezy: L.apps_opensource_footnote },
  ];

  const openDownload = (app: AppId, platform = defaultPlatform()) => {
    setDownloadPlatform(platform);
    setDownloadApp(app);
  };

  const desktopOptions = downloadApp && downloadPlatform !== "android"
    ? desktopDownloads(downloadApp, L)[downloadPlatform]
    : [];

  const features = [
    { Icon: Layers, title: "VLESS + REALITY", label: L.stat_protocols },
    { Icon: Gauge, title: L.stat_speed_title, label: L.stat_speed_description },
    { Icon: ShieldCheck, title: new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1 }).format(0.999), label: L.stat_uptime },
    { Icon: Network, title: L.stat_routing_title, label: L.stat_routing_description },
  ];

  return (
    <div className="portal-theme portal-landing min-h-screen bg-background text-foreground">
      <header className="portal-top">
        <div className="portal-wrap portal-top-row">
          <Link className="portal-brand" to="/">
            <BrandLogo size={42} style={{ flexShrink: 0 }} />
            <span>{BRAND_NAME}</span>
          </Link>
          <nav className="portal-top-links" aria-label={L.dashboard_navigation}>
            <a href="#apps">{L.portal_apps_link}</a>
            <Link to="/instruction">{L.instruction_link}</Link>
            <a href="#business">{L.nav_business}</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="portal-top-actions">
            <PortalLanguage />
            <Button asChild variant="outline" className="portal-account">
              <Link to="/dashboard" aria-label={user ? L.account_link : L.btn_login}>
                <UserRound aria-hidden />
                <span>{user ? L.account_link : L.btn_login}</span>
              </Link>
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="portal-mobile-menu" aria-label={L.dashboard_navigation}>
                  <Menu aria-hidden />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" aria-describedby={undefined}>
                <SheetHeader><SheetTitle>{L.dashboard_navigation}</SheetTitle></SheetHeader>
                <nav aria-label={L.dashboard_navigation} className="grid gap-1 px-4">
                  <SheetClose asChild><Button asChild variant="ghost" className="justify-start"><a href="#apps">{L.portal_apps_link}</a></Button></SheetClose>
                  <SheetClose asChild><Button asChild variant="ghost" className="justify-start"><Link to="/instruction">{L.instruction_link}</Link></Button></SheetClose>
                  <SheetClose asChild><Button asChild variant="ghost" className="justify-start"><a href="#business">{L.nav_business}</a></Button></SheetClose>
                  <SheetClose asChild><Button asChild variant="ghost" className="justify-start"><a href="#faq">FAQ</a></Button></SheetClose>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main>
        <div className="portal-wrap">
          <section className="portal-hero">
            <div className="portal-hero-copy">
              <button type="button" className="portal-trial" onClick={() => openDownload("cheezy")}>
                <Gift size={16} aria-hidden />{L.apps_trial_badge}
              </button>
              <h1>{L.hero_title_1}<br /><span>{L.hero_title_2}</span></h1>
              <p>{L.hero_desc}</p>
              <div className="portal-hero-actions">
                <Button onClick={() => openDownload("cheezy")}>
                  <Download aria-hidden />{L.hero_download}
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/instruction"><BookOpen aria-hidden />{L.setup_connection}</Link>
                </Button>
              </div>
              <div className="portal-platforms">
                {PLATFORM_BADGES.map(({ key, labelKey, icon }) => (
                  <button type="button" key={key} onClick={() => openDownload("cheezy", key)}>
                    {icon}{L[labelKey]}
                  </button>
                ))}
              </div>
            </div>
            <PortalGlobe className="portal-hero-globe" />
          </section>

          <ul className="portal-feature-panel">
            {features.map(({ Icon, label, title }) => (
              <li key={title}>
                <Icon size={28} aria-hidden />
                <div><strong>{title}</strong><p>{label}</p></div>
              </li>
            ))}
          </ul>
        </div>

      {/* ── Apps comparison ───────────────────────────────────────────────── */}
      <section id="apps" className="mx-auto max-w-[1100px] px-4 py-14 sm:px-12 sm:py-24">
        <div className="mb-9 text-center sm:mb-14">
          <h2 className="mb-3 text-[26px] font-bold text-foreground sm:text-4xl">
            {L.apps_title}
          </h2>
          <p className="mx-auto max-w-[560px] text-base text-muted-foreground">
            {L.apps_subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2">
          <Card className="portal-panel flex h-full flex-col p-6 sm:p-8">
            <div className="portal-app-icon"><Terminal size={25} aria-hidden /></div>
            <div className="mb-2 mt-5 flex items-center gap-2">
              <Github size={18} className="text-muted-foreground" />
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                {L.apps_clash_badge}
              </span>
            </div>
            <h3 className="mb-2.5 text-[22px] font-bold text-foreground">
              {L.apps_clash_title}
            </h3>
            <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
              {L.apps_clash_desc}
            </p>
            <span className="mb-2 block text-xs text-muted-foreground/80">
              {L.apps_platforms_label}
            </span>
            <PlatformBadges L={L} />
            <div className="mt-auto">
              <span className="mb-2 block text-xs text-muted-foreground/80">
                {L.apps_clash_protocols_label}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CLASH_PROTOCOLS.map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground"
                  >
                    {p}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Button variant="outline" className="h-[46px] px-6" onClick={() => openDownload("clash")}>
                  {L.apps_clash_cta}
                </Button>
                <Button variant="outline" className="h-[46px] px-5 text-muted-foreground" asChild>
                  <a href={CLASH_DOCS_URL} target="_blank" rel="noopener noreferrer">
                    <BookOpen size={16} />
                    {L.apps_clash_docs}
                  </a>
                </Button>
              </div>
            </div>
          </Card>

          <Card className="portal-panel relative flex h-full flex-col p-6 sm:p-8">
            <div className="absolute right-4 top-4 rounded-full border border-primary/25 bg-primary/10 px-3 py-1">
              <span className="text-[11px] font-semibold text-primary">{L.apps_trial_badge}</span>
            </div>
            <div className="portal-app-icon"><BrandLogo size={34} /></div>
            <div className="mb-2 mt-5 flex items-center gap-2">
              <Smartphone size={18} className="text-foreground" />
              <span className="text-xs uppercase tracking-wide text-foreground">
                {L.apps_cheezy_badge}
              </span>
            </div>
            <h3 className="mb-2.5 text-[22px] font-bold text-foreground">
              {L.apps_cheezy_title}
            </h3>
            <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
              {L.apps_cheezy_desc}
            </p>
            <span className="mb-2 block text-xs text-muted-foreground/80">
              {L.apps_platforms_label}
            </span>
            <PlatformBadges L={L} />
            <Button
              className="mt-auto h-[46px] self-start px-6 font-semibold"
              onClick={() => openDownload("cheezy")}
            >
              {L.apps_cheezy_cta}
            </Button>
          </Card>
        </div>

        {/* Feature comparison table */}
        <Card className="mt-8 overflow-hidden p-0">
          <div className="grid grid-cols-[1fr_50px_50px] bg-muted/20 px-3.5 py-3 sm:grid-cols-[1fr_160px_160px] sm:px-6">
            <span className="text-xs uppercase tracking-wide text-muted-foreground/70">
              {L.apps_compare_feature}
            </span>
            <span className="text-center text-xs font-semibold text-foreground sm:text-sm">
              {L.apps_clash_title}
            </span>
            <span className="text-center text-xs font-semibold text-foreground sm:text-sm">
              {L.apps_cheezy_title}
            </span>
          </div>
          {COMPARE_ROWS.map((row, i) => (
            <div
              key={row.label}
              className={`grid grid-cols-[1fr_50px_50px] items-center px-3.5 py-3 sm:grid-cols-[1fr_160px_160px] sm:px-6 ${i === 0 ? "" : "border-t border-border"}`}
            >
              <span className="text-[13px] text-foreground/85 sm:text-sm">{row.label}</span>
              <div className="text-center">
                {row.clash === true ? (
                  <Check size={16} className="inline-block text-primary" />
                ) : row.clash ? (
                  <span title={String(row.clash)} className="inline-block">
                    <HelpCircle size={16} className="text-primary" aria-label="Footnote" />
                  </span>
                ) : (
                  <X size={16} className="inline-block text-muted-foreground/40" />
                )}
              </div>
              <div className="text-center">
                {row.cheezy === true ? (
                  <Check size={16} className="inline-block text-primary" />
                ) : row.cheezy ? (
                  <span title={String(row.cheezy)} className="inline-block">
                    <HelpCircle size={16} className="text-primary" aria-label="Footnote" />
                  </span>
                ) : (
                  <X size={16} className="inline-block text-muted-foreground/40" />
                )}
              </div>
            </div>
          ))}
        </Card>
      </section>

      {/* ── For individuals ────────────────────────────────────────────────── */}
      <section
        id="individuals"
        className="mx-4 mb-10 rounded-xl border border-primary/20 bg-primary/5 px-6 py-10 text-center sm:mx-12 sm:mb-16 sm:px-10 sm:py-16"
      >
        <span className="text-[13px] tracking-wide text-primary">
          {L.ind_badge}
        </span>
        <h2 className="my-3 text-[22px] font-bold text-foreground sm:text-[30px]">
          {L.ind_title}
        </h2>
        <p className="mx-auto mb-8 max-w-[620px] text-base text-muted-foreground">
          {L.ind_desc}
        </p>
        <Button
          size="lg"
          className="h-[50px] px-10 text-base font-semibold"
          onClick={() =>
            BOT_URL ? window.open(BOT_URL, "_blank", "noopener") : navigate("/register")
          }
        >
          {BOT_URL ? L.ind_cta : L.btn_create_account}
        </Button>
      </section>

      {/* ── For business / partnership ─────────────────────────────────────── */}
      <section id="business" className="mx-auto w-full max-w-[720px] px-4 pb-14 sm:px-12 sm:pb-24">
        <div className="mb-7 text-center">
          <span className="text-[13px] tracking-wide text-muted-foreground">
            {L.biz_badge}
          </span>
          <h2 className="my-3 text-2xl font-bold text-foreground sm:text-[32px]">
            {L.biz_title}
          </h2>
          <p className="m-0 text-base text-muted-foreground">
            {L.biz_desc}
          </p>
        </div>
        <Card className="p-5 sm:p-8">
          <PartnershipForm />
        </Card>
      </section>

      <section id="faq" className="portal-wrap portal-faq">
        <h2>{L.landing_faq}</h2>
        <div>
          <details>
            <summary>{L.landing_trial_question}<Plus size={19} aria-hidden /></summary>
            <p>{L.landing_trial_answer}</p>
          </details>
          <details>
            <summary>{L.landing_setup_question}<Plus size={19} aria-hidden /></summary>
            <p>{L.landing_setup_answer} <Link to="/instruction" className="text-primary underline">{L.instruction_link}</Link></p>
          </details>
        </div>
      </section>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border px-4 py-8 sm:px-12">
        {/* Links row */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-2">
            <BrandLogo size={26} />
            <span className="text-[15px] font-semibold text-foreground">{BRAND_NAME}</span>
          </div>

          <div className="flex flex-wrap gap-4 sm:gap-7">
            <Link to="/instruction" className="text-[13px] text-muted-foreground hover:text-foreground">
              {L.instruction_link}
            </Link>
            <Link to="/policy" className="text-[13px] text-muted-foreground hover:text-foreground">
              {L.footer_policy}
            </Link>
            <Link to="/agreement" className="text-[13px] text-muted-foreground hover:text-foreground">
              {L.footer_agreement}
            </Link>
            <Link to="/offer" className="text-[13px] text-muted-foreground hover:text-foreground">
              {L.footer_offer}
            </Link>
            {BOT_URL && (
              <a
                href={BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] text-muted-foreground hover:text-foreground"
              >
                {L.footer_telegram}
              </a>
            )}
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
          <span className="text-[13px] text-muted-foreground/70">
            © {new Date().getFullYear()} {BRAND_NAME}. {L.footer_rights}
          </span>
          <span className="text-xs text-muted-foreground/50">
            {L.footer_tagline}
          </span>
        </div>

        {/* Compliance disclaimer */}
        <span className="mt-4 block text-center text-xs text-muted-foreground/40">
          {L.footer_disclaimer}
        </span>
      </footer>

      {/* ── Download picker modal ────────────────────────────────────────── */}
      <Dialog open={downloadApp !== null} onOpenChange={(open) => !open && setDownloadApp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {downloadApp === "clash" ? L.apps_clash_title : L.apps_cheezy_title}
            </DialogTitle>
            <DialogDescription>{L.download_modal_subtitle}</DialogDescription>
          </DialogHeader>

          <div className="mb-2 grid grid-cols-2 gap-2">
            {PLATFORM_BADGES.map(({ key, labelKey, icon }) => (
              <Button
                key={key}
                variant={downloadPlatform === key ? "default" : "outline"}
                className="h-11 gap-2"
                onClick={() => setDownloadPlatform(key)}
              >
                {icon}
                {L[labelKey]}
              </Button>
            ))}
          </div>

          {downloadPlatform === "android" && downloadApp ? (
            <>
              <p className="mb-3 text-[13px] text-muted-foreground">
                {L.arch_modal_subtitle}
              </p>
              <div className="flex flex-col gap-2.5">
                {ARCH_OPTIONS.map((opt) => (
                  <a
                    key={opt.key}
                    href={apkUrl(downloadApp, opt.key)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setDownloadApp(null)}
                    className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors hover:bg-accent/50 ${
                      opt.highlight ? "border-primary/25 bg-primary/5" : "border-border bg-muted/20"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold text-foreground">
                        {opt.label}
                      </span>
                      {opt.badge && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[13px] text-muted-foreground">{opt.desc}</span>
                  </a>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2.5">
              {desktopOptions.map((opt) => (
                <a
                  key={opt.url}
                  href={opt.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setDownloadApp(null);
                  }}
                  className="rounded-xl border border-border bg-muted/20 p-4 no-underline transition-colors hover:bg-accent/50"
                >
                  <span className="text-[15px] font-semibold text-foreground">
                    {opt.label}
                  </span>
                </a>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap justify-center gap-4">
            <a
              href={downloadApp === "clash" ? CLASH_RELEASES_URL : CHEEZY_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-muted-foreground/60 hover:text-muted-foreground"
            >
              {L.arch_modal_all_releases}
            </a>
            {downloadApp === "clash" && (
              <a
                href={CLASH_DOCS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] text-muted-foreground/60 hover:text-muted-foreground"
              >
                {L.apps_clash_docs}
              </a>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
