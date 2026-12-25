import {
  ChevronLeft,
  ChevronRight,
  Headset,
  LayoutDashboard,
  Laptop,
  LogOut,
  Menu,
  Settings,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "../auth/AuthContext";
import { useLang } from "../locale";
import { pageView } from "../analytics";
import BrandLogo from "../components/BrandLogo";
import PortalLanguage from "../components/PortalLanguage";
import { BRAND_NAME } from "../branding";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import SubscriptionTab from "./dashboard/SubscriptionTab";
import BuyTab from "./dashboard/BuyTab";
import DevicesTab from "./dashboard/DevicesTab";
import SettingsTab from "./dashboard/SettingsTab";
import SupportTab from "./dashboard/SupportTab";

type TabKey = "subscription" | "buy" | "devices" | "support" | "settings";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { L } = useLang();
  const isMobile = !useMediaQuery("(min-width: 768px)");

  const requestedTab = searchParams.get("tab");
  const tab: TabKey = ["subscription", "buy", "devices", "support", "settings"].includes(
    requestedTab ?? ""
  ) ? requestedTab as TabKey : "subscription";
  const requestedSubscriptionId = Number(searchParams.get("subscription_id"));
  const targetId = Number.isSafeInteger(requestedSubscriptionId) && requestedSubscriptionId > 0
    ? requestedSubscriptionId : undefined;
  const renewing = tab === "buy" && (!!targetId || searchParams.get("renew") === "1");
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  useEffect(() => { pageView(`/dashboard/${tab}`); }, [tab]);

  const MENU_ITEMS: { key: TabKey; icon: React.ReactNode; label: string }[] = [
    { key: "subscription", icon: <LayoutDashboard size={18} aria-hidden />, label: L.menu_subscription },
    { key: "buy", icon: <ShoppingCart size={18} aria-hidden />, label: L.menu_buy },
    { key: "devices", icon: <Laptop size={18} aria-hidden />, label: L.menu_devices },
    { key: "support", icon: <Headset size={18} aria-hidden />, label: L.menu_support },
    { key: "settings", icon: <Settings size={18} aria-hidden />, label: L.menu_settings },
  ];

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  function selectTab(key: TabKey, subscriptionId?: number, renew = false) {
    setDrawerOpen(false);
    const next = new URLSearchParams();
    if (key !== "subscription") next.set("tab", key);
    if (key === "buy" && subscriptionId) {
      next.set("subscription_id", String(subscriptionId));
    }
    if (renew && !subscriptionId) next.set("renew", "1");
    if (next.toString() !== searchParams.toString()) setSearchParams(next);
  }

  function renderTab() {
    switch (tab) {
      case "subscription": return <SubscriptionTab onBuy={() => selectTab("buy")} onRenew={(id) => selectTab("buy", id, true)} onDevices={() => selectTab("devices")} />;
      case "buy": return (
        <BuyTab key={targetId ?? String(renewing)} targetSubscriptionId={targetId} renewing={renewing} />
      );
      case "devices": return <DevicesTab />;
      case "support": return <SupportTab />;
      case "settings": return <SettingsTab />;
    }
  }

  /* ── Sidebar content shared between sidebar and drawer ─────────────── */
  function renderNav(drawer = false) {
    const collapsedNow = collapsed && !drawer;
    return (
      <div className="flex h-full flex-col">
        <Link
          to="/"
          aria-label={L.instruction_back_home}
          className={cn(
            "portal-brand flex min-h-20 shrink-0 items-center gap-2 overflow-hidden py-5 no-underline",
            collapsedNow ? "px-[18px]" : "px-6",
          )}
        >
          <BrandLogo size={collapsedNow ? 36 : 39} style={{ flexShrink: 0 }} />
          {!collapsedNow && (
            <span className="truncate">{BRAND_NAME}</span>
          )}
        </Link>

        <nav aria-label={L.dashboard_navigation} className="flex-1 overflow-y-auto px-2 py-5">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => selectTab(item.key)}
              aria-current={tab === item.key ? "page" : undefined}
              title={collapsedNow ? item.label : undefined}
              aria-label={item.label}
              className={cn(
                "mx-2 mb-1 flex min-h-11 w-[calc(100%-16px)] items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold transition-colors",
                collapsedNow && "justify-center px-0",
                tab === item.key
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              {item.icon}
              {!collapsedNow && item.label}
            </button>
          ))}
        </nav>

        {!drawer && (
          <button
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-label={L.toggle_sidebar}
            className="mx-2 mb-1 flex flex-shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs text-muted-foreground hover:bg-accent"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}

        <div className={cn("flex-shrink-0 border-t border-border p-3", drawer ? "pb-6" : "pb-5")}>
          <Button
            variant="outline"
            onClick={handleLogout}
            title={collapsedNow ? L.btn_logout : undefined}
            className={cn(
              "w-full gap-2 rounded-lg",
              collapsedNow ? "justify-center px-0" : "justify-start",
            )}
          >
            <LogOut size={16} />
            {!collapsedNow && L.btn_logout}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-theme portal-dashboard flex h-dvh overflow-hidden bg-background">
      {/* Desktop sidebar */}
      {!isMobile && (
        <div
          className="sticky top-0 h-screen flex-shrink-0 overflow-hidden border-r border-border bg-sidebar transition-[width] duration-200"
          style={{ width: collapsed ? 78 : 248 }}
        >
          {renderNav()}
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
        {/* Header */}
        <header className="portal-workspace-header">
          <div className="flex min-w-0 items-center gap-2.5">
            {isMobile ? (
              <>
                <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={L.dashboard_navigation}><Menu /></Button>
                  </SheetTrigger>
                  <SheetContent side="left" aria-describedby={undefined} className="w-60 p-0">
                    <SheetTitle className="sr-only">{L.dashboard_navigation}</SheetTitle>
                    {renderNav(true)}
                  </SheetContent>
                </Sheet>
                <span className="truncate text-sm font-semibold">
                  {renewing ? L.renew_subscription : MENU_ITEMS.find(item => item.key === tab)?.label}
                </span>
              </>
            ) : (
              <span className="text-sm font-semibold text-foreground">{L.account_link}</span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <PortalLanguage />
            <button type="button" aria-label={L.menu_settings} onClick={() => selectTab("settings")}
              className="portal-avatar flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">
              {(user?.email || "U")[0].toUpperCase()}
            </button>
            {!isMobile && <span className="max-w-[40vw] truncate text-sm text-foreground">{user?.email || "—"}</span>}
          </div>
        </header>

        {/* Content — only this area scrolls */}
        <main key={tab} className="min-h-0 flex-1 overflow-y-auto">
          <div className="portal-workspace-content">{renderTab()}</div>
        </main>
        {isMobile && (
          <nav className="portal-bottom-nav" aria-label={L.dashboard_navigation}>
            {MENU_ITEMS.map(({ key, label, icon }) => (
              <button key={key} type="button" aria-current={tab === key ? "page" : undefined} onClick={() => selectTab(key)}>
                {icon}<span>{label}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
